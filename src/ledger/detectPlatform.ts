import type { LedgerPlatform } from './types'

const SIGNATURES: Array<{ platform: LedgerPlatform; test: RegExp }> = [
  { platform: 'stripe', test: /balance transaction id|stripe fee|charge id|payout id/i },
  { platform: 'shopify', test: /shopify payments|order name|sale id|shopify payout/i },
  { platform: 'amazon', test: /amazon seller|settlement id|amazon fees|fba/i },
  { platform: 'ebay', test: /ebay managed payments|order number|ebay fee/i },
  { platform: 'stan', test: /stan store|stan\.store|creator payout/i },
  { platform: 'bank', test: /sort code|account number|balance|narrative|payee/i },
]

export function detectCsvPlatform(headerLine: string, sampleLines: string[]): LedgerPlatform | 'unknown' {
  const blob = [headerLine, ...sampleLines.slice(0, 5)].join('\n')
  const hit = SIGNATURES.find((s) => s.test.test(blob))
  return hit?.platform ?? 'unknown'
}