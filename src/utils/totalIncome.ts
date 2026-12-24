import type { TaxPositionInput } from '../engine/types'

export function totalEarned(input: TaxPositionInput): number {
  return input.employmentIncome + input.selfEmployedIncome + input.otherIncome
}

export function applyTotalEarned(input: TaxPositionInput, total: number): TaxPositionInput {
  const current = totalEarned(input)
  const next = Math.max(0, Math.round(total))
  if (current <= 0) {
    return { ...input, employmentIncome: next, selfEmployedIncome: 0, otherIncome: 0 }
  }
  const emp = input.employmentIncome / current
  const se = input.selfEmployedIncome / current
  const other = input.otherIncome / current
  return {
    ...input,
    employmentIncome: Math.round(next * emp),
    selfEmployedIncome: Math.round(next * se),
    otherIncome: Math.round(next * other),
  }
}