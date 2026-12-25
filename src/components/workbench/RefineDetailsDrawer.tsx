import { useMemo, useState } from 'react'
import type { StudentLoanPlan, TaxYearConfig } from '../../config'
import type { TaxPositionInput } from '../../engine/types'
import { MoneyField } from '../ui/MoneyField'

const loanOptions: { value: StudentLoanPlan; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'plan1', label: 'Plan 1' },
  { value: 'plan2', label: 'Plan 2' },
  { value: 'plan4', label: 'Plan 4' },
  { value: 'plan5', label: 'Plan 5' },
  { value: 'postgraduate', label: 'PG Loan' },
]

interface RefineDetailsDrawerProps {
  value: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
}

export function RefineDetailsDrawer({ value, onChange }: RefineDetailsDrawerProps) {
  const [open, setOpen] = useState(false)
  const set = <K extends keyof TaxPositionInput>(key: K, v: TaxPositionInput[K]) =>
    onChange({ ...value, [key]: v })

  const expenseError = useMemo(() => {
    if (value.allowableExpenses > value.selfEmployedIncome && value.selfEmployedIncome > 0) {
      return 'Allowable expenses cannot exceed self-employed turnover.'
    }
    return undefined
  }, [value.allowableExpenses, value.selfEmployedIncome])

  return (
    <div className="workbench-card overflow-hidden mt-4">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 sm:px-5 py-3.5 min-h-[44px] text-left hover:bg-surface-muted/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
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
                  className="flex-1 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  onClick={() => set('taxYearId', id)}
                >
                  {id.replace('-', '/')}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MoneyField
              label="Employment"
              value={value.employmentIncome}
              onChange={(n) => set('employmentIncome', n)}
            />
            <MoneyField
              label="Self-employed turnover"
              value={value.selfEmployedIncome}
              onChange={(n) => set('selfEmployedIncome', n)}
            />
            <MoneyField
              label="Allowable expenses"
              value={value.allowableExpenses}
              onChange={(n) => set('allowableExpenses', n)}
              error={expenseError}
            />
            <MoneyField
              label="Current pension"
              value={value.pensionContributions}
              onChange={(n) => set('pensionContributions', n)}
            />
            <MoneyField
              label="ISA paid"
              value={value.isaContributions}
              onChange={(n) => set('isaContributions', n)}
            />
            <MoneyField
              label="Other income"
              value={value.otherIncome}
              onChange={(n) => set('otherIncome', n)}
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <label className="block text-xs font-medium text-ink-secondary flex-1">
              Student loan plan
              <select
                className="field-compact mt-1.5 w-full max-w-xs min-h-[44px]"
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
            <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary pt-2 min-h-[44px]">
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