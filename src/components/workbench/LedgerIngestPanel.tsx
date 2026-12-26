import { useRef } from 'react'
import type { TaxPositionInput } from '../../engine/types'
import { ingestPlatformCsv } from '../../ledger/parsers'
import { mergeLedgerIntoInput } from '../../ledger/applyLedger'
import { reviewQueue } from '../../ledger/classifyLedgerLine'
import {
  SAMPLE_BANK_LEDGER_CSV,
  SAMPLE_SHOPIFY_CSV,
  SAMPLE_STRIPE_CSV,
} from '../../data/syntheticLedgers'
import { trackEvent } from '../../utils/analytics'

const PLATFORM_HINTS = 'Stripe · Shopify · Amazon · eBay · Stan Store · UK bank'

interface LedgerIngestPanelProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
}

export function LedgerIngestPanel({ input, onChange }: LedgerIngestPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null)

  const ingestText = (text: string, label: string) => {
    const result = ingestPlatformCsv(text)
    if (!result.lines.length) return
    trackEvent('csv_imported', { mode: 'browser', platform: result.platform, label })
    onChange(mergeLedgerIntoInput(input, result.lines))
  }

  const reviewCount = reviewQueue(input.ledgerLines ?? []).length

  return (
    <div className="space-y-3">
      <p className="text-[11px] text-ink-muted">
        CSV auto-detect: {PLATFORM_HINTS}. {reviewCount > 0 ? `${reviewCount} need review.` : ''}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full border border-dashed border-border px-3 py-2.5 min-h-[44px] text-[11px] sm:text-[12px] font-semibold text-ink-secondary hover:border-volt transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          Upload platform CSV
        </button>
        <button
          type="button"
          className="rounded-full border border-border bg-surface px-3 py-2.5 min-h-[44px] text-[11px] font-semibold"
          onClick={() => ingestText(SAMPLE_STRIPE_CSV, 'stripe-sample')}
        >
          Stripe sample
        </button>
        <button
          type="button"
          className="rounded-full border border-border bg-surface px-3 py-2.5 min-h-[44px] text-[11px] font-semibold"
          onClick={() => ingestText(SAMPLE_SHOPIFY_CSV, 'shopify-sample')}
        >
          Shopify sample
        </button>
        <button
          type="button"
          className="rounded-full border border-border bg-surface px-3 py-2.5 min-h-[44px] text-[11px] font-semibold"
          onClick={() => ingestText(SAMPLE_BANK_LEDGER_CSV, 'bank-sample')}
        >
          Bank sample
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (!f) return
          const reader = new FileReader()
          reader.onload = () => ingestText(String(reader.result ?? ''), f.name)
          reader.readAsText(f)
        }}
      />
    </div>
  )
}