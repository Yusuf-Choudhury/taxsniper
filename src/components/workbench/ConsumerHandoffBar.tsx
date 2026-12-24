import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { formatGBP } from '../../utils/format'
import { effectiveTaxRate, estimatedTakeHome } from '../../utils/metrics'
import { buildScenarioShareUrl } from '../../utils/scenarioShare'
import { trackFunnelEvent } from '../../utils/funnel'

interface ConsumerHandoffBarProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
}

export function ConsumerHandoffBar({ input, analysis }: ConsumerHandoffBarProps) {
  const copyLink = async () => {
    trackFunnelEvent('scenario_shared')
    await navigator.clipboard.writeText(buildScenarioShareUrl(input))
    alert('Scenario link copied')
  }

  const copyOneLiner = async () => {
    const { result } = analysis
    const takeHome = estimatedTakeHome(input, result)
    const rate = effectiveTaxRate(input, result)
    const line = `TaxSniper ${result.taxYear.label} (est.): take-home ${formatGBP(takeHome)}, effective rate ${rate}%. ${buildScenarioShareUrl(input)}`
    await navigator.clipboard.writeText(line)
    alert('One-line summary copied')
  }

  const printPack = () => {
    trackFunnelEvent('pack_printed')
    const pack = document.getElementById('accountant-pack-print')
    if (pack) {
      pack.classList.remove('hidden')
      requestAnimationFrame(() => {
        setTimeout(() => {
          window.print()
          pack.classList.add('hidden')
        }, 80)
      })
    } else {
      window.print()
    }
  }

  return (
    <div className="workbench-card p-4 sm:p-5 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
      <button type="button" className="btn-volt flex-1 sm:flex-none text-[13px] !py-3" onClick={printPack}>
        Download Accountant Pack (PDF)
      </button>
      <button type="button" className="btn-secondary flex-1 sm:flex-none text-[13px] !py-3" onClick={copyLink}>
        Copy shareable link
      </button>
      <button type="button" className="btn-secondary flex-1 sm:flex-none text-[13px] !py-3" onClick={copyOneLiner}>
        Copy 1-line summary
      </button>
    </div>
  )
}