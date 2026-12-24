import { DISCLAIMER } from '../utils/format'

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <div
      className={`ledger-card px-4 py-3 flex gap-3 items-start ${className}`}
      role="note"
    >
      <span
        className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-volt ring-2 ring-volt-soft"
        aria-hidden
      />
      <p className="text-[13px] leading-snug text-ink-muted">{DISCLAIMER}</p>
    </div>
  )
}