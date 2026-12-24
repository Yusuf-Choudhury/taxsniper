import { describe, expect, it } from 'vitest'
import {
  expenseRowTag,
  parseBankCsv,
  parseCsvLine,
  SAMPLE_UK_BANK_CSV,
} from './bankCsv'

describe('parseCsvLine', () => {
  it('parses quoted fields with commas', () => {
    expect(parseCsvLine('"WeWork day passes, London",620')).toEqual([
      'WeWork day passes, London',
      '620',
    ])
  })

  it('unescapes doubled quotes', () => {
    expect(parseCsvLine('"Say ""hello""",10')).toEqual(['Say "hello"', '10'])
  })
})

describe('parseBankCsv', () => {
  it('detects Description,Amount header', () => {
    const { rows, errors } = parseBankCsv('Description,Amount\nAdobe CC,540')
    expect(errors).toHaveLength(0)
    expect(rows).toEqual([{ description: 'Adobe CC', amount: 540 }])
  })

  it('parses negative amounts as positive expenses', () => {
    const { rows } = parseBankCsv('Description,Amount\nTrain,-145.50')
    expect(rows[0].amount).toBe(145.5)
  })

  it('parses £ and comma formatted amounts', () => {
    const { rows } = parseBankCsv('Description,Amount\nFees,"£1,450.00"')
    expect(rows[0].amount).toBe(1450)
  })

  it('skips malformed rows and records errors', () => {
    const { rows, errors, skippedLines } = parseBankCsv(
      'Description,Amount\nValid,100\nbroken\n,50',
    )
    expect(rows).toHaveLength(1)
    expect(skippedLines).toBeGreaterThan(0)
    expect(errors.length).toBeGreaterThan(0)
  })

  it('loads the realistic 8-row UK sample', () => {
    const { rows } = parseBankCsv(SAMPLE_UK_BANK_CSV)
    expect(rows).toHaveLength(8)
    expect(rows[0].description).toContain('Adobe')
    expect(rows[4].description).toContain('Netflix')
  })

  it('tags netflix as personal exclude', () => {
    expect(expenseRowTag('Netflix subscription', 'needs-accountant', 'unknown')).toBe(
      'PERSONAL / EXCLUDE',
    )
  })

  it('tags high confidence software', () => {
    expect(expenseRowTag('Adobe Creative Cloud', 'high', 'software-subscriptions')).toBe(
      'HIGH CONFIDENCE',
    )
  })
})