import { CONTACT_EMAIL } from '../utils/format'
import { Disclaimer } from './Disclaimer'

interface HeroProps {
  onTrySample: () => void
  onCheckPosition: () => void
}

export function Hero({ onTrySample, onCheckPosition }: HeroProps) {
  return (
    <div className="border-b hairline bg-surface-elevated">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-14 sm:pb-20">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
          UK tax efficiency · deterministic engine
        </p>
        <h1 className="font-display mt-4 text-[2rem] sm:text-[2.65rem] font-semibold text-ink-secondary leading-[1.08] max-w-3xl">
          Find the tax-efficiency actions your software didn&apos;t flag — with the
          evidence your accountant needs.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
          Versioned GOV.UK rates, cited threshold warnings, and a printable accountant
          pack. Tax maths stay in code — never in a chatbot.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row gap-3 no-print">
          <button type="button" onClick={onTrySample} className="btn-primary">
            Try the sample
          </button>
          <button type="button" onClick={onCheckPosition} className="btn-secondary">
            Check my position
          </button>
        </div>
        <p className="mt-5 text-sm text-ink-muted">
          One click: £38k salary + £18k freelance — full results in under 10 seconds.
        </p>
        <Disclaimer className="mt-8 !shadow-none" />
        <WaitlistCapture />
        <p className="mt-8 text-xs text-ink-muted tracking-wide">{CONTACT_EMAIL}</p>
      </div>
    </div>
  )
}

function WaitlistCapture() {
  const handleJoin = () => {
    const subject = encodeURIComponent(
      'TaxSniper founding annual check waitlist (£79/year)',
    )
    const body = encodeURIComponent(
      'Please add me to the TaxSniper founding annual-check waitlist.\n\nEmail:\nTax year I care about:\n',
    )
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  const handleDraft = () => {
    localStorage.setItem(
      'taxsniper-waitlist-draft',
      JSON.stringify({
        product: 'TaxSniper founding annual check',
        price: '£79/year',
        capturedAt: new Date().toISOString(),
      }),
    )
    alert(
      'Saved a local draft on this device only — no server signup. Finish via email when ready.',
    )
  }

  return (
    <div className="mt-8 ledger-card p-5 max-w-xl no-print">
      <p className="text-sm font-medium text-ink">Founding annual check — £79/year</p>
      <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
        Honest waitlist while billing ships. Email us or save a local draft — we never
        fake a backend signup success screen.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={handleJoin} className="btn-secondary text-sm !py-2">
          Email waitlist
        </button>
        <button type="button" onClick={handleDraft} className="btn-secondary text-sm !py-2">
          Save local draft
        </button>
      </div>
    </div>
  )
}