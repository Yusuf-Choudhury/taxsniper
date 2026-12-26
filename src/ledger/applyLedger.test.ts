import { describe, expect, it } from 'vitest'
import { mergeLedgerIntoInput } from './applyLedger'
import { ingestPlatformCsv } from './parsers'
import { freelancerPayePersona } from '../data/personas'
import { SAMPLE_STRIPE_CSV } from '../data/syntheticLedgers'

describe('merge ledger into tax input', () => {
  it('sets ledger lines on input', () => {
    const lines = ingestPlatformCsv(SAMPLE_STRIPE_CSV).lines
    const next = mergeLedgerIntoInput(freelancerPayePersona, lines)
    expect(next.ledgerLines?.length).toBe(lines.length)
  })

  it('creates expense lines for fees', () => {
    const lines = ingestPlatformCsv(SAMPLE_STRIPE_CSV).lines
    const next = mergeLedgerIntoInput(freelancerPayePersona, lines)
    expect(next.expenseLines.length).toBeGreaterThan(0)
  })
})