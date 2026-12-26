import { buildTaxCalendarQueue, type TaxCalendarItem } from '../../agent/taxCalendar'
import type { TaxPositionInput, TaxPositionResult } from '../../engine/types'

interface TaxCalendarQueueProps {
  input: TaxPositionInput
  result: TaxPositionResult
  onExport?: (action: NonNullable<TaxCalendarItem['exportAction']>) => void
}

export function TaxCalendarQueue({ input, result, onExport }: TaxCalendarQueueProps) {
  const items = buildTaxCalendarQueue(input, result)

  return (
    <div className="workbench-card p-4 sm:p-5" id="tax-calendar">
      <h3 className="text-sm font-semibold text-ink-secondary">Tax calendar &amp; prepared filings</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-ink-subtle">{item.dateLabel}</span>
              <StatusPill status={item.status} />
            </div>
            <p className="mt-1 text-xs font-semibold text-ink-secondary">{item.title}</p>
            <p className="mt-1 text-[11px] text-ink-muted leading-snug">{item.detail}</p>
            {item.exportAction && onExport ? (
              <button
                type="button"
                className="mt-2 text-[11px] font-semibold text-ink underline underline-offset-2 min-h-[36px]"
                onClick={() => onExport(item.exportAction!)}
              >
                Review export →
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function StatusPill({ status }: { status: TaxCalendarItem['status'] }) {
  const styles =
    status === 'prepared'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'in-progress'
        ? 'bg-volt/30 text-ink border-volt/50'
        : 'bg-surface text-ink-muted border-border'
  const label =
    status === 'prepared' ? 'Prepared' : status === 'in-progress' ? 'In progress' : 'Upcoming'
  return (
    <span className={`text-[9px] font-bold uppercase tracking-wider border rounded-full px-2 py-0.5 ${styles}`}>
      {label}
    </span>
  )
}