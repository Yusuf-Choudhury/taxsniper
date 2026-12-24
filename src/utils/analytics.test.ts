import { describe, expect, it } from 'vitest'
import { sanitizeAnalyticsMeta } from './analytics'

describe('analytics sanitizer', () => {
  it('allowlists safe enum keys only', () => {
    const out = sanitizeAnalyticsMeta({
      preset: 'freelancer',
      channel: 'whatsapp',
      employmentIncome: '56000',
      email: 'a@b.com',
      random: 'nope',
    })
    expect(out).toEqual({ preset: 'freelancer', channel: 'whatsapp' })
  })

  it('blocks financial-looking values and unknown keys', () => {
    const out = sanitizeAnalyticsMeta({
      channel: 'copy_link',
      note: 'take-home £44,000',
    })
    expect(out).toEqual({ channel: 'copy_link' })
  })

  it('keeps utm keys when present', () => {
    const out = sanitizeAnalyticsMeta({
      utm_source: 'linkedin',
      utm_term: 'vat',
    })
    expect(out?.utm_source).toBe('linkedin')
    expect(out?.utm_term).toBe('vat')
  })
})