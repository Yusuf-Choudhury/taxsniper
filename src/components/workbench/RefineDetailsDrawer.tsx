import { useState } from 'react'
import type { StudentLoanPlan, TaxYearConfig } from '../../config'
import type { TaxPositionInput } from '../../engine/types'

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

interface RefineDetailsDrawerProps {
  value: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
}

export function RefineDetailsDrawer({ value, onChange }: RefineDetailsDrawerProps) {
  const [open, setOpen] = useState(false)
  const set = <K extends keyof TaxPositionInput>(key: K, v: TaxPositionInput[K]) =>
    onChange({ ...value, [key]: v })

  return (
    <div className="workbench-card overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 sm:px-5 py-3.5 text-left hover:bg-surface-muted/40 transition-colors"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-ink-secondary">Refine details</span>
        <span className="text-ink-muted text-sm font-medium">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open ? (
        <div className="px-4 sm:px-5 pb-5 border-t border-border pt-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-ink-secondary mb-2">Tax year</p>
            <div className="segmented w-full flex max-w-md">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MoneyInput
              label="Employment"
              amount={value.employmentIncome}
              onChange={(n) => set('employmentIncome', n)}
            />
            <MoneyInput
              label="Self-employed turnover"
              amount={value.selfEmployedIncome}
              onChange={(n) => set('selfEmployedIncome', n)}
            />
            <MoneyInput
              label="Allowable expenses"
              amount={value.allowableExpenses}
              onChange={(n) => set('allowableExpenses', n)}
            />
            <MoneyInput
              label="Current pension"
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <label className="block text-xs font-medium text-ink-secondary flex-1">
              Student loan plan
              <select
                className="field-compact mt-1.5 w-full max-w-xs"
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
            <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary pt-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#E4F222]"
                checked={value.vatRegistered}
                onChange={(e) => set('vatRegistered', e.target.checked)}
              />
              VAT registered
            </label>
          </div>
        </div>
      ) : null}
    </div>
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
    <label className="block min-w-0">
      <span className="text-[10px] font-medium uppercase tracking-wide text-ink-subtle">
        {label}
      </span>
      <div className="mt-1 flex items-center rounded-md border border-border bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#E4F222]/40">
        <span className="pl-2 text-xs font-mono text-ink-muted">£</span>
        <input
          className="w-full min-w-0 border-0 py-2 pr-2 text-sm font-mono tabular-nums bg-transparent focus:outline-none"
          inputMode="decimal"
          value={amount || ''}
          onChange={(e) => onChange(parseMoney(e.target.value))}
        />
      </div>
    </label>
  )
}