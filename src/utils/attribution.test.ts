/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  captureAttributionFromLocation,
  getReferredByCode,
  getStoredAttribution,
  parseAttributionFromSearch,
} from './attribution'

describe('attribution', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('parses ref and utm from search', () => {
    const parsed = parseAttributionFromSearch(
      '?ref=ABC12XYZ&utm_source=twitter&utm_campaign=forge',
    )
    expect(parsed.ref).toBe('ABC12XYZ')
    expect(parsed.utm_source).toBe('twitter')
    expect(parsed.utm_campaign).toBe('forge')
  })

  it('captures once per session', () => {
    captureAttributionFromLocation('?ref=FRIEND01&utm_medium=share')
    expect(getReferredByCode()).toBe('FRIEND01')
    captureAttributionFromLocation('?ref=OTHER999')
    expect(getReferredByCode()).toBe('FRIEND01')
    expect(getStoredAttribution()?.utm_medium).toBe('share')
  })
})