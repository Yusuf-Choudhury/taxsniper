export type JurisdictionId = 'uk' | 'us' | 'ca' | 'au'

export type JurisdictionPackStatus = 'live' | 'coming-soon'

export interface TaxJurisdictionPack {
  id: JurisdictionId
  label: string
  flag: string
  authority: string
  status: JurisdictionPackStatus
  /** Live HMRC / IRS config keys when status is `live`. */
  supportedTaxYearIds?: readonly string[]
  tagline: string
}