import { useCallback, useMemo, useRef, useState } from 'react'
import type { TaxPositionInput } from '../../engine/types'
import { classifyExpenseSync } from '../../slm/expenseClassifier'
import {
  expenseRowTag,
  parseBankCsv,
  SAMPLE_UK_BANK_CSV,
  type ExpenseRowTag,
} from '../../utils/bankCsv'
import { formatGBP } from '../../utils/format'
import { ConfidencePill } from './shared'

interface BankCsvImporterProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
}

function RowTagPill({ tag }: { tag: ExpenseRowTag }) {
  const styles =
    tag === 'HIGH CONFIDENCE'
      ? 'bg-emerald-50 text-emerald-pill border-emerald-200'
      : tag === 'PERSONAL / EXCLUDE'
        ? 'bg-slate-100 text-slate-600 border-slate-200'
        : 'bg-amber-50 text-amber-pill border-amber-200'
  return (
    <span
      className={`inline-flex text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles}`}
    >
      {tag}
    </span>
  )
}

export function BankCsvImporter({ input, onChange }: BankCsvImporterProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const applyRows = useCallback(
    (csvText: string) => {
      const { rows, errors } = parseBankCsv(csvText)
      if (!rows.length) {
        setImportError(errors[0] ?? 'No rows parsed from CSV')
        return
      }
      setImportError(null)
      const expenseLines = rows.map((r, i) => ({
        id: `csv-${Date.now()}-${i}`,
        description: r.description,
        amount: r.amount,
      }))
      const deductible = rows.reduce((sum, r) => {
        const c = classifyExpenseSync({ description: r.description, amount: r.amount })
        const tag = expenseRowTag(r.description, c.allowableLikelihood, c.category)
        return tag === 'HIGH CONFIDENCE' ? sum + r.amount : sum
      }, 0)
      onChange({
        ...input,
        expenseLines,
        allowableExpenses: deductible,
      })
    },
    [input, onChange],
  )

  const classified = useMemo(() => {
    return input.expenseLines.map((line) => {
      const c = classifyExpenseSync({
        description: line.description,
        amount: line.amount,
      })
      const tag = expenseRowTag(line.description, c.allowableLikelihood, c.category)
      return { ...line, ...c, tag }
    })
  }, [input.expenseLines])

  const summary = useMemo(() => {
    let deductible = 0
    let needsAccountant = 0
    let personal = 0
    for (const row of classified) {
      if (row.tag === 'HIGH CONFIDENCE') deductible += row.amount
      else if (row.tag === 'PERSONAL / EXCLUDE') personal += 1
      else needsAccountant += 1
    }
    return { deductible, needsAccountant, personal }
  }, [classified])

  const onFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      applyRows(String(reader.result ?? ''))
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-4">
      <div
        className={`workbench-card p-5 border-dashed transition-colors ${
          dragOver ? 'border-volt bg-accent-soft/20' : 'border-border'
        }`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const file = e.dataTransfer.files?.[0]
          if (file) onFile(file)
        }}
      >
        <p className="text-sm font-semibold text-ink-secondary">Bank statement CSV</p>
        <p className="text-xs text-ink-muted mt-1 leading-relaxed">
          Monzo, Starling, Tide, Barclays, or generic{' '}
          <span className="font-mono text-[11px]">Description,Amount</span> CSV.
        </p>
        <span className="mt-2 inline-flex text-[10px] font-bold uppercase tracking-wider bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full border border-emerald-200">
          Parsed locally in browser — zero upload
        </span>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secondary text-[13px] !py-2"
            onClick={() => fileRef.current?.click()}
          >
            Choose CSV file
          </button>
          <button
            type="button"
            className="btn-volt text-[13px] !py-2"
            onClick={() => applyRows(SAMPLE_UK_BANK_CSV)}
          >
            Load realistic 8-row UK bank CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onFile(f)
            }}
          />
        </div>
        {importError ? <p className="mt-2 text-xs text-amber-pill">{importError}</p> : null}
      </div>

      {classified.length > 0 ? (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <SummaryChip label="Deductible total" value={formatGBP(summary.deductible)} />
            <SummaryChip
              label="Needs accountant"
              value={String(summary.needsAccountant)}
            />
            <SummaryChip label="Personal / excluded" value={String(summary.personal)} />
          </div>
          <div className="workbench-card overflow-hidden">
            <table className="w-full text-sm min-w-0">
              <thead className="bg-surface-muted text-[11px] uppercase tracking-wider text-ink-subtle">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Expense</th>
                  <th className="text-left px-4 py-3 font-semibold">Amount</th>
                  <th className="text-left px-4 py-3 font-semibold hidden sm:table-cell">
                    Tag
                  </th>
                  <th className="text-left px-4 py-3 font-semibold">Classifier</th>
                </tr>
              </thead>
              <tbody>
                {classified.map((row, i) => (
                  <tr key={row.id ?? i} className="border-t border-border">
                    <td className="px-4 py-3 text-ink-secondary max-w-[140px] sm:max-w-none truncate sm:whitespace-normal">
                      {row.description}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">
                      {formatGBP(row.amount)}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <RowTagPill tag={row.tag} />
                    </td>
                    <td className="px-4 py-3">
                      <ConfidencePill value={row.allowableLikelihood} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  )
}

function SummaryChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="workbench-card p-3 min-w-0">
      <p className="text-[9px] uppercase tracking-wider text-ink-subtle font-semibold">{label}</p>
      <p className="mt-1 font-mono text-base font-semibold text-ink-secondary tabular-nums truncate">
        {value}
      </p>
    </div>
  )
}