import { describe, expect, it, vi } from 'vitest'
import { buildWaitlistPayload, generateRefCode } from './waitlist'

vi.mock('./attribution', () => ({
  getReferredByCode: () => 'REFCODE1',
  getUtmPayload: () => ({
    utm_source: 'test',
    utm_medium: undefined,
    utm_campaign: undefined,
    utm_content: undefined,
    utm_term: undefined,
  }),
}))

describe('waitlist payload', () => {
  it('generates 8-char ref codes', () => {
    const code = generateRefCode()
    expect(code).toMatch(/^[A-Z2-9]{8}$/)
  })

  it('builds valid supabase row shape', () => {
    const payload = buildWaitlistPayload('User@Example.com', 'accountant_pilot', {
      refCode: 'ABCD2345',
    })
    expect(payload.email).toBe('user@example.com')
    expect(payload.track).toBe('accountant_pilot')
    expect(payload.jurisdiction).toBe('UK')
    expect(payload.ref_code).toBe('ABCD2345')
    expect(payload.referred_by).toBe('REFCODE1')
    expect(payload.utm_source).toBe('test')
  })

  it('rejects invalid email', () => {
    expect(() => buildWaitlistPayload('not-an-email', 'individual')).toThrow(/Invalid email/)
  })
})