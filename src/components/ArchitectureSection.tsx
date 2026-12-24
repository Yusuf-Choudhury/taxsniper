import { SectionShell } from './SiteChrome'

export function ArchitectureSection() {
  return (
    <SectionShell
      id="architecture"
      eyebrow="Trust model"
      title="Deterministic engine · three narrow SLMs"
      className="border-t hairline"
    >
      <p className="text-ink-muted max-w-2xl -mt-4 mb-8 leading-relaxed">
        TaxSniper is engineered like finance infrastructure: calculators own every
        number; small models only classify, question, and explain — each with typed I/O
        and a no-key fallback.
      </p>
      <div className="ledger-card p-6 sm:p-8 overflow-x-auto">
        <pre className="text-[11px] sm:text-xs font-mono text-ink-secondary leading-relaxed min-w-[300px]">
{`┌─────────────────────┐     ┌──────────────────────────────┐
│  User inputs        │────▶│  Versioned tax-year config     │
└─────────┬───────────┘     └──────────────┬───────────────┘
          ▼                                ▼
┌─────────────────────────────────────────────────────────────┐
│        Deterministic calculator (Vitest · GOV.UK cited)       │
└─────────┬───────────────────────────────────┬───────────────┘
          ▼                                   ▼
   Expense classifier              Evidence question generator
          └──────────────┬────────────────────┘
                         ▼
                 Plain-English explainer
                         ▼
              Results · citations · accountant pack`}
        </pre>
      </div>
      <div className="mt-6 grid sm:grid-cols-3 gap-3">
        {[
          ['Config + tests', '2025/26 & 2026/27 rates with source URLs'],
          ['3 SLM modules', 'Schemas + rule fallback — demo never breaks'],
          ['Citations everywhere', 'Rule id · confidence · GOV.UK link'],
        ].map(([title, body]) => (
          <div key={title} className="ledger-card p-4">
            <p className="text-sm font-medium text-ink-secondary">{title}</p>
            <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </SectionShell>
  )
}