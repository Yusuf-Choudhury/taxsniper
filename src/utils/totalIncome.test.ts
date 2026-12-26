import { describe, expect, it } from 'vitest'
import { sideIncomeFreelancer } from '../data/personas'
import { cloneInput } from './metrics'
import { applyTotalEarned, totalEarned } from './totalIncome'

describe('total income entry', () => {
  it('sums employment, self-employed and other', () => {
    const input = cloneInput(sideIncomeFreelancer)
    expect(totalEarned(input)).toBe(68_000)
  })

  it('scales split proportionally when total changes', () => {
    const input = cloneInput(sideIncomeFreelancer)
    const next = applyTotalEarned(input, 84_000)
    expect(totalEarned(next)).toBe(84_000)
    expect(next.selfEmployedIncome).toBeGreaterThan(input.selfEmployedIncome)
  })
})