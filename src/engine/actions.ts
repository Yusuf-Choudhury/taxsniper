import type { TaxYearConfig } from '../config'
import type { TaxAction, TaxPositionInput } from './types'

const pensionReliefSource = {
  title: 'Tax relief when you pay into a pension',
  url: 'https://www.gov.uk/tax-on-your-private-pension/annual-allowance',
  dateChecked: '2026-12-24',
}

const isaSourceFromConfig = (config: TaxYearConfig) =>
  config.isaAnnualAllowance.source

export function buildMissedActions(
  input: TaxPositionInput,
  config: TaxYearConfig,
  ctx: {
    adjustedNetIncome: number
    tradingProfit: number
    taxableIncome: number
    incomeTax: number
  },
): TaxAction[] {
  const actions: TaxAction[] = []
  const basicTop = config.personalAllowance.value + config.basicRateBandWidth.value

  if (input.pensionContributions === 0 && ctx.adjustedNetIncome > 20_000) {
    const marginalRate =
      ctx.adjustedNetIncome > basicTop
        ? config.higherRatePercent.value
        : config.basicRatePercent.value
    const suggested = Math.min(4_000, Math.max(1_000, ctx.tradingProfit * 0.1))
    const relief = (suggested * marginalRate) / 100
    actions.push({
      id: 'pension-contribution',
      ruleId: 'action-pension-relief',
      title: 'Personal pension contributions (estimated relief)',
      summary:
        'No pension contributions entered. Tax relief on personal pensions can reduce your Income Tax bill — higher-rate relief may need claiming through Self Assessment.',
      estimatedValueMin: Math.round(relief * 0.8),
      estimatedValueMax: Math.round(relief * 1.2),
      confidence: ctx.adjustedNetIncome > basicTop ? 'needs-accountant' : 'medium',
      source: pensionReliefSource,
      discussWithAccountant: true,
    })
  }

  if (input.isaContributions < config.isaAnnualAllowance.value && ctx.adjustedNetIncome > 15_000) {
    const headroom = config.isaAnnualAllowance.value - input.isaContributions
    actions.push({
      id: 'isa-allowance',
      ruleId: config.isaAnnualAllowance.ruleId,
      title: 'ISA allowance headroom',
      summary: `You have an estimated £${headroom.toLocaleString('en-GB')} of annual ISA subscription room remaining. ISAs shelter savings interest and investment gains from tax.`,
      estimatedValueMin: 0,
      estimatedValueMax: Math.min(500, headroom * 0.05),
      confidence: 'medium',
      source: isaSourceFromConfig(config),
      discussWithAccountant: false,
    })
  }

  if (input.allowableExpenses < input.selfEmployedIncome * 0.05 && input.selfEmployedIncome > 5_000) {
    actions.push({
      id: 'expense-review',
      ruleId: config.tradingAllowance.ruleId,
      title: 'Review allowable business expenses',
      summary:
        'Allowable expenses look low relative to turnover. Sole traders can deduct expenses wholly and exclusively for trade — missing receipts reduces relief.',
      estimatedValueMin: 200,
      estimatedValueMax: 1_500,
      confidence: 'medium',
      source: config.tradingAllowance.source,
      discussWithAccountant: true,
    })
  }

  if (ctx.adjustedNetIncome > basicTop - 2_000 && ctx.adjustedNetIncome < basicTop + 8_000) {
    actions.push({
      id: 'higher-rate-timing',
      ruleId: config.basicRateBandWidth.ruleId,
      title: 'Higher-rate timing and income smoothing',
      summary:
        'You are near the higher-rate threshold. Bringing forward pension contributions or timing invoices may keep more income in the basic-rate band — needs professional judgement.',
      estimatedValueMin: 400,
      estimatedValueMax: 2_500,
      confidence: 'needs-accountant',
      source: config.basicRateBandWidth.source,
      discussWithAccountant: true,
    })
  }

  if (
    input.studentLoanPlan === 'plan2' &&
    ctx.adjustedNetIncome > 28_470 &&
    input.pensionContributions === 0
  ) {
    actions.push({
      id: 'student-loan-pension-interaction',
      ruleId: 'action-sl-pension-interaction',
      title: 'Student loan repayments and pension contributions',
      summary:
        'Pension contributions can reduce adjusted net income for some reliefs, but student loan repayments are usually based on gross income above the plan threshold — confirm interaction with your accountant.',
      estimatedValueMin: 0,
      estimatedValueMax: 600,
      confidence: 'needs-accountant',
      source: config.studentLoans.find((p) => p.plan === 'plan2')!.annualThreshold
        .source,
      discussWithAccountant: true,
    })
  }

  return actions
}