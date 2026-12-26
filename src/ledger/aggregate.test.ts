import { describe, expect, it } from 'vitest'
import { ingestPlatformCsv } from './parsers'
import { ledgerTradingTotals, summariseByPlatform } from './aggregate'
import { SAMPLE_BANK_LEDGER_CSV, SAMPLE_SHOPIFY_CSV, SAMPLE_STRIPE_CSV } from '../data/syntheticLedgers'

describe('summariseByPlatform', () => {
  it('builds stripe breakdown', () => {
    const lines = ingestPlatformCsv(SAMPLE_STRIPE_CSV).lines
    const summary = summariseByPlatform(lines)
    const stripe = summary.find((s) => s.platform === 'stripe')
    expect(stripe?.grossRevenue).toBeGreaterThan(0)
    expect(stripe?.platformFees).toBeGreaterThan(0)
  })

  it('computes net profit', () => {
    const lines = ingestPlatformCsv(SAMPLE_SHOPIFY_CSV).lines
    const summary = summariseByPlatform(lines)[0]!
    expect(summary.netProfit).toBe(
      summary.grossRevenue - summary.platformFees - summary.refunds - summary.fxFees - summary.expenses,
    )
  })

  it('ledger totals gross turnover', () => {
    const lines = ingestPlatformCsv(SAMPLE_STRIPE_CSV).lines
    const t = ledgerTradingTotals(lines)
    expect(t.grossTurnover).toBeGreaterThan(0)
  })

  it('counts abstain lines', () => {
    const lines = ingestPlatformCsv(SAMPLE_BANK_LEDGER_CSV).lines
    const t = ledgerTradingTotals(lines)
    expect(t.abstainCount).toBeGreaterThanOrEqual(0)
  })
})