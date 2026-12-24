import { useEffect, useState, type FormEvent } from 'react'
import { getJurisdictionPack } from '../../engine/jurisdictions/registry'
import type { JurisdictionId } from '../../engine/jurisdictions/types'
import { HMRC_CHECKS_PASSED } from '../../evals/constants'
import { JURISDICTION_WAITLIST_KEY } from '../workbench/JurisdictionSelector'
import { DISCLAIMER } from '../../utils/format'
import { trackEvent } from '../../utils/analytics'
import { copyWithToast } from '../ui/CopyToast'
import { submitWaitlist, type WaitlistTrack } from '../../utils/waitlist'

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
    badge: 'Pro waitlist — billing opens soon',
    roi: 'One missed relief pays for 10+ years of TaxSniper.',
    description:
      'Multi-year tracking, CSV bank-feed expense pre-classification, deadline alerts, accountant-ready evidence bundle.',
    cta: 'Join Pro waitlist',
    founding: true,
    highlight: true,
    track: 'deposit_interest' as WaitlistTrack,
  },
  {
    id: 'practice',
    name: 'Accountant Practice',
    price: '£199/mo',
    badge: 'Accountant Pilot',
    roi: 'White-label packs that make Q4 evidence reviews billable, not chaotic.',
    description:
      'Multi-client batch review and white-label client evidence packs for UK practices.',
    cta: 'Request Accountant Pilot',
    founding: true,
    highlight: false,
    track: 'accountant_pilot' as WaitlistTrack,
  },
] as const

export function PricingSection() {
  const [email, setEmail] = useState('')
  const [track, setTrack] = useState<WaitlistTrack>('individual')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')
  const [referralUrl, setReferralUrl] = useState<string | null>(null)
  const [submitMode, setSubmitMode] = useState<'supabase' | 'local' | null>(null)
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
      setTrack('country_notify')
    }
    syncFromStorage()
    const onPref = () => {
      syncFromStorage()
      document.getElementById('wl-email')?.focus({ preventScroll: true })
    }
    window.addEventListener('taxsniper:jurisdiction-waitlist', onPref)
    return () => window.removeEventListener('taxsniper:jurisdiction-waitlist', onPref)
  }, [])

  const focusWaitlist = (nextTrack: WaitlistTrack) => {
    setTrack(nextTrack)
    if (nextTrack === 'accountant_pilot') {
      trackEvent('accountant_pilot_clicked', { track: nextTrack })
    }
    if (nextTrack === 'deposit_interest') {
      trackEvent('deposit_clicked', { track: nextTrack })
    }
    document.getElementById('pricing-waitlist')?.scrollIntoView({ behavior: 'smooth' })
    window.setTimeout(() => document.getElementById('wl-email')?.focus({ preventScroll: true }), 400)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) return
    setStatus('submitting')
    try {
      const jurisdiction =
        track === 'country_notify' && jurisdictionHint ? jurisdictionHint.slice(0, 32) : 'UK'
      const result = await submitWaitlist(email, track, { jurisdiction })
      setReferralUrl(result.referralUrl)
      setSubmitMode(result.mode)
      setStatus('done')
      trackEvent('waitlist_joined', { track })
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  const trackLabel =
    track === 'accountant_pilot'
      ? 'Accountant Pilot (£199/mo)'
      : track === 'deposit_interest'
        ? 'Pro / Founding Member'
        : track === 'country_notify'
          ? 'Country launch notify'
          : 'Individual freelancer / sole trader'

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
          Honest £0 waitlist while Stripe billing ships — no fake checkout.{' '}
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
                  className="mt-5 btn-volt text-center text-[13px] !py-2.5 min-h-[44px]"
                >
                  {tier.cta}
                </a>
              ) : (
                <button
                  type="button"
                  className={`mt-5 text-center text-[13px] !py-2.5 min-h-[44px] rounded-full font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    tier.highlight ? 'btn-volt' : 'btn-secondary'
                  }`}
                  onClick={() => focusWaitlist(tier.track)}
                >
                  {tier.cta}
                </button>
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
            <h3 className="text-sm font-semibold text-ink-secondary">{trackLabel} waitlist</h3>
            {jurisdictionHint ? (
              <p className="mt-2 text-xs font-medium text-ink-secondary bg-volt/25 border border-volt/50 rounded-lg px-3 py-2 leading-relaxed">
                {jurisdictionHint}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              Email only — we never ask for income or tax figures. When billing opens, Founding
              members get early access; Accountant Pilot stays a separate practice onboarding flow.
            </p>
            <fieldset className="mt-4">
              <legend className="text-xs font-medium text-ink-secondary">Track</legend>
              <div className="mt-2 flex flex-col gap-2">
                {(
                  [
                    ['individual', 'Individual / sole trader (£0)'],
                    ['deposit_interest', 'Pro / Founding Member (early access)'],
                    ['accountant_pilot', 'Accountant Pilot (£199/mo)'],
                    ...(jurisdictionHint ? [['country_notify', 'Country launch notify'] as const] : []),
                  ] as const
                ).map(([id, label]) => (
                  <label
                    key={id}
                    className="flex items-center gap-2 text-sm text-ink-muted cursor-pointer min-h-[44px]"
                  >
                    <input
                      type="radio"
                      name="track"
                      checked={track === id}
                      onChange={() => setTrack(id)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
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
              className="mt-1.5 w-full max-w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-ink-secondary min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="mt-5 btn-volt w-full sm:w-auto min-h-[44px]"
            >
              {status === 'submitting' ? 'Submitting…' : 'Join waitlist — no card required'}
            </button>
            {status === 'done' && referralUrl ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-sm font-medium text-emerald-pill">
                  {submitMode === 'supabase'
                    ? "You're on the list. Share your referral link:"
                    : "Saved — share your referral link when you're back online:"}
                </p>
                <p className="mt-2 text-xs font-mono text-ink-secondary break-all">{referralUrl}</p>
                <button
                  type="button"
                  className="mt-3 btn-secondary text-[13px] min-h-[44px]"
                  onClick={() =>
                    copyWithToast(referralUrl, 'Referral link copied.')
                  }
                >
                  Copy referral link
                </button>
              </div>
            ) : null}
            {status === 'error' ? (
              <p className="mt-3 text-sm text-amber-pill">
                Could not reach waitlist — try again in a moment.
              </p>
            ) : null}
          </form>
          <div className="lg:col-span-5 workbench-card p-5">
            <p className="text-[13px] leading-relaxed text-muted">{DISCLAIMER}</p>
            <p className="mt-3 text-xs text-muted-soft leading-relaxed">
              Payback framing is illustrative — reliefs depend on your position. Hosted at £0 on
              GitHub Pages with {HMRC_CHECKS_PASSED}+ HMRC tests on every CI run.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}