import type { TaxYearConfig } from '../config'
import type { MtdReadiness, TaxPositionInput, ThresholdWarning } from './types'
import { personalAllowanceForIncome } from './calculator'

export function buildThresholdWarnings(
  input: TaxPositionInput,
  config: TaxYearConfig,
  ctx: {
    adjustedNetIncome: number
    tradingProfit: number
    qualifyingIncome: number
  },
): ThresholdWarning[] {
  const warnings: ThresholdWarning[] = []
  const taperStart = config.personalAllowanceTaperStart.value
  const zeroAt = config.personalAllowanceZeroIncome.value
  const higherBoundary = config.personalAllowance.value + config.basicRateBandWidth.value

  if (
    ctx.adjustedNetIncome >= taperStart - 5_000 &&
    ctx.adjustedNetIncome < zeroAt
  ) {
    const pa = personalAllowanceForIncome(ctx.adjustedNetIncome, config)
    warnings.push({
      id: 'pa-taper',
      title: 'Personal Allowance taper (estimated)',
      detail: `Adjusted net income is about £${ctx.adjustedNetIncome.toLocaleString('en-GB')} — personal allowance may be reduced to an estimated £${pa.toLocaleString('en-GB')} between £100,000 and £125,140.`,
      severity: ctx.adjustedNetIncome >= taperStart ? 'urgent' : 'watch',
      ruleId: config.personalAllowanceTaperStart.ruleId,
      source: config.personalAllowanceTaperStart.source,
    })
  }

  if (
    ctx.adjustedNetIncome >= higherBoundary - 3_000 &&
    ctx.adjustedNetIncome <= higherBoundary + 3_000
  ) {
    warnings.push({
      id: 'higher-rate-boundary',
      title: 'Higher-rate band boundary (estimated)',
      detail: `Total taxable income is near the £50,270 higher-rate entry point (with a full £12,570 allowance). Marginal rate may jump from 20% to 40% on the next pound.`,
      severity: 'watch',
      ruleId: config.basicRateBandWidth.ruleId,
      source: config.basicRateBandWidth.source,
    })
  }

  if (
    !input.vatRegistered &&
    input.selfEmployedIncome >= config.vatRegistrationThreshold.value - 5_000
  ) {
    warnings.push({
      id: 'vat-threshold',
      title: 'VAT registration turnover (estimated)',
      detail: `Self-employed turnover is £${input.selfEmployedIncome.toLocaleString('en-GB')} — mandatory VAT registration may apply once taxable turnover exceeds £${config.vatRegistrationThreshold.value.toLocaleString('en-GB')} in a rolling 12-month period.`,
      severity:
        input.selfEmployedIncome >= config.vatRegistrationThreshold.value
          ? 'urgent'
          : 'watch',
      ruleId: config.vatRegistrationThreshold.ruleId,
      source: config.vatRegistrationThreshold.source,
    })
  }

  if (
    ctx.tradingProfit > 0 &&
    ctx.tradingProfit <= config.tradingAllowance.value + 500 &&
    input.allowableExpenses < config.tradingAllowance.value
  ) {
    warnings.push({
      id: 'trading-allowance',
      title: 'Trading allowance choice',
      detail: `Trading profit is about £${ctx.tradingProfit.toLocaleString('en-GB')}. You may claim the £1,000 trading allowance instead of actual expenses if that is more beneficial — confirm with your accountant.`,
      severity: 'info',
      ruleId: config.tradingAllowance.ruleId,
      source: config.tradingAllowance.source,
    })
  }

  const mtd = buildMtdReadiness(ctx.qualifyingIncome, config)
  if (mtd.nextStartDate) {
    warnings.push({
      id: 'mtd-start',
      title: 'Making Tax Digital for Income Tax',
      detail: mtd.summary,
      severity: 'watch',
      ruleId: mtd.ruleId,
      source: mtd.source,
    })
  }

  return warnings
}

export function buildMtdReadiness(
  qualifyingIncome: number,
  config: TaxYearConfig,
): MtdReadiness {
  const sorted = [...config.mtdThresholds].sort(
    (a, b) => b.qualifyingIncomeOver.value - a.qualifyingIncomeOver.value,
  )

  const match = sorted.find((t) => qualifyingIncome > t.qualifyingIncomeOver.value)

  const requirements = [
    'Register for Self Assessment and keep digital records of self-employment income and expenses.',
    'Use HMRC-compatible software to send quarterly updates.',
    'Submit an annual Self Assessment return alongside MTD updates.',
  ]

  if (!match) {
    return {
      qualifyingIncome,
      nextStartDate: null,
      referenceTaxYear: null,
      summary:
        'Qualifying turnover is below published MTD ITSA thresholds in this estimate — continue monitoring each tax year.',
      requirements,
      ruleId: config.mtdThresholds[0].qualifyingIncomeOver.ruleId,
      source: config.mtdThresholds[0].qualifyingIncomeOver.source,
    }
  }

  const formattedDate = new Date(match.startDate.value).toLocaleDateString(
    'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric' },
  )

  return {
    qualifyingIncome,
    nextStartDate: match.startDate.value,
    referenceTaxYear: match.referenceTaxYear,
    summary: `Estimated qualifying turnover £${qualifyingIncome.toLocaleString('en-GB')} exceeds £${match.qualifyingIncomeOver.value.toLocaleString('en-GB')} (based on ${match.referenceTaxYear} rules) — MTD for Income Tax may start ${formattedDate}.`,
    requirements,
    ruleId: match.startDate.ruleId,
    source: match.startDate.source,
  }
}