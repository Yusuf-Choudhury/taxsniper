import type { TaxPositionInput } from '../../engine/types'
import { formatGBP } from '../../utils/format'

interface EvidenceVaultProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
}

export function EvidenceVault({ input, onChange }: EvidenceVaultProps) {
  if (!input.expenseLines.length) return null

  return (
    <div className="workbench-card p-4 sm:p-5" id="evidence-vault">
      <h3 className="text-sm font-semibold text-ink-secondary">Evidence vault</h3>
      <p className="mt-1 text-xs text-ink-muted">
        Tag receipt notes client-side — never uploaded.
      </p>
      <ul className="mt-4 space-y-3 max-h-64 overflow-y-auto">
        {input.expenseLines.map((line) => (
          <li key={line.id} className="rounded-lg border border-border p-3">
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-ink-secondary leading-snug">{line.description}</span>
              <span className="font-mono tabular-nums shrink-0">{formatGBP(line.amount)}</span>
            </div>
            <input
              className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-xs min-h-[40px]"
              placeholder="Receipt note / evidence tag"
              value={line.evidenceNote ?? ''}
              onChange={(e) => {
                const expenseLines = input.expenseLines.map((l) =>
                  l.id === line.id ? { ...l, evidenceNote: e.target.value } : l,
                )
                onChange({ ...input, expenseLines })
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}