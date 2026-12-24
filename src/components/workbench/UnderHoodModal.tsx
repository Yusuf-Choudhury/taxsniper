import { useEffect, useRef } from 'react'
import { HMRC_CHECKS_PASSED, HMRC_CHECKS_TOTAL } from '../../evals/constants'
import { EvalsSafetyPanel } from './EvalsSafetyPanel'

interface UnderHoodModalProps {
  open: boolean
  onClose: () => void
}

export function UnderHoodModal({ open, onClose }: UnderHoodModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      id="under-the-hood"
      className="under-hood-dialog w-[min(100%,720px)] max-h-[min(90vh,880px)] rounded-2xl border border-border p-0 bg-canvas text-ink shadow-2xl backdrop:bg-[#1A1918]/60 open:flex open:flex-col"
      onClose={onClose}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border bg-white rounded-t-2xl shrink-0">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle font-semibold">
            Verification panel
          </p>
          <h2 className="text-lg font-semibold text-ink-secondary tracking-tight">
            {HMRC_CHECKS_PASSED}/{HMRC_CHECKS_TOTAL} HMRC checks · zero LLM tax math
          </h2>
        </div>
        <button
          type="button"
          className="btn-secondary text-[13px] !py-2 !px-3"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="overflow-y-auto overflow-x-hidden p-5 space-y-6 flex-1 min-h-0">
        <EvalsSafetyPanel />
        <div className="workbench-card p-5 sm:p-6">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted font-medium">
            Architecture
          </p>
          <pre className="mt-4 text-[11px] sm:text-xs font-mono leading-relaxed overflow-x-auto text-muted bg-stone rounded-xl border border-border p-4">
{`Your inputs (browser-local)
  ↓
TaxJurisdictionPack registry (UK live · US/CA/AU coming soon)
  ↓
Versioned GOV.UK config (2025/26 · 2026/27)
  ↓
Deterministic rules engine  ← ${HMRC_CHECKS_TOTAL} Vitest checks
  ↓
Narrow SLM modules (classify · explain only — stubs without API key)
  ↓
Cited actions · Accountant Pack · share link`}
          </pre>
        </div>
      </div>
    </dialog>
  )
}