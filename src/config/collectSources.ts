import type { GovSource, SourcedValue, TaxYearConfig } from './types'
import { TAX_YEARS } from './index'
import type { TaxPositionInput } from '../engine/types'
import { calculateTaxPosition } from '../engine/calculator'

export interface CitedRule {
  ruleId: string
  source: GovSource
}

function pushRule(out: CitedRule[], seen: Set<string>, entry: SourcedValue<number | string> | undefined) {
  if (!entry?.ruleId || !entry.source) return
  if (seen.has(entry.ruleId)) return
  seen.add(entry.ruleId)
  out.push({ ruleId: entry.ruleId, source: entry.source })
}

const SOURCED_SCALAR_KEYS: Array<keyof TaxYearConfig> = [
  'personalAllowance',
  'personalAllowanceTaperStart',
  'personalAllowanceZeroIncome',
  'basicRatePercent',
  'higherRatePercent',
  'additionalRatePercent',
  'basicRateBandWidth',
  'higherRateTaxableUpper',
  'class4LowerProfitsLimit',
  'class4UpperProfitsLimit',
  'class4MainRate',
  'class4UpperRate',
  'vatRegistrationThreshold',
  'tradingAllowance',
  'isaAnnualAllowance',
]

export function collectConfigRules(config: TaxYearConfig): CitedRule[] {
  const out: CitedRule[] = []
  const seen = new Set<string>()
  for (const key of SOURCED_SCALAR_KEYS) {
    pushRule(out, seen, config[key] as SourcedValue<number>)
  }
  for (const loan of config.studentLoans) {
    pushRule(out, seen, loan.annualThreshold)
    pushRule(out, seen, loan.repaymentRate)
  }
  for (const mtd of config.mtdThresholds) {
    pushRule(out, seen, mtd.qualifyingIncomeOver)
    pushRule(out, seen, mtd.startDate)
  }
  return out
}

export function collectAllTaxYearRules(): { yearId: string; rules: CitedRule[] }[] {
  return Object.values(TAX_YEARS).map((config) => ({
    yearId: config.id,
    rules: collectConfigRules(config),
  }))
}

const sampleInputForActions: TaxPositionInput = {
  taxYearId: '2025-26',
  employmentIncome: 45_000,
  selfEmployedIncome: 12_000,
  allowableExpenses: 800,
  expenseLines: [],
  pensionContributions: 0,
  isaContributions: 0,
  studentLoanPlan: 'plan2',
  vatRegistered: false,
  otherIncome: 0,
}

export function collectRuntimeActionRules(): CitedRule[] {
  const result = calculateTaxPosition(sampleInputForActions)
  const out: CitedRule[] = []
  const seen = new Set<string>()
  for (const action of result.actions) {
    if (!seen.has(action.ruleId)) {
      seen.add(action.ruleId)
      out.push({ ruleId: action.ruleId, source: action.source })
    }
  }
  for (const w of result.thresholdWarnings) {
    if (!seen.has(w.ruleId)) {
      seen.add(w.ruleId)
      out.push({ ruleId: w.ruleId, source: w.source })
    }
  }
  if (!seen.has(result.mtd.ruleId)) {
    out.push({ ruleId: result.mtd.ruleId, source: result.mtd.source })
  }
  return out
}

export function isValidGovUkCitation(
  source: GovSource,
  taxYearId: string,
): boolean {
  const url = source.url?.trim() ?? ''
  if (!url.startsWith('https://www.gov.uk/')) return false
  if (!source.title?.trim()) return false
  if (!source.dateChecked?.trim()) return false
  if (taxYearId !== '2025-26' && taxYearId !== '2026-27') return false
  return url.length > 20
}