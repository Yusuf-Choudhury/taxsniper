export type FlowStep = 1 | 2 | 3

const LABELS: Record<FlowStep, string> = {
  1: 'Income',
  2: 'Result',
  3: 'Share',
}

export function FlowProgress({ step }: { step: FlowStep }) {
  return (
    <nav aria-label="Progress" className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
      {([1, 2, 3] as FlowStep[]).map((n) => {
        const active = n === step
        const done = n < step
        return (
          <div key={n} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] gap-1.5 rounded-full px-3 text-[11px] sm:text-xs font-semibold tracking-tight border transition-colors ${
                active
                  ? 'bg-ink text-white border-ink'
                  : done
                    ? 'bg-volt/40 text-ink border-volt/60'
                    : 'bg-white text-ink-muted border-border'
              }`}
            >
              <span aria-hidden>{n}</span>
              <span className="hidden sm:inline">{LABELS[n]}</span>
            </span>
            {n < 3 ? (
              <span
                className={`w-6 sm:w-10 h-px shrink-0 ${done ? 'bg-ink' : 'bg-border'}`}
                aria-hidden
              />
            ) : null}
          </div>
        )
      })}
    </nav>
  )
}