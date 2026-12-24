export interface ParsedBankRow {
  description: string
  amount: number
}

export interface ParseBankCsvResult {
  rows: ParsedBankRow[]
  errors: string[]
  skippedLines: number
}

/** Minimal RFC-style CSV field parser (quoted commas supported). */
export function parseCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur.trim())
  return out
}

const HEADER_HINT =
  /description|details|merchant|narrative|payee|amount|value|debit|credit/i

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[£$,]/g, '').trim()
  if (!cleaned) return null
  const n = Number.parseFloat(cleaned)
  if (Number.isNaN(n)) return null
  return Math.abs(n)
}

function findColumns(cells: string[]): { desc: number; amt: number } | null {
  const lower = cells.map((c) => c.toLowerCase())
  let desc = lower.findIndex((c) =>
    /description|details|merchant|narrative|payee|name/.test(c),
  )
  let amt = lower.findIndex((c) =>
    /amount|value|debit|credit|spent/.test(c),
  )
  if (desc >= 0 && amt >= 0) return { desc, amt }
  if (cells.length >= 2) return { desc: 0, amt: cells.length - 1 }
  return null
}

export function parseBankCsv(text: string): ParseBankCsvResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const rows: ParsedBankRow[] = []
  const errors: string[] = []
  let skippedLines = 0
  let descIdx = 0
  let amtIdx = 1
  let headerDone = false

  for (let i = 0; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i])
    if (!headerDone && HEADER_HINT.test(lines[i])) {
      const cols = findColumns(cells)
      if (cols) {
        descIdx = cols.desc
        amtIdx = cols.amt
        headerDone = true
        continue
      }
    }
    if (!headerDone && i === 0 && cells.length >= 2 && !HEADER_HINT.test(cells[0])) {
      headerDone = true
    }
    if (cells.length < 2) {
      skippedLines++
      errors.push(`Line ${i + 1}: not enough columns`)
      continue
    }
    const description = cells[descIdx] ?? cells[0]
    const amountRaw = cells[amtIdx] ?? cells[1]
    const amount = parseAmount(amountRaw)
    if (!description || amount === null) {
      skippedLines++
      errors.push(`Line ${i + 1}: could not parse description or amount`)
      continue
    }
    rows.push({ description, amount })
  }

  return { rows, errors, skippedLines }
}

export const SAMPLE_UK_BANK_CSV = `Description,Amount
Adobe Creative Cloud,540
Figma Professional,180
Trainline London-Manchester client workshop,145
WeWork day passes,620
Netflix subscription,131
Dubai beach resort flights,1450
Xero accounting software,360
Client review fee,420
`

export type ExpenseRowTag = 'HIGH CONFIDENCE' | 'NEEDS ACCOUNTANT' | 'PERSONAL / EXCLUDE'

export function expenseRowTag(
  description: string,
  allowableLikelihood: string,
  category: string,
): ExpenseRowTag {
  const d = description.toLowerCase()
  if (/netflix|spotify|disney\+|prime video|personal streaming/.test(d)) {
    return 'PERSONAL / EXCLUDE'
  }
  if (category === 'personal-leisure' || category === 'personal-travel') {
    return d.includes('netflix') || d.includes('spotify')
      ? 'PERSONAL / EXCLUDE'
      : 'NEEDS ACCOUNTANT'
  }
  if (allowableLikelihood === 'high') return 'HIGH CONFIDENCE'
  return 'NEEDS ACCOUNTANT'
}