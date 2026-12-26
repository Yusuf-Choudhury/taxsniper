import { getReferredByCode, getStoredAttribution, getUtmPayload } from './attribution'

export type AnalyticsEvent =
  | 'sample_tried'
  | 'calculation_completed'
  | 'scenario_shared'
  | 'pack_downloaded'
  | 'waitlist_joined'
  | 'accountant_pilot_clicked'
  | 'deposit_clicked'
  | 'csv_imported'
  | 'export_xero'
  | 'export_sa103'
  | 'export_brief'

const META_ALLOWLIST = new Set([
  'preset',
  'channel',
  'track',
  'jurisdiction',
  'step',
  'mode',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'referrer_host',
  'ref_present',
  'platform',
  'label',
])

const BLOCKED_KEY = /email|name|income|tax|profit|amount|salary|pension|£|gbp/i
const BLOCKED_VALUE = /£|@[\w.-]+\.|^\d{5,}/i

export function sanitizeAnalyticsMeta(
  meta?: Record<string, string | undefined>,
): Record<string, string> | undefined {
  if (!meta) return undefined
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(meta)) {
    if (!v?.trim()) continue
    if (!META_ALLOWLIST.has(k)) continue
    if (BLOCKED_KEY.test(k)) continue
    if (BLOCKED_VALUE.test(v)) continue
    out[k] = v.trim().slice(0, 128)
  }
  return Object.keys(out).length ? out : undefined
}

function defaultSupabaseUrl(): string {
  return (
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
    'https://wcsnisrmqrdyngqyyyxy.supabase.co'
  )
}

function defaultPublishableKey(): string {
  return (
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
    'sb_publishable_c4yUWF1AqgPxWNOAuZKH2A_th9E0k2W'
  )
}

function mergeSessionMeta(
  meta?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const utm = getUtmPayload()
  const ref = getReferredByCode()
  return {
    ...utm,
    ref_present: ref ? 'yes' : 'no',
    referrer_host:
      typeof document !== 'undefined' && document.referrer
        ? new URL(document.referrer).hostname.slice(0, 128)
        : undefined,
    ...meta,
  }
}

export function trackEvent(
  eventName: AnalyticsEvent,
  meta?: Record<string, string | undefined>,
): void {
  const safe = sanitizeAnalyticsMeta(mergeSessionMeta(meta))
  const base = defaultSupabaseUrl().replace(/\/$/, '')
  const key = defaultPublishableKey()
  const body = {
    event_name: eventName,
    meta: safe ?? {},
    jurisdiction: safe?.jurisdiction ?? 'UK',
    ...Object.fromEntries(
      Object.entries(getUtmPayload()).filter(([, v]) => v) as [string, string][],
    ),
  }

  try {
    void fetch(`${base}/rest/v1/taxsniper_events`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(body),
      keepalive: true,
    })
  } catch {
    /* never break UX */
  }

  void import('./funnel').then(({ recordFunnelMirror }) =>
    recordFunnelMirror(eventName, safe),
  )
}

export function hasAttributionSession(): boolean {
  return Boolean(getStoredAttribution())
}