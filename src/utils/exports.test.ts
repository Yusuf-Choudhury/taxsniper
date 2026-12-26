import { describe, expect, it } from 'vitest'
import { buildMonthlyTaxBrief, buildSa103Csv, buildXeroCsv } from './exports'
import { calculateTaxPosition } from '../engine/calculator'
import { ingestPlatformCsv } from '../ledger/parsers'
import { SAMPLE_SHOPIFY_CSV } from '../data/syntheticLedgers'
import { shopifyTikTokPersona } from '../data/personas'

describe('exports', () => {
  const lines = ingestPlatformCsv(SAMPLE_SHOPIFY_CSV).lines
  const result = calculateTaxPosition(shopifyTikTokPersona)

  it('xero csv header', () => {
    const csv = buildXeroCsv(lines)
    expect(csv.split('\n')[0]).toContain('Account Code')
  })

  it('xero csv includes platform reference', () => {
    expect(buildXeroCsv(lines)).toContain('shopify')
  })

  it('sa103 csv turnover line', () => {
    expect(buildSa103Csv(shopifyTikTokPersona, result)).toContain('Trading turnover')
  })

  it('monthly brief mentions reserve', () => {
    const brief = buildMonthlyTaxBrief(shopifyTikTokPersona, result, 32.5)
    expect(brief).toContain('32.5%')
  })
})