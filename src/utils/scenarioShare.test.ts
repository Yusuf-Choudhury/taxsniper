import { describe, expect, it } from 'vitest'
import { sideIncomeFreelancer } from '../data/personas'
import { cloneInput } from './metrics'
import {
  applyScenarioPatch,
  parseScenarioSearch,
  scenarioToSearchParams,
} from './scenarioShare'

describe('scenarioShare', () => {
  it('round-trips numeric scenario via query string', () => {
    const input = cloneInput(sideIncomeFreelancer)
    input.employmentIncome = 38_000
    input.selfEmployedIncome = 18_000
    input.allowableExpenses = 2_400
    input.studentLoanPlan = 'plan2'
    input.taxYearId = '2025-26'

    const qs = scenarioToSearchParams(input).toString()
    expect(qs).toContain('year=2025-26')
    expect(qs).toContain('emp=38000')
    expect(qs).toContain('se=18000')
    expect(qs).toContain('exp=2400')
    expect(qs).toContain('loan=plan2')

    const patch = parseScenarioSearch(`?${qs}`)
    expect(patch).not.toBeNull()
    const merged = applyScenarioPatch(cloneInput(sideIncomeFreelancer), patch!, {
      clearExpenseLines: true,
    })
    expect(merged.taxYearId).toBe('2025-26')
    expect(merged.employmentIncome).toBe(38_000)
    expect(merged.selfEmployedIncome).toBe(18_000)
    expect(merged.allowableExpenses).toBe(2_400)
    expect(merged.studentLoanPlan).toBe('plan2')
    expect(merged.expenseLines).toEqual([])
  })

  it('returns null for invalid loan plan', () => {
    expect(parseScenarioSearch('?year=2025-26&loan=invalid')).toBeNull()
  })

  it('returns null when search is empty', () => {
    expect(parseScenarioSearch('')).toBeNull()
  })
})