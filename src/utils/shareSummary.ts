import type { AnalysisBundle } from '../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../engine/types'
import { formatGBP } from './format'
import { effectiveTaxRate, estimatedTakeHome } from './metrics'
import { buildScenarioShareUrl } from './scenarioShare'

export const PUBLIC_SITE_ORIGIN = 'https://yusuf-choudhury.github.io/taxsniper/'

export function buildOneLineShareSummary(
  input: TaxPositionInput,
  analysis: AnalysisBundle,
  shareUrl?: string,
): string {
  const { result } = analysis
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  const url = shareUrl ?? buildScenarioShareUrl(input)
  return `Your tax, sniped — ${result.taxYear.label} (est.): take-home ${formatGBP(takeHome)}, effective rate ${rate}%. ${url}`
}

export function whatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export function xShareUrl(text: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
}

export function linkedInShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
}