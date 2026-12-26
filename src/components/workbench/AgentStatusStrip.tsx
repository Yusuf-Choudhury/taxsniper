import { HMRC_CHECKS_PASSED } from '../../evals/constants'

interface AgentStatusStripProps {
  personaLabel: string
}

export function AgentStatusStrip({ personaLabel }: AgentStatusStripProps) {
  return (
    <>
    <h2 className="sr-only">TaxSniper Agent workspace</h2>
    <div
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2.5 mb-5"
      role="status"
      aria-live="polite"
    >
      <p className="text-xs font-semibold text-ink-secondary">
        <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 mr-2 align-middle" aria-hidden />
        Agent active · {personaLabel}
      </p>
      <p className="text-[10px] font-mono text-ink-muted tabular-nums">
        {HMRC_CHECKS_PASSED}+ GOV.UK rules · deterministic · local only
      </p>
    </div>
    </>
  )
}