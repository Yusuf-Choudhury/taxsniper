export type LedgerPlatform =
  | 'stripe'
  | 'shopify'
  | 'amazon'
  | 'ebay'
  | 'stan'
  | 'bank'
  | 'generic'

export type LedgerLineKind =
  | 'gross_revenue'
  | 'platform_fee'
  | 'refund'
  | 'fx_fee'
  | 'expense'
  | 'payout'
  | 'unknown'

/** HMRC Self Assessment box hint — deterministic mapping only. */
export type Sa103Category =
  | 'turnover'
  | 'cost-of-goods'
  | 'car-van-travel'
  | 'wages-staff'
  | 'rent-rates'
  | 'repairs'
  | 'phone-office'
  | 'advertising'
  | 'interest'
  | 'bank-charges'
  | 'professional-fees'
  | 'other-expenses'
  | 'needs-review'

export interface UnifiedLedgerLine {
  id: string
  date: string
  platform: LedgerPlatform
  kind: LedgerLineKind
  description: string
  /** Magnitude in GBP (always >= 0); direction encoded in `kind`. */
  amount: number
  sa103: Sa103Category
  confidenceScore: number
  abstain: boolean
}

export interface PlatformProfitBreakdown {
  platform: LedgerPlatform
  label: string
  grossRevenue: number
  platformFees: number
  refunds: number
  fxFees: number
  expenses: number
  netProfit: number
}

export interface LedgerIngestResult {
  platform: LedgerPlatform | 'unknown'
  lines: UnifiedLedgerLine[]
  errors: string[]
  skippedLines: number
}