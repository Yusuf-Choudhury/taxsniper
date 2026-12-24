import type { TaxYearConfig } from '../types'
import { DATE_CHECKED } from '../types'

const incomeTaxPublication = {
  title: 'Income Tax rates and allowances for current and previous tax years',
  url: 'https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past',
  dateChecked: DATE_CHECKED,
}

const budgetAnnex = {
  title: 'Budget 2025 — Annex A: rates and allowances (2026 to 2027)',
  url: 'https://www.gov.uk/government/publications/budget-2025-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances',
  dateChecked: DATE_CHECKED,
}

const class4Source = budgetAnnex
const vatSource = budgetAnnex

const tradingAllowanceSource = {
  title: 'Trading and property allowances',
  url: 'https://www.gov.uk/guidance/trading-and-property-allowances',
  dateChecked: DATE_CHECKED,
}

const isaSource = {
  title: 'Individual Savings Accounts (ISAs)',
  url: 'https://www.gov.uk/individual-savings-accounts',
  dateChecked: DATE_CHECKED,
}

const studentLoanEmployerGuidance = {
  title: 'Student loan and postgraduate loan repayment guidance for employers',
  url: 'https://www.gov.uk/guidance/special-rules-for-student-loans',
  dateChecked: DATE_CHECKED,
}

const studentLoanPayrollSpec = {
  title: 'Collection of student loans from 6 April 2026',
  url: 'https://www.gov.uk/government/publications/payroll-technical-specifications-student-loans/collection-of-student-loans-from-6-april-2026',
  dateChecked: DATE_CHECKED,
}

const mtdSource = {
  title: 'Find out if and when you need to use Making Tax Digital for Income Tax',
  url: 'https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax',
  dateChecked: DATE_CHECKED,
}

export const taxYear202627: TaxYearConfig = {
  id: '2026-27',
  label: '2026/27',
  region: 'england-wales-ni',
  personalAllowance: {
    value: 12_570,
    ruleId: 'pa-standard-2026-27',
    source: incomeTaxPublication,
  },
  personalAllowanceTaperStart: {
    value: 100_000,
    ruleId: 'pa-taper-start-2026-27',
    source: incomeTaxPublication,
  },
  personalAllowanceZeroIncome: {
    value: 125_140,
    ruleId: 'pa-zero-2026-27',
    source: {
      title: 'Income Tax rates and Personal Allowances',
      url: 'https://www.gov.uk/income-tax-rates',
      dateChecked: DATE_CHECKED,
    },
  },
  basicRatePercent: {
    value: 20,
    ruleId: 'it-basic-rate-pct-2026-27',
    source: budgetAnnex,
  },
  higherRatePercent: {
    value: 40,
    ruleId: 'it-higher-rate-pct-2026-27',
    source: budgetAnnex,
  },
  additionalRatePercent: {
    value: 45,
    ruleId: 'it-additional-rate-pct-2026-27',
    source: budgetAnnex,
  },
  basicRateBandWidth: {
    value: 37_700,
    ruleId: 'it-basic-band-width-2026-27',
    source: incomeTaxPublication,
  },
  higherRateTaxableUpper: {
    value: 125_140,
    ruleId: 'it-higher-taxable-upper-2026-27',
    source: incomeTaxPublication,
  },
  class4LowerProfitsLimit: {
    value: 12_570,
    ruleId: 'class4-lpl-2026-27',
    source: class4Source,
  },
  class4UpperProfitsLimit: {
    value: 50_270,
    ruleId: 'class4-upl-2026-27',
    source: class4Source,
  },
  class4MainRate: {
    value: 6,
    ruleId: 'class4-main-rate-2026-27',
    source: class4Source,
  },
  class4UpperRate: {
    value: 2,
    ruleId: 'class4-upper-rate-2026-27',
    source: class4Source,
  },
  vatRegistrationThreshold: {
    value: 90_000,
    ruleId: 'vat-registration-2026-27',
    source: vatSource,
  },
  tradingAllowance: {
    value: 1_000,
    ruleId: 'trading-allowance-2026-27',
    source: tradingAllowanceSource,
  },
  isaAnnualAllowance: {
    value: 20_000,
    ruleId: 'isa-allowance-2026-27',
    source: isaSource,
  },
  studentLoans: [
    {
      plan: 'plan1',
      annualThreshold: {
        value: 26_900,
        ruleId: 'sl-plan1-threshold-2026-27',
        source: studentLoanPayrollSpec,
      },
      repaymentRate: {
        value: 9,
        ruleId: 'sl-plan1-rate-2026-27',
        source: studentLoanEmployerGuidance,
      },
    },
    {
      plan: 'plan2',
      annualThreshold: {
        value: 29_385,
        ruleId: 'sl-plan2-threshold-2026-27',
        source: studentLoanPayrollSpec,
      },
      repaymentRate: {
        value: 9,
        ruleId: 'sl-plan2-rate-2026-27',
        source: studentLoanEmployerGuidance,
      },
    },
    {
      plan: 'plan4',
      annualThreshold: {
        value: 33_795,
        ruleId: 'sl-plan4-threshold-2026-27',
        source: studentLoanPayrollSpec,
      },
      repaymentRate: {
        value: 9,
        ruleId: 'sl-plan4-rate-2026-27',
        source: studentLoanEmployerGuidance,
      },
    },
    {
      plan: 'plan5',
      annualThreshold: {
        value: 25_000,
        ruleId: 'sl-plan5-threshold-2026-27',
        source: {
          title: 'Student loans: a guide to terms and conditions 2026 to 2027',
          url: 'https://www.gov.uk/government/publications/student-loans-a-guide-to-terms-and-conditions/student-loans-a-guide-to-terms-and-conditions-2026-to-2027',
          dateChecked: DATE_CHECKED,
        },
      },
      repaymentRate: {
        value: 9,
        ruleId: 'sl-plan5-rate-2026-27',
        source: studentLoanEmployerGuidance,
      },
    },
    {
      plan: 'postgraduate',
      annualThreshold: {
        value: 21_000,
        ruleId: 'sl-pg-threshold-2026-27',
        source: studentLoanPayrollSpec,
      },
      repaymentRate: {
        value: 6,
        ruleId: 'sl-pg-rate-2026-27',
        source: studentLoanEmployerGuidance,
      },
    },
  ],
  mtdThresholds: [
    {
      qualifyingIncomeOver: {
        value: 50_000,
        ruleId: 'mtd-50k-2024-25',
        source: mtdSource,
      },
      startDate: {
        value: '2026-04-06',
        ruleId: 'mtd-start-2026-04-06',
        source: mtdSource,
      },
      referenceTaxYear: '2024/25',
    },
    {
      qualifyingIncomeOver: {
        value: 30_000,
        ruleId: 'mtd-30k-2025-26',
        source: mtdSource,
      },
      startDate: {
        value: '2027-04-06',
        ruleId: 'mtd-start-2027-04-06',
        source: mtdSource,
      },
      referenceTaxYear: '2025/26',
    },
    {
      qualifyingIncomeOver: {
        value: 20_000,
        ruleId: 'mtd-20k-2026-27',
        source: mtdSource,
      },
      startDate: {
        value: '2028-04-06',
        ruleId: 'mtd-start-2028-04-06',
        source: mtdSource,
      },
      referenceTaxYear: '2026/27',
    },
  ],
}