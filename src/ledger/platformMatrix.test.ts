import { describe, expect, it } from 'vitest'
import { detectCsvPlatform } from './detectPlatform'
import { parseCsvLine, parseMoney } from './csvUtils'
import { ingestPlatformCsv } from './parsers'

const fixtures: Array<{ name: string; header: string; platform: string }> = [
  { name: 'stripe', header: 'balance transaction id,created,gross', platform: 'stripe' },
  { name: 'shopify', header: 'Order Name,Gross Sales,Shopify Payments', platform: 'shopify' },
  { name: 'amazon', header: 'Settlement ID,Amazon Fees,FBA', platform: 'amazon' },
  { name: 'ebay', header: 'Order Number,eBay Managed Payments', platform: 'ebay' },
  { name: 'stan', header: 'Stan Store product,Amount', platform: 'stan' },
  { name: 'bank', header: 'Sort Code,Payee,Amount', platform: 'bank' },
]

describe('platform matrix detection', () => {
  for (const f of fixtures) {
    it(`detects ${f.name}`, () => {
      expect(detectCsvPlatform(f.header, [])).toBe(f.platform)
    })
  }
})

describe('csv utils', () => {
  it('parses quoted commas', () => {
    expect(parseCsvLine('"a,b",12')[0]).toBe('a,b')
  })

  it('parses money with sterling', () => {
    expect(parseMoney('£1,234.56')).toBe(1234.56)
  })

  it('rejects empty money', () => {
    expect(parseMoney('')).toBe(null)
  })
})

describe('ingest smoke per platform', () => {
  it('stripe ingest non-empty', () => {
    const csv = `Created (UTC),Description,Type,Gross,Fee,Net
2025-01-01,Sale,charge,10.00,0.20,9.80`
    expect(ingestPlatformCsv(csv).lines.length).toBe(1)
  })

  it('shopify ingest non-empty', () => {
    const csv = `Date,Order Name,Gross Sales,Fees,Refunds
2025-01-01,#1,10.00,0.30,0.00`
    expect(ingestPlatformCsv(csv).lines.length).toBeGreaterThan(0)
  })

  it('amazon ingest', () => {
    const csv = `Date,Transaction Type,Amazon Fees,Settlement ID,Amount
2025-01-01,Order,FBA fee,ST-1,22.00`
    expect(ingestPlatformCsv(csv).platform).toBe('amazon')
  })

  it('ebay ingest', () => {
    const csv = `Transaction Date,Order Number,Gross Amount,Final Value Fee
2025-01-01,X,10,1`
    expect(ingestPlatformCsv(csv).platform).toBe('ebay')
  })

  it('stan ingest', () => {
    const csv = `Date,Stan Store Product,Amount,Platform Fee
2025-01-01,Course,10,1`
    expect(ingestPlatformCsv(csv).platform).toBe('stan')
  })
})