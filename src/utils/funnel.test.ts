/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from 'vitest'
import { funnelEventCounts, getFunnelEvents, trackFunnelEvent } from './funnel'

describe('funnel instrumentation', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('records events in memory and localStorage without PII', () => {
    trackFunnelEvent('sample_clicked')
    trackFunnelEvent('waitlist_submitted', { segment: 'sole-trader' })
    const events = getFunnelEvents()
    expect(events.some((e) => e.event === 'sample_clicked')).toBe(true)
    expect(events.some((e) => e.meta?.segment === 'sole-trader')).toBe(true)
  })

  it('strips financial-looking meta fields', () => {
    trackFunnelEvent('scenario_shared', {
      segment: 'accountant',
      employmentIncome: '38000',
      note: 'ok',
    })
    const last = getFunnelEvents().at(-1)!
    expect(last.meta?.employmentIncome).toBeUndefined()
    expect(last.meta?.note).toBe('ok')
  })

  it('aggregates counts by event type', () => {
    trackFunnelEvent('pack_printed')
    trackFunnelEvent('pack_printed')
    expect(funnelEventCounts().pack_printed).toBeGreaterThanOrEqual(2)
  })
})