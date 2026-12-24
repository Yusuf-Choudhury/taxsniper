export const DATE_CHECKED = '2026-12-24' as const

export interface GovSource {
  title: string
  url: string
  dateChecked: string
}

export interface SourcedValue<T extends number | string> {
  value: T
  ruleId: string
  source: GovSource
}

export type StudentLoanPlan =
  | 'none'
  | 'plan1'
  | 'plan2'
  | 'plan4'
  | 'plan5'
  | 'postgraduate'

export interface StudentLoanPlanConfig {
  plan: StudentLoanPlan
  annualThreshold: SourcedValue<number>
  repaymentRate: SourcedValue<number>
}

export interface MtdThreshold {
  qualifyingIncomeOver: SourcedValue<number>
  startDate: SourcedValue<string>
  referenceTaxYear: string
}

export interface TaxYearConfig {
  id: '2025-26' | '2026-27'
  label: string
  region: 'england-wales-ni'
  personalAllowance: SourcedValue<number>
  personalAllowanceTaperStart: SourcedValue<number>
  personalAllowanceZeroIncome: SourcedValue<number>
  basicRatePercent: SourcedValue<number>
  higherRatePercent: SourcedValue<number>
  additionalRatePercent: SourcedValue<number>
  basicRateBandWidth: SourcedValue<number>
  higherRateTaxableUpper: SourcedValue<number>
  class4LowerProfitsLimit: SourcedValue<number>
  class4UpperProfitsLimit: SourcedValue<number>
  class4MainRate: SourcedValue<number>
  class4UpperRate: SourcedValue<number>
  vatRegistrationThreshold: SourcedValue<number>
  tradingAllowance: SourcedValue<number>
  isaAnnualAllowance: SourcedValue<number>
  studentLoans: StudentLoanPlanConfig[]
  mtdThresholds: MtdThreshold[]
}