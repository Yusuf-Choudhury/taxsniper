import { describe, expect, it } from 'vitest'
import {
  UK_TAX_CLIFF_BANDS,
  UK_TAX_CLIFF_BOUNDARIES,
  aniToAxisPercent,
  bandKindAtAni,
  bandWidthOnAxis,
  isInTaperTrap,
  TAX_CLIFF_VISUAL_MAX_ANI,
} from './taxCliffBands'

describe('UK tax-cliff band maths', () => {
  it('defines PA through additional bands on HMRC boundaries', () => {
    expect(UK_TAX_CLIFF_BANDS[0].to).toBe(UK_TAX_CLIFF_BOUNDARIES.personalAllowanceEnd)
    expect(UK_TAX_CLIFF_BANDS[1].to).toBe(UK_TAX_CLIFF_BOUNDARIES.basicRateEnd)
    expect(UK_TAX_CLIFF_BANDS[2].to).toBe(UK_TAX_CLIFF_BOUNDARIES.higherRateEnd)
    expect(UK_TAX_CLIFF_BANDS[3].to).toBe(UK_TAX_CLIFF_BOUNDARIES.taperTrapEnd)
    expect(UK_TAX_CLIFF_BANDS[3].kind).toBe('taper-trap')
  })

  it('places £50,269 in basic band and £50,270 at higher-rate boundary', () => {
    expect(bandKindAtAni(50_269)).toBe('basic')
    expect(bandKindAtAni(50_270)).toBe('higher')
  })

  it('flags £100,000 as start of taper trap and £108k inside trap', () => {
    expect(bandKindAtAni(100_000)).toBe('taper-trap')
    expect(bandKindAtAni(108_000)).toBe('taper-trap')
    expect(isInTaperTrap(108_000)).toBe(true)
  })

  it('ends taper at £125,140 and additional rate above', () => {
    expect(bandKindAtAni(125_139)).toBe('taper-trap')
    expect(bandKindAtAni(125_140)).toBe('additional')
    expect(isInTaperTrap(125_140)).toBe(false)
  })

  it('maps axis percent linearly to visual cap', () => {
    expect(aniToAxisPercent(0)).toBe(0)
    expect(aniToAxisPercent(TAX_CLIFF_VISUAL_MAX_ANI)).toBe(100)
    expect(aniToAxisPercent(75_000)).toBeCloseTo(50, 1)
  })

  it('band widths sum to visual max on the display axis', () => {
    const total = UK_TAX_CLIFF_BANDS.reduce(
      (sum, band) => sum + bandWidthOnAxis(band, TAX_CLIFF_VISUAL_MAX_ANI),
      0,
    )
    expect(total).toBe(TAX_CLIFF_VISUAL_MAX_ANI)
  })
})