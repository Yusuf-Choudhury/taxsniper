import { useState } from 'react'
import type { StudentLoanPlan, TaxYearConfig } from '../../config'
import type { ExpenseLine, TaxPositionInput } from '../../engine/types'
import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import { classifyExpenseSync } from '../../slm/expenseClassifier'
import { ConfidencePill } from './shared'

interface ControlRailProps {
  value: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  classified?: AnalysisBundle['classifiedExpenses']
}

const loanOptions: { value: StudentLoanPlan; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'plan1', label: 'Plan 1' },
  { value: 'plan2', label: 'Plan 2' },
  { value: 'plan4', label: 'Plan 4' },
  { value: 'plan5', label: 'Plan 5' },
  { value: 'postgraduate', label: 'PG Loan' },
]

function parseMoney(raw: string): number {
  const n = Number(raw.replace(/,/g, ''))
  return Number.isFinite(n) ? Math.max(0, n) : 0
}

export function ControlRail({ value, onChange, classified }: ControlRailProps) {
  const [expensesOpen, setExpensesOpen] = useState(true)
  const set = <K extends keyof TaxPositionInput>(key: K, v: TaxPositionInput[K]) =>
    onChange({ ...value, [key]: v })

  const updateLine = (id: string, patch: Partial<ExpenseLine>) => {
    onChange({
      ...value,
      expenseLines: value.expenseLines.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    })
  }

  const addLine = () => {
    onChange({
      ...value,
      expenseLines: [
        ...value.expenseLines,
        { id: crypto.randomUUID(), description: '', amount: 0 },
      ],
    })
  }

  return (
    <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-[4.5rem] lg:self-start">
      <div className="workbench-card p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Control rail
        </p>
        <p className="text-xs text-ink-subtle mt-1">Live updates · no calculate button</p>

        <div className="mt-4">
          <p className="text-xs font-medium text-ink-secondary mb-2">Tax year</p>
          <div className="segmented w-full flex">
            {(['2025-26', '2026-27'] as TaxYearConfig['id'][]).map((id) => (
              <button
                key={id}
                type="button"
                data-active={value.taxYearId === id}
                className="flex-1"
                onClick={() => set('taxYearId', id)}
              >
                {id.replace('-', '/')}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <MoneyInput
            label="Employment"
            amount={value.employmentIncome}
            onChange={(n) => set('employmentIncome', n)}
          />
          <MoneyInput
            label="Self-employed"
            amount={value.selfEmployedIncome}
            onChange={(n) => set('selfEmployedIncome', n)}
          />
          <MoneyInput
            label="Expenses"
            amount={value.allowableExpenses}
            onChange={(n) => set('allowableExpenses', n)}
          />
          <MoneyInput
            label="Pension"
            amount={value.pensionContributions}
            onChange={(n) => set('pensionContributions', n)}
          />
          <MoneyInput
            label="ISA paid"
            amount={value.isaContributions}
            onChange={(n) => set('isaContributions', n)}
          />
          <MoneyInput
            label="Other income"
            amount={value.otherIncome}
            onChange={(n) => set('otherIncome', n)}
          />
        </div>

        <label className="mt-4 block text-xs font-medium text-ink-secondary">
          Student loan
          <select
            className="field-compact mt-1.5"
            value={value.studentLoanPlan}
            onChange={(e) => set('studentLoanPlan', e.target.value as StudentLoanPlan)}
          >
            {loanOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-3 flex items-center justify-between text-xs font-medium text-ink-secondary">
          VAT registered
          <input
            type="checkbox"
            className="h-4 w-4 accent-accent"
            checked={value.vatRegistered}
            onChange={(e) => set('vatRegistered', e.target.checked)}
          />
        </label>
      </div>

      <div className="workbench-card overflow-hidden">
        <button
          type="button"
          className="w-full flex items-center justify-between px-4 py-3 text-left"
          onClick={() => setExpensesOpen((o) => !o)}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Expense items
          </span>
          <span className="text-ink-subtle text-sm">{expensesOpen ? '−' : '+'}</span>
        </button>
        {expensesOpen ? (
          <div className="px-4 pb-4 border-t border-border">
            <button
              type="button"
              onClick={addLine}
              className="mt-3 text-xs font-semibold text-accent"
            >
              + Add expense
            </button>
            <ul className="mt-3 space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {value.expenseLines.map((line, i) => {
                const cat =
                  classified?.[i] ??
                  classifyExpenseSync({
                    description: line.description,
                    amount: line.amount,
                  })
                return (
                  <li
                    key={line.id}
                    className="rounded-lg border border-border p-2.5 bg-surface-muted/40"
                  >
                    <input
                      className="field-compact text-xs"
                      placeholder="Description"
                      value={line.description}
                      onChange={(e) =>
                        updateLine(line.id, { description: e.target.value })
                      }
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-ink-muted text-xs font-mono">£</span>
                      <input
                        className="field-compact text-xs font-mono tabular-nums flex-1"
                        type="number"
                        min={0}
                        value={line.amount || ''}
                        onChange={(e) =>
                          updateLine(line.id, { amount: parseMoney(e.target.value) })
                        }
                      />
                      <ConfidencePill value={cat.allowableLikelihood} />
                    </div>
                    <p className="mt-1 text-[10px] text-ink-subtle font-mono truncate">
                      {cat.category}
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  )
}

function MoneyInput({
  label,
  amount,
  onChange,
}: {
  label: string
  amount: number
  onChange: (n: number) => void
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-medium uppercase tracking-wide text-ink-subtle">
        {label}
      </span>
      <div className="mt-1 flex items-center rounded-md border border-border bg-surface overflow-hidden focus-within:ring-2 focus-within:ring-accent-soft">
        <span className="pl-2 text-xs font-mono text-ink-muted">£</span>
        <input
          className="w-full border-0 py-2 pr-2 text-sm font-mono tabular-nums bg-transparent focus:outline-none"
          inputMode="decimal"
          value={amount || ''}
          onChange={(e) => onChange(parseMoney(e.target.value))}
        />
      </div>
    </label>
  )
}