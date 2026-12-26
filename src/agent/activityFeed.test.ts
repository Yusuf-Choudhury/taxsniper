import { describe, expect, it } from 'vitest'
import { buildActivityFeed } from './activityFeed'
import { calculateTaxPosition } from '../engine/calculator'
import { creatorUgcPersona, shopifyTikTokPersona } from '../data/personas'

describe('agent activity feed', () => {
  it('emits four phases for creator persona', () => {
    const result = calculateTaxPosition(creatorUgcPersona)
    const feed = buildActivityFeed(creatorUgcPersona, result)
    expect(feed).toHaveLength(4)
    expect(feed.map((f) => f.phase)).toEqual(['normalise', 'classify', 'audit', 'prepare'])
  })

  it('links classify step to needs-review when abstains exist', () => {
    const input = {
      ...shopifyTikTokPersona,
      ledgerLines: [
        ...(shopifyTikTokPersona.ledgerLines ?? []),
        {
          id: 'x',
          date: '2025-01-01',
          platform: 'bank' as const,
          kind: 'expense' as const,
          description: 'Dubai holiday resort',
          amount: 2000,
          sa103: 'needs-review' as const,
          confidenceScore: 30,
          abstain: true,
        },
      ],
    }
    const result = calculateTaxPosition(input)
    const feed = buildActivityFeed(input, result)
    const classify = feed.find((f) => f.phase === 'classify')!
    expect(classify.anchorId).toBe('needs-review')
    expect(classify.detail).toContain('uncertain')
  })

  it('prepare step references action count', () => {
    const result = calculateTaxPosition(creatorUgcPersona)
    const feed = buildActivityFeed(creatorUgcPersona, result)
    expect(feed[3]?.anchorId).toBe('agent-actions')
  })
})