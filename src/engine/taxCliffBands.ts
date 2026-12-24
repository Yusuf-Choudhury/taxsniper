/**
 * UK Income Tax marginal-band visualiser maths (adjusted net income axis).
 * Aligns with HMRC PA (£12,570), basic ceiling (£50,270), taper (£100k–£125,140).
 */

export type TaxCliffBandKind =
  | 'personal-allowance'
  | 'basic'
  | 'higher'
  | 'taper-trap'
  | 'additional'

export interface TaxCliffBand {
  kind: TaxCliffBandKind
  label: string
  shortLabel: string
  /** Inclusive start on adjusted net income (£). */
  from: number
  /** Exclusive end on ANI axis for display; `null` = open-ended. */
  to: number | null
  /** Nominal or effective marginal rate shown in the legend. */
  displayRatePct: number
}

/** Default visual axis cap — keeps additional-rate band visible on desktop & mobile. */
export const TAX_CLIFF_VISUAL_MAX_ANI = 150_000

export const UK_TAX_CLIFF_BANDS: readonly TaxCliffBand[] = [
  {
    kind: 'personal-allowance',
    label: '0% PA',
    shortLabel: 'PA',
    from: 0,
    to: 12_570,
    displayRatePct: 0,
  },
  {
    kind: 'basic',
    label: '20% Basic',
    shortLabel: '20%',
    from: 12_570,
    to: 50_270,
    displayRatePct: 20,
  },
  {
    kind: 'higher',
    label: '40% Higher',
    shortLabel: '40%',
    from: 50_270,
    to: 100_000,
    displayRatePct: 40,
  },
  {
    kind: 'taper-trap',
    label: '60% Taper Trap',
    shortLabel: '60%',
    from: 100_000,
    to: 125_140,
    displayRatePct: 60,
  },
  {
    kind: 'additional',
    label: '45% Additional',
    shortLabel: '45%',
    from: 125_140,
    to: null,
    displayRatePct: 45,
  },
] as const

export function bandEndForVisual(band: TaxCliffBand, maxAni: number): number {
  return band.to === null ? maxAni : Math.min(band.to, maxAni)
}

export function bandWidthOnAxis(band: TaxCliffBand, maxAni: number): number {
  const end = bandEndForVisual(band, maxAni)
  return Math.max(0, end - band.from)
}

export function aniToAxisPercent(
  ani: number,
  maxAni: number = TAX_CLIFF_VISUAL_MAX_ANI,
): number {
  const clamped = Math.max(0, Math.min(ani, maxAni))
  return (clamped / maxAni) * 100
}

export function bandKindAtAni(ani: number): TaxCliffBandKind {
  if (ani < 12_570) return 'personal-allowance'
  if (ani < 50_270) return 'basic'
  if (ani < 100_000) return 'higher'
  if (ani < 125_140) return 'taper-trap'
  return 'additional'
}

export function isInTaperTrap(ani: number): boolean {
  return ani >= 100_000 && ani < 125_140
}

/** Band boundary incomes used in tests & docs. */
export const UK_TAX_CLIFF_BOUNDARIES = {
  personalAllowanceEnd: 12_570,
  basicRateEnd: 50_270,
  higherRateEnd: 100_000,
  taperTrapEnd: 125_140,
} as const