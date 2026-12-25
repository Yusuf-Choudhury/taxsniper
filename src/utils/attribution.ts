const STORAGE_KEY = 'taxsniper-attribution'

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const

export type UtmKey = (typeof UTM_KEYS)[number]

export interface StoredAttribution {
  ref?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  captured_at: string
}

function readStored(): StoredAttribution | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredAttribution
  } catch {
    return null
  }
}

function writeStored(data: StoredAttribution) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/** Parse `?ref=` and UTM params from a search string (leading `?` optional). */
export function parseAttributionFromSearch(search: string): Partial<StoredAttribution> {
  const raw = search.startsWith('?') ? search.slice(1) : search
  if (!raw) return {}
  const params = new URLSearchParams(raw)
  const out: Partial<StoredAttribution> = {}
  const ref = params.get('ref')?.trim()
  if (ref && /^[a-zA-Z0-9_-]{4,32}$/.test(ref)) {
    out.ref = ref.slice(0, 32)
  }
  for (const key of UTM_KEYS) {
    const v = params.get(key)?.trim()
    if (v) out[key] = v.slice(0, 128)
  }
  return out
}

/** First landing only — keeps original campaign + referrer code for the session. */
export function captureAttributionFromLocation(search: string = window.location.search): void {
  if (typeof sessionStorage === 'undefined') return
  if (readStored()) return
  const parsed = parseAttributionFromSearch(search)
  const has =
    parsed.ref ||
    UTM_KEYS.some((k) => parsed[k])
  if (!has) return
  writeStored({
    ...parsed,
    captured_at: new Date().toISOString(),
  })
}

export function getStoredAttribution(): StoredAttribution | null {
  if (typeof sessionStorage === 'undefined') return null
  return readStored()
}

export function getReferredByCode(): string | undefined {
  return getStoredAttribution()?.ref
}

export function getUtmPayload(): Record<UtmKey, string | undefined> {
  const a = getStoredAttribution()
  const out = {} as Record<UtmKey, string | undefined>
  for (const k of UTM_KEYS) {
    out[k] = a?.[k]
  }
  return out
}