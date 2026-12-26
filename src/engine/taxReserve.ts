import type { TaxPositionInput, TaxPositionResult } from './types'

export interface TaxReserveBreakdown {
  incomeTaxReservePct: number
  class4NicReservePct: number
  studentLoanReservePct: number
  combinedReservePct: number
  combinedReservePerPound: number
  setAsideFromNextPayout: (payoutAmount: number) => number
  ltdEffectiveRatePct: number
  soleTraderEffectiveRatePct: number
}

export function computeTaxReserve(
  input: TaxPositionInput,
  result: TaxPositionResult,
): TaxReserveBreakdown {
  const gross = Math.max(
    1,
    input.employmentIncome + input.selfEmployedIncome + input.otherIncome,
  )
  const incomeTaxPct = (result.incomeTax / gross) * 100
  const nicPct = (result.class4Nic / gross) * 100
  const slPct = (result.studentLoanRepayment / gross) * 100
  const combined = incomeTaxPct + nicPct + slPct
  const soleTraderEffectiveRatePct =
    Math.round((result.totalEstimatedDeductions / gross) * 1000) / 10

  const tradingProfit = result.tradingProfit
  const corpTax = tradingProfit > 0 ? tradingProfit * 0.19 : 0
  const ltdEffectiveRatePct =
    tradingProfit > 0
      ? Math.round(((corpTax + result.incomeTax * 0.25) / gross) * 1000) / 10
      : soleTraderEffectiveRatePct

  return {
    incomeTaxReservePct: Math.round(incomeTaxPct * 10) / 10,
    class4NicReservePct: Math.round(nicPct * 10) / 10,
    studentLoanReservePct: Math.round(slPct * 10) / 10,
    combinedReservePct: Math.round(combined * 10) / 10,
    combinedReservePerPound: Math.round(combined) / 100,
    setAsideFromNextPayout: (payoutAmount: number) =>
      Math.round(payoutAmount * combined) / 100,
    ltdEffectiveRatePct,
    soleTraderEffectiveRatePct,
  }
}