import type { TaxAction, TaxPositionInput, TaxPositionResult } from '../engine/types'
export interface TaxSlice {
  key: string
  label: string
  amount: number
  color: string
}

export interface ThresholdRadarItem {
  id: string
  label: string
  threshold: number
  current: number
  distance: number
  pct: number
  breached: boolean
  ruleId: string
}

export function grossTaxableIncome(
  input: TaxPositionInput,
  result: TaxPositionResult,
): number {
  return input.employmentIncome + result.tradingProfit + input.otherIncome
}

export function totalGrossInflow(input: TaxPositionInput): number {
  return input.employmentIncome + input.selfEmployedIncome + input.otherIncome
}

export function estimatedTakeHome(
  input: TaxPositionInput,
  result: TaxPositionResult,
): number {
  const inflow = totalGrossInflow(input)
  return Math.max(0, inflow - result.totalEstimatedDeductions)
}

export function effectiveTaxRate(
  input: TaxPositionInput,
  result: TaxPositionResult,
): number {
  const base = totalGrossInflow(input)
  if (base <= 0) return 0
  return Math.round((result.totalEstimatedDeductions / base) * 1000) / 10
}

export function flaggedOpportunityRange(actions: TaxAction[]): {
  min: number
  max: number
} {
  if (!actions.length) return { min: 0, max: 0 }
  return {
    min: actions.reduce((s, a) => s + a.estimatedValueMin, 0),
    max: actions.reduce((s, a) => s + a.estimatedValueMax, 0),
  }
}

export function taxBreakdownSlices(
  input: TaxPositionInput,
  result: TaxPositionResult,
): TaxSlice[] {
  const takeHome = estimatedTakeHome(input, result)
  return [
    { key: 'takehome', label: 'Take-home (est.)', amount: takeHome, color: '#E4F222' },
    {
      key: 'it',
      label: 'Income Tax',
      amount: result.incomeTax,
      color: '#6B8F84',
    },
    {
      key: 'c4',
      label: 'Class 4 NIC',
      amount: result.class4Nic,
      color: '#4F6B62',
    },
    {
      key: 'sl',
      label: 'Student loan',
      amount: result.studentLoanRepayment,
      color: '#3A4F49',
    },
  ].filter((s) => s.amount > 0)
}

export function buildThresholdRadar(
  input: TaxPositionInput,
  result: TaxPositionResult,
): ThresholdRadarItem[] {
  const config = result.taxYear
  const adjusted = result.adjustedNetIncome
  const turnover = input.selfEmployedIncome

  const items: Omit<ThresholdRadarItem, 'distance' | 'pct' | 'breached'>[] = [
    {
      id: 'higher-rate',
      label: 'Higher rate entry',
      threshold:
        config.personalAllowance.value + config.basicRateBandWidth.value,
      current: adjusted,
      ruleId: config.basicRateBandWidth.ruleId,
    },
    {
      id: 'vat',
      label: 'VAT registration turnover',
      threshold: config.vatRegistrationThreshold.value,
      current: turnover,
      ruleId: config.vatRegistrationThreshold.ruleId,
    },
    {
      id: 'pa-taper',
      label: 'Personal Allowance taper',
      threshold: config.personalAllowanceTaperStart.value,
      current: adjusted,
      ruleId: config.personalAllowanceTaperStart.ruleId,
    },
  ]

  for (const mtd of config.mtdThresholds) {
    items.push({
      id: `mtd-${mtd.qualifyingIncomeOver.value}`,
      label: `MTD ITSA (${mtd.referenceTaxYear} >£${(mtd.qualifyingIncomeOver.value / 1000).toFixed(0)}k)`,
      threshold: mtd.qualifyingIncomeOver.value,
      current: turnover,
      ruleId: mtd.qualifyingIncomeOver.ruleId,
    })
  }

  return items.map((item) => {
    const distance = item.threshold - item.current
    const breached = item.current > item.threshold
    const pct = Math.min(100, Math.max(0, (item.current / item.threshold) * 100))
    return { ...item, distance, pct, breached }
  })
}

export function heroActionChips(result: TaxPositionResult): Array<{
  id: string
  label: string
  confidence: string
  tab?: string
}> {
  const chips: Array<{ id: string; label: string; confidence: string; tab?: string }> =
    []

  const pension = result.actions.find((a) => a.id === 'pension-contribution')
  if (pension) {
    chips.push({
      id: pension.id,
      label: 'Pension relief',
      confidence: pension.confidence === 'high' ? 'High' : 'Medium',
    })
  }

  const isa = result.actions.find((a) => a.id === 'isa-allowance')
  if (isa) {
    chips.push({
      id: isa.id,
      label: 'ISA headroom',
      confidence: 'Medium',
    })
  }

  if (result.mtd.nextStartDate) {
    const d = new Date(result.mtd.nextStartDate)
    const label = d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
    chips.push({
      id: 'mtd',
      label: `MTD ITSA · ${label}`,
      confidence: 'Watch',
    })
  }

  for (const action of result.actions) {
    if (chips.length >= 3) break
    if (chips.some((c) => c.id === action.id)) continue
    chips.push({
      id: action.id,
      label: action.title.split('(')[0].trim().slice(0, 28),
      confidence:
        action.confidence === 'needs-accountant' ? 'Accountant' : 'Medium',
    })
  }

  return chips.slice(0, 3)
}

export function hasAnalyzableIncome(input: TaxPositionInput): boolean {
  return input.employmentIncome > 0 || input.selfEmployedIncome > 0
}

export function cloneInput(input: TaxPositionInput): TaxPositionInput {
  return {
    ...input,
    expenseLines: input.expenseLines.map((l) => ({ ...l })),
    ledgerLines: input.ledgerLines?.map((l) => ({ ...l })),
  }
}