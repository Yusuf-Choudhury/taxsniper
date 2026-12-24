export type WaitlistSegment = 'sole-trader' | 'accountant'

export interface WaitlistSubmission {
  email: string
  segment: WaitlistSegment
  at: string
}

const STORAGE_KEY = 'taxsniper-waitlist-local'

export function saveWaitlistLocal(entry: WaitlistSubmission): void {
  const existing = readWaitlistLocal()
  existing.push(entry)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(-50)))
}

export function readWaitlistLocal(): WaitlistSubmission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as WaitlistSubmission[]
  } catch {
    return []
  }
}

export async function submitWaitlist(
  email: string,
  segment: WaitlistSegment,
): Promise<'endpoint' | 'local'> {
  const entry: WaitlistSubmission = {
    email: email.trim().toLowerCase(),
    segment,
    at: new Date().toISOString(),
  }
  const endpoint = import.meta.env.VITE_WAITLIST_ENDPOINT as string | undefined
  if (endpoint?.trim()) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: entry.email, segment: entry.segment }),
    })
    if (!res.ok) throw new Error('Waitlist endpoint rejected submission')
    saveWaitlistLocal(entry)
    return 'endpoint'
  }
  saveWaitlistLocal(entry)
  return 'local'
}