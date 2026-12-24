import type { ReactNode } from 'react'
import type { AnalysisBundle } from '../hooks/useTaxAnalysis'
import type { Confidence } from '../engine/types'
import { formatGBP, formatRange } from '../utils/format'
import { Disclaimer } from './Disclaimer'
import { SectionShell } from './SiteChrome'

interface ResultsDashboardProps {
  analysis: AnalysisBundle
}

export function ResultsDashboard({ analysis }: ResultsDashboardProps) {
  const { result, classifiedExpenses } = analysis
  return (
    <SectionShell id="results" eyebrow="Results" title="Estimated position">
      <Disclaimer className="mb-8" />
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                Tax year {result.taxYear.label}
              </p>
              <h3 className="font-display text-xl font-semibold text-ink-secondary mt-1">
                Liability summary
              </h3>
            </div>
            <span className="text-xs text-ink-muted border hairline rounded-full px-3 py-1">
              England / Wales / NI
            </span>
          </div>
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            <Stat label="Income Tax" value={formatGBP(result.incomeTax)} />
            <Stat label="Class 4 NIC" value={formatGBP(result.class4Nic)} />
            <Stat label="Student loan" value={formatGBP(result.studentLoanRepayment)} />
          </dl>
          <p className="mt-6 text-sm text-ink-muted tabular-nums border-t hairline pt-4">
            Total estimated deductions{' '}
            <span className="text-ink font-medium">
              {formatGBP(result.totalEstimatedDeductions)}
            </span>
            <span className="mx-2 text-border-strong">·</span>
            Trading profit (est.) {formatGBP(result.tradingProfit)}
          </p>
          <BreakdownTable bands={result.incomeTaxBands} />
        </Card>

        <Card className="lg:col-span-4">
          <h3 className="text-sm font-medium text-ink">MTD readiness</h3>
          <p className="mt-3 text-sm text-ink-muted leading-relaxed">{result.mtd.summary}</p>
          <ul className="mt-4 space-y-2 text-xs text-ink-muted">
            {result.mtd.requirements.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-volt">▸</span>
                {item}
              </li>
            ))}
          </ul>
          <Citation
            ruleId={result.mtd.ruleId}
            title={result.mtd.source.title}
            url={result.mtd.source.url}
          />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Threshold warnings">
          <ul className="space-y-3">
            {result.thresholdWarnings.map((w) => (
              <li
                key={w.id}
                className={`rounded-lg border p-4 text-sm ${
                  w.severity === 'urgent'
                    ? 'border-warn/30 bg-warn-soft'
                    : 'hairline bg-surface'
                }`}
              >
                <p className="font-medium text-ink-secondary">{w.title}</p>
                <p className="mt-1.5 text-ink-muted leading-relaxed">{w.detail}</p>
                <Citation
                  ruleId={w.ruleId}
                  title={w.source.title}
                  url={w.source.url}
                />
              </li>
            ))}
            {result.thresholdWarnings.length === 0 && (
              <li className="text-sm text-ink-muted">No threshold alerts for these inputs.</li>
            )}
          </ul>
        </Card>

        <Card title="Expense classifier">
          <ul className="divide-y hairline text-sm">
            {classifiedExpenses.map((row, i) => (
              <li key={i} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <span className="text-ink-secondary">
                  {row.description}{' '}
                  <span className="text-ink-muted tabular-nums">
                    ({formatGBP(row.amount)})
                  </span>
                </span>
                <span className="text-xs text-ink-muted font-mono">
                  {row.category} · {row.allowableLikelihood}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4" title="Missed-actions checklist">
        <ul className="grid gap-3 md:grid-cols-2">
          {result.actions.map((action) => (
            <li
              key={action.id}
              className="rounded-lg border hairline p-4 bg-surface hover:bg-white transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-ink-secondary text-[15px]">{action.title}</p>
                <ConfidenceBadge value={action.confidence} />
              </div>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">{action.summary}</p>
              <p className="text-sm mt-3 tabular-nums text-ink">
                {formatRange(action.estimatedValueMin, action.estimatedValueMax)}
              </p>
              {action.discussWithAccountant && (
                <p className="text-[11px] uppercase tracking-wide text-warn mt-2">
                  Discuss with accountant
                </p>
              )}
              <Citation
                ruleId={action.ruleId}
                title={action.source.title}
                url={action.source.url}
              />
            </li>
          ))}
        </ul>
      </Card>
    </SectionShell>
  )
}

function Card({
  title,
  children,
  className = '',
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`ledger-card p-5 sm:p-6 ${className}`}>
      {title ? (
        <h3 className="text-sm font-medium text-ink mb-4 tracking-tight">{title}</h3>
      ) : null}
      {children}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border hairline bg-surface px-4 py-4">
      <dt className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums mt-2 text-ink-secondary">
        {value}
        <span className="block text-[10px] font-normal text-ink-muted mt-1">estimated</span>
      </dd>
    </div>
  )
}

function BreakdownTable({
  bands,
}: {
  bands: AnalysisBundle['result']['incomeTaxBands']
}) {
  if (!bands.length) {
    return (
      <p className="mt-6 text-sm text-ink-muted border-t hairline pt-4">
        No Income Tax estimated on these inputs.
      </p>
    )
  }
  return (
    <div className="mt-6 border-t hairline pt-4 overflow-x-auto">
      <table className="w-full text-sm tabular-nums min-w-[320px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted">
            <th className="py-2 pr-4 font-medium">Band</th>
            <th className="py-2 pr-4 font-medium">Taxable</th>
            <th className="py-2 pr-4 font-medium">Rate</th>
            <th className="py-2 font-medium">Tax</th>
          </tr>
        </thead>
        <tbody>
          {bands.map((b) => (
            <tr key={b.label} className="border-t hairline">
              <td className="py-2.5 pr-4 text-ink-secondary">{b.label}</td>
              <td className="py-2.5 pr-4">{formatGBP(b.taxableAmount)}</td>
              <td className="py-2.5 pr-4">{b.ratePercent}%</td>
              <td className="py-2.5 font-medium">{formatGBP(b.tax)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ConfidenceBadge({ value }: { value: Confidence }) {
  const styles: Record<Confidence, string> = {
    high: 'bg-accent-soft text-accent border-accent/20',
    medium: 'bg-surface text-ink-muted border-border',
    'needs-accountant': 'bg-warn-soft text-warn border-warn/20',
  }
  return (
    <span
      className={`text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles[value]}`}
    >
      {value}
    </span>
  )
}

function Citation({
  ruleId,
  title,
  url,
}: {
  ruleId: string
  title: string
  url: string
}) {
  return (
    <p className="mt-3 text-[11px] text-ink-muted leading-snug">
      <span className="font-mono text-[10px] text-ink-muted/80">{ruleId}</span>
      <span className="mx-1">·</span>
      <a
        href={url}
        className="text-accent underline underline-offset-2 decoration-border hover:decoration-accent"
        target="_blank"
        rel="noreferrer"
      >
        {title}
      </a>
    </p>
  )
}