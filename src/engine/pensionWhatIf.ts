import type { TaxPositionInput } from './types'
import { calculateTaxPosition } from './calculator'

export interface PensionWhatIfResult {
  extraPension: number
  totalPensionAfterApply: number
  incomeTaxSaved: number
  netOutOfPocketAfterRelief: number
  effectiveReliefRatePct: number
  inPersonalAllowanceTaperZone: boolean
  highlightsSixtyPctTrap: boolean
  marginalNote: string
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Marginal income-tax saving per £1 of extra pension at the given extra contribution level. */
function marginalIncomeTaxSavingPerPound(
  input: TaxPositionInput,
  extraPension: number,
): number {
  const bump = 50
  const at = calculateTaxPosition({
    ...input,
    pensionContributions: input.pensionContributions + extraPension,
  })
  const bumped = calculateTaxPosition({
    ...input,
    pensionContributions: input.pensionContributions + extraPension + bump,
  })
  return (at.incomeTax - bumped.incomeTax) / bump
}

export function computePensionWhatIf(
  input: TaxPositionInput,
  extraPension: number,
): PensionWhatIfResult {
  const clampedExtra = Math.max(0, Math.min(25_000, extraPension))
  const baseline = calculateTaxPosition(input)
  const scenario = calculateTaxPosition({
    ...input,
    pensionContributions: input.pensionContributions + clampedExtra,
  })

  const incomeTaxSaved = round2(baseline.incomeTax - scenario.incomeTax)
  const netOutOfPocketAfterRelief = round2(clampedExtra - incomeTaxSaved)
  const marginalPerPound = marginalIncomeTaxSavingPerPound(input, clampedExtra)
  const effectiveReliefRatePct = round2(marginalPerPound * 100)

  const ani = baseline.adjustedNetIncome
  const inPersonalAllowanceTaperZone = ani >= 100_000 && ani < 125_140
  const highlightsSixtyPctTrap =
    inPersonalAllowanceTaperZone && effectiveReliefRatePct >= 55

  let marginalNote = 'Estimated marginal Income Tax relief on the next £1 of pension.'
  if (highlightsSixtyPctTrap) {
    marginalNote =
      'You are in the £100k–£125,140 Personal Allowance taper zone — pension can deliver ~60% effective relief (estimated).'
  } else if (effectiveReliefRatePct >= 38) {
    marginalNote = 'Marginal relief near higher-rate (40%) — pension contributions may escape the 40% band (estimated).'
  }

  return {
    extraPension: clampedExtra,
    totalPensionAfterApply: input.pensionContributions + clampedExtra,
    incomeTaxSaved,
    netOutOfPocketAfterRelief,
    effectiveReliefRatePct,
    inPersonalAllowanceTaperZone,
    highlightsSixtyPctTrap,
    marginalNote,
  }
}