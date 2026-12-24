import type { JurisdictionId, TaxJurisdictionPack } from './types'

export const TAX_JURISDICTION_PACKS: readonly TaxJurisdictionPack[] = [
  {
    id: 'uk',
    label: 'UK',
    flag: '🇬🇧',
    authority: 'HMRC',
    status: 'live',
    supportedTaxYearIds: ['2025-26', '2026-27'],
    tagline: 'Deterministic 2025/26 & 2026/27 — 100% GOV.UK cited',
  },
  {
    id: 'us',
    label: 'US',
    flag: '🇺🇸',
    authority: 'IRS',
    status: 'coming-soon',
    tagline: 'Federal + state packs — deterministic, citation-backed',
  },
  {
    id: 'ca',
    label: 'CA',
    flag: '🇨🇦',
    authority: 'CRA',
    status: 'coming-soon',
    tagline: 'CRA-aligned marginal bands & RRSP moves',
  },
  {
    id: 'au',
    label: 'AU',
    flag: '🇦🇺',
    authority: 'ATO',
    status: 'coming-soon',
    tagline: 'ATO tax brackets & super optimisation',
  },
] as const

const byId = new Map(TAX_JURISDICTION_PACKS.map((p) => [p.id, p]))

export function getJurisdictionPack(id: JurisdictionId): TaxJurisdictionPack {
  const pack = byId.get(id)
  if (!pack) throw new Error(`Unknown jurisdiction: ${id}`)
  return pack
}

export function getLiveJurisdictionPacks(): TaxJurisdictionPack[] {
  return TAX_JURISDICTION_PACKS.filter((p) => p.status === 'live')
}

export function getComingSoonJurisdictionPacks(): TaxJurisdictionPack[] {
  return TAX_JURISDICTION_PACKS.filter((p) => p.status === 'coming-soon')
}

export const DEFAULT_JURISDICTION_ID: JurisdictionId = 'uk'