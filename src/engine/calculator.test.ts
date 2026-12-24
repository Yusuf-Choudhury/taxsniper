import { describe, expect, it } from 'vitest'
import { getTaxYear } from '../config'
import {
  calculateTaxPosition,
  class4NicOnProfits,
  personalAllowanceForIncome,
  studentLoanRepayment,
} from './calculator'

const config = getTaxYear('2025-26')

describe('personal allowance taper', () => {
  it('keeps full allowance at £100,000 adjusted net income', () => {
    expect(personalAllowanceForIncome(100_000, config)).toBe(12_570)
  })

  it('reduces allowance to zero at £125,140 adjusted net income', () => {
    expect(personalAllowanceForIncome(125_140, config)).toBe(0)
  })

  it('applies £1 reduction per £2 between taper points', () => {
    expect(personalAllowanceForIncome(110_000, config)).toBe(7_570)
  })
})

describe('higher-rate boundary', () => {
  it('taxes income exactly at the basic-rate ceiling within basic band only', () => {
    const result = calculateTaxPosition({
      taxYearId: '2025-26',
      employmentIncome: 50_270,
      selfEmployedIncome: 0,
      allowableExpenses: 0,
      expenseLines: [],
      pensionContributions: 0,
      isaContributions: 0,
      studentLoanPlan: 'none',
      vatRegistered: false,
      otherIncome: 0,
    })
    expect(result.taxableIncome).toBe(37_700)
    expect(result.incomeTax).toBe(7_540)
    expect(result.incomeTaxBands.every((b) => b.label.includes('Basic'))).toBe(
      true,
    )
  })
})

describe('Class 4 NIC', () => {
  it('charges nothing at the lower profits limit', () => {
    expect(class4NicOnProfits(12_570, config)).toBe(0)
  })

  it('charges 6% just above the lower profits limit', () => {
    expect(class4NicOnProfits(12_571, config)).toBe(0.06)
  })

  it('charges 2% above the upper profits limit', () => {
    const nic = class4NicOnProfits(55_000, config)
    expect(nic).toBeCloseTo(
      (50_270 - 12_570) * 0.06 + (55_000 - 50_270) * 0.02,
      2,
    )
  })
})

describe('Plan 2 student loan', () => {
  it('has zero repayment on the threshold', () => {
    expect(studentLoanRepayment(28_470, 'plan2', config)).toBe(0)
  })

  it('repays 9% above the threshold', () => {
    expect(studentLoanRepayment(28_470 + 1_000, 'plan2', config)).toBe(90)
  })
})

describe('VAT registration threshold config', () => {
  it('stores the GOV.UK £90,000 registration threshold', () => {
    expect(config.vatRegistrationThreshold.value).toBe(90_000)
    expect(config.vatRegistrationThreshold.source.url).toContain('gov.uk')
  })
})

describe('trading allowance', () => {
  it('flags trading allowance territory below £1,000 profit', () => {
    const result = calculateTaxPosition({
      taxYearId: '2025-26',
      employmentIncome: 0,
      selfEmployedIncome: 900,
      allowableExpenses: 0,
      expenseLines: [],
      pensionContributions: 0,
      isaContributions: 0,
      studentLoanPlan: 'none',
      vatRegistered: false,
      otherIncome: 0,
    })
    expect(config.tradingAllowance.value).toBe(1_000)
    expect(
      result.thresholdWarnings.some((w) => w.id === 'trading-allowance'),
    ).toBe(true)
  })
})

describe('MTD qualifying income thresholds', () => {
  it('assigns April 2026 MTD start when turnover exceeds £50,000', () => {
    const result = calculateTaxPosition({
      taxYearId: '2025-26',
      employmentIncome: 0,
      selfEmployedIncome: 50_001,
      allowableExpenses: 0,
      expenseLines: [],
      pensionContributions: 0,
      isaContributions: 0,
      studentLoanPlan: 'none',
      vatRegistered: false,
      otherIncome: 0,
    })
    expect(result.mtd.nextStartDate).toBe('2026-04-06')
    expect(result.mtd.referenceTaxYear).toBe('2024/25')
  })

  it('assigns April 2027 MTD start when turnover exceeds £30,000 but not £50,000', () => {
    const result = calculateTaxPosition({
      taxYearId: '2025-26',
      employmentIncome: 0,
      selfEmployedIncome: 35_000,
      allowableExpenses: 0,
      expenseLines: [],
      pensionContributions: 0,
      isaContributions: 0,
      studentLoanPlan: 'none',
      vatRegistered: false,
      otherIncome: 0,
    })
    expect(result.mtd.nextStartDate).toBe('2027-04-06')
  })
})