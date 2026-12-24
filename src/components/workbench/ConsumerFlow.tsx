import { useMemo, useRef, useState } from 'react'
import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { PERSONA_PRESETS } from '../../data/personas'
import { cloneInput } from '../../utils/metrics'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
} from '../../utils/metrics'
import { formatGBP } from '../../utils/format'
import { applyTotalEarned, totalEarned } from '../../utils/totalIncome'
import { parseBankCsv, SAMPLE_UK_BANK_CSV, expenseRowTag } from '../../utils/bankCsv'
import { calculateTaxPosition } from '../../engine/calculator'
import { computePensionWhatIf } from '../../engine/pensionWhatIf'
import { classifyExpenseSync } from '../../slm/expenseClassifier'
import { ConsumerHandoffBar } from './ConsumerHandoffBar'
import { RefineDetailsDrawer } from './RefineDetailsDrawer'
import { JurisdictionSelector } from './JurisdictionSelector'
import { PackPanelPrintSource } from './PackPanelPrintSource'
import { TaxCliffVisualiser } from './TaxCliffVisualiser'

const PERSONA_CHIPS = [
  { id: 'freelancer', label: 'Freelancer £56k' },
  { id: 'pa-taper', label: '£108k 60% Trap' },
  { id: 'vat-edge', label: 'VAT Edge £88k' },
] as const

interface ConsumerFlowProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  analysis: AnalysisBundle
  activePersonaId: string
  onPersonaChange: (id: string) => void
}

export function ConsumerFlow({
  input,
  onChange,
  analysis,
  activePersonaId,
  onPersonaChange,
}: ConsumerFlowProps) {
  const { result } = analysis
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  const opp = flaggedOpportunityRange(result.actions)
  const keepMax = Math.max(opp.max, opp.min, 0)

  const [pensionExtra, setPensionExtra] = useState(4_000)
  const [expenseOpen, setExpenseOpen] = useState(input.expenseLines.length > 0)
  const [pensionOpen, setPensionOpen] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)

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

  const classifiedRows = useMemo(() => {
    return input.expenseLines.map((line) => {
      const c = classifyExpenseSync({ description: line.description, amount: line.amount })
      const tag = expenseRowTag(line.description, c.allowableLikelihood, c.category)
      return { ...line, ...c, tag }
    })
  }, [input.expenseLines])

  const loadCsv = (text: string) => {
    const { rows } = parseBankCsv(text)
    if (!rows.length) return
    const expenseLines = rows.map((r, i) => ({
      id: `csv-${Date.now()}-${i}`,
      description: r.description,
      amount: r.amount,
    }))
    let deductible = 0
    for (const r of rows) {
      const c = classifyExpenseSync({ description: r.description, amount: r.amount })
      const tag = expenseRowTag(r.description, c.allowableLikelihood, c.category)
      if (tag === 'HIGH CONFIDENCE') deductible += r.amount
    }
    onChange({ ...input, expenseLines, allowableExpenses: deductible })
    setExpenseOpen(true)
  }

  const headlineKeep = Math.max(keepMax, pensionWhatIf.incomeTaxSaved)

  return (
    <div className="space-y-5 max-w-3xl mx-auto w-full min-w-0">
      <div className="workbench-card p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
          Step 1
        </p>
        <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-ink-secondary tracking-tight">
          What did you earn this year?
        </h3>
        <label className="block mt-4">
          <span className="sr-only">Total income</span>
          <div className="flex items-center rounded-xl border-2 border-border bg-white overflow-hidden focus-within:border-[#E4F222] focus-within:ring-4 focus-within:ring-[#E4F222]/25 transition-shadow">
            <span className="pl-4 text-xl font-mono text-ink-muted">£</span>
            <input
              className="w-full min-w-0 py-4 pr-4 text-2xl sm:text-3xl font-mono font-semibold tabular-nums text-ink-secondary bg-transparent focus:outline-none"
              inputMode="numeric"
              value={totalEarned(input) || ''}
              onChange={(e) =>
                onChange(
                  applyTotalEarned(input, Number(e.target.value.replace(/,/g, '')) || 0),
                )
              }
            />
          </div>
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          {PERSONA_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                const preset = PERSONA_PRESETS.find((p) => p.id === chip.id)
                if (!preset) return
                onPersonaChange(chip.id)
                onChange(cloneInput(preset.input))
                if (preset.input.expenseLines.length) setExpenseOpen(true)
              }}
              className={`rounded-full border px-3 py-2 text-[11px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap ${
                activePersonaId === chip.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-border-strong'
              }`}
            >
              {chip.label}
            </button>
          ))}
          <button
            type="button"
            className="rounded-full border border-dashed border-border px-3 py-2 text-[11px] sm:text-[12px] font-semibold text-ink-secondary hover:border-volt transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            Drop bank CSV
          </button>
          <button
            type="button"
            className="rounded-full border border-border bg-volt/30 px-3 py-2 text-[11px] sm:text-[12px] font-semibold text-[#1A1918] hover:bg-volt/50 transition-colors"
            onClick={() => loadCsv(SAMPLE_UK_BANK_CSV)}
          >
            Try 8-row sample
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const reader = new FileReader()
              reader.onload = () => loadCsv(String(reader.result ?? ''))
              reader.readAsText(f)
            }}
          />
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#065F46] bg-[#D1FAE5] inline-flex px-2 py-1 rounded-full border border-emerald-200">
          Parsed locally in browser — zero upload
        </p>
        <JurisdictionSelector />
      </div>

      <RefineDetailsDrawer value={input} onChange={onChange} />

      <div className="rounded-2xl border border-ledger-border bg-[#1A1918] text-white p-5 sm:p-7 shadow-card overflow-hidden min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ledger-muted">
          Step 2 · Sniped
        </p>
        <p className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-volt tabular-nums leading-tight">
          Up to {formatGBP(headlineKeep)} you can keep
        </p>
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          <SnipedMetric label="Take-home" value={formatGBP(takeHome)} />
          <SnipedMetric label="HMRC & loan" value={formatGBP(result.totalEstimatedDeductions)} />
          <SnipedMetric label="Effective rate" value={`${rate}%`} />
        </div>
        <TaxCliffVisualiser currentAni={currentAni} afterSnipeAni={afterSnipeAni} />
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle px-1">
        Actionable moves
      </p>

      <div className="workbench-card p-4 sm:p-5">
        <button
          type="button"
          className="w-full text-left flex items-center justify-between gap-2"
          onClick={() => setPensionOpen((o) => !o)}
        >
          <span className="text-sm font-semibold text-ink-secondary">
            Pension · 60% taper relief move
          </span>
          <span className="text-ink-muted text-sm">{pensionOpen ? '−' : '+'}</span>
        </button>
        {pensionOpen ? (
          <div className="mt-4">
            <p className="text-xs text-ink-muted leading-relaxed">
              Slide extra pension before 5 April — deterministic HMRC math (estimated).
            </p>
            <input
              type="range"
              min={0}
              max={25_000}
              step={250}
              value={pensionExtra}
              onChange={(e) => setPensionExtra(Number(e.target.value))}
              className="mt-4 w-full accent-[#E4F222]"
            />
            <p className="mt-2 text-xs font-mono text-ink-secondary tabular-nums">
              Slide to snipe {formatGBP(pensionWhatIf.incomeTaxSaved)} off HMRC →{' '}
              <span className="font-semibold text-ink">{pensionWhatIf.effectiveReliefRatePct}%</span>{' '}
              effective relief
            </p>
            <button
              type="button"
              className="mt-3 btn-volt text-[13px] !py-2"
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
          className="w-full text-left flex items-center justify-between gap-2"
          onClick={() => setExpenseOpen((o) => !o)}
        >
          <span className="text-sm font-semibold text-ink-secondary">Expense sniping move</span>
          <span className="text-ink-muted text-sm">{expenseOpen ? '−' : '+'}</span>
        </button>
        {expenseOpen ? (
          classifiedRows.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[300px] text-sm">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-ink-subtle">
                    <th className="text-left py-2 font-semibold">Description</th>
                    <th className="text-left py-2 font-semibold">Amount</th>
                    <th className="text-left py-2 font-semibold">Tag</th>
                  </tr>
                </thead>
                <tbody>
                  {classifiedRows.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="py-2 pr-2 text-xs text-ink-secondary leading-snug">
                        {row.description}
                      </td>
                      <td className="py-2 font-mono tabular-nums text-xs whitespace-nowrap">
                        {formatGBP(row.amount)}
                      </td>
                      <td className="py-2 text-[9px] font-bold uppercase tracking-wide text-ink-secondary">
                        {row.tag}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 text-xs text-ink-muted">
              Tap <strong className="text-ink-secondary">Try 8-row sample</strong> in Step 1.
            </p>
          )
        ) : null}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle px-1 pt-1">
        Step 3 · Hand off
      </p>
      <ConsumerHandoffBar input={input} analysis={analysis} />

      <PackPanelPrintSource input={input} analysis={analysis} />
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