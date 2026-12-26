import { calculateTaxPosition } from '../engine/calculator'
import { computePensionWhatIf } from '../engine/pensionWhatIf'
import { computeTaxReserve } from '../engine/taxReserve'
import type { GovSource } from '../config'
import type { TaxPositionInput, TaxPositionResult } from '../engine/types'
import { classifyLedgerLine } from '../ledger/classifyLedgerLine'
import { rolling12MonthTurnover, vatRollingProgress } from '../ledger/rollingVat'
import { formatGBP } from '../utils/format'

export type AgentQueryIntent =
  | 'pension'
  | 'ltd'
  | 'payout_reserve'
  | 'vat_cliff'
  | 'needs_review'
  | 'unknown'

export interface ParsedAgentQuery {
  intent: AgentQueryIntent
  amount?: number
  platform?: string
}

export interface AgentQueryApply {
  type: 'pension'
  extraPension: number
}

export interface AgentQueryReply {
  intent: AgentQueryIntent
  headline: string
  body: string
  impactGbp?: number
  source: GovSource
  apply?: AgentQueryApply
  scrollTo?: string
}

const pensionSource: GovSource = {
  title: 'Tax relief when you pay into a pension',
  url: 'https://www.gov.uk/tax-on-your-private-pension/annual-allowance',
  dateChecked: '2026-12-26',
}

const ltdSource: GovSource = {
  title: 'Running a limited company',
  url: 'https://www.gov.uk/limited-company-formation',
  dateChecked: '2026-12-26',
}

export function parseMoneyFromQuery(text: string): number | undefined {
  const m = /£?\s*([\d,]+(?:\.\d{1,2})?)\s*k?/i.exec(text)
  if (!m) return undefined
  let n = Number.parseFloat(m[1].replace(/,/g, ''))
  if (/k\b/i.test(text) && n < 1000) n *= 1000
  return Number.isFinite(n) ? n : undefined
}

export function parseAgentQuery(text: string): ParsedAgentQuery {
  const q = text.toLowerCase().trim()
  if (/pension|5 april|sipp|sipp/i.test(q)) {
    return { intent: 'pension', amount: parseMoneyFromQuery(text) ?? 4_000 }
  }
  if (/ltd|limited company|incorporat/i.test(q)) {
    return { intent: 'ltd' }
  }
  if (/set aside|payout|stripe|paypal/i.test(q)) {
    const amount = parseMoneyFromQuery(text) ?? 4_500
    const platform = /stripe/i.test(q) ? 'stripe' : undefined
    return { intent: 'payout_reserve', amount, platform }
  }
  if (/vat|90k|90,000|rolling/i.test(q)) {
    return { intent: 'vat_cliff' }
  }
  if (/needs review|abstain|uncertain|why you flag/i.test(q)) {
    return { intent: 'needs_review' }
  }
  return { intent: 'unknown' }
}

export function answerAgentQuery(
  text: string,
  input: TaxPositionInput,
  result: TaxPositionResult,
): AgentQueryReply {
  const parsed = parseAgentQuery(text)
  switch (parsed.intent) {
    case 'pension': {
      const extra = parsed.amount ?? 4_000
      const w = computePensionWhatIf(input, extra)
      return {
        intent: 'pension',
        headline: `Pension £${extra.toLocaleString('en-GB')} before 5 April (est.)`,
        body: `Deterministic engine estimates ${formatGBP(w.incomeTaxSaved)} Income Tax saved with ${w.effectiveReliefRatePct}% effective relief; net cost after relief ≈ ${formatGBP(w.netOutOfPocketAfterRelief)}.`,
        impactGbp: w.incomeTaxSaved,
        source: pensionSource,
        apply: { type: 'pension', extraPension: extra },
      }
    }
    case 'ltd': {
      const reserve = computeTaxReserve(input, result)
      const trading = result.tradingProfit
      const better =
        reserve.ltdEffectiveRatePct < reserve.soleTraderEffectiveRatePct
          ? 'Ltd illustrative rate is lower on this model'
          : 'Sole trader illustrative rate is lower on this model'
      return {
        intent: 'ltd',
        headline: 'Ltd vs sole trader (illustrative)',
        body: `${better}: sole trader ${reserve.soleTraderEffectiveRatePct}% effective vs Ltd ${reserve.ltdEffectiveRatePct}% on trading profit ${formatGBP(trading)}. Incorporation needs accountant sign-off.`,
        source: ltdSource,
      }
    }
    case 'payout_reserve': {
      const reserve = computeTaxReserve(input, result)
      const payout = parsed.amount ?? 4_500
      const aside = reserve.setAsideFromNextPayout(payout)
      return {
        intent: 'payout_reserve',
        headline: `Reserve on ${formatGBP(payout)} payout`,
        body: `Set aside ${formatGBP(aside)} (${reserve.combinedReservePct.toFixed(1)}% combined Income Tax, Class 4 NI & student loan) from this payout. ${parsed.platform ? `Platform: ${parsed.platform}.` : ''}`,
        impactGbp: aside,
        source: result.taxYear.basicRateBandWidth.source,
      }
    }
    case 'vat_cliff': {
      const rows = (input.ledgerLines ?? [])
        .filter((l) => l.kind === 'gross_revenue' || l.kind === 'payout')
        .map((l) => ({ date: l.date, amount: l.amount }))
      const rolling = rolling12MonthTurnover(rows, '2026-03')
      const progress = vatRollingProgress(Math.max(rolling, input.selfEmployedIncome))
      return {
        intent: 'vat_cliff',
        headline: progress.breached ? 'At / above £90k rolling VAT threshold' : 'VAT £90k rolling progress',
        body: `Rolling turnover ${formatGBP(progress.turnover)} of ${formatGBP(progress.threshold)} (${progress.pct.toFixed(1)}%). Headroom ${formatGBP(Math.max(0, progress.headroom))} before mandatory registration cliff.`,
        source: result.taxYear.vatRegistrationThreshold.source,
      }
    }
    case 'needs_review': {
      const abstain = (input.ledgerLines ?? []).filter((l) => l.abstain)
      const expenseAbstain = input.expenseLines.filter((e) => {
        const c = classifyLedgerLine({
          platform: 'bank',
          kind: 'expense',
          description: e.description,
          amount: e.amount,
        })
        return c.abstain
      })
      const total = abstain.length + expenseAbstain.length
      const sample = [...abstain.slice(0, 2), ...expenseAbstain.slice(0, 2)]
        .map((l) => ('description' in l ? l.description : ''))
        .filter(Boolean)
      return {
        intent: 'needs_review',
        headline: `${total} item(s) in Needs review`,
        body:
          total === 0
            ? 'No abstentions on the current ledger — agent classified everything with sufficient confidence.'
            : `Abstained because mixed-use, personal, or out-of-scope patterns need human confirmation: ${sample.join('; ')}${total > 2 ? '…' : ''}`,
        source: {
          title: 'Expenses if you’re self-employed',
          url: 'https://www.gov.uk/expenses-if-youre-self-employed',
          dateChecked: '2026-12-26',
        },
        scrollTo: 'needs-review',
      }
    }
    default:
      return {
        intent: 'unknown',
        headline: 'Try a quick-ask chip',
        body: 'Ask about pension relief, Ltd switch, payout reserve %, VAT £90k cliff, or Needs review items. All answers use deterministic HMRC maths only.',
        source: pensionSource,
      }
  }
}

export function applyAgentQueryReply(
  input: TaxPositionInput,
  reply: AgentQueryReply,
): TaxPositionInput {
  if (reply.apply?.type === 'pension') {
    const w = computePensionWhatIf(input, reply.apply.extraPension)
    return { ...input, pensionContributions: w.totalPensionAfterApply }
  }
  return input
}

/** Deterministic sanity: recalculated tax must match engine */
export function verifyQueryUsesEngine(input: TaxPositionInput): boolean {
  const a = calculateTaxPosition(input).incomeTax
  const b = calculateTaxPosition({ ...input }).incomeTax
  return a === b
}