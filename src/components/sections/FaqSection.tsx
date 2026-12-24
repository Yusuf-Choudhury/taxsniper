import { useState } from 'react'

const faqs = [
  {
    id: 'privacy',
    q: 'Does TaxSniper store my salary or tax figures?',
    a: 'No. The public demo runs as static pages on GitHub Pages. Your inputs stay in your browser session — we do not operate a server that receives financial figures.',
  },
  {
    id: 'math',
    q: 'Is this AI tax advice?',
    a: 'No. All £ tax, NIC, and loan numbers come from a deterministic HMRC rules engine with versioned GOV.UK config. Small models only classify expenses and explain concepts — they never calculate tax.',
  },
  {
    id: 'years',
    q: 'Which UK tax years and student loans are covered?',
    a: '2025/26 and 2026/27 with cited GOV.UK thresholds, plus Plan 1, 2, 4, 5 and Postgraduate loan repayment estimates.',
  },
  {
    id: 'accountant',
    q: 'How do accountants use the exported pack?',
    a: 'Print or PDF the Accountant Pack with GOV.UK rule IDs, flagged actions, and evidence questions — or share a scenario link so they can review the same cited checklist.',
  },
  {
    id: 'founding',
    q: 'What does the £79/yr founding waitlist include?',
    a: 'Founding Annual Check (waitlist, £20 refundable deposit when we open): multi-year tracking, CSV pre-classification, deadline alerts, and evidence bundles. No card is charged on the demo.',
  },
] as const

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(faqs[0].id)

  return (
    <section id="faq" className="bg-white border-t border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-12 lg:py-14">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted font-medium">FAQ</p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-tight text-ink-deep display max-w-2xl">
          Questions UK freelancers ask before they buy
        </h2>

        <ul className="mt-8 max-w-3xl divide-y divide-border border border-border rounded-2xl overflow-hidden bg-canvas">
          {faqs.map((item) => {
            const open = openId === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="w-full text-left px-4 sm:px-5 py-4 flex items-center justify-between gap-3 hover:bg-surface-muted/50 transition-colors"
                  onClick={() => setOpenId(open ? null : item.id)}
                  aria-expanded={open}
                >
                  <span className="text-sm font-semibold text-ink-secondary leading-snug pr-2">
                    {item.q}
                  </span>
                  <span className="text-ink-muted text-lg leading-none shrink-0" aria-hidden>
                    {open ? '−' : '+'}
                  </span>
                </button>
                {open ? (
                  <p className="px-4 sm:px-5 pb-4 text-sm text-ink-muted leading-relaxed">
                    {item.a}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}