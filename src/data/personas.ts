import type { TaxPositionInput } from '../engine/types'
import { DEFAULT_TAX_YEAR_ID } from '../config'

export interface PersonaPreset {
  id: string
  label: string
  shortLabel: string
  chipLabel: string
  description: string
  input: TaxPositionInput
}

export const sideIncomeFreelancer: TaxPositionInput = {
  taxYearId: DEFAULT_TAX_YEAR_ID,
  employmentIncome: 38_000,
  selfEmployedIncome: 18_000,
  allowableExpenses: 2_400,
  expenseLines: [
    { id: '1', description: 'Adobe Creative Cloud subscription', amount: 540 },
    { id: '2', description: 'WeWork day passes and London travel', amount: 620 },
    { id: '3', description: 'Freelance accountant review call', amount: 280 },
    { id: '4', description: 'Client marketing — LinkedIn ads', amount: 460 },
    { id: '5', description: 'Home office broadband (mixed use)', amount: 500 },
  ],
  pensionContributions: 0,
  isaContributions: 0,
  studentLoanPlan: 'plan2',
  vatRegistered: false,
  otherIncome: 0,
}

export const paTaperEarner: TaxPositionInput = {
  taxYearId: DEFAULT_TAX_YEAR_ID,
  employmentIncome: 108_000,
  selfEmployedIncome: 6_000,
  allowableExpenses: 500,
  expenseLines: [
    { id: 'p1', description: 'Consulting software subscriptions', amount: 320 },
    { id: 'p2', description: 'Client dinner (mixed use)', amount: 180 },
  ],
  pensionContributions: 0,
  isaContributions: 2_000,
  studentLoanPlan: 'plan2',
  vatRegistered: false,
  otherIncome: 0,
}

export const vatEdgeSoleTrader: TaxPositionInput = {
  taxYearId: DEFAULT_TAX_YEAR_ID,
  employmentIncome: 0,
  selfEmployedIncome: 88_000,
  allowableExpenses: 2_000,
  expenseLines: [
    { id: 'v1', description: 'Shopify + payment fees', amount: 840 },
    { id: 'v2', description: 'Packaging and postage', amount: 620 },
    { id: 'v3', description: 'Paid social ads', amount: 540 },
  ],
  pensionContributions: 3_600,
  isaContributions: 0,
  studentLoanPlan: 'none',
  vatRegistered: false,
  otherIncome: 0,
}

export const PERSONA_PRESETS: PersonaPreset[] = [
  {
    id: 'freelancer',
    label: 'Side-Income Freelancer (£38k + £18k)',
    shortLabel: 'Side-Income Freelancer',
    chipLabel: 'Side-Income Freelancer · £56k',
    description: 'Default ForgeHacks demo persona',
    input: sideIncomeFreelancer,
  },
  {
    id: 'pa-taper',
    label: 'PA-Taper Earner (£108k + £6k)',
    shortLabel: 'PA-Taper Earner',
    chipLabel: 'PA-Taper Earner · £108k',
    description: 'Personal Allowance taper from £100k',
    input: paTaperEarner,
  },
  {
    id: 'vat-edge',
    label: 'VAT-Edge Sole Trader (£88k self-employed)',
    shortLabel: 'VAT-Edge Sole Trader',
    chipLabel: 'VAT-Edge Sole Trader · £88k',
    description: 'VAT £90k + MTD Apr 2026 signals',
    input: vatEdgeSoleTrader,
  },
]

/** @deprecated use sideIncomeFreelancer */
export const samplePersona = sideIncomeFreelancer