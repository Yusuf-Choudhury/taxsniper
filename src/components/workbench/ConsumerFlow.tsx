import { useMemo, useState } from 'react'
import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { PERSONA_PRESETS } from '../../data/personas'
import { buildActivityFeed } from '../../agent/activityFeed'
import type { AutopilotSettings } from '../../agent/autopilot'
import { cloneInput } from '../../utils/metrics'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
} from '../../utils/metrics'
import { formatGBP } from '../../utils/format'
import { applyTotalEarned, totalEarned } from '../../utils/totalIncome'
import { expenseRowTag } from '../../utils/bankCsv'
import type { ActionUserState } from '../../engine/actionState'
import { CommandCentre } from './CommandCentre'
import { AgentActionCards } from './AgentActionCards'
import { EvidenceVault } from './EvidenceVault'
import { ExportTools } from './ExportTools'
import { LedgerIngestPanel } from './LedgerIngestPanel'
import { calculateTaxPosition } from '../../engine/calculator'
import { computePensionWhatIf } from '../../engine/pensionWhatIf'
import { classifyExpenseSync } from '../../slm/expenseClassifier'
import { trackEvent } from '../../utils/analytics'
import { useMoneyInput } from '../../hooks/useMoneyInput'
import { MoneyField } from '../ui/MoneyField'
import { ConsumerHandoffBar } from './ConsumerHandoffBar'
import { RefineDetailsDrawer } from './RefineDetailsDrawer'
import { JurisdictionSelector } from './JurisdictionSelector'
import { PackPanelPrintSource } from './PackPanelPrintSource'
import { TaxCliffVisualiser } from './TaxCliffVisualiser'
import { AgentActivityFeed } from './AgentActivityFeed'
import { AskAgentBar } from './AskAgentBar'
import { AgentAutopilotPanel } from './AgentAutopilotPanel'
import { TaxCalendarQueue } from './TaxCalendarQueue'
import { AgentStatusStrip } from './AgentStatusStrip'
import { downloadTextFile, buildSa103Csv, buildXeroCsv } from '../../utils/exports'

interface ConsumerFlowProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  analysis: AnalysisBundle
  activePersonaId: string
  onPersonaChange: (id: string) => void
  actionState: Record<string, ActionUserState>
  onActionStateChange: (next: Record<string, ActionUserState>) => void
  autopilot: AutopilotSettings
  onAutopilotChange: (next: AutopilotSettings) => void
}

export function ConsumerFlow({
  input,
  onChange,
  analysis,
  activePersonaId,
  onPersonaChange,
  actionState,
  onActionStateChange,
  autopilot,
  onAutopilotChange,
}: ConsumerFlowProps) {
  const { result } = analysis
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  const opp = flaggedOpportunityRange(result.actions)
  const keepMax = Math.max(opp.max, opp.min, 0)

  const [pensionExtra, setPensionExtra] = useState(4_000)
  const [expenseOpen, setExpenseOpen] = useState(input.expenseLines.length > 0)
  const [pensionOpen, setPensionOpen] = useState(false)

  const totalIncome = totalEarned(input)
  const incomeMoney = useMoneyInput(totalIncome, (n) => {
    onChange(applyTotalEarned(input, n))
  })

  const incomeSliderMax = Math.max(150_000, totalIncome, 68_000)

  const pensionWhatIf = useMemo(
    () => computePensionWhatIf(input, pensionExtra),
    [input, pensionExtra],
  )

  const afterSnipeAni = useMemo(
    () =>
      calculateTaxPosition({
        ...input,
        pensionContributions: pensionWhatIf.totalPensionAfterApply,
      }).adjustedNetIncome,
    [input, pensionWhatIf.totalPensionAfterApply],
  )

  const currentAni = result.adjustedNetIncome
  const headlineKeep = Math.max(keepMax, pensionWhatIf.incomeTaxSaved)
  const verdictLine = useMemo(() => {
    if (result.thresholdWarnings.length > 0) {
      const w = result.thresholdWarnings[0]!
      return `${w.title} — ${w.detail}`
    }
    return `Estimated ${formatGBP(takeHome)} take-home at ${rate}% effective rate for ${result.taxYear.label}.`
  }, [rate, result.taxYear.label, result.thresholdWarnings, takeHome])

  const classifiedRows = useMemo(() => {
    return input.expenseLines.map((line) => {
      const c = classifyExpenseSync({ description: line.description, amount: line.amount })
      const tag = expenseRowTag(line.description, c.allowableLikelihood, c.category)
      return { ...line, ...c, tag }
    })
  }, [input.expenseLines])

  const abstainLines = useMemo(
    () => (input.ledgerLines ?? []).filter((l) => l.abstain),
    [input.ledgerLines],
  )

  const activityFeed = useMemo(() => buildActivityFeed(input, result), [input, result])

  const personaLabel =
    PERSONA_PRESETS.find((p) => p.id === activePersonaId)?.shortLabel ?? 'Custom position'

  const approveLedgerLine = (id: string) => {
    const ledgerLines = (input.ledgerLines ?? []).map((l) =>
      l.id === id ? { ...l, abstain: false, confidenceScore: 88 } : l,
    )
    onChange({ ...input, ledgerLines })
  }

  const runPersona = (presetId: string) => {
    const preset = PERSONA_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    onPersonaChange(presetId)
    onChange(cloneInput(preset.input))
    onActionStateChange({})
    if (preset.input.expenseLines.length) setExpenseOpen(true)
    trackEvent('calculation_completed', { preset: presetId })
  }

  const handleCalendarExport = (action: 'sa103' | 'xero' | 'accountant-pack') => {
    if (action === 'sa103') {
      downloadTextFile('taxsniper-sa103.csv', buildSa103Csv(input, result))
    } else if (action === 'xero' && input.ledgerLines?.length) {
      downloadTextFile('taxsniper-xero.csv', buildXeroCsv(input.ledgerLines))
    } else if (action === 'accountant-pack') {
      document.getElementById('export-handoff')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div id="agent-workspace" className="space-y-5 max-w-3xl mx-auto w-full min-w-0 scroll-mt-24">
      <AgentStatusStrip personaLabel={personaLabel} />

      <AskAgentBar input={input} result={result} onInputChange={onChange} />

      <AgentActivityFeed entries={activityFeed} />

      <div className="workbench-card p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
          Client context
        </p>
        <h3 className="mt-1 text-lg font-semibold text-ink-secondary tracking-tight">
          Income &amp; platform data
        </h3>
        <div className="mt-4">
          <div className="flex items-center rounded-xl border-2 border-border bg-white overflow-hidden focus-within:border-[#E4F222] focus-within:ring-4 focus-within:ring-[#E4F222]/25 transition-shadow">
            <span className="pl-4 text-xl font-mono text-ink-muted">£</span>
            <input
              className="w-full min-w-0 py-4 pr-4 text-2xl sm:text-3xl font-mono font-semibold tabular-nums text-ink-secondary bg-transparent focus:outline-none min-h-[44px]"
              inputMode="numeric"
              value={incomeMoney.displayValue}
              onFocus={incomeMoney.onFocus}
              onBlur={incomeMoney.onBlur}
              onChange={(e) => incomeMoney.onChange(e.target.value)}
            />
          </div>
        </div>
        <label className="block mt-4">
          <span className="sr-only">Income slider</span>
          <input
            type="range"
            min={0}
            max={incomeSliderMax}
            step={500}
            value={Math.min(totalIncome, incomeSliderMax)}
            onChange={(e) => onChange(applyTotalEarned(input, Number(e.target.value)))}
            className="w-full accent-[#1A1918] min-h-[44px]"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {PERSONA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => runPersona(preset.id)}
              className={`rounded-full border px-3 py-2.5 min-h-[44px] text-[11px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap ${
                activePersonaId === preset.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-border-strong'
              }`}
            >
              {preset.chipLabel}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <LedgerIngestPanel input={input} onChange={onChange} />
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#065F46] bg-[#D1FAE5] inline-flex px-2 py-1 rounded-full border border-emerald-200">
          Parsed locally — zero upload
        </p>
        <JurisdictionSelector />
        <RefineDetailsDrawer value={input} onChange={onChange} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <AgentAutopilotPanel settings={autopilot} onChange={onAutopilotChange} />
        <TaxCalendarQueue input={input} result={result} onExport={handleCalendarExport} />
      </div>

      <div className="workbench-card p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
          Agent verdict
        </p>
        <p className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-ink-deep leading-snug">
          Up to {formatGBP(headlineKeep)} you can keep
        </p>
        <p className="mt-3 text-sm text-ink-muted leading-relaxed">{verdictLine}</p>
      </div>

      <CommandCentre input={input} result={result} autopilot={autopilot} />

      {abstainLines.length > 0 ? (
        <div className="workbench-card p-5 sm:p-6" id="needs-review">
          <h3 className="text-sm font-semibold text-ink-secondary">Needs review</h3>
          <ul className="mt-3 space-y-2">
            {abstainLines.map((line) => (
              <li
                key={line.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs"
              >
                <span className="text-ink-secondary">{line.description}</span>
                <button
                  type="button"
                  className="btn-volt text-[11px] !py-1.5 min-h-[36px]"
                  onClick={() => approveLedgerLine(line.id)}
                >
                  Approve
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="workbench-card p-5 sm:p-6" id="agent-actions">
        <h3 className="text-sm font-semibold text-ink-secondary">Agent actions</h3>
        <p className="mt-1 text-xs text-ink-muted">
          GOV.UK-cited moves — Approve to recalculate live liability.
        </p>
        <div className="mt-4">
          <AgentActionCards
            input={input}
            actions={result.actions}
            actionState={actionState}
            onActionStateChange={onActionStateChange}
            onInputChange={onChange}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-ledger-border bg-[#1A1918] text-white p-5 sm:p-7 shadow-card overflow-hidden min-w-0">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <SnipedMetric label="Take-home" value={formatGBP(takeHome)} />
          <SnipedMetric label="HMRC & loan" value={formatGBP(result.totalEstimatedDeductions)} />
          <SnipedMetric label="Effective rate" value={`${rate}%`} />
        </div>
        <TaxCliffVisualiser currentAni={currentAni} afterSnipeAni={afterSnipeAni} />
      </div>

      <div className="workbench-card p-4 sm:p-5">
        <button
          type="button"
          className="w-full text-left flex items-center justify-between gap-2 min-h-[44px] rounded-lg"
          onClick={() => setPensionOpen((o) => !o)}
        >
          <span className="text-sm font-semibold text-ink-secondary">Pension · taper relief</span>
          <span className="text-ink-muted text-sm">{pensionOpen ? '−' : '+'}</span>
        </button>
        {pensionOpen ? (
          <div className="mt-4">
            <MoneyField label="Extra pension" value={pensionExtra} onChange={setPensionExtra} />
            <input
              type="range"
              min={0}
              max={25_000}
              step={250}
              value={pensionExtra}
              onChange={(e) => setPensionExtra(Number(e.target.value))}
              className="mt-4 w-full accent-[#E4F222] min-h-[44px]"
            />
            <p className="mt-2 text-xs font-mono text-ink-secondary tabular-nums">
              {formatGBP(pensionWhatIf.incomeTaxSaved)} saved · {pensionWhatIf.effectiveReliefRatePct}%
              relief
            </p>
            <button
              type="button"
              className="mt-3 btn-volt text-[13px] !py-2.5 min-h-[44px]"
              onClick={() =>
                onChange({
                  ...input,
                  pensionContributions: pensionWhatIf.totalPensionAfterApply,
                })
              }
            >
              Apply to my position
            </button>
          </div>
        ) : null}
      </div>

      <div className="workbench-card p-4 sm:p-5" id="csv-classifier-inline">
        <button
          type="button"
          className="w-full text-left flex items-center justify-between gap-2 min-h-[44px] rounded-lg"
          onClick={() => setExpenseOpen((o) => !o)}
        >
          <span className="text-sm font-semibold text-ink-secondary">Classified expenses</span>
          <span className="text-ink-muted text-sm">{expenseOpen ? '−' : '+'}</span>
        </button>
        {expenseOpen && classifiedRows.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[300px] text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-ink-subtle">
                  <th className="text-left py-2">Description</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Tag</th>
                </tr>
              </thead>
              <tbody>
                {classifiedRows.map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="py-2 pr-2 text-xs text-ink-secondary">{row.description}</td>
                    <td className="py-2 font-mono tabular-nums text-xs">{formatGBP(row.amount)}</td>
                    <td className="py-2 text-[9px] font-bold uppercase">{row.tag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div id="export-handoff" className="space-y-5">
        <ExportTools input={input} analysis={analysis} />
        <EvidenceVault input={input} onChange={onChange} />
        <ConsumerHandoffBar input={input} analysis={analysis} />
        <PackPanelPrintSource input={input} analysis={analysis} />
      </div>
    </div>
  )
}

function SnipedMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ledger-border bg-ink-deep/80 px-2 sm:px-3 py-2.5 min-w-0">
      <p className="text-[8px] sm:text-[9px] uppercase tracking-wider text-ledger-muted truncate">
        {label}
      </p>
      <p className="font-mono text-sm sm:text-base font-medium text-white tabular-nums mt-0.5 truncate">
        {value}
      </p>
    </div>
  )
}