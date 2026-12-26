import { describe, expect, it } from 'vitest'
import { applyApprovedActions, filterVisibleActions, savingsFromApproval } from './actionState'
import { calculateTaxPosition } from './calculator'
import { freelancerPayePersona } from '../data/personas'

describe('action cards state', () => {
  const result = calculateTaxPosition(freelancerPayePersona)
  const pension = result.actions.find((a) => a.id === 'pension-contribution')

  it('dismiss hides action', () => {
    const visible = filterVisibleActions(result.actions, {
      [result.actions[0]!.id]: { disposition: 'dismissed' },
    })
    expect(visible.length).toBe(result.actions.length - 1)
  })

  it('approve pension increases contributions', () => {
    if (!pension) return
    const next = applyApprovedActions(freelancerPayePersona, result.actions, {
      [pension.id]: { disposition: 'approved', editedValue: 4000 },
    })
    expect(next.pensionContributions).toBeGreaterThan(freelancerPayePersona.pensionContributions)
  })

  it('approve expense bumps allowable', () => {
    const expense = result.actions.find((a) => a.id === 'expense-review')
    if (!expense) return
    const next = applyApprovedActions(freelancerPayePersona, result.actions, {
      [expense.id]: { disposition: 'approved', editedValue: 500 },
    })
    expect(next.allowableExpenses).toBe(freelancerPayePersona.allowableExpenses + 500)
  })

  it('savings midpoint', () => {
    const a = result.actions[0]!
    expect(savingsFromApproval(a)).toBe(
      Math.round((a.estimatedValueMin + a.estimatedValueMax) / 2),
    )
  })
})