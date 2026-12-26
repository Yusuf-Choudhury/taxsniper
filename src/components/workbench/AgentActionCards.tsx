import { useMemo } from 'react'
import type { TaxAction, TaxPositionInput } from '../../engine/types'
import {
  applyApprovedActions,
  filterVisibleActions,
  savingsFromApproval,
  type ActionUserState,
} from '../../engine/actionState'
import { formatEstimatedValueRange, formatGBP } from '../../utils/format'
import { GovChip } from './evalsUi'
import { calculateTaxPosition } from '../../engine/calculator'

interface AgentActionCardsProps {
  input: TaxPositionInput
  actions: TaxAction[]
  actionState: Record<string, ActionUserState>
  onActionStateChange: (next: Record<string, ActionUserState>) => void
  onInputChange: (next: TaxPositionInput) => void
}

export function AgentActionCards({
  input,
  actions,
  actionState,
  onActionStateChange,
  onInputChange,
}: AgentActionCardsProps) {
  const visible = useMemo(
    () => filterVisibleActions(actions, actionState),
    [actions, actionState],
  )

  const applyOne = (id: string, disposition: ActionUserState['disposition'], editedValue?: number) => {
    const nextState = {
      ...actionState,
      [id]: { disposition, editedValue },
    }
    onActionStateChange(nextState)
    if (disposition === 'approved') {
      const adjusted = applyApprovedActions(input, actions, nextState)
      onInputChange(adjusted)
    }
  }

  const liveTax = useMemo(() => calculateTaxPosition(input).incomeTax, [input])

  if (!visible.length) {
    return (
      <p className="text-sm text-ink-muted">All suggested moves dismissed — add income or reset personas.</p>
    )
  }

  return (
    <ul className="space-y-3">
      {visible.map((action) => (
        <li key={action.id} className="rounded-xl border border-border p-4 bg-white">
          <p className="text-sm font-semibold text-ink-secondary leading-snug">{action.title}</p>
          <p className="mt-2 text-xs text-ink-muted leading-relaxed">{action.summary}</p>
          <p className="mt-2 font-mono text-sm tabular-nums text-ink">
            Est. {formatEstimatedValueRange(action.estimatedValueMin, action.estimatedValueMax)} ·{' '}
            midpoint {formatGBP(savingsFromApproval(action))}
          </p>
          <GovChip ruleId={action.ruleId} title={action.source.title} url={action.source.url} />
          <p className="mt-2 text-[10px] text-ink-subtle font-mono">
            Live Income Tax (est.): {formatGBP(liveTax)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-volt text-[12px] !py-2 min-h-[40px]"
              onClick={() => applyOne(action.id, 'approved')}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn-secondary text-[12px] !py-2 min-h-[40px]"
              onClick={() => {
                const bump = savingsFromApproval(action)
                applyOne(action.id, 'approved', bump)
              }}
            >
              Edit £
            </button>
            <button
              type="button"
              className="text-[12px] font-semibold text-ink-muted px-3 min-h-[40px]"
              onClick={() => applyOne(action.id, 'dismissed')}
            >
              Dismiss
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}