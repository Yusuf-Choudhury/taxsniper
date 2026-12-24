import type { TaxPositionInput } from '../engine/types'
import { DEFAULT_TAX_YEAR_ID } from '../config'

export const samplePersona: TaxPositionInput = {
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