import { describe, expect, it } from 'vitest'
import { monthKeyFromDate, rolling12MonthTurnover, vatRollingProgress } from './rollingVat'

describe('rolling VAT window', () => {
  it('parses ISO dates', () => {
    expect(monthKeyFromDate('2025-06-15')).toBe('2025-06')
  })

  it('parses UK dates', () => {
    expect(monthKeyFromDate('15/06/2025')).toBe('2025-06')
  })

  it('sums 12 months inclusive', () => {
    const rows = [
      { date: '2025-01-01', amount: 8000 },
      { date: '2025-06-01', amount: 9000 },
      { date: '2024-12-01', amount: 7000 },
      { date: '2024-06-01', amount: 5000 },
    ]
    const total = rolling12MonthTurnover(rows, '2025-06')
    expect(total).toBe(8000 + 9000 + 7000)
  })

  it('excludes months outside window', () => {
    const rows = [{ date: '2023-01-01', amount: 50_000 }]
    expect(rolling12MonthTurnover(rows, '2025-06')).toBe(0)
  })

  it('vat progress below threshold', () => {
    const p = vatRollingProgress(72_000)
    expect(p.breached).toBe(false)
    expect(p.headroom).toBe(18_000)
  })

  it('vat progress breached at 90k', () => {
    const p = vatRollingProgress(90_000)
    expect(p.breached).toBe(true)
    expect(p.pct).toBe(100)
  })

  it('pct capped at 100', () => {
    expect(vatRollingProgress(120_000).pct).toBe(100)
  })
})