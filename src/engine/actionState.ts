import type { TaxAction, TaxPositionInput } from './types'

export type UserActionDisposition = 'pending' | 'approved' | 'dismissed'

export interface ActionUserState {
  disposition: UserActionDisposition
  editedValue?: number
}

export function filterVisibleActions(
  actions: TaxAction[],
  state: Record<string, ActionUserState>,
): TaxAction[] {
  return actions.filter((a) => state[a.id]?.disposition !== 'dismissed')
}

export function applyApprovedActions(
  input: TaxPositionInput,
  actions: TaxAction[],
  state: Record<string, ActionUserState>,
): TaxPositionInput {
  let next = { ...input, expenseLines: input.expenseLines.map((l) => ({ ...l })) }
  for (const action of actions) {
    const s = state[action.id]
    if (!s || s.disposition !== 'approved') continue
    if (action.id === 'pension-contribution') {
      const add = s.editedValue ?? (action.estimatedValueMin + action.estimatedValueMax) / 2 / 0.2
      next = { ...next, pensionContributions: next.pensionContributions + Math.round(add) }
    }
    if (action.id === 'expense-review') {
      const bump = s.editedValue ?? action.estimatedValueMax
      next = { ...next, allowableExpenses: next.allowableExpenses + bump }
    }
    if (action.id === 'vat-registration-review' && !next.vatRegistered) {
      next = { ...next, vatRegistered: true }
    }
  }
  return next
}

export function savingsFromApproval(action: TaxAction): number {
  return Math.round((action.estimatedValueMin + action.estimatedValueMax) / 2)
}