import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { buildScenarioShareUrl } from '../../utils/scenarioShare'
import { trackEvent } from '../../utils/analytics'
import {
  buildOneLineShareSummary,
  linkedInShareUrl,
  whatsAppShareUrl,
  xShareUrl,
} from '../../utils/shareSummary'
import { copyWithToast } from '../ui/CopyToast'

interface ConsumerHandoffBarProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
}

export function ConsumerHandoffBar({ input, analysis }: ConsumerHandoffBarProps) {
  const shareUrl = buildScenarioShareUrl(input)
  const oneLine = buildOneLineShareSummary(input, analysis, shareUrl)

  const copyLink = async () => {
    trackEvent('scenario_shared', { channel: 'copy_link' })
    await copyWithToast(shareUrl, 'Scenario link copied — share with your accountant or friends.')
  }

  const copyOneLiner = async () => {
    trackEvent('scenario_shared', { channel: 'copy_summary' })
    await copyWithToast(oneLine, 'One-line summary copied.')
  }

  const printPack = () => {
    trackEvent('pack_downloaded', { channel: 'print' })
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

  const openShare = (channel: 'whatsapp' | 'x' | 'linkedin') => {
    trackEvent('scenario_shared', { channel })
    const href =
      channel === 'whatsapp'
        ? whatsAppShareUrl(oneLine)
        : channel === 'x'
          ? xShareUrl(oneLine)
          : linkedInShareUrl(shareUrl)
    window.open(href, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="workbench-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="btn-volt flex-1 sm:flex-none text-[13px] !py-3 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          onClick={printPack}
        >
          Download Accountant Pack (PDF)
        </button>
        <button
          type="button"
          className="btn-secondary flex-1 sm:flex-none text-[13px] !py-3 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          onClick={copyLink}
        >
          Copy scenario link
        </button>
        <button
          type="button"
          className="btn-secondary flex-1 sm:flex-none text-[13px] !py-3 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          onClick={copyOneLiner}
        >
          Copy 1-line summary
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="share-chip min-h-[44px] px-4" onClick={() => openShare('whatsapp')}>
          WhatsApp
        </button>
        <button type="button" className="share-chip min-h-[44px] px-4" onClick={() => openShare('x')}>
          X
        </button>
        <button type="button" className="share-chip min-h-[44px] px-4" onClick={() => openShare('linkedin')}>
          LinkedIn
        </button>
      </div>
    </div>
  )
}