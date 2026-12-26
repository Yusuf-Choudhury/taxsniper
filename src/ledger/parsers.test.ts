import { describe, expect, it } from 'vitest'
import {
  ingestPlatformCsv,
  parseAmazonCsv,
  parseBankLedgerCsv,
  parseEbayCsv,
  parseShopifyCsv,
  parseStanCsv,
  parseStripeCsv,
} from './parsers'
import { SAMPLE_BANK_LEDGER_CSV, SAMPLE_SHOPIFY_CSV, SAMPLE_STRIPE_CSV } from '../data/syntheticLedgers'

describe('detect + Stripe parser', () => {
  it('parses stripe gross and fees', () => {
    const r = parseStripeCsv(SAMPLE_STRIPE_CSV)
    expect(r.platform).toBe('stripe')
    expect(r.lines.length).toBeGreaterThan(2)
    const revenue = r.lines.filter((l) => l.kind === 'gross_revenue')
    expect(revenue.some((l) => l.amount === 2400)).toBe(true)
  })

  it('flags stripe refunds', () => {
    const r = parseStripeCsv(SAMPLE_STRIPE_CSV)
    expect(r.lines.some((l) => l.kind === 'refund')).toBe(true)
  })

  it('classifies stripe fees as bank-charges', () => {
    const r = parseStripeCsv(SAMPLE_STRIPE_CSV)
    const fee = r.lines.find((l) => l.kind === 'platform_fee')
    expect(fee?.sa103).toBe('bank-charges')
  })

  it('auto-detects stripe via ingest', () => {
    expect(ingestPlatformCsv(SAMPLE_STRIPE_CSV).platform).toBe('stripe')
  })
})

describe('Shopify parser', () => {
  it('parses gross sales', () => {
    const r = parseShopifyCsv(SAMPLE_SHOPIFY_CSV)
    expect(r.lines.filter((l) => l.kind === 'gross_revenue').length).toBe(3)
  })

  it('parses shopify fees', () => {
    const r = parseShopifyCsv(SAMPLE_SHOPIFY_CSV)
    expect(r.lines.some((l) => l.kind === 'platform_fee')).toBe(true)
  })

  it('parses refunds', () => {
    const r = parseShopifyCsv(SAMPLE_SHOPIFY_CSV)
    expect(r.lines.some((l) => l.kind === 'refund')).toBe(true)
  })

  it('ingest detects shopify', () => {
    expect(ingestPlatformCsv(SAMPLE_SHOPIFY_CSV).platform).toBe('shopify')
  })
})

describe('Amazon parser', () => {
  const csv = `Date,Type,Description,Amount
2025-03-01,Order,SKU-ABC,120.00
2025-03-02,Fee,FBA storage,18.00
2025-03-03,Refund,Return R-1,-45.00`

  it('parses orders', () => {
    const r = parseAmazonCsv(csv)
    expect(r.lines.some((l) => l.kind === 'gross_revenue')).toBe(true)
  })

  it('parses amazon fees', () => {
    const r = parseAmazonCsv(csv)
    expect(r.lines.some((l) => l.kind === 'platform_fee')).toBe(true)
  })

  it('parses amazon refunds', () => {
    const r = parseAmazonCsv(csv)
    expect(r.lines.some((l) => l.kind === 'refund')).toBe(true)
  })
})

describe('eBay parser', () => {
  const csv = `Transaction Date,Order Number,Gross Amount,Final Value Fee
2025-04-01,EB-991,88.00,8.80`

  it('parses gross', () => {
    const r = parseEbayCsv(csv)
    expect(r.lines.find((l) => l.kind === 'gross_revenue')?.amount).toBe(88)
  })

  it('parses ebay fee', () => {
    const r = parseEbayCsv(csv)
    expect(r.lines.find((l) => l.kind === 'platform_fee')?.amount).toBe(8.8)
  })
})

describe('Stan Store parser', () => {
  const csv = `Date,Product,Amount,Platform Fee
2025-05-01,Digital course,199.00,9.95`

  it('parses stan revenue', () => {
    const r = parseStanCsv(csv)
    expect(r.lines.some((l) => l.kind === 'gross_revenue')).toBe(true)
  })

  it('parses stan fees', () => {
    const r = parseStanCsv(csv)
    expect(r.lines.some((l) => l.kind === 'platform_fee')).toBe(true)
  })
})

describe('UK bank parser', () => {
  it('parses bank expenses and payouts', () => {
    const r = parseBankLedgerCsv(SAMPLE_BANK_LEDGER_CSV)
    expect(r.lines.some((l) => l.kind === 'payout')).toBe(true)
    expect(r.lines.some((l) => l.kind === 'expense')).toBe(true)
  })

  it('ingest routes bank csv', () => {
    expect(ingestPlatformCsv(SAMPLE_BANK_LEDGER_CSV).platform).toBe('bank')
  })
})

describe('normalisation edge cases', () => {
  it('returns empty for blank csv', () => {
    const r = parseStripeCsv('\n')
    expect(r.lines.length).toBe(0)
  })

  it('amounts are absolute magnitudes', () => {
    const r = parseStripeCsv(`Created (UTC),Description,Type,Gross,Fee,Net
2025-01-01,Refund item,refund,-100.00,0,-100`)
    const refund = r.lines.find((l) => l.kind === 'refund')
    expect(refund?.amount).toBe(100)
  })
})