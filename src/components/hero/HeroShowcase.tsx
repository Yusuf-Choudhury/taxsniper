import type { CSSProperties } from 'react'
import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
  taxBreakdownSlices,
} from '../../utils/metrics'
import { HMRC_CHECKS_PASSED } from '../../evals/constants'
import { formatGBP, formatOpportunityRange } from '../../utils/format'

const HERO_PERSONA_PILLS = [
  { id: 'creator-ugc', label: 'Creator £68k' },
  { id: 'shopify-tiktok', label: '£112k VAT + Taper' },
  { id: 'freelancer-paye', label: 'Freelancer + PAYE £96k' },
] as const

interface HeroShowcaseProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  activePersonaId: string
  onSelectPersona: (personaId: string) => void
  onOpenWorkbench: () => void
}

type FloatCardModel = {
  title: string
  line: string
  subline: string
  pill?: { label: string; tone: 'emerald' | 'volt' | 'slate' | 'mono' }
  iconBadge?: boolean
  position: string
  delay: string
}

export function HeroShowcase({
  input,
  analysis,
  activePersonaId,
  onSelectPersona,
  onOpenWorkbench,
}: HeroShowcaseProps) {
  const floats = buildFloatCards(input, analysis)

  return (
    <div className="hero-dots-light rounded-2xl border border-border overflow-hidden">
      <div className="hidden lg:block relative min-h-[460px]">
        {floats.map((card) => (
          <FloatCardButton
            key={card.title}
            card={card}
            onOpenWorkbench={onOpenWorkbench}
            className={`float-card-rich hidden lg:block absolute ${card.position} w-[min(100%,228px)] z-20 animate-float`}
            style={{ animationDelay: card.delay }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none z-10">
          <div className="pointer-events-auto w-full max-w-[440px]">
            <LedgerPanel
              input={input}
              analysis={analysis}
              activePersonaId={activePersonaId}
              onSelectPersona={onSelectPersona}
              onOpenWorkbench={onOpenWorkbench}
            />
          </div>
        </div>
      </div>

      <div className="lg:hidden flex flex-col gap-3 p-4">
        <LedgerPanel
          input={input}
          analysis={analysis}
          activePersonaId={activePersonaId}
          onSelectPersona={onSelectPersona}
          onOpenWorkbench={onOpenWorkbench}
        />
        <div className="grid grid-cols-2 gap-2">
          {floats.map((card) => (
            <FloatCardButton
              key={card.title}
              card={card}
              onOpenWorkbench={onOpenWorkbench}
              className="float-card-rich text-left w-full min-w-0"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function buildFloatCards(input: TaxPositionInput, analysis: AnalysisBundle): FloatCardModel[] {
  const { result, classifiedExpenses } = analysis
  const opp = flaggedOpportunityRange(result.actions)
  const expenseCount = classifiedExpenses.length
  const expTotal = input.allowableExpenses
  const highCount = classifiedExpenses.filter((r) => r.allowableLikelihood === 'high').length

  return [
    {
      title: `HMRC ${result.taxYear.label} Rules`,
      line: 'Deterministic engine',
      subline: 'GOV.UK cited',
      pill: { label: `${HMRC_CHECKS_PASSED} HMRC checks ✓`, tone: 'emerald' },
      position: 'top-[6%] left-[2%]',
      delay: '0s',
    },
    {
      title: 'Expense Classifier',
      line: expenseCount
        ? `${expenseCount} items · ${formatGBP(expTotal)}`
        : 'Add lines in workbench',
      subline: highCount ? `${highCount} high-confidence` : 'Awaiting lines',
      pill: { label: expenseCount ? 'Live' : 'Idle', tone: expenseCount ? 'slate' : 'mono' },
      position: 'top-[8%] right-[2%]',
      delay: '0.55s',
    },
    {
      title: 'Missed Reliefs',
      line: 'Opportunity range',
      subline: 'Flagged for review',
      pill: { label: formatOpportunityRange(opp.min, opp.max), tone: 'volt' },
      position: 'bottom-[10%] left-[1%]',
      delay: '1.05s',
    },
    {
      title: 'Accountant Pack',
      line: 'Ready to export',
      subline: 'Print-ready memo',
      iconBadge: true,
      position: 'bottom-[8%] right-[1%]',
      delay: '1.55s',
    },
  ]
}

function FloatCardButton({
  card,
  onOpenWorkbench,
  className,
  style,
}: {
  card: FloatCardModel
  onOpenWorkbench: () => void
  className: string
  style?: CSSProperties
}) {
  return (
    <button
      type="button"
      onClick={onOpenWorkbench}
      className={className}
      style={style}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-medium text-ink leading-tight tracking-tight pr-1">
          {card.title}
        </p>
        {card.iconBadge ? (
          <span className="status-pill status-pill-mono shrink-0" aria-hidden>
            <PrintIcon />
          </span>
        ) : null}
      </div>
      {card.pill && !card.iconBadge ? (
        <span
          className={`status-pill status-pill-${card.pill.tone} mt-2 inline-flex max-w-full`}
        >
          {card.pill.label}
        </span>
      ) : null}
      <p className="mt-2 text-[11px] text-muted font-mono tabular-nums leading-snug">{card.line}</p>
      <p className="mt-1 text-[10px] text-muted-soft leading-snug">{card.subline}</p>
    </button>
  )
}

function PrintIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="opacity-80">
      <path
        d="M7 8V4h10v4M7 17H5a2 2 0 01-2-2v-5a2 2 0 012-2h14a2 2 0 012 2v5a2 2 0 01-2 2h-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="7" y="14" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function LedgerPanel({
  input,
  analysis,
  activePersonaId,
  onSelectPersona,
  onOpenWorkbench,
}: {
  input: TaxPositionInput
  analysis: AnalysisBundle
  activePersonaId: string
  onSelectPersona: (id: string) => void
  onOpenWorkbench: () => void
}) {
  const { result } = analysis
  const slices = taxBreakdownSlices(input, result)
  const total = slices.reduce((s, a) => s + a.amount, 0) || 1
  const rate = effectiveTaxRate(input, result)
  const takeHome = estimatedTakeHome(input, result)
  const opp = flaggedOpportunityRange(result.actions)
  const savingsBadge =
    opp.min === opp.max
      ? `+${formatOpportunityRange(opp.min, opp.max)} flagged`
      : `+${formatOpportunityRange(opp.min, opp.max).replace(' – ', ' to ')} flagged`

  return (
    <div className="ledger-card ledger-card-sheen w-full text-left p-5 sm:p-6 min-w-0">
      <div className="flex flex-wrap gap-1.5 mb-3 -mt-0.5">
        {HERO_PERSONA_PILLS.map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => onSelectPersona(pill.id)}
            className={`rounded-full border px-2 py-1 text-[9px] sm:text-[10px] font-semibold transition-colors whitespace-nowrap ${
              activePersonaId === pill.id
                ? 'bg-volt text-[#1A1918] border-[#E4F222]'
                : 'bg-ink-deep text-ledger-muted border-ledger-border hover:border-volt/50 hover:text-white'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.16em] text-ledger-muted font-medium">
            TaxSniper Ledger
          </p>
          <p className="text-xs text-[#d8d6d0] mt-1">Live position · estimated</p>
        </div>
        <span className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="font-mono text-[10px] text-volt border border-ledger-border rounded-md px-2 py-0.5 whitespace-nowrap">
            {result.taxYear.label}
          </span>
          <span className="text-[10px] font-bold bg-volt text-[#1A1918] rounded-md px-2 py-1 whitespace-nowrap tabular-nums shadow-sm border border-[#E4F222]">
            {savingsBadge}
          </span>
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <LedgerStat label="Effective rate" value={`${rate}%`} />
        <LedgerStat
          label="Total tax & loan"
          value={formatGBP(result.totalEstimatedDeductions)}
        />
      </div>

      <div className="mt-5 h-2.5 rounded-full overflow-hidden flex bg-ink-deep border border-ledger-border">
        {slices.map((s) => (
          <div
            key={s.key}
            style={{
              width: `${(s.amount / total) * 100}%`,
              background: s.color,
            }}
            className="h-full min-w-[2px]"
          />
        ))}
      </div>

      <p className="mt-4 text-xs font-mono tabular-nums text-ledger-muted">
        {formatGBP(takeHome, { estimated: true })} take-home
      </p>

      <button
        type="button"
        onClick={onOpenWorkbench}
        className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-ledger-border py-2 text-[11px] font-medium text-volt hover:bg-ink-deep transition-colors"
      >
        Open workbench →
      </button>
    </div>
  )
}

function LedgerStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ledger-border bg-ink-deep px-3 py-2.5 min-w-0">
      <p className="text-[9px] uppercase tracking-wider text-ledger-muted truncate">{label}</p>
      <p className="font-mono text-lg font-medium text-white tabular-nums mt-0.5 truncate">
        {value}
      </p>
    </div>
  )
}