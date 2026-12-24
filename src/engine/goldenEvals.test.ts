import { describe, expect, it } from 'vitest'
import { getTaxYear } from '../config'
import {
  calculateTaxPosition,
  class4NicOnProfits,
  personalAllowanceForIncome,
  studentLoanRepayment,
} from './calculator'
import type { TaxPositionInput } from './types'

function base(overrides: Partial<TaxPositionInput> = {}): TaxPositionInput {
  return {
    taxYearId: '2025-26',
    employmentIncome: 0,
    selfEmployedIncome: 0,
    allowableExpenses: 0,
    expenseLines: [],
    pensionContributions: 0,
    isaContributions: 0,
    studentLoanPlan: 'none',
    vatRegistered: false,
    otherIncome: 0,
    ...overrides,
  }
}

const c2526 = getTaxYear('2025-26')
const c2627 = getTaxYear('2026-27')

describe('golden HMRC 2025/26 boundaries', () => {
  it('personal allowance standard £12,570', () => {
    expect(c2526.personalAllowance.value).toBe(12_570)
    expect(personalAllowanceForIncome(50_000, c2526)).toBe(12_570)
  })

  it('basic-rate cliff taxable band at £50,270 employment only', () => {
    const r = calculateTaxPosition(base({ employmentIncome: 50_270 }))
    expect(r.adjustedNetIncome).toBe(50_270)
    expect(r.taxableIncome).toBe(37_700)
    expect(r.incomeTax).toBe(7_540)
  })

  it('£1 above basic-rate ceiling triggers higher-rate band slice', () => {
    const r = calculateTaxPosition(base({ employmentIncome: 50_271 }))
    expect(r.incomeTaxBands.some((b) => b.label.includes('Higher'))).toBe(true)
  })

  it('60% marginal taper band: PA halves at £110,000 ANI', () => {
    expect(personalAllowanceForIncome(110_000, c2526)).toBe(7_570)
  })

  it('PA fully tapered at £125,140', () => {
    expect(personalAllowanceForIncome(125_140, c2526)).toBe(0)
    const r = calculateTaxPosition(base({ employmentIncome: 125_140 }))
    expect(r.personalAllowanceUsed).toBe(0)
  })

  it('additional-rate slice above £125,140 taxable', () => {
    const r = calculateTaxPosition(base({ employmentIncome: 130_000 }))
    expect(r.incomeTaxBands.some((b) => b.label.includes('Additional'))).toBe(true)
  })

  it('Class 4 zero at lower profits limit £12,570', () => {
    expect(class4NicOnProfits(12_570, c2526)).toBe(0)
  })

  it('Class 4 6% between LPL and UPL £50,270', () => {
    expect(class4NicOnProfits(30_000, c2526)).toBeCloseTo((30_000 - 12_570) * 0.06, 2)
  })

  it('Class 4 2% above UPL', () => {
    expect(class4NicOnProfits(60_000, c2526)).toBeCloseTo(
      (50_270 - 12_570) * 0.06 + (60_000 - 50_270) * 0.02,
      2,
    )
  })

  it('VAT registration threshold £90,000', () => {
    expect(c2526.vatRegistrationThreshold.value).toBe(90_000)
    const r = calculateTaxPosition(
      base({ selfEmployedIncome: 90_000, allowableExpenses: 0 }),
    )
    expect(r.thresholdWarnings.some((w) => w.id === 'vat-threshold')).toBe(true)
  })

  it('trading allowance £1,000 territory', () => {
    expect(c2526.tradingAllowance.value).toBe(1_000)
    const r = calculateTaxPosition(base({ selfEmployedIncome: 950, allowableExpenses: 0 }))
    expect(r.thresholdWarnings.some((w) => w.id === 'trading-allowance')).toBe(true)
  })

  it('MTD £50k qualifying income → Apr 2026', () => {
    const r = calculateTaxPosition(base({ selfEmployedIncome: 50_001 }))
    expect(r.mtd.nextStartDate).toBe('2026-04-06')
  })

  it('MTD £30k–£50k band → Apr 2027', () => {
    const r = calculateTaxPosition(base({ selfEmployedIncome: 35_000 }))
    expect(r.mtd.nextStartDate).toBe('2027-04-06')
  })

  it('MTD £20k band → Apr 2028', () => {
    const r = calculateTaxPosition(base({ selfEmployedIncome: 22_000 }))
    expect(r.mtd.nextStartDate).toBe('2028-04-06')
  })

  it('Plan 1 threshold £26,065 repayment 9%', () => {
    const t = c2526.studentLoans.find((p) => p.plan === 'plan1')!
    expect(t.annualThreshold.value).toBe(26_065)
    expect(studentLoanRepayment(30_000, 'plan1', c2526)).toBeCloseTo((30_000 - 26_065) * 0.09, 2)
  })

  it('Plan 2 threshold £28,470', () => {
    expect(studentLoanRepayment(28_470, 'plan2', c2526)).toBe(0)
    expect(studentLoanRepayment(38_470, 'plan2', c2526)).toBe(900)
  })

  it('Plan 4 threshold £32,745', () => {
    expect(studentLoanRepayment(32_745, 'plan4', c2526)).toBe(0)
  })

  it('Plan 5 threshold £25,000', () => {
    const t = c2526.studentLoans.find((p) => p.plan === 'plan5')!
    expect(t.annualThreshold.value).toBe(25_000)
  })

  it('Postgraduate loan 6% above £21,000', () => {
    expect(studentLoanRepayment(25_000, 'postgraduate', c2526)).toBeCloseTo(240, 2)
  })

  it('ISA allowance headroom action at £20,000 cap', () => {
    expect(c2526.isaAnnualAllowance.value).toBe(20_000)
    const r = calculateTaxPosition(
      base({ employmentIncome: 40_000, isaContributions: 5_000 }),
    )
    expect(r.actions.some((a) => a.id === 'isa-allowance')).toBe(true)
  })

  it('pension relief action when no contributions and income > £20k', () => {
    const r = calculateTaxPosition(base({ employmentIncome: 42_000, pensionContributions: 0 }))
    expect(r.actions.some((a) => a.id === 'pension-contribution')).toBe(true)
  })

  it('pension contributions reduce adjusted net income', () => {
    const r = calculateTaxPosition(
      base({ employmentIncome: 105_000, pensionContributions: 10_000 }),
    )
    expect(r.adjustedNetIncome).toBe(95_000)
    expect(r.personalAllowanceUsed).toBe(12_570)
  })
})

describe('golden HMRC 2026/27 config parity', () => {
  it('loads 2026-27 tax year with GOV.UK cited PA £12,570', () => {
    expect(c2627.id).toBe('2026-27')
    expect(c2627.personalAllowance.value).toBe(12_570)
    expect(c2627.personalAllowance.source.url).toContain('gov.uk')
  })

  it('2026-27 calculator runs MTD thresholds', () => {
    const r = calculateTaxPosition(
      base({ taxYearId: '2026-27', selfEmployedIncome: 48_000 }),
    )
    expect(r.taxYear.label).toBe('2026/27')
    expect(r.mtd.nextStartDate).toBe('2027-04-06')
  })

  it('2026-27 student loan Plan 2 still sourced', () => {
    const plan2 = c2627.studentLoans.find((p) => p.plan === 'plan2')!
    expect(plan2.annualThreshold.source.url).toContain('gov.uk')
    expect(studentLoanRepayment(40_000, 'plan2', c2627)).toBeGreaterThan(0)
  })

  it('2026-27 VAT threshold remains £90,000', () => {
    expect(c2627.vatRegistrationThreshold.value).toBe(90_000)
  })

  it('2026-27 Class 4 limits aligned to £50,270 UPL', () => {
    expect(c2627.class4UpperProfitsLimit.value).toBe(50_270)
  })

  it('combined £56k demo persona effective tax is deterministic', () => {
    const r = calculateTaxPosition(
      base({
        employmentIncome: 38_000,
        selfEmployedIncome: 18_000,
        allowableExpenses: 2_400,
        studentLoanPlan: 'plan2',
      }),
    )
    expect(r.totalEstimatedDeductions).toBeGreaterThan(0)
    expect(r.studentLoanRepayment).toBeGreaterThan(0)
  })
})