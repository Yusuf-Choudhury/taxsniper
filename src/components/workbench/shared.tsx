import type { Confidence } from '../../engine/types'

export type WorkbenchTab =
  | 'overview'
  | 'classifier'
  | 'pack'
  | 'evals'
  | 'architecture'

export const TAB_LABELS: Record<WorkbenchTab, string> = {
  overview: 'Overview & Actions',
  classifier: 'Expense Classifier',
  pack: 'Accountant Pack',
  evals: 'Evals & Safety',
  architecture: 'Architecture',
}

export function ConfidencePill({ value }: { value: Confidence | string }) {
  const v = String(value)
  const styles =
    v === 'high' || v === 'High'
      ? 'bg-emerald-50 text-emerald-pill border-emerald-200'
      : v === 'needs-accountant' || v === 'Accountant' || v === 'Needs accountant'
        ? 'bg-slate-100 text-slate-pill border-slate-200'
        : v === 'Watch'
          ? 'bg-amber-50 text-amber-pill border-amber-200'
          : 'bg-amber-50 text-amber-pill border-amber-200'
  return (
    <span
      className={`inline-flex text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles}`}
    >
      {v === 'needs-accountant' ? 'Needs accountant' : v}
    </span>
  )
}

export function GovChip({
  url,
  ruleId,
}: {
  title: string
  url: string
  ruleId: string
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 mt-3 text-[11px] font-medium text-accent border border-border rounded-full px-2.5 py-1 hover:bg-accent-soft transition-colors"
    >
      <span className="font-mono text-[10px] text-ink-subtle">{ruleId}</span>
      <span className="text-ink-muted">·</span>
      <span>GOV.UK source ↗</span>
    </a>
  )
}