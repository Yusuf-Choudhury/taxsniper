import { getReferredByCode, getUtmPayload } from './attribution'

export type WaitlistTrack =
  | 'individual'
  | 'accountant_pilot'
  | 'deposit_interest'
  | 'country_notify'

/** @deprecated use WaitlistTrack */
export type WaitlistSegment = 'sole-trader' | 'accountant'

export interface WaitlistSubmissionResult {
  refCode: string
  referralUrl: string
  mode: 'supabase' | 'local'
}

const STORAGE_KEY = 'taxsniper-waitlist-local'
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const PUBLIC_REFERRAL_BASE = 'https://yusuf-choudhury.github.io/taxsniper/'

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

export function generateRefCode(length = 8): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < length; i++) {
    out += REF_ALPHABET[bytes[i]! % REF_ALPHABET.length]
  }
  return out
}

export function buildReferralUrl(refCode: string): string {
  const base = PUBLIC_REFERRAL_BASE.replace(/\/?$/, '/')
  return `${base}?ref=${encodeURIComponent(refCode)}`
}

export function segmentToTrack(segment: WaitlistSegment): WaitlistTrack {
  return segment === 'accountant' ? 'accountant_pilot' : 'individual'
}

export interface WaitlistPayload {
  email: string
  track: WaitlistTrack
  jurisdiction: string
  ref_code: string
  referred_by?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
}

export function buildWaitlistPayload(
  email: string,
  track: WaitlistTrack,
  options?: { jurisdiction?: string; refCode?: string },
): WaitlistPayload {
  const trimmed = email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    throw new Error('Invalid email')
  }
  const utm = getUtmPayload()
  const referred = getReferredByCode()
  return {
    email: trimmed,
    track,
    jurisdiction: options?.jurisdiction?.trim() || 'UK',
    ref_code: options?.refCode ?? generateRefCode(),
    referred_by: referred,
    ...Object.fromEntries(
      Object.entries(utm).filter(([, v]) => v) as [string, string][],
    ),
  }
}

function saveWaitlistLocal(payload: WaitlistPayload): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const list = raw ? (JSON.parse(raw) as WaitlistPayload[]) : []
    list.push(payload)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-30)))
  } catch {
    /* ignore */
  }
}

export async function submitWaitlist(
  email: string,
  track: WaitlistTrack,
  options?: { jurisdiction?: string },
): Promise<WaitlistSubmissionResult> {
  const payload = buildWaitlistPayload(email, track, options)
  const base = defaultSupabaseUrl().replace(/\/$/, '')
  const key = defaultPublishableKey()

  try {
    const res = await fetch(`${base}/rest/v1/taxsniper_waitlist`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('waitlist rejected')
    saveWaitlistLocal(payload)
    return {
      refCode: payload.ref_code,
      referralUrl: buildReferralUrl(payload.ref_code),
      mode: 'supabase',
    }
  } catch {
    saveWaitlistLocal(payload)
    return {
      refCode: payload.ref_code,
      referralUrl: buildReferralUrl(payload.ref_code),
      mode: 'local',
    }
  }
}

/** Legacy API for older call sites — maps segment to track. */
export async function submitWaitlistLegacy(
  email: string,
  segment: WaitlistSegment,
): Promise<'endpoint' | 'local'> {
  const track = segmentToTrack(segment)
  const result = await submitWaitlist(email, track)
  return result.mode === 'supabase' ? 'endpoint' : 'local'
}