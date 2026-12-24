import { useEffect, useState, type FormEvent } from 'react'
import { getJurisdictionPack } from '../../engine/jurisdictions/registry'
import type { JurisdictionId } from '../../engine/jurisdictions/types'
import { HMRC_CHECKS_PASSED } from '../../evals/constants'
import { JURISDICTION_WAITLIST_KEY } from '../workbench/JurisdictionSelector'
import { DISCLAIMER } from '../../utils/format'
import { trackFunnelEvent } from '../../utils/funnel'
import { submitWaitlist, type WaitlistSegment } from '../../utils/waitlist'

const tiers = [
  {
    id: 'free',
    name: 'Free Instant Check',
    price: '£0',
    badge: 'Live now — no card',
    roi: 'See flagged reliefs on your position in under 2 minutes.',
    description:
      'Full deterministic 2025/26 and 2026/27 check, threshold radar, GOV.UK citations, shareable scenario link, printable Accountant Pack.',
    cta: 'Open free workbench',
    founding: false,
    highlight: false,
  },
  {
    id: 'founding',
    name: 'Founding Annual Check',
    price: '£79/yr',
    badge: 'Founding waitlist · £20 refundable deposit',
    roi: 'One missed relief pays for 10+ years of TaxSniper.',
    description:
      'Multi-year tracking, CSV bank-feed expense pre-classification, deadline alerts, accountant-ready evidence bundle.',
    cta: 'Join founding waitlist below',
    founding: true,
    highlight: true,
  },
  {
    id: 'practice',
    name: 'Accountant Practice',
    price: '£199/mo',
    badge: 'Early access — starter',
    roi: 'White-label packs that make Q4 evidence reviews billable, not chaotic.',
    description:
      'Multi-client batch review and white-label client evidence packs for UK practices.',
    cta: 'Request practice early access',
    founding: true,
    highlight: false,
  },
] as const

export function PricingSection() {
  const [email, setEmail] = useState('')
  const [segment, setSegment] = useState<WaitlistSegment>('sole-trader')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')
  const [mode, setMode] = useState<'endpoint' | 'local' | null>(null)
  const [jurisdictionHint, setJurisdictionHint] = useState<string | null>(null)

  useEffect(() => {
    const syncFromStorage = () => {
      const raw = sessionStorage.getItem(JURISDICTION_WAITLIST_KEY) as JurisdictionId | null
      if (!raw || raw === 'uk') {
        setJurisdictionHint(null)
        return
      }
      const pack = getJurisdictionPack(raw)
      setJurisdictionHint(
        `${pack.flag} ${pack.label} (${pack.authority}) pack — join the waitlist to get notified at launch.`,
      )
    }
    syncFromStorage()
    const onPref = () => {
      syncFromStorage()
      document.getElementById('wl-email')?.focus({ preventScroll: true })
    }
    window.addEventListener('taxsniper:jurisdiction-waitlist', onPref)
    return () => window.removeEventListener('taxsniper:jurisdiction-waitlist', onPref)
  }, [])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) return
    setStatus('submitting')
    try {
      const result = await submitWaitlist(email, segment)
      setMode(result)
      setStatus('done')
      trackFunnelEvent('waitlist_submitted', { segment })
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="pricing" className="bg-stone border-t border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-12 lg:py-14">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted font-medium">
          Pricing & founding access
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-tight text-ink-deep display max-w-2xl">
          ROI-first pricing for UK freelancers & accountants
        </h2>
        <p className="mt-3 text-sm text-muted max-w-2xl leading-relaxed">
          Reserve founding pricing today — no card required.{' '}
          <strong className="font-medium text-ink-secondary">
            Zero financial figures leave your browser.
          </strong>
        </p>

        <div className="mt-8 grid lg:grid-cols-3 gap-4">
          {tiers.map((tier) => (
            <article
              key={tier.id}
              className={`workbench-card p-5 flex flex-col min-w-0 ${
                tier.highlight
                  ? 'ring-2 ring-accent/80 shadow-card lg:scale-[1.02] lg:-my-1'
                  : ''
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                {tier.badge}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-ink-secondary tracking-tight">
                {tier.name}
              </h3>
              <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
                {tier.price}
              </p>
              <p className="mt-2 text-sm font-medium text-ink-secondary leading-snug">{tier.roi}</p>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed flex-1">{tier.description}</p>
              {!tier.founding ? (
                <a
                  href="#workbench"
                  className="mt-5 btn-volt text-center text-[13px] !py-2.5"
                >
                  {tier.cta}
                </a>
              ) : (
                <a
                  href="#pricing-waitlist"
                  className={`mt-5 text-center text-[13px] !py-2.5 rounded-full font-semibold ${
                    tier.highlight ? 'btn-volt' : 'btn-secondary'
                  }`}
                >
                  {tier.cta}
                </a>
              )}
            </article>
          ))}
        </div>

        <div
          id="pricing-waitlist"
          className="mt-10 grid lg:grid-cols-12 gap-6 items-start scroll-mt-20"
        >
          <form
            onSubmit={onSubmit}
            className="lg:col-span-7 workbench-card p-5 sm:p-6 no-print"
          >
            <h3 className="text-sm font-semibold text-ink-secondary">
              Founding waitlist & Accountant Pack email capture
            </h3>
            {jurisdictionHint ? (
              <p className="mt-2 text-xs font-medium text-ink-secondary bg-volt/25 border border-volt/50 rounded-lg px-3 py-2 leading-relaxed">
                {jurisdictionHint}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              Reserve £79/yr founding access (£20 refundable deposit when we open) or request
              practice early access. Email + segment only — we never ask for income or tax figures.
            </p>
            <label className="block mt-4 text-xs font-medium text-ink-secondary" htmlFor="wl-email">
              Email
            </label>
            <input
              id="wl-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full max-w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-ink-secondary focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            <fieldset className="mt-4">
              <legend className="text-xs font-medium text-ink-secondary">I am a…</legend>
              <div className="mt-2 flex flex-col sm:flex-row gap-2">
                <label className="flex items-center gap-2 text-sm text-ink-muted cursor-pointer">
                  <input
                    type="radio"
                    name="segment"
                    checked={segment === 'sole-trader'}
                    onChange={() => setSegment('sole-trader')}
                  />
                  Sole Trader / Freelancer
                </label>
                <label className="flex items-center gap-2 text-sm text-ink-muted cursor-pointer">
                  <input
                    type="radio"
                    name="segment"
                    checked={segment === 'accountant'}
                    onChange={() => setSegment('accountant')}
                  />
                  UK Accountant / Bookkeeper
                </label>
              </div>
            </fieldset>
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="mt-5 btn-volt w-full sm:w-auto"
            >
              {status === 'submitting' ? 'Submitting…' : 'Join waitlist — £20 deposit reserved'}
            </button>
            {status === 'done' ? (
              <p className="mt-3 text-sm text-emerald-pill font-medium">
                {mode === 'endpoint'
                  ? 'Thanks — recorded locally and sent to your waitlist endpoint.'
                  : 'Thanks — saved on this device (static confirmation until an endpoint is configured).'}
              </p>
            ) : null}
            {status === 'error' ? (
              <p className="mt-3 text-sm text-amber-pill">
                Could not reach waitlist endpoint — try again or use local-only mode.
              </p>
            ) : null}
          </form>
          <div className="lg:col-span-5 workbench-card p-5">
            <p className="text-[13px] leading-relaxed text-muted">{DISCLAIMER}</p>
            <p className="mt-3 text-xs text-muted-soft leading-relaxed">
              Payback framing is illustrative — reliefs depend on your position. Hosted at £0 on
              GitHub Pages with {HMRC_CHECKS_PASSED} HMRC checks on every CI run.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}