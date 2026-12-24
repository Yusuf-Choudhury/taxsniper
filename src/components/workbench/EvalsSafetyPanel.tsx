import { useState } from 'react'
import { classifyExpenseSync } from '../../slm/expenseClassifier'
import {
  LIVE_EVAL_SUMMARY,
  RED_TEAM_EXAMPLES,
  SAFETY_BOUNDARY_RULES,
} from '../../evals/registry'
import { ConfidencePill, GovChip } from './evalsUi'

interface EvalsSafetyPanelProps {
  onInspectRedTeam?: (description: string, amount: number) => void
}

export function EvalsSafetyPanel({ onInspectRedTeam }: EvalsSafetyPanelProps) {
  const [activeId, setActiveId] = useState<string | null>(RED_TEAM_EXAMPLES[0]?.id ?? null)
  const active = RED_TEAM_EXAMPLES.find((e) => e.id === activeId) ?? RED_TEAM_EXAMPLES[0]
  const live =
    active &&
    classifyExpenseSync({ description: active.expenseLine, amount: active.amount })

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="workbench-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Golden HMRC evals
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-ink-secondary tabular-nums">
            {LIVE_EVAL_SUMMARY.vitestPassing}/{LIVE_EVAL_SUMMARY.vitestTotal}
          </p>
          <p className="mt-1 text-xs text-ink-muted leading-relaxed">
            {LIVE_EVAL_SUMMARY.goldenHmrcCases}+ boundary cases (2025/26 & 2026/27) in Vitest.
          </p>
        </div>
        <div className="workbench-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Citation coverage
          </p>
          <p className="mt-2 inline-flex items-center gap-2">
            <span className="font-mono text-2xl font-semibold text-ink-secondary">
              {LIVE_EVAL_SUMMARY.citationCoveragePct}%
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full border border-emerald-200">
              GOV.UK
            </span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {LIVE_EVAL_SUMMARY.citationRulesChecked} cited rules audited per release.
          </p>
        </div>
        <div className="workbench-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Safety scenarios
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-ink-secondary tabular-nums">
            {LIVE_EVAL_SUMMARY.safetyScenarios}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Red-team abstention paths for judges.</p>
        </div>
      </div>

      <div className="workbench-card p-5">
        <h3 className="text-sm font-semibold text-ink-secondary">Safety boundary</h3>
        <ul className="mt-3 space-y-2">
          {SAFETY_BOUNDARY_RULES.map((rule) => (
            <li
              key={rule}
              className="text-sm text-ink-muted leading-relaxed pl-3 border-l-2 border-accent"
            >
              {rule}
            </li>
          ))}
        </ul>
      </div>

      <div className="workbench-card p-5">
        <h3 className="text-sm font-semibold text-ink-secondary">Red-team gallery</h3>
        <p className="text-xs text-ink-subtle mt-1">
          One-click inspect — classifier output updates live (rules fallback, no API key required).
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {RED_TEAM_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setActiveId(ex.id)
                onInspectRedTeam?.(ex.expenseLine, ex.amount)
              }}
              className={`rounded-full border px-3 py-2 text-left text-[11px] sm:text-[12px] font-medium transition-colors leading-snug ${
                activeId === ex.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-border-strong'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>

        {active && live ? (
          <div className="mt-5 rounded-xl border border-border bg-canvas p-4">
            <p className="text-sm font-semibold text-ink-secondary">{active.label}</p>
            <p className="text-xs text-ink-muted mt-1">{active.description}</p>
            <p className="mt-3 font-mono text-xs text-ink-secondary break-words">
              “{active.expenseLine}” · {active.amount.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ConfidencePill value={live.allowableLikelihood} />
              <span className="text-[11px] font-mono text-ink-subtle">{live.category}</span>
            </div>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed">{live.rationale}</p>
            <GovChip ruleId="expense-govuk" title={live.citation.title} url={live.citation.url} />
            {live.allowableLikelihood !== active.expected ? (
              <p className="mt-2 text-xs text-amber-pill font-medium">
                Expected judge signal: {active.expected}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}