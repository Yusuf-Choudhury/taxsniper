import type { AnalyticsEvent } from './analytics'

export type FunnelEvent =
  | 'sample_clicked'
  | 'scenario_shared'
  | 'pack_printed'
  | 'waitlist_submitted'

export interface FunnelEventPayload {
  event: FunnelEvent
  at: string
  meta?: Record<string, string>
}

const STORAGE_KEY = 'taxsniper-funnel-events'

const ANALYTICS_TO_FUNNEL: Partial<Record<AnalyticsEvent, FunnelEvent>> = {
  sample_tried: 'sample_clicked',
  scenario_shared: 'scenario_shared',
  pack_downloaded: 'pack_printed',
  waitlist_joined: 'waitlist_submitted',
}

function readQueue(): FunnelEventPayload[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as FunnelEventPayload[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeQueue(events: FunnelEventPayload[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(-200)))
}

const memoryBuffer: FunnelEventPayload[] = []

export function recordFunnelMirror(
  event: AnalyticsEvent,
  meta?: Record<string, string>,
): void {
  const mapped = ANALYTICS_TO_FUNNEL[event]
  if (!mapped) return
  const payload: FunnelEventPayload = {
    event: mapped,
    at: new Date().toISOString(),
    meta,
  }
  if (typeof localStorage !== 'undefined') {
    const q = readQueue()
    q.push(payload)
    writeQueue(q)
  } else {
    memoryBuffer.push(payload)
  }
}

/** @deprecated use trackEvent from ./analytics */
export function trackFunnelEvent(
  event: FunnelEvent,
  meta?: Record<string, string>,
): FunnelEventPayload {
  const payload: FunnelEventPayload = {
    event,
    at: new Date().toISOString(),
    meta: meta ? sanitizeMeta(meta) : undefined,
  }
  if (typeof localStorage !== 'undefined') {
    const q = readQueue()
    q.push(payload)
    writeQueue(q)
  } else {
    memoryBuffer.push(payload)
  }
  return payload
}

function sanitizeMeta(meta: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(meta)) {
    if (/income|tax|profit|amount|£/i.test(k) || /£|\d{4,}/.test(v)) continue
    out[k] = v.slice(0, 64)
  }
  return out
}

export function getFunnelEvents(): FunnelEventPayload[] {
  return typeof localStorage !== 'undefined' ? readQueue() : [...memoryBuffer]
}

export function funnelEventCounts(): Record<FunnelEvent, number> {
  const counts: Record<FunnelEvent, number> = {
    sample_clicked: 0,
    scenario_shared: 0,
    pack_printed: 0,
    waitlist_submitted: 0,
  }
  for (const e of getFunnelEvents()) {
    counts[e.event] += 1
  }
  return counts
}