import { describe, expect, it } from 'vitest'
import {
  answerAgentQuery,
  applyAgentQueryReply,
  parseAgentQuery,
  parseMoneyFromQuery,
  verifyQueryUsesEngine,
} from './queryRouter'
import { calculateTaxPosition } from '../engine/calculator'
import { creatorUgcPersona, freelancerPayePersona, shopifyTikTokPersona } from '../data/personas'

describe('parseAgentQuery', () => {
  it('detects pension intent and amount', () => {
    const p = parseAgentQuery('What if I put £12,000 into my pension before 5 April?')
    expect(p.intent).toBe('pension')
    expect(p.amount).toBe(12_000)
  })

  it('detects ltd intent', () => {
    expect(parseAgentQuery('Should I switch to a Ltd company?').intent).toBe('ltd')
  })

  it('detects payout reserve', () => {
    const p = parseAgentQuery('How much from a £4,500 Stripe payout?')
    expect(p.intent).toBe('payout_reserve')
    expect(p.amount).toBe(4500)
    expect(p.platform).toBe('stripe')
  })

  it('detects vat cliff', () => {
    expect(parseAgentQuery('When do I hit the £90k rolling VAT cliff?').intent).toBe('vat_cliff')
  })

  it('detects needs review', () => {
    expect(parseAgentQuery('Show Needs Review and why abstained').intent).toBe('needs_review')
  })
})

describe('parseMoneyFromQuery', () => {
  it('parses sterling amounts', () => {
    expect(parseMoneyFromQuery('£12,000')).toBe(12_000)
  })
})

describe('answerAgentQuery', () => {
  it('pension what-if returns tax saved', () => {
    const result = calculateTaxPosition(freelancerPayePersona)
    const reply = answerAgentQuery('pension £4000', freelancerPayePersona, result)
    expect(reply.intent).toBe('pension')
    expect(reply.impactGbp).toBeGreaterThan(0)
    expect(reply.apply?.extraPension).toBe(4000)
  })

  it('payout reserve uses engine', () => {
    const result = calculateTaxPosition(creatorUgcPersona)
    const reply = answerAgentQuery('set aside from £1000 payout', creatorUgcPersona, result)
    expect(reply.intent).toBe('payout_reserve')
    expect(reply.impactGbp).toBeGreaterThan(0)
  })

  it('vat cliff for shopify persona', () => {
    const result = calculateTaxPosition(shopifyTikTokPersona)
    const reply = answerAgentQuery('vat 90k', shopifyTikTokPersona, result)
    expect(reply.intent).toBe('vat_cliff')
    expect(reply.body).toContain('90,000')
  })

  it('ltd comparison returns rates', () => {
    const result = calculateTaxPosition(shopifyTikTokPersona)
    const reply = answerAgentQuery('ltd company', shopifyTikTokPersona, result)
    expect(reply.body).toMatch(/sole trader/i)
  })

  it('apply pension updates input', () => {
    const result = calculateTaxPosition(freelancerPayePersona)
    const reply = answerAgentQuery('pension 5000', freelancerPayePersona, result)
    const next = applyAgentQueryReply(freelancerPayePersona, reply)
    expect(next.pensionContributions).toBeGreaterThan(freelancerPayePersona.pensionContributions)
  })

  it('engine verify stable', () => {
    expect(verifyQueryUsesEngine(freelancerPayePersona)).toBe(true)
  })
})