import type { TaxPositionInput } from '../engine/types'
import { DEFAULT_TAX_YEAR_ID } from '../config'
import { mergeLedgerIntoInput } from '../ledger/applyLedger'
import { ingestPlatformCsv } from '../ledger/parsers'
import { SAMPLE_SHOPIFY_CSV, SAMPLE_STRIPE_CSV } from './syntheticLedgers'

export interface PersonaPreset {
  id: string
  label: string
  shortLabel: string
  chipLabel: string
  description: string
  sampleDataLabel: string
  input: TaxPositionInput
}

function stripeLedgerPersona(
  base: Omit<TaxPositionInput, 'ledgerLines' | 'expenseLines' | 'allowableExpenses' | 'selfEmployedIncome'>,
  csv: string,
  selfEmployed: number,
  expenses: number,
): TaxPositionInput {
  const ingested = ingestPlatformCsv(csv)
  const merged = mergeLedgerIntoInput(
    {
      ...base,
      selfEmployedIncome: selfEmployed,
      allowableExpenses: expenses,
      expenseLines: [],
    },
    ingested.lines,
  )
  return merged
}

export const creatorUgcPersona: TaxPositionInput = stripeLedgerPersona(
  {
    taxYearId: DEFAULT_TAX_YEAR_ID,
    employmentIncome: 0,
    pensionContributions: 0,
    isaContributions: 3_000,
    studentLoanPlan: 'plan2',
    vatRegistered: false,
    otherIncome: 0,
  },
  SAMPLE_STRIPE_CSV,
  68_000,
  4_200,
)

export const shopifyTikTokPersona: TaxPositionInput = stripeLedgerPersona(
  {
    taxYearId: DEFAULT_TAX_YEAR_ID,
    employmentIncome: 0,
    pensionContributions: 0,
    isaContributions: 0,
    studentLoanPlan: 'none',
    vatRegistered: false,
    otherIncome: 0,
  },
  SAMPLE_SHOPIFY_CSV,
  112_000,
  18_500,
)

export const freelancerPayePersona: TaxPositionInput = {
  taxYearId: DEFAULT_TAX_YEAR_ID,
  employmentIncome: 52_000,
  selfEmployedIncome: 44_000,
  allowableExpenses: 6_800,
  expenseLines: [
    { id: 'f1', description: 'Figma + Notion subscriptions', amount: 420 },
    { id: 'f2', description: 'Client travel — train tickets', amount: 1_240 },
    { id: 'f3', description: 'Co-working day passes', amount: 960 },
    { id: 'f4', description: 'Accountant year-end review', amount: 680 },
    { id: 'f5', description: 'Home office broadband (mixed use)', amount: 480 },
  ],
  pensionContributions: 2_000,
  isaContributions: 0,
  studentLoanPlan: 'plan2',
  vatRegistered: false,
  otherIncome: 0,
}

export const PERSONA_PRESETS: PersonaPreset[] = [
  {
    id: 'creator-ugc',
    label: 'Creator / UGC · £68k (sample)',
    shortLabel: 'Creator / UGC',
    chipLabel: 'Creator / UGC · £68k',
    description: 'Stripe-led creator with UGC retainers — synthetic sample ledger',
    sampleDataLabel: 'Sample data',
    input: creatorUgcPersona,
  },
  {
    id: 'shopify-tiktok',
    label: 'Shopify / TikTok Shop · £112k (sample)',
    shortLabel: 'Shopify / TikTok',
    chipLabel: 'Shopify / TikTok · £112k',
    description: 'Crosses VAT £90k rolling threshold and £100k PA taper — sample data',
    sampleDataLabel: 'Sample data',
    input: shopifyTikTokPersona,
  },
  {
    id: 'freelancer-paye',
    label: 'Freelancer + PAYE salary · £96k (sample)',
    shortLabel: 'Freelancer + PAYE',
    chipLabel: 'Freelancer + PAYE · £96k',
    description: 'Mixed employment + self-employment near higher-rate band',
    sampleDataLabel: 'Sample data',
    input: freelancerPayePersona,
  },
]

/** @deprecated use creatorUgcPersona */
export const sideIncomeFreelancer = creatorUgcPersona

/** @deprecated */
export const samplePersona = creatorUgcPersona

export const paTaperEarner = shopifyTikTokPersona
export const vatEdgeSoleTrader = creatorUgcPersona