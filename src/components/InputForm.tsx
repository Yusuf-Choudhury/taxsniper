import type { ReactNode } from 'react'
import type { StudentLoanPlan, TaxYearConfig } from '../config'
import type { ExpenseLine, TaxPositionInput } from '../engine/types'
import { SectionShell } from './SiteChrome'

interface InputFormProps {
  value: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  onSubmit: () => void
  id: string
}

const loanOptions: { value: StudentLoanPlan; label: string }[] = [
  { value: 'none', label: 'No student loan' },
  { value: 'plan1', label: 'Plan 1' },
  { value: 'plan2', label: 'Plan 2' },
  { value: 'plan4', label: 'Plan 4 (Scotland)' },
  { value: 'plan5', label: 'Plan 5' },
  { value: 'postgraduate', label: 'Postgraduate Loan' },
]

function parseMoney(raw: string): number {
  const n = Number(raw.replace(/,/g, ''))
  return Number.isFinite(n) ? Math.max(0, n) : 0
}

export function InputForm({ value, onChange, onSubmit, id }: InputFormProps) {
  const set = <K extends keyof TaxPositionInput>(key: K, v: TaxPositionInput[K]) =>
    onChange({ ...value, [key]: v })

  const updateExpenseLine = (lineId: string, patch: Partial<ExpenseLine>) => {
    onChange({
      ...value,
      expenseLines: value.expenseLines.map((l) =>
        l.id === lineId ? { ...l, ...patch } : l,
      ),
    })
  }

  const addExpenseLine = () => {
    onChange({
      ...value,
      expenseLines: [
        ...value.expenseLines,
        { id: crypto.randomUUID(), description: '', amount: 0 },
      ],
    })
  }

  return (
    <SectionShell
      id={id}
      eyebrow="Inputs"
      title="Check my position"
      className="no-print"
    >
      <div className="ledger-card p-6 sm:p-8">
        <p className="text-sm text-ink-muted max-w-xl">
          All fields optional except at least one income source. Every figure is an
          estimate for the selected tax year.
        </p>
        <form
          className="mt-8 grid gap-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
        >
          <Field label="Tax year">
            <select
              className="field"
              value={value.taxYearId}
              onChange={(e) =>
                set('taxYearId', e.target.value as TaxYearConfig['id'])
              }
            >
              <option value="2025-26">2025/26</option>
              <option value="2026-27">2026/27</option>
            </select>
          </Field>
          <Field label="Student loan plan">
            <select
              className="field"
              value={value.studentLoanPlan}
              onChange={(e) =>
                set('studentLoanPlan', e.target.value as StudentLoanPlan)
              }
            >
              {loanOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <MoneyField
            label="Employment income (£)"
            value={value.employmentIncome}
            onChange={(n) => set('employmentIncome', n)}
          />
          <MoneyField
            label="Self-employed turnover (£)"
            value={value.selfEmployedIncome}
            onChange={(n) => set('selfEmployedIncome', n)}
          />
          <MoneyField
            label="Allowable expenses total (£)"
            value={value.allowableExpenses}
            onChange={(n) => set('allowableExpenses', n)}
          />
          <MoneyField
            label="Pension contributions (£)"
            value={value.pensionContributions}
            onChange={(n) => set('pensionContributions', n)}
          />
          <MoneyField
            label="ISA contributions (£)"
            value={value.isaContributions}
            onChange={(n) => set('isaContributions', n)}
          />
          <MoneyField
            label="Other taxable income (£)"
            value={value.otherIncome}
            onChange={(n) => set('otherIncome', n)}
          />
          <Field label="VAT registered?" className="sm:col-span-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-ink-secondary">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-accent"
                checked={value.vatRegistered}
                onChange={(e) => set('vatRegistered', e.target.checked)}
              />
              VAT registered
            </label>
          </Field>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-3 border-b hairline pb-3">
              <div>
                <h3 className="text-sm font-medium text-ink">Expense lines</h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Feeds the hyper-specific expense classifier module.
                </p>
              </div>
              <button
                type="button"
                className="text-sm font-medium text-accent hover:text-accent-hover"
                onClick={addExpenseLine}
              >
                + Add line
              </button>
            </div>
            <ul className="mt-4 space-y-2">
              {value.expenseLines.map((line) => (
                <li
                  key={line.id}
                  className="grid gap-2 sm:grid-cols-[1fr_140px] p-3 rounded-lg border hairline bg-surface"
                >
                  <input
                    className="field !bg-white"
                    placeholder="Description"
                    value={line.description}
                    onChange={(e) =>
                      updateExpenseLine(line.id, { description: e.target.value })
                    }
                  />
                  <input
                    className="field tabular-nums !bg-white"
                    type="number"
                    min={0}
                    placeholder="Amount"
                    value={line.amount || ''}
                    onChange={(e) =>
                      updateExpenseLine(line.id, {
                        amount: parseMoney(e.target.value),
                      })
                    }
                  />
                </li>
              ))}
              {value.expenseLines.length === 0 && (
                <li className="text-sm text-ink-muted py-2">
                  No itemised lines — totals still used for estimates.
                </li>
              )}
            </ul>
          </div>

          <div className="sm:col-span-2 pt-2">
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Calculate estimated position
            </button>
          </div>
        </form>
      </div>
    </SectionShell>
  )
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="font-medium text-ink-secondary text-[13px]">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

function MoneyField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (n: number) => void
}) {
  return (
    <Field label={label}>
      <input
        className="field tabular-nums"
        inputMode="decimal"
        value={value || ''}
        onChange={(e) => onChange(parseMoney(e.target.value))}
      />
    </Field>
  )
}