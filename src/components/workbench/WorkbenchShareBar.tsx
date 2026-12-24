import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { formatGBP } from '../../utils/format'
import { effectiveTaxRate, estimatedTakeHome } from '../../utils/metrics'
import { buildScenarioShareUrl } from '../../utils/scenarioShare'
import { trackFunnelEvent } from '../../utils/funnel'
import type { WorkbenchTab } from './shared'

interface WorkbenchShareBarProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onTabChange: (tab: WorkbenchTab) => void
}

function buildOneLineSummary(input: TaxPositionInput, analysis: AnalysisBundle, url: string) {
  const { result } = analysis
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  return [
    `TaxSniper ${result.taxYear.label} (est.): take-home ${formatGBP(takeHome)}, effective rate ${rate}%, tax+loan ${formatGBP(result.totalEstimatedDeductions)}.`,
    url,
  ].join(' ')
}

async function copyText(text: string, toast: string) {
  await navigator.clipboard.writeText(text)
  alert(toast)
}

export function WorkbenchShareBar({ input, analysis, onTabChange }: WorkbenchShareBarProps) {
  const copyLink = async () => {
    const url = buildScenarioShareUrl(input)
    trackFunnelEvent('scenario_shared')
    await copyText(url, 'Scenario link copied — share with your accountant or friends.')
  }

  const copyOneLiner = async () => {
    const url = buildScenarioShareUrl(input)
    const line = buildOneLineSummary(input, analysis, url)
    await copyText(line, 'One-line summary copied.')
  }

  const openPrintPack = () => {
    trackFunnelEvent('pack_printed')
    onTabChange('pack')
    requestAnimationFrame(() => {
      setTimeout(() => window.print(), 120)
    })
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2 mb-4 p-2 sm:p-2.5 rounded-xl border border-border bg-white shadow-card">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted hidden sm:inline pr-1">
        Share
      </span>
      <button type="button" className="share-chip" onClick={copyLink}>
        Copy scenario link
      </button>
      <button type="button" className="share-chip" onClick={copyOneLiner}>
        Copy 1-line summary
      </button>
      <button type="button" className="share-chip share-chip-primary" onClick={openPrintPack}>
        Print / PDF Pack
      </button>
    </div>
  )
}
