import type { GovSource, StudentLoanPlan, TaxYearConfig } from '../config'

export type Confidence = 'high' | 'medium' | 'needs-accountant'

export interface ExpenseLine {
  id: string
  description: string
  amount: number
  platform?: string
  evidenceNote?: string
  userApproved?: boolean
  sa103Category?: string
}

export interface TaxPositionInput {
  taxYearId: TaxYearConfig['id']
  employmentIncome: number
  selfEmployedIncome: number
  allowableExpenses: number
  expenseLines: ExpenseLine[]
  /** Unified ledger from CSV ingestion (client-side only). */
  ledgerLines?: import('../ledger/types').UnifiedLedgerLine[]
  pensionContributions: number
  isaContributions: number
  studentLoanPlan: StudentLoanPlan
  vatRegistered: boolean
  otherIncome: number
}

export interface TaxBandBreakdown {
  label: string
  taxableAmount: number
  ratePercent: number
  tax: number
}

export interface ThresholdWarning {
  id: string
  title: string
  detail: string
  severity: 'info' | 'watch' | 'urgent'
  ruleId: string
  source: GovSource
}

export interface TaxAction {
  id: string
  ruleId: string
  title: string
  summary: string
  estimatedValueMin: number
  estimatedValueMax: number
  confidence: Confidence
  source: GovSource
  discussWithAccountant: boolean
}

export interface MtdReadiness {
  qualifyingIncome: number
  nextStartDate: string | null
  referenceTaxYear: string | null
  summary: string
  requirements: string[]
  ruleId: string
  source: GovSource
}

export interface TaxPositionResult {
  taxYear: TaxYearConfig
  tradingProfit: number
  adjustedNetIncome: number
  personalAllowanceUsed: number
  taxableIncome: number
  incomeTax: number
  incomeTaxBands: TaxBandBreakdown[]
  class4Nic: number
  studentLoanRepayment: number
  totalEstimatedDeductions: number
  thresholdWarnings: ThresholdWarning[]
  actions: TaxAction[]
  mtd: MtdReadiness
}