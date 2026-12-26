const steps = [
  {
    n: '01',
    title: 'Enter or load a live UK position',
    body: 'Your agent ingests Stripe/Shopify/bank CSVs or loads synthetic UK personas — then runs classify, audit, and prepare autonomously.',
    kind: 'inputs' as const,
  },
  {
    n: '02',
    title: 'Deterministic HMRC scan + threshold radar',
    body: 'Zero hallucination math from cited GOV.UK config — PA taper, £50k band, VAT £90k, MTD dates.',
    kind: 'radar' as const,
  },
  {
    n: '03',
    title: 'Export your cited Accountant Pack',
    body: 'Print/PDF memo, GOV.UK source chips, and scenario link — evidence your accountant can sign off.',
    kind: 'pack' as const,
  },
]

function StepVisual({ kind }: { kind: (typeof steps)[number]['kind'] }) {
  if (kind === 'inputs') {
    return (
      <div className="mt-4 rounded-xl border border-border bg-canvas p-3 font-mono text-[10px] text-ink-muted tabular-nums leading-relaxed min-w-0">
        <div className="flex justify-between gap-2">
          <span>Employment</span>
          <span>£38,000</span>
        </div>
        <div className="flex justify-between gap-2 mt-1">
          <span>Self-employed</span>
          <span>£18,000</span>
        </div>
        <span className="mt-2 inline-flex text-[9px] font-semibold uppercase tracking-wider text-ink-secondary bg-accent/30 border border-accent/50 rounded-full px-2 py-0.5">
          Live sample ready
        </span>
      </div>
    )
  }
  if (kind === 'radar') {
    return (
      <div className="mt-4 space-y-2 min-w-0">
        <div className="h-2 rounded-full bg-surface-muted border border-border overflow-hidden">
          <div className="h-full w-[72%] bg-accent" />
        </div>
        <p className="text-[10px] text-ink-subtle font-medium">Higher-rate proximity · cited</p>
        <div className="h-2 rounded-full bg-surface-muted border border-border overflow-hidden">
          <div className="h-full w-[45%] bg-amber-400" />
        </div>
        <p className="text-[10px] text-ink-subtle font-medium">VAT £90k radar</p>
      </div>
    )
  }
  return (
    <div className="mt-4 rounded-xl border border-border bg-white p-3 shadow-card min-w-0">
      <p className="text-[10px] uppercase tracking-wider text-ink-subtle font-semibold">
        Accountant pack
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {['Cited actions', 'Print PDF', 'Share link'].map((chip) => (
          <span
            key={chip}
            className="text-[9px] font-medium px-2 py-0.5 rounded-full border border-border text-ink-muted"
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}

export function ProductFlowSection() {
  return (
    <section id="how-it-works" className="bg-canvas border-b border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-12 lg:py-14">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted font-medium">
          Product flow
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-tight text-ink-deep display max-w-3xl">
          How TaxSniper works in under 2 minutes
        </h2>
        <p className="mt-3 text-sm text-muted max-w-2xl leading-relaxed">
          No chatbot guesswork — a cited checklist built for UK freelancers and side-income filers.
        </p>

        <div className="mt-10 grid md:grid-cols-3 gap-4 lg:gap-6">
          {steps.map((step) => (
            <article key={step.n} className="workbench-card p-5 min-w-0 flex flex-col">
              <p className="font-mono text-sm font-semibold text-accent tabular-nums">{step.n}</p>
              <h3 className="mt-2 text-base font-semibold text-ink-secondary tracking-tight leading-snug">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed flex-1">{step.body}</p>
              <StepVisual kind={step.kind} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}