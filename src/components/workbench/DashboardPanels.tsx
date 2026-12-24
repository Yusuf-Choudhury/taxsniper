import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import {
  buildThresholdRadar,
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
  taxBreakdownSlices,
} from '../../utils/metrics'
import {
  formatGBP,
  formatEstimatedValueRange,
  formatOpportunityRange,
  DISCLAIMER,
} from '../../utils/format'
import { buildPlainTextSummary } from '../AccountantPack'
import { EvalsSafetyPanel } from './EvalsSafetyPanel'
import { ConfidencePill, GovChip, type WorkbenchTab } from './shared'

interface DashboardPanelsProps {
  tab: WorkbenchTab
  input: TaxPositionInput
  analysis: AnalysisBundle
  onInspectRedTeam?: (description: string, amount: number) => void
}

export function DashboardPanels({
  tab,
  input,
  analysis,
  onInspectRedTeam,
}: DashboardPanelsProps) {
  switch (tab) {
    case 'overview':
      return <OverviewPanel input={input} analysis={analysis} />
    case 'classifier':
      return <ClassifierPanel analysis={analysis} />
    case 'pack':
      return <PackPanel input={input} analysis={analysis} />
    case 'evals':
      return <EvalsSafetyPanel onInspectRedTeam={onInspectRedTeam} />
    case 'architecture':
      return <ArchitecturePanel />
    default:
      return null
  }
}

function OverviewPanel({
  input,
  analysis,
}: {
  input: TaxPositionInput
  analysis: AnalysisBundle
}) {
  const { result } = analysis
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  const opp = flaggedOpportunityRange(result.actions)
  const slices = taxBreakdownSlices(input, result)
  const totalBar = slices.reduce((s, x) => s + x.amount, 0) || 1
  const radar = buildThresholdRadar(input, result)

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi title="Net take-home (est.)" value={formatGBP(takeHome)} />
        <Kpi title="Total tax & loan (est.)" value={formatGBP(result.totalEstimatedDeductions)} />
        <Kpi title="Effective rate" value={`${rate}%`} />
        <Kpi
          title="Estimated opportunity"
          value={formatOpportunityRange(opp.min, opp.max)}
        />
      </div>

      <div className="workbench-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink-secondary">Tax & cashflow strip</h3>
          <span className="text-[11px] text-ink-subtle font-mono">estimated · proportional</span>
        </div>
        <div className="mt-4 h-4 rounded-md overflow-hidden flex border border-border">
          {slices.map((s) => (
            <div
              key={s.key}
              style={{ width: `${(s.amount / totalBar) * 100}%`, background: s.color }}
              className="h-full min-w-[3px]"
              title={`${s.label} ${formatGBP(s.amount)}`}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
          {slices.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm" style={{ background: s.color }} />
              {s.label}{' '}
              <span className="font-mono text-ink tabular-nums">{formatGBP(s.amount)}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="workbench-card p-5">
        <h3 className="text-sm font-semibold text-ink-secondary">HMRC threshold radar</h3>
        <p className="text-xs text-ink-subtle mt-1">
          Distance to key bands for your live inputs (estimated).
        </p>
        <ul className="mt-4 space-y-3">
          {radar.map((item) => (
            <li key={item.id}>
              <div className="flex justify-between text-xs mb-1 gap-2">
                <span className="text-ink-secondary font-medium">{item.label}</span>
                <span className="font-mono tabular-nums text-ink-muted">
                  {item.breached ? (
                    <span className="text-amber-pill">Over by {formatGBP(-item.distance)}</span>
                  ) : (
                    <span>{formatGBP(item.distance)} to threshold</span>
                  )}
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface-muted border border-border overflow-hidden">
                <div
                  className={`h-full ${item.breached ? 'bg-amber-400' : 'bg-accent'}`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-ink-subtle">{item.ruleId}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="workbench-card p-5">
        <h3 className="text-sm font-semibold text-ink-secondary">Missed-actions checklist</h3>
        <ul className="mt-4 grid md:grid-cols-2 gap-3">
          {result.actions.map((action) => (
            <li
              key={action.id}
              className="rounded-xl border border-border p-4 bg-canvas hover:shadow-card transition-shadow"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink-secondary leading-snug">
                  {action.title}
                </p>
                <ConfidencePill value={action.confidence} />
              </div>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed line-clamp-3">
                {action.summary}
              </p>
              <p className="mt-3 font-mono text-sm tabular-nums text-ink">
                {formatEstimatedValueRange(action.estimatedValueMin, action.estimatedValueMax)}
              </p>
              <GovChip
                ruleId={action.ruleId}
                title={action.source.title}
                url={action.source.url}
              />
            </li>
          ))}
        </ul>
      </div>

      {result.thresholdWarnings.length > 0 ? (
        <div className="workbench-card p-5 border-amber-200/60 bg-amber-50/30">
          <h3 className="text-sm font-semibold text-ink-secondary">Live threshold warnings</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            {result.thresholdWarnings.map((w) => (
              <li key={w.id}>
                <strong className="text-ink-secondary">{w.title}</strong> — {w.detail}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function Kpi({ title, value }: { title: string; value: string }) {
  return (
    <div className="workbench-card p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {title}
      </p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink-secondary tracking-tight">
        {value}
      </p>
    </div>
  )
}

function ClassifierPanel({ analysis }: { analysis: AnalysisBundle }) {
  return (
    <div className="workbench-card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted text-[11px] uppercase tracking-wider text-ink-subtle">
          <tr>
            <th className="text-left px-4 py-3 font-semibold">Expense</th>
            <th className="text-left px-4 py-3 font-semibold">Amount</th>
            <th className="text-left px-4 py-3 font-semibold">SLM category</th>
            <th className="text-left px-4 py-3 font-semibold">Confidence</th>
          </tr>
        </thead>
        <tbody>
          {analysis.classifiedExpenses.map((row, i) => (
            <tr key={i} className="border-t border-border">
              <td className="px-4 py-3 text-ink-secondary">{row.description}</td>
              <td className="px-4 py-3 font-mono tabular-nums">{formatGBP(row.amount)}</td>
              <td className="px-4 py-3 font-mono text-xs">{row.category}</td>
              <td className="px-4 py-3">
                <ConfidencePill value={row.allowableLikelihood} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-3 text-xs text-ink-subtle border-t border-border">
        Engine: {analysis.classifiedExpenses[0]?.engine ?? 'rules-fallback'} · hyper-specific
        expense classifier module
      </p>
    </div>
  )
}

function PackPanel({
  input,
  analysis,
}: {
  input: TaxPositionInput
  analysis: AnalysisBundle
}) {
  const { result, accountantQuestions, explainer } = analysis

  const copy = async () => {
    await navigator.clipboard.writeText(buildPlainTextSummary(input, analysis))
    alert('Summary copied')
  }

  return (
    <div className="workbench-card p-6 sm:p-8 print-surface accountant-pack" id="accountant-pack">
      <div className="flex flex-wrap gap-3 no-print mb-6">
        <button type="button" className="btn-workbench" onClick={() => window.print()}>
          Print / Save PDF
        </button>
        <button type="button" className="btn-workbench-secondary" onClick={copy}>
          Copy summary
        </button>
      </div>
      <header className="border-b border-border pb-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-subtle">Executive memo</p>
        <h2 className="mt-2 text-xl font-semibold text-ink-secondary tracking-tight">
          Accountant pack — {result.taxYear.label} (estimated)
        </h2>
        <p className="mt-2 text-sm text-ink-muted">{DISCLAIMER}</p>
      </header>
      <div className="mt-6 grid md:grid-cols-2 gap-6 text-sm">
        <table className="w-full text-left">
          <caption className="text-xs font-semibold uppercase tracking-wider text-ink-subtle mb-2 text-left">
            Inputs
          </caption>
          <tbody className="font-mono tabular-nums text-ink-secondary [&_td]:py-1">
            <tr>
              <td className="text-ink-muted pr-4">Employment</td>
              <td>{formatGBP(input.employmentIncome)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Self-employed</td>
              <td>{formatGBP(input.selfEmployedIncome)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Expenses</td>
              <td>{formatGBP(input.allowableExpenses)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Student loan</td>
              <td>{input.studentLoanPlan}</td>
            </tr>
          </tbody>
        </table>
        <table className="w-full text-left">
          <caption className="text-xs font-semibold uppercase tracking-wider text-ink-subtle mb-2 text-left">
            Estimated liabilities
          </caption>
          <tbody className="font-mono tabular-nums text-ink-secondary [&_td]:py-1">
            <tr>
              <td className="text-ink-muted pr-4">Income Tax</td>
              <td>{formatGBP(result.incomeTax)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Class 4 NIC</td>
              <td>{formatGBP(result.class4Nic)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Student loan</td>
              <td>{formatGBP(result.studentLoanRepayment)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <section className="mt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Actions</h3>
        <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-ink-secondary">
          {result.actions.map((a) => (
            <li key={a.id}>
              {a.title} [{a.confidence}]
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Evidence questions ({accountantQuestions.engine})
        </h3>
        <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-ink-muted">
          {accountantQuestions.questions.map((q) => (
            <li key={q.id}>{q.prompt}</li>
          ))}
        </ol>
      </section>
      <p className="mt-6 text-sm text-ink-muted border-t border-border pt-4">{explainer.body}</p>
    </div>
  )
}

function ArchitecturePanel() {
  return (
    <div className="workbench-card p-6 sm:p-8" id="architecture">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted font-medium">
        Pipeline
      </p>
      <h3 className="mt-2 text-xl font-semibold text-ink-deep tracking-tight display">
        Why this is engineering — not a chatbot wrapper
      </h3>
      <pre className="mt-6 text-[11px] sm:text-xs font-mono leading-relaxed overflow-x-auto text-muted bg-stone rounded-xl border border-border p-4">
{`Inputs
  ↓
Versioned GOV.UK Config (2025/26 · 2026/27)
  ↓
Deterministic Rules Engine  ←── Vitest · 57 golden & safety cases
  ↓
┌────────────────────┬────────────────────┬─────────────────────┐
│ Expense Classifier │ Evidence Questions │ Plain-English       │
│ (typed SLM + stub) │ (typed SLM + stub) │ Explainer (+ stub)  │
└────────────────────┴────────────────────┴─────────────────────┘
  ↓
Cited output · confidence · Accountant Pack (print/PDF)`}
      </pre>
      <ul className="mt-6 grid sm:grid-cols-3 gap-3 text-sm">
        {[
          ['Never LLM tax math', 'Calculators own every £ figure'],
          ['HMRC citations', 'Rule ID + URL on each action'],
          ['£0 demo guarantee', 'Rule fallback if no API key'],
        ].map(([t, b]) => (
          <li key={t} className="rounded-xl border border-border bg-stone p-4">
            <p className="font-medium text-ink">{t}</p>
            <p className="text-muted mt-1 text-xs leading-relaxed">{b}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
