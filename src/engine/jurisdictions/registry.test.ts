import { describe, expect, it } from 'vitest'
import {
  DEFAULT_JURISDICTION_ID,
  getComingSoonJurisdictionPacks,
  getJurisdictionPack,
  getLiveJurisdictionPacks,
  TAX_JURISDICTION_PACKS,
} from './registry'

describe('TaxJurisdictionPack registry', () => {
  it('registers UK HMRC as the only live pack with both tax years', () => {
    const live = getLiveJurisdictionPacks()
    expect(live).toHaveLength(1)
    expect(live[0].id).toBe('uk')
    expect(live[0].authority).toBe('HMRC')
    expect(live[0].supportedTaxYearIds).toEqual(['2025-26', '2026-27'])
  })

  it('lists US, CA, AU as coming-soon IRS/CRA/ATO packs', () => {
    const soon = getComingSoonJurisdictionPacks()
    expect(soon.map((p) => p.id)).toEqual(['us', 'ca', 'au'])
    expect(soon.map((p) => p.authority)).toEqual(['IRS', 'CRA', 'ATO'])
    expect(soon.every((p) => p.status === 'coming-soon')).toBe(true)
  })

  it('defaults to UK', () => {
    expect(DEFAULT_JURISDICTION_ID).toBe('uk')
    expect(getJurisdictionPack('uk').status).toBe('live')
  })

  it('exposes four packs in stable order', () => {
    expect(TAX_JURISDICTION_PACKS.map((p) => p.id)).toEqual(['uk', 'us', 'ca', 'au'])
  })
})