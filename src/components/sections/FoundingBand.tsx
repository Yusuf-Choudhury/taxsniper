import { CONTACT_EMAIL, DISCLAIMER } from '../../utils/format'

export function FoundingBand() {
  const mailto = () => {
    const subject = encodeURIComponent('TaxSniper founding annual check (£79/year)')
    const body = encodeURIComponent('Please add me to the founding annual-check waitlist.\n\n')
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  const saveDraft = () => {
    localStorage.setItem(
      'taxsniper-waitlist-draft',
      JSON.stringify({ price: '£79/year', at: new Date().toISOString() }),
    )
    alert('Local draft saved — no fake server signup.')
  }

  return (
    <section id="pricing" className="bg-stone border-t border-border">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-12 lg:py-14 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted font-medium">
            Founding tier
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-tight text-ink-deep display">
            Founding Annual Check — £79/year
          </h2>
          <p className="mt-3 text-sm text-muted max-w-lg leading-relaxed">
            Once-a-year cited threshold review + accountant pack export. Email waitlist or save a
            local draft — no fake backend success states.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 no-print">
            <button type="button" className="btn-volt" onClick={mailto}>
              Email waitlist
            </button>
            <button type="button" className="btn-secondary" onClick={saveDraft}>
              Save local draft
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 workbench-card p-5">
          <p className="text-[13px] leading-relaxed text-muted">{DISCLAIMER}</p>
          <p className="mt-3 text-xs text-muted-soft">{CONTACT_EMAIL}</p>
        </div>
      </div>
    </section>
  )
}