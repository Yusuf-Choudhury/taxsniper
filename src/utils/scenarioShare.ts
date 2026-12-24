import {
  DEFAULT_TAX_YEAR_ID,
  type StudentLoanPlan,
  type TaxYearConfig,
} from '../config'
import type { TaxPositionInput } from '../engine/types'

const TAX_YEAR_IDS: TaxYearConfig['id'][] = ['2025-26', '2026-27']

const LOAN_PLANS: StudentLoanPlan[] = [
  'none',
  'plan1',
  'plan2',
  'plan4',
  'plan5',
  'postgraduate',
]

function parseNonNegInt(raw: string | null): number | undefined {
  if (raw == null || raw === '') return undefined
  const n = Number(raw.replace(/,/g, ''))
  if (!Number.isFinite(n) || n < 0) return undefined
  return Math.round(n)
}

function parseTaxYear(raw: string | null): TaxYearConfig['id'] | undefined {
  if (!raw) return undefined
  return TAX_YEAR_IDS.includes(raw as TaxYearConfig['id'])
    ? (raw as TaxYearConfig['id'])
    : undefined
}

function parseLoan(raw: string | null): StudentLoanPlan | undefined {
  if (!raw) return undefined
  const v = raw.toLowerCase() as StudentLoanPlan
  return LOAN_PLANS.includes(v) ? v : undefined
}

/** Serialises shareable numeric scenario fields (no expense line descriptions). */
export function scenarioToSearchParams(input: TaxPositionInput): URLSearchParams {
  const p = new URLSearchParams()
  p.set('year', input.taxYearId)
  p.set('emp', String(Math.round(input.employmentIncome)))
  p.set('se', String(Math.round(input.selfEmployedIncome)))
  p.set('exp', String(Math.round(input.allowableExpenses)))
  if (input.studentLoanPlan !== 'none') {
    p.set('loan', input.studentLoanPlan)
  }
  if (input.pensionContributions > 0) {
    p.set('pen', String(Math.round(input.pensionContributions)))
  }
  if (input.isaContributions > 0) {
    p.set('isa', String(Math.round(input.isaContributions)))
  }
  if (input.otherIncome > 0) {
    p.set('other', String(Math.round(input.otherIncome)))
  }
  if (input.vatRegistered) {
    p.set('vat', '1')
  }
  return p
}

export function buildScenarioShareUrl(input: TaxPositionInput): string {
  const url = new URL(window.location.href)
  url.search = scenarioToSearchParams(input).toString()
  return url.toString()
}

/** Returns partial overrides when the query contains a scenario; otherwise null. */
export function parseScenarioSearch(search: string): Partial<TaxPositionInput> | null {
  const raw = search.startsWith('?') ? search.slice(1) : search
  if (!raw) return null
  const params = new URLSearchParams(raw)
  const hasScenario =
    params.has('year') || params.has('emp') || params.has('se') || params.has('exp')
  if (!hasScenario) return null

  const patch: Partial<TaxPositionInput> = {}

  const year = parseTaxYear(params.get('year'))
  if (year) patch.taxYearId = year
  else if (params.has('year')) return null

  if (params.has('emp')) {
    const emp = parseNonNegInt(params.get('emp'))
    if (emp === undefined) return null
    patch.employmentIncome = emp
  }
  if (params.has('se')) {
    const se = parseNonNegInt(params.get('se'))
    if (se === undefined) return null
    patch.selfEmployedIncome = se
  }
  if (params.has('exp')) {
    const exp = parseNonNegInt(params.get('exp'))
    if (exp === undefined) return null
    patch.allowableExpenses = exp
  }
  if (params.has('pen')) {
    const pen = parseNonNegInt(params.get('pen'))
    if (pen === undefined) return null
    patch.pensionContributions = pen
  }
  if (params.has('isa')) {
    const isa = parseNonNegInt(params.get('isa'))
    if (isa === undefined) return null
    patch.isaContributions = isa
  }
  if (params.has('other')) {
    const other = parseNonNegInt(params.get('other'))
    if (other === undefined) return null
    patch.otherIncome = other
  }
  const loan = parseLoan(params.get('loan'))
  if (params.has('loan') && !loan) return null
  if (loan) patch.studentLoanPlan = loan
  if (params.get('vat') === '1') patch.vatRegistered = true

  return patch
}

export function applyScenarioPatch(
  base: TaxPositionInput,
  patch: Partial<TaxPositionInput>,
  options?: { clearExpenseLines?: boolean },
): TaxPositionInput {
  const clearExpenseLines = options?.clearExpenseLines ?? false
  return {
    ...base,
    ...patch,
    taxYearId: patch.taxYearId ?? base.taxYearId ?? DEFAULT_TAX_YEAR_ID,
    expenseLines: clearExpenseLines ? [] : base.expenseLines,
  }
}

export function readScenarioFromLocationSearch(search: string): Partial<TaxPositionInput> | null {
  return parseScenarioSearch(search)
}