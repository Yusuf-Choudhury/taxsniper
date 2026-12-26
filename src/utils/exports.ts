import type { TaxPositionInput, TaxPositionResult } from '../engine/types'
import type { UnifiedLedgerLine } from '../ledger/types'
import { formatGBP } from './format'

export function buildXeroCsv(lines: UnifiedLedgerLine[]): string {
  const header = 'Date,Description,Amount,Account Code,Tax Type,Reference'
  const rows = lines.map((l) => {
    const account =
      l.sa103 === 'turnover'
        ? '200'
        : l.sa103 === 'bank-charges'
          ? '404'
          : l.sa103 === 'advertising'
            ? '400'
            : '429'
    const signed =
      l.kind === 'gross_revenue' || l.kind === 'payout' ? l.amount : -l.amount
    return [
      l.date || '',
      `"${l.description.replace(/"/g, '""')}"`,
      signed.toFixed(2),
      account,
      'No VAT',
      l.platform,
    ].join(',')
  })
  return [header, ...rows].join('\n')
}

export function buildSa103Csv(input: TaxPositionInput, result: TaxPositionResult): string {
  const rows = [
    ['Field', 'Amount (GBP)'],
    ['Trading turnover', input.selfEmployedIncome.toFixed(2)],
    ['Allowable expenses', input.allowableExpenses.toFixed(2)],
    ['Trading profit', result.tradingProfit.toFixed(2)],
    ['Income Tax (est.)', result.incomeTax.toFixed(2)],
    ['Class 4 NIC (est.)', result.class4Nic.toFixed(2)],
    ['Student loan (est.)', result.studentLoanRepayment.toFixed(2)],
  ]
  return rows.map((r) => r.join(',')).join('\n')
}

export function buildMonthlyTaxBrief(
  input: TaxPositionInput,
  result: TaxPositionResult,
  reservePct: number,
): string {
  const month = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  return [
    `TaxSniper Monthly Tax Brief — ${month} (sample / estimated)`,
    `Tax year: ${result.taxYear.label}`,
    ``,
    `Total income in model: ${formatGBP(input.employmentIncome + input.selfEmployedIncome)}`,
    `Estimated HMRC + loan deductions: ${formatGBP(result.totalEstimatedDeductions)}`,
    `Recommended reserve on payouts: ${reservePct.toFixed(1)}%`,
    ``,
    `Threshold alerts: ${result.thresholdWarnings.map((w) => w.title).join('; ') || 'None flagged'}`,
    ``,
    'Generated client-side — not regulated tax advice.',
  ].join('\n')
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}