import type { TaxPositionInput } from '../engine/types'
import type { UnifiedLedgerLine } from './types'
import { ledgerTradingTotals } from './aggregate'

export function ledgerToExpenseLines(lines: UnifiedLedgerLine[]): TaxPositionInput['expenseLines'] {
  return lines
    .filter((l) => l.kind === 'expense' || l.kind === 'platform_fee' || l.kind === 'fx_fee')
    .map((l) => ({
      id: l.id,
      description: l.description,
      amount: l.amount,
      platform: l.platform,
      evidenceNote: '',
      userApproved: !l.abstain,
      sa103Category: l.sa103,
    }))
}

export function mergeLedgerIntoInput(
  base: TaxPositionInput,
  lines: UnifiedLedgerLine[],
  opts?: { keepEmployment?: boolean },
): TaxPositionInput {
  const { grossTurnover, allowableFromLedger } = ledgerTradingTotals(lines)
  const expenseLines = ledgerToExpenseLines(lines)
  const approvedDeductible = expenseLines
    .filter((e) => e.userApproved !== false)
    .reduce((s, e) => s + e.amount, 0)

  return {
    ...base,
    selfEmployedIncome:
      grossTurnover > 0
        ? Math.max(base.selfEmployedIncome, grossTurnover)
        : base.selfEmployedIncome,
    employmentIncome: opts?.keepEmployment ? base.employmentIncome : base.employmentIncome,
    allowableExpenses: approvedDeductible || allowableFromLedger || base.allowableExpenses,
    expenseLines: expenseLines.length ? expenseLines : base.expenseLines,
    ledgerLines: lines,
  }
}