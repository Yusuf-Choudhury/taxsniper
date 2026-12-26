import { absMoney, col, indexByHeader, parseCsvLine, parseMoney, splitCsvRows } from './csvUtils'
import type { LedgerIngestResult, LedgerLineKind, LedgerPlatform, UnifiedLedgerLine } from './types'
import { detectCsvPlatform } from './detectPlatform'
import { classifyLedgerLine } from './classifyLedgerLine'

let lineCounter = 0
function lineId(): string {
  lineCounter += 1
  return `led-${lineCounter}-${Date.now()}`
}

function makeLine(
  partial: Omit<UnifiedLedgerLine, 'id' | 'sa103' | 'confidenceScore' | 'abstain'>,
): UnifiedLedgerLine {
  const classified = classifyLedgerLine({
    platform: partial.platform,
    kind: partial.kind,
    description: partial.description,
    amount: partial.amount,
  })
  return {
    id: lineId(),
    sa103: classified.sa103,
    confidenceScore: classified.confidenceScore,
    abstain: classified.abstain,
    ...partial,
  }
}

function ingestRows(
  platform: LedgerPlatform,
  rows: Array<{
    date?: string
    description: string
    amount: number
    kind: LedgerLineKind
  }>,
  errors: string[],
  skipped: number,
): LedgerIngestResult {
  const lines = rows.map((r) =>
    makeLine({
      date: r.date ?? '',
      platform,
      kind: r.kind,
      description: r.description,
      amount: absMoney(r.amount),
    }),
  )
  return { platform, lines, errors, skippedLines: skipped }
}

function classifyStripeFee(desc: string, type: string): LedgerLineKind {
  const t = `${type} ${desc}`.toLowerCase()
  if (/refund|chargeback/.test(t)) return 'refund'
  if (/stripe fee|application fee|fee/.test(t)) return 'platform_fee'
  if (/payout|transfer/.test(t)) return 'payout'
  if (/fx|currency|conversion/.test(t)) return 'fx_fee'
  if (/charge|payment|sale/.test(t)) return 'gross_revenue'
  return 'unknown'
}

export function parseStripeCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const errors: string[] = []
  let skipped = 0
  if (!raw.length) return { platform: 'stripe', lines: [], errors: ['Empty file'], skippedLines: 0 }
  const header = parseCsvLine(raw[0])
  const map = indexByHeader(header)
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []
  for (let i = 1; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    const type = cells[col(map, 'type', 'reporting category')] ?? ''
    const desc = cells[col(map, 'description', 'customer description')] ?? type
    const gross = parseMoney(cells[col(map, 'gross', 'amount', 'total')] ?? '')
    const fee = parseMoney(cells[col(map, 'fee', 'fees')] ?? '')
    const net = parseMoney(cells[col(map, 'net')] ?? '')
    const date = cells[col(map, 'created (utc)', 'created', 'date')] ?? ''
    if (!desc) {
      skipped++
      continue
    }
    if (gross !== null && gross !== 0) {
      rows.push({
        date,
        description: desc,
        amount: gross,
        kind: classifyStripeFee(desc, type),
      })
    } else if (fee !== null && fee !== 0) {
      rows.push({ date, description: `${desc} fee`, amount: fee, kind: 'platform_fee' })
    } else if (net !== null && net !== 0) {
      rows.push({
        date,
        description: desc,
        amount: net,
        kind: classifyStripeFee(desc, type),
      })
    } else {
      skipped++
      errors.push(`Line ${i + 1}: no amount`)
    }
  }
  return ingestRows('stripe', rows, errors, skipped)
}

export function parseShopifyCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const errors: string[] = []
  let skipped = 0
  const header = parseCsvLine(raw[0] ?? '')
  const map = indexByHeader(header)
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []
  for (let i = 1; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    const order = cells[col(map, 'order name', 'order', 'name')] ?? `Order ${i}`
    const gross = parseMoney(cells[col(map, 'gross sales', 'total sales', 'amount', 'total')] ?? '')
    const fees = parseMoney(cells[col(map, 'fees', 'shopify fee', 'payment fee')] ?? '')
    const refunds = parseMoney(cells[col(map, 'refunds', 'returns')] ?? '')
    const date = cells[col(map, 'date', 'order date')] ?? ''
    if (gross !== null && gross > 0) {
      rows.push({ date, description: `Shopify ${order}`, amount: gross, kind: 'gross_revenue' })
    }
    if (fees !== null && fees !== 0) {
      rows.push({ date, description: `Shopify fee ${order}`, amount: fees, kind: 'platform_fee' })
    }
    if (refunds !== null && refunds !== 0) {
      rows.push({ date, description: `Shopify refund ${order}`, amount: refunds, kind: 'refund' })
    }
    if ((gross ?? 0) === 0 && (fees ?? 0) === 0 && (refunds ?? 0) === 0) {
      skipped++
    }
  }
  return ingestRows('shopify', rows, errors, skipped)
}

export function parseAmazonCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const header = parseCsvLine(raw[0] ?? '')
  const map = indexByHeader(header)
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []
  let skipped = 0
  for (let i = 1; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    const type = (cells[col(map, 'type', 'transaction type')] ?? '').toLowerCase()
    const desc = cells[col(map, 'description', 'order id', 'sku')] ?? `Amazon line ${i}`
    const amt = parseMoney(cells[col(map, 'amount', 'total', 'product sales')] ?? '')
    const date = cells[col(map, 'date', 'posted date')] ?? ''
    if (amt === null) {
      skipped++
      continue
    }
    let kind: LedgerLineKind = 'unknown'
    if (/fee|fba|referral|subscription/.test(type + desc)) kind = 'platform_fee'
    else if (/refund|return/.test(type)) kind = 'refund'
    else if (/order|sale|product/.test(type)) kind = 'gross_revenue'
    else kind = amt < 0 ? 'platform_fee' : 'gross_revenue'
    rows.push({ date, description: desc, amount: amt, kind })
  }
  return ingestRows('amazon', rows, [], skipped)
}

export function parseEbayCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const header = parseCsvLine(raw[0] ?? '')
  const map = indexByHeader(header)
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []
  let skipped = 0
  for (let i = 1; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    const desc = cells[col(map, 'order number', 'item title', 'description')] ?? `eBay ${i}`
    const gross = parseMoney(cells[col(map, 'gross amount', 'amount', 'total')] ?? '')
    const fee = parseMoney(cells[col(map, 'final value fee', 'fees')] ?? '')
    const date = cells[col(map, 'transaction date', 'date')] ?? ''
    if (gross !== null && gross > 0) {
      rows.push({ date, description: desc, amount: gross, kind: 'gross_revenue' })
    }
    if (fee !== null && fee !== 0) {
      rows.push({ date, description: `${desc} eBay fee`, amount: fee, kind: 'platform_fee' })
    }
    if (gross === null && fee === null) skipped++
  }
  return ingestRows('ebay', rows, [], skipped)
}

export function parseStanCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const header = parseCsvLine(raw[0] ?? '')
  const map = indexByHeader(header)
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []
  let skipped = 0
  for (let i = 1; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    const product = cells[col(map, 'product', 'title', 'description')] ?? 'Stan sale'
    const gross = parseMoney(cells[col(map, 'amount', 'gross', 'total')] ?? '')
    const fee = parseMoney(cells[col(map, 'platform fee', 'fee')] ?? '')
    const date = cells[col(map, 'date', 'payout date')] ?? ''
    if (gross !== null && gross > 0) {
      rows.push({ date, description: `Stan: ${product}`, amount: gross, kind: 'gross_revenue' })
    }
    if (fee !== null && fee !== 0) {
      rows.push({ date, description: `Stan fee: ${product}`, amount: fee, kind: 'platform_fee' })
    }
    if (gross === null && fee === null) skipped++
  }
  return ingestRows('stan', rows, [], skipped)
}

export function parseBankLedgerCsv(text: string): LedgerIngestResult {
  const raw = splitCsvRows(text)
  const errors: string[] = []
  let skipped = 0
  let descIdx = 0
  let amtIdx = 1
  let dateIdx = -1
  const rows: Array<{ date?: string; description: string; amount: number; kind: LedgerLineKind }> = []

  for (let i = 0; i < raw.length; i++) {
    const cells = parseCsvLine(raw[i])
    if (i === 0 && /description|amount|date|payee/i.test(raw[i])) {
      const map = indexByHeader(cells)
      descIdx = col(map, 'description', 'details', 'narrative', 'payee')
      amtIdx = col(map, 'amount', 'value', 'debit', 'credit', 'spent')
      dateIdx = col(map, 'date', 'transaction date')
      if (descIdx < 0 || amtIdx < 0) {
        descIdx = 0
        amtIdx = cells.length - 1
      }
      continue
    }
    const description = cells[descIdx] ?? cells[0]
    const amt = parseMoney(cells[amtIdx] ?? cells[cells.length - 1] ?? '')
    const date = dateIdx >= 0 ? cells[dateIdx] : ''
    if (!description || amt === null) {
      skipped++
      errors.push(`Line ${i + 1}: parse failed`)
      continue
    }
    const isIncome = /stripe|shopify|paypal|payout|client payment|transfer in/i.test(description)
    rows.push({
      date,
      description,
      amount: absMoney(amt),
      kind: isIncome ? 'payout' : 'expense',
    })
  }
  return ingestRows('bank', rows, errors, skipped)
}

export function ingestPlatformCsv(text: string): LedgerIngestResult {
  lineCounter = 0
  const raw = splitCsvRows(text)
  const header = raw[0] ?? ''
  const platform = detectCsvPlatform(header, raw.slice(1))
  switch (platform) {
    case 'stripe':
      return parseStripeCsv(text)
    case 'shopify':
      return parseShopifyCsv(text)
    case 'amazon':
      return parseAmazonCsv(text)
    case 'ebay':
      return parseEbayCsv(text)
    case 'stan':
      return parseStanCsv(text)
    case 'bank':
      return parseBankLedgerCsv(text)
    default:
      return parseBankLedgerCsv(text)
  }
}