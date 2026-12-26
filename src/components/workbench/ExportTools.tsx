import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { computeTaxReserve } from '../../engine/taxReserve'
import {
  buildMonthlyTaxBrief,
  buildSa103Csv,
  buildXeroCsv,
  downloadTextFile,
} from '../../utils/exports'
import { trackEvent } from '../../utils/analytics'

interface ExportToolsProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
}

export function ExportTools({ input, analysis }: ExportToolsProps) {
  const reserve = computeTaxReserve(input, analysis.result)
  const lines = input.ledgerLines ?? []

  return (
    <div className="workbench-card p-4 sm:p-5 space-y-3">
      <h3 className="text-sm font-semibold text-ink-secondary">Exports</h3>
      <p className="text-xs text-ink-muted">Working CSV downloads — generated in your browser.</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-secondary text-[12px] !py-2.5 min-h-[44px]"
          onClick={() => {
            trackEvent('export_xero', {})
            downloadTextFile('taxsniper-xero.csv', buildXeroCsv(lines))
          }}
        >
          Xero CSV
        </button>
        <button
          type="button"
          className="btn-secondary text-[12px] !py-2.5 min-h-[44px]"
          onClick={() => {
            trackEvent('export_sa103', {})
            downloadTextFile('taxsniper-sa103.csv', buildSa103Csv(input, analysis.result))
          }}
        >
          SA103 summary CSV
        </button>
        <button
          type="button"
          className="btn-secondary text-[12px] !py-2.5 min-h-[44px]"
          onClick={() => {
            const brief = buildMonthlyTaxBrief(
              input,
              analysis.result,
              reserve.combinedReservePct,
            )
            trackEvent('export_brief', {})
            downloadTextFile('taxsniper-monthly-brief.txt', brief, 'text/plain')
          }}
        >
          Monthly tax brief
        </button>
      </div>
    </div>
  )
}