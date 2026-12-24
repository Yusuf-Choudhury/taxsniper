import { describe, expect, it } from 'vitest'
import { paTaperEarner, sideIncomeFreelancer } from '../data/personas'
import { cloneInput } from '../utils/metrics'
import { computePensionWhatIf } from './pensionWhatIf'

describe('pension what-if simulator', () => {
  it('saves zero tax when extra pension is £0', () => {
    const r = computePensionWhatIf(cloneInput(sideIncomeFreelancer), 0)
    expect(r.incomeTaxSaved).toBe(0)
    expect(r.netOutOfPocketAfterRelief).toBe(0)
  })

  it('reduces income tax when basic-rate earner adds pension', () => {
    const r = computePensionWhatIf(cloneInput(sideIncomeFreelancer), 4_000)
    expect(r.incomeTaxSaved).toBeGreaterThan(0)
    expect(r.netOutOfPocketAfterRelief).toBeLessThan(4_000)
    expect(r.effectiveReliefRatePct).toBeGreaterThan(15)
    expect(r.effectiveReliefRatePct).toBeLessThanOrEqual(45)
  })

  it('flags £108k PA taper zone for pa-taper persona', () => {
    const r = computePensionWhatIf(cloneInput(paTaperEarner), 1_000)
    expect(r.inPersonalAllowanceTaperZone).toBe(true)
  })

  it('shows ~60% effective marginal relief in PA taper trap at £108k income', () => {
    const r = computePensionWhatIf(cloneInput(paTaperEarner), 5_000)
    expect(r.effectiveReliefRatePct).toBeGreaterThanOrEqual(55)
    expect(r.highlightsSixtyPctTrap).toBe(true)
    expect(r.incomeTaxSaved).toBeGreaterThan(2_000)
  })

  it('increases tax saved as extra pension increases in taper zone', () => {
    const low = computePensionWhatIf(cloneInput(paTaperEarner), 2_000)
    const high = computePensionWhatIf(cloneInput(paTaperEarner), 8_000)
    expect(high.incomeTaxSaved).toBeGreaterThan(low.incomeTaxSaved)
  })

  it('clamps extra pension to £25,000 maximum', () => {
    const r = computePensionWhatIf(cloneInput(paTaperEarner), 99_000)
    expect(r.extraPension).toBe(25_000)
    expect(r.totalPensionAfterApply).toBe(25_000)
  })

  it('computes net out-of-pocket as contribution minus tax saved', () => {
    const r = computePensionWhatIf(cloneInput(sideIncomeFreelancer), 3_000)
    expect(r.netOutOfPocketAfterRelief).toBeCloseTo(
      r.extraPension - r.incomeTaxSaved,
      2,
    )
  })
})