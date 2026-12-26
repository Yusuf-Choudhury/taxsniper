import { describe, expect, it } from 'vitest'
import { classifyLedgerLine, reviewQueue } from './classifyLedgerLine'

describe('ledger classification abstain', () => {
  it('revenue high confidence', () => {
    const c = classifyLedgerLine({
      platform: 'stripe',
      kind: 'gross_revenue',
      description: 'Sale',
      amount: 100,
    })
    expect(c.confidenceScore).toBeGreaterThan(90)
    expect(c.abstain).toBe(false)
  })

  it('personal travel abstains', () => {
    const c = classifyLedgerLine({
      platform: 'bank',
      kind: 'expense',
      description: 'Dubai beach holiday flights',
      amount: 1400,
    })
    expect(c.abstain).toBe(true)
  })

  it('software high confidence', () => {
    const c = classifyLedgerLine({
      platform: 'bank',
      kind: 'expense',
      description: 'Adobe Creative Cloud subscription',
      amount: 54,
    })
    expect(c.abstain).toBe(false)
    expect(c.sa103).toBe('phone-office')
  })

  it('review queue lists abstain ids', () => {
    const ids = reviewQueue([
      { id: 'a', abstain: true },
      { id: 'b', abstain: false },
    ])
    expect(ids).toEqual(['a'])
  })
})