import { getTaxYear, type StudentLoanPlan, type TaxYearConfig } from '../config'
import type {
  TaxBandBreakdown,
  TaxPositionInput,
  TaxPositionResult,
} from './types'
import { buildMtdReadiness, buildThresholdWarnings } from './thresholds'
import { buildMissedActions } from './actions'

function roundPounds(n: number): number {
  return Math.round(n * 100) / 100
}

export function personalAllowanceForIncome(
  adjustedNetIncome: number,
  config: TaxYearConfig,
): number {
  const standard = config.personalAllowance.value
  const taperStart = config.personalAllowanceTaperStart.value
  const zeroAt = config.personalAllowanceZeroIncome.value
  if (adjustedNetIncome <= taperStart) return standard
  if (adjustedNetIncome >= zeroAt) return 0
  const reduction = Math.floor((adjustedNetIncome - taperStart) / 2)
  return Math.max(0, standard - reduction)
}

export function incomeTaxOnTaxableIncome(
  taxableIncome: number,
  config: TaxYearConfig,
): { total: number; bands: TaxBandBreakdown[] } {
  if (taxableIncome <= 0) {
    return { total: 0, bands: [] }
  }

  const basicWidth = config.basicRateBandWidth.value
  const higherUpper = config.higherRateTaxableUpper.value
  const higherWidth = higherUpper - basicWidth

  let remaining = taxableIncome
  const bands: TaxBandBreakdown[] = []

  const basicAmount = Math.min(remaining, basicWidth)
  const basicTax = basicAmount * (config.basicRatePercent.value / 100)
  if (basicAmount > 0) {
    bands.push({
      label: 'Basic rate (estimated)',
      taxableAmount: roundPounds(basicAmount),
      ratePercent: config.basicRatePercent.value,
      tax: roundPounds(basicTax),
    })
  }
  remaining -= basicAmount

  const higherAmount = Math.min(remaining, higherWidth)
  const higherTax = higherAmount * (config.higherRatePercent.value / 100)
  if (higherAmount > 0) {
    bands.push({
      label: 'Higher rate (estimated)',
      taxableAmount: roundPounds(higherAmount),
      ratePercent: config.higherRatePercent.value,
      tax: roundPounds(higherTax),
    })
  }
  remaining -= higherAmount

  if (remaining > 0) {
    const additionalTax =
      remaining * (config.additionalRatePercent.value / 100)
    bands.push({
      label: 'Additional rate (estimated)',
      taxableAmount: roundPounds(remaining),
      ratePercent: config.additionalRatePercent.value,
      tax: roundPounds(additionalTax),
    })
  }

  const total = bands.reduce((sum, b) => sum + b.tax, 0)
  return { total: roundPounds(total), bands }
}

export function class4NicOnProfits(
  profits: number,
  config: TaxYearConfig,
): number {
  if (profits <= 0) return 0
  const lpl = config.class4LowerProfitsLimit.value
  const upl = config.class4UpperProfitsLimit.value
  const mainRate = config.class4MainRate.value / 100
  const upperRate = config.class4UpperRate.value / 100

  const mainBand = Math.max(0, Math.min(profits, upl) - lpl)
  const upperBand = Math.max(0, profits - upl)
  return roundPounds(mainBand * mainRate + upperBand * upperRate)
}

export function studentLoanRepayment(
  totalIncome: number,
  plan: StudentLoanPlan,
  config: TaxYearConfig,
): number {
  if (plan === 'none') return 0
  const planConfig = config.studentLoans.find((p) => p.plan === plan)
  if (!planConfig) return 0
  const threshold = planConfig.annualThreshold.value
  const rate = planConfig.repaymentRate.value / 100
  if (totalIncome <= threshold) return 0
  return roundPounds((totalIncome - threshold) * rate)
}

export function calculateTaxPosition(input: TaxPositionInput): TaxPositionResult {
  const config = getTaxYear(input.taxYearId)
  const tradingProfit = Math.max(
    0,
    input.selfEmployedIncome - input.allowableExpenses,
  )
  const adjustedNetIncome =
    input.employmentIncome +
    tradingProfit +
    input.otherIncome -
    input.pensionContributions

  const pa = personalAllowanceForIncome(adjustedNetIncome, config)
  const taxableIncome = Math.max(0, adjustedNetIncome - pa)
  const { total: incomeTax, bands } = incomeTaxOnTaxableIncome(
    taxableIncome,
    config,
  )
  const class4Nic = class4NicOnProfits(tradingProfit, config)
  const totalIncomeForLoans =
    input.employmentIncome + tradingProfit + input.otherIncome
  const studentLoan = studentLoanRepayment(
    totalIncomeForLoans,
    input.studentLoanPlan,
    config,
  )

  const qualifyingIncome = input.selfEmployedIncome + input.otherIncome
  const thresholdWarnings = buildThresholdWarnings(input, config, {
    adjustedNetIncome,
    tradingProfit,
    qualifyingIncome,
  })
  const mtd = buildMtdReadiness(qualifyingIncome, config)
  const actions = buildMissedActions(input, config, {
    adjustedNetIncome,
    tradingProfit,
    taxableIncome,
    incomeTax,
  })

  return {
    taxYear: config,
    tradingProfit,
    adjustedNetIncome,
    personalAllowanceUsed: pa,
    taxableIncome,
    incomeTax,
    incomeTaxBands: bands,
    class4Nic,
    studentLoanRepayment: studentLoan,
    totalEstimatedDeductions: roundPounds(
      incomeTax + class4Nic + studentLoan,
    ),
    thresholdWarnings,
    actions,
    mtd,
  }
}