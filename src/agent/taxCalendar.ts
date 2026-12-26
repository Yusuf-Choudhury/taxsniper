import type { TaxPositionInput, TaxPositionResult } from '../engine/types'
import { buildSa103Csv, buildXeroCsv } from '../utils/exports'

export type CalendarItemStatus = 'prepared' | 'in-progress' | 'upcoming'

export interface TaxCalendarItem {
  id: string
  dateLabel: string
  title: string
  detail: string
  status: CalendarItemStatus
  exportAction?: 'sa103' | 'xero' | 'accountant-pack'
}

export function buildTaxCalendarQueue(
  input: TaxPositionInput,
  result: TaxPositionResult,
): TaxCalendarItem[] {
  const hasLedger = (input.ledgerLines?.length ?? 0) > 0
  const xeroReady = hasLedger && buildXeroCsv(input.ledgerLines!).length > 20
  const sa103Ready = buildSa103Csv(input, result).includes('Trading turnover')

  return [
    {
      id: 'year-end',
      dateLabel: '5 Apr 2026',
      title: 'Tax year end',
      detail: 'Agent aligned figures to 2025/26 config; pension & ISA moves flagged before cutoff.',
      status: 'in-progress',
    },
    {
      id: 'sa-jan',
      dateLabel: '31 Jan 2027',
      title: 'Self Assessment & Payment on Account',
      detail: 'SA103 summary CSV prepared from live position (estimated).',
      status: sa103Ready ? 'prepared' : 'upcoming',
      exportAction: 'sa103',
    },
    {
      id: 'mtd',
      dateLabel: result.mtd.nextStartDate
        ? new Date(result.mtd.nextStartDate).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : 'MTD queue',
      title: 'MTD for ITSA',
      detail: result.mtd.summary,
      status: result.mtd.nextStartDate ? 'upcoming' : 'prepared',
    },
    {
      id: 'xero',
      dateLabel: '1st monthly',
      title: 'Xero journal draft',
      detail: xeroReady
        ? 'Ledger normalised to Xero-ready CSV in browser.'
        : 'Import platform CSV to generate journals.',
      status: xeroReady ? 'prepared' : 'upcoming',
      exportAction: 'xero',
    },
    {
      id: 'pack',
      dateLabel: 'On demand',
      title: 'Accountant Pack PDF',
      detail: 'Executive memo, actions, and evidence questions ready to print.',
      status: 'prepared',
      exportAction: 'accountant-pack',
    },
  ]
}