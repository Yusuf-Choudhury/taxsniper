import type { LedgerLineKind, LedgerPlatform, Sa103Category } from './types'
import { classifyExpenseSync } from '../slm/expenseClassifier'

export interface LedgerClassification {
  sa103: Sa103Category
  confidenceScore: number
  abstain: boolean
}

const KIND_SA103: Partial<Record<LedgerLineKind, Sa103Category>> = {
  gross_revenue: 'turnover',
  refund: 'turnover',
  platform_fee: 'bank-charges',
  fx_fee: 'bank-charges',
  payout: 'turnover',
}

function likelihoodToScore(likelihood: string): number {
  if (likelihood === 'high') return 92
  if (likelihood === 'medium') return 72
  return 38
}

export function classifyLedgerLine(input: {
  platform: LedgerPlatform
  kind: LedgerLineKind
  description: string
  amount: number
}): LedgerClassification {
  if (input.kind === 'gross_revenue' || input.kind === 'refund') {
    return { sa103: 'turnover', confidenceScore: 95, abstain: false }
  }
  if (input.kind === 'platform_fee' || input.kind === 'fx_fee') {
    return { sa103: 'bank-charges', confidenceScore: 90, abstain: false }
  }
  if (input.kind === 'payout') {
    return { sa103: 'turnover', confidenceScore: 85, abstain: false }
  }

  const expense = classifyExpenseSync({
    description: `${input.platform}: ${input.description}`,
    amount: input.amount,
  })

  const sa103FromCategory: Record<string, Sa103Category> = {
    'software-subscriptions': 'phone-office',
    travel: 'car-van-travel',
    'professional-fees': 'professional-fees',
    marketing: 'advertising',
    'office-supplies': 'phone-office',
    'home-office': 'rent-rates',
    'mixed-use': 'needs-review',
    'personal-travel': 'needs-review',
    'personal-leisure': 'needs-review',
    'out-of-scope': 'needs-review',
    unknown: 'needs-review',
  }

  const sa103 = KIND_SA103[input.kind] ?? sa103FromCategory[expense.category] ?? 'needs-review'
  const confidenceScore = likelihoodToScore(expense.allowableLikelihood)
  const abstain =
    expense.allowableLikelihood === 'needs-accountant' || sa103 === 'needs-review'

  return { sa103, confidenceScore, abstain }
}

export function reviewQueue(lines: Array<{ abstain: boolean; id: string }>): string[] {
  return lines.filter((l) => l.abstain).map((l) => l.id)
}