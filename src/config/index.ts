import type { TaxYearConfig } from './types'
import { taxYear202526 } from './years/2025-26'
import { taxYear202627 } from './years/2026-27'

export * from './types'

export const TAX_YEARS: Record<TaxYearConfig['id'], TaxYearConfig> = {
  '2025-26': taxYear202526,
  '2026-27': taxYear202627,
}

export const DEFAULT_TAX_YEAR_ID: TaxYearConfig['id'] = '2025-26'

export function getTaxYear(id: TaxYearConfig['id'] = DEFAULT_TAX_YEAR_ID): TaxYearConfig {
  return TAX_YEARS[id]
}