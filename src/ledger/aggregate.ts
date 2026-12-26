import type { LedgerPlatform, PlatformProfitBreakdown, UnifiedLedgerLine } from './types'

const PLATFORM_LABELS: Record<LedgerPlatform, string> = {
  stripe: 'Stripe',
  shopify: 'Shopify',
  amazon: 'Amazon Seller',
  ebay: 'eBay',
  stan: 'Stan Store',
  bank: 'UK Bank',
  generic: 'Other',
}

export function summariseByPlatform(lines: UnifiedLedgerLine[]): PlatformProfitBreakdown[] {
  const buckets = new Map<LedgerPlatform, PlatformProfitBreakdown>()

  function bucket(p: LedgerPlatform): PlatformProfitBreakdown {
    let b = buckets.get(p)
    if (!b) {
      b = {
        platform: p,
        label: PLATFORM_LABELS[p],
        grossRevenue: 0,
        platformFees: 0,
        refunds: 0,
        fxFees: 0,
        expenses: 0,
        netProfit: 0,
      }
      buckets.set(p, b)
    }
    return b
  }

  for (const line of lines) {
    const b = bucket(line.platform)
    switch (line.kind) {
      case 'gross_revenue':
      case 'payout':
        b.grossRevenue += line.amount
        break
      case 'platform_fee':
        b.platformFees += line.amount
        break
      case 'refund':
        b.refunds += line.amount
        break
      case 'fx_fee':
        b.fxFees += line.amount
        break
      case 'expense':
        b.expenses += line.amount
        break
      default:
        b.expenses += line.amount
    }
  }

  return [...buckets.values()].map((b) => ({
    ...b,
    netProfit:
      b.grossRevenue - b.platformFees - b.refunds - b.fxFees - b.expenses,
  }))
}

export function ledgerTradingTotals(lines: UnifiedLedgerLine[]): {
  grossTurnover: number
  allowableFromLedger: number
  abstainCount: number
} {
  let grossTurnover = 0
  let allowableFromLedger = 0
  let abstainCount = 0
  for (const l of lines) {
    if (l.abstain) abstainCount++
    if (l.kind === 'gross_revenue' || l.kind === 'payout') grossTurnover += l.amount
    if (l.kind === 'refund') grossTurnover -= l.amount
    if (l.kind === 'platform_fee' || l.kind === 'fx_fee') allowableFromLedger += l.amount
    if (l.kind === 'expense' && !l.abstain) allowableFromLedger += l.amount
  }
  return {
    grossTurnover: Math.max(0, grossTurnover),
    allowableFromLedger,
    abstainCount,
  }
}