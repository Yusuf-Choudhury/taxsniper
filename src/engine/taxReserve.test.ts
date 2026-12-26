import { describe, expect, it } from 'vitest'
import { computeTaxReserve } from './taxReserve'
import { calculateTaxPosition } from './calculator'
import { freelancerPayePersona } from '../data/personas'

describe('tax reserve', () => {
  const input = freelancerPayePersona
  const result = calculateTaxPosition(input)
  const reserve = computeTaxReserve(input, result)

  it('combined pct matches components', () => {
    expect(reserve.combinedReservePct).toBeCloseTo(
      reserve.incomeTaxReservePct + reserve.class4NicReservePct + reserve.studentLoanReservePct,
      0,
    )
  })

  it('set aside scales with payout', () => {
    const aside = reserve.setAsideFromNextPayout(1000)
    expect(aside).toBeGreaterThan(0)
    expect(aside).toBeLessThan(1000)
  })

  it('reports sole trader effective rate', () => {
    expect(reserve.soleTraderEffectiveRatePct).toBeGreaterThan(0)
  })

  it('reports ltd comparison rate', () => {
    expect(reserve.ltdEffectiveRatePct).toBeGreaterThan(0)
  })
})