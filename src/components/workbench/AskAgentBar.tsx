import { useState } from 'react'
import type { TaxPositionInput, TaxPositionResult } from '../../engine/types'
import {
  answerAgentQuery,
  applyAgentQueryReply,
  type AgentQueryReply,
} from '../../agent/queryRouter'
import { formatGBP } from '../../utils/format'

const QUICK_ASKS = [
  'What if I put £12,000 into my pension before 5 April?',
  'Should I switch to a Ltd company at my current profit?',
  'How much do I set aside from a £4,500 Stripe payout?',
  'When do I hit the £90k rolling VAT cliff?',
  'Show me every item in Needs Review and why you abstained',
] as const

interface AskAgentBarProps {
  input: TaxPositionInput
  result: TaxPositionResult
  onInputChange: (next: TaxPositionInput) => void
}

export function AskAgentBar({ input, result, onInputChange }: AskAgentBarProps) {
  const [query, setQuery] = useState('')
  const [reply, setReply] = useState<AgentQueryReply | null>(null)

  const runQuery = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setQuery(trimmed)
    setReply(answerAgentQuery(trimmed, input, result))
  }

  const applyReply = () => {
    if (!reply) return
    if (reply.apply) {
      onInputChange(applyAgentQueryReply(input, reply))
    }
    if (reply.scrollTo) {
      document.getElementById(reply.scrollTo)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="workbench-card p-4 sm:p-5 space-y-4" id="ask-tax-agent">
      <label className="block">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Ask TaxSniper Agent
        </span>
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <input
            className="flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm min-h-[44px] focus:border-[#E4F222] focus:ring-4 focus:ring-[#E4F222]/20 outline-none"
            placeholder="Ask in plain English — answers use deterministic HMRC maths only"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runQuery(query)
            }}
          />
          <button type="button" className="btn-volt min-h-[44px] px-5 text-sm shrink-0" onClick={() => runQuery(query)}>
            Ask
          </button>
        </div>
      </label>
      <div className="flex flex-wrap gap-2">
        {QUICK_ASKS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="rounded-full border border-border bg-canvas px-3 py-2 text-[11px] font-medium text-ink-secondary hover:border-ink/30 text-left min-h-[40px]"
            onClick={() => runQuery(chip)}
          >
            {chip}
          </button>
        ))}
      </div>
      {reply ? (
        <div className="rounded-xl border border-border bg-canvas p-4">
          <p className="text-sm font-semibold text-ink-secondary">{reply.headline}</p>
          <p className="mt-2 text-xs text-ink-muted leading-relaxed">{reply.body}</p>
          {reply.impactGbp !== undefined ? (
            <p className="mt-2 font-mono text-sm tabular-nums text-ink">
              £ impact (est.): {formatGBP(reply.impactGbp)}
            </p>
          ) : null}
          <a
            href={reply.source.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-[11px] text-ink-muted underline underline-offset-2"
          >
            {reply.source.title}
          </a>
          {reply.apply || reply.scrollTo ? (
            <button type="button" className="mt-3 btn-volt text-[12px] !py-2 min-h-[40px]" onClick={applyReply}>
              Apply to my tax plan
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}