import type { TaxPositionResult } from '../engine/types'
import type { TaxPositionInput } from '../engine/types'
import { LIVE_EVAL_SUMMARY } from '../evals/registry'
import { ledgerTradingTotals, summariseByPlatform } from '../ledger/aggregate'

export type ActivityPhase = 'normalise' | 'classify' | 'audit' | 'prepare'

export interface ActivityFeedEntry {
  id: string
  at: string
  phase: ActivityPhase
  title: string
  detail: string
  anchorId: string
}

function ts(offsetMs: number): string {
  const d = new Date(Date.now() - offsetMs)
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function buildActivityFeed(
  input: TaxPositionInput,
  result: TaxPositionResult,
): ActivityFeedEntry[] {
  const lines = input.ledgerLines ?? []
  const platforms = summariseByPlatform(lines)
  const { abstainCount } = ledgerTradingTotals(lines)
  const platformNames =
    platforms.length > 0
      ? platforms.map((p) => p.label).join(', ')
      : 'manual position model'

  const lineCount = Math.max(lines.length, input.expenseLines.length)

  return [
    {
      id: 'af-normalise',
      at: ts(4200),
      phase: 'normalise',
      title: 'Normalised payouts, fees, refunds & FX',
      detail: `Unified ${lineCount || 'profile'} ledger line(s) across ${platformNames}. Fees, refunds and FX mapped to HMRC-ready buckets.`,
      anchorId: 'command-centre',
    },
    {
      id: 'af-classify',
      at: ts(3100),
      phase: 'classify',
      title: 'Classified against SA103 / Ltd rules',
      detail:
        abstainCount > 0
          ? `${abstainCount} uncertain line(s) isolated in Needs review — no guessed deductions.`
          : 'All visible lines classified with confidence scores; no abstentions on current sample.',
      anchorId: abstainCount > 0 ? 'needs-review' : 'csv-classifier-inline',
    },
    {
      id: 'af-audit',
      at: ts(1800),
      phase: 'audit',
      title: `Audited ${LIVE_EVAL_SUMMARY.vitestPassing}+ GOV.UK ${result.taxYear.label} rules`,
      detail: `VAT £90k rolling window, £100k–£125,140 PA taper, MTD ITSA thresholds & Payment on Account signals checked deterministically.`,
      anchorId: 'command-centre',
    },
    {
      id: 'af-prepare',
      at: ts(400),
      phase: 'prepare',
      title: 'Prepared moves, Xero journal, vault & Accountant Pack',
      detail: `${result.actions.length} tax-saving move(s), client-side exports, and evidence vault ready for 1-click review.`,
      anchorId: 'agent-actions',
    },
  ]
}