import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
  taxBreakdownSlices,
} from '../../utils/metrics'
import { formatGBP, formatOpportunityRange } from '../../utils/format'

interface HeroShowcaseProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onOpenWorkbench: () => void
}

export function HeroShowcase({ input, analysis, onOpenWorkbench }: HeroShowcaseProps) {
  const floats = buildFloatCards(input, analysis)

  return (
    <div className="hero-dots-light rounded-2xl border border-border overflow-hidden">
      <div className="hidden lg:block relative min-h-[420px]">
        {floats.map((card) => (
          <FloatCardButton
            key={card.title}
            card={card}
            onOpenWorkbench={onOpenWorkbench}
            className={`float-card-light hidden lg:block absolute ${card.position} max-w-[190px] z-20 animate-float`}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none z-10">
          <div className="pointer-events-auto w-full max-w-[360px]">
            <LedgerPanel input={input} analysis={analysis} onOpenWorkbench={onOpenWorkbench} />
          </div>
        </div>
      </div>

      <div className="lg:hidden flex flex-col gap-3 p-4">
        <LedgerPanel input={input} analysis={analysis} onOpenWorkbench={onOpenWorkbench} />
        <div className="grid grid-cols-2 gap-2">
          {floats.map((card) => (
            <FloatCardButton
              key={card.title}
              card={card}
              onOpenWorkbench={onOpenWorkbench}
              className="float-card-light text-left w-full"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function buildFloatCards(_input: TaxPositionInput, analysis: AnalysisBundle) {
  const { result, classifiedExpenses } = analysis
  const opp = flaggedOpportunityRange(result.actions)
  const expenseCount = classifiedExpenses.length
  return [
    {
      title: 'Checking HMRC Rules',
      subtitle: result.taxYear.label,
      icon: '◇',
      position: 'top-[8%] left-[3%]',
      delay: '0s',
    },
    {
      title: 'Classifying Expenses',
      subtitle: expenseCount ? `${expenseCount} items` : 'Add lines in workbench',
      icon: '◎',
      position: 'top-[10%] right-[3%]',
      delay: '0.5s',
    },
    {
      title: 'Flagging Missed Reliefs',
      subtitle: formatOpportunityRange(opp.min, opp.max),
      icon: '△',
      position: 'bottom-[12%] left-[2%]',
      delay: '1s',
    },
    {
      title: 'Accountant Pack',
      subtitle: 'Ready',
      icon: '▣',
      position: 'bottom-[10%] right-[2%]',
      delay: '1.5s',
    },
  ]
}

function FloatCardButton({
  card,
  onOpenWorkbench,
  className,
}: {
  card: { title: string; subtitle: string; icon: string; delay?: string }
  onOpenWorkbench: () => void
  className: string
}) {
  return (
    <button
      type="button"
      onClick={onOpenWorkbench}
      className={`float-card-light text-left ${className}`}
      style={card.delay ? { animationDelay: card.delay } : undefined}
    >
      <span className="text-[10px] text-muted font-mono">{card.icon}</span>
      <p className="mt-1 text-[11px] font-medium text-ink leading-tight">{card.title}</p>
      <p className="mt-0.5 text-[10px] text-muted font-mono tabular-nums leading-snug">
        {card.subtitle}
      </p>
    </button>
  )
}

function LedgerPanel({
  input,
  analysis,
  onOpenWorkbench,
}: {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onOpenWorkbench: () => void
}) {
  const { result } = analysis
  const slices = taxBreakdownSlices(input, result)
  const total = slices.reduce((s, a) => s + a.amount, 0) || 1
  const rate = effectiveTaxRate(input, result)
  const takeHome = estimatedTakeHome(input, result)

  return (
    <div className="ledger-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-ledger-muted font-medium">
            TaxSniper Ledger
          </p>
          <p className="text-xs text-[#d8d6d0] mt-1">Live position · estimated</p>
        </div>
        <span className="font-mono text-[10px] text-volt border border-ledger-border rounded-md px-2 py-0.5">
          {result.taxYear.label}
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
        className="mt-4 w-full rounded-lg border border-ledger-border py-2 text-[11px] font-medium text-volt hover:bg-ink-deep transition-colors"
      >
        Open workbench →
      </button>
    </div>
  )
}

function LedgerStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ledger-border bg-ink-deep px-3 py-2.5">
      <p className="text-[9px] uppercase tracking-wider text-ledger-muted">{label}</p>
      <p className="font-mono text-lg font-medium text-white tabular-nums mt-0.5">{value}</p>
    </div>
  )
}