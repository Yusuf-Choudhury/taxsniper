import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  flaggedOpportunityRange,
  taxBreakdownSlices,
  totalGrossInflow,
} from '../../utils/metrics'
import { formatGBP, formatRange } from '../../utils/format'

interface HeroShowcaseProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onOpenWorkbench: () => void
}

interface FloatCard {
  title: string
  subtitle: string
  position: string
  delay: string
}

export function HeroShowcase({ input, analysis, onOpenWorkbench }: HeroShowcaseProps) {
  const { result, classifiedExpenses, accountantQuestions } = analysis
  const slices = taxBreakdownSlices(input, result)
  const total = slices.reduce((s, a) => s + a.amount, 0) || 1
  const rate = effectiveTaxRate(input, result)
  const takeHome = estimatedTakeHome(input, result)
  const gross = totalGrossInflow(input)
  const opp = flaggedOpportunityRange(result.actions)
  const highCount = classifiedExpenses.filter(
    (c) => c.allowableLikelihood === 'high',
  ).length
  const expenseSubtitle =
    classifiedExpenses.length > 0
      ? `${classifiedExpenses.length} items · ${highCount > 0 ? 'High' : 'Mixed'} confidence`
      : 'Add expense lines in workbench'

  const floats: FloatCard[] = [
    {
      title: 'Checking HMRC Rules',
      subtitle: `${result.taxYear.label} · GOV.UK cited`,
      position: 'top-[6%] left-[2%] sm:left-[4%]',
      delay: '0s',
    },
    {
      title: 'Classifying Expenses',
      subtitle: expenseSubtitle,
      position: 'top-[8%] right-[2%] sm:right-[2%]',
      delay: '0.5s',
    },
    {
      title: 'Flagging Missed Reliefs',
      subtitle: `${formatRange(opp.min, opp.max)} est.`,
      position: 'bottom-[10%] left-[0%] sm:left-[2%]',
      delay: '1s',
    },
    {
      title: 'Accountant Pack',
      subtitle: `${accountantQuestions.questions.length} evidence prompts ready`,
      position: 'bottom-[8%] right-[0%] sm:right-[2%]',
      delay: '1.5s',
    },
  ]

  return (
    <div className="relative w-full min-h-[380px] sm:min-h-[440px] hero-dots rounded-2xl border border-obsidian-border overflow-hidden">
      {floats.map((card) => (
        <button
          key={card.title}
          type="button"
          onClick={onOpenWorkbench}
          className={`float-card absolute ${card.position} max-w-[168px] sm:max-w-[190px] text-left z-20 animate-float`}
          style={{ animationDelay: card.delay }}
        >
          <p className="text-[11px] font-semibold text-ink-secondary leading-tight tracking-tight">
            {card.title}
          </p>
          <p className="mt-1 text-[10px] text-ink-muted leading-snug font-mono tabular-nums">
            {card.subtitle}
          </p>
        </button>
      ))}

      <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-8 z-10 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-[340px] rounded-2xl border border-obsidian-border bg-obsidian-elevated shadow-float p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#8FA199] font-semibold">
                TaxSniper Ledger
              </p>
              <p className="text-xs text-[#C5D4CE] mt-1">Live position · estimated</p>
            </div>
            <span className="font-mono text-[10px] text-volt border border-obsidian-border rounded-md px-2 py-0.5">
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

          <div className="mt-5 h-2.5 rounded-full overflow-hidden flex bg-obsidian border border-obsidian-border">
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

          <div className="mt-4 space-y-1 text-[10px] text-[#92A39C] font-mono tabular-nums">
            <p>Take-home (est.) {formatGBP(takeHome)}</p>
            <p>Gross inflow {formatGBP(gross)}</p>
          </div>

          <button
            type="button"
            onClick={onOpenWorkbench}
            className="mt-4 w-full text-center text-[11px] font-semibold text-volt border border-obsidian-border rounded-lg py-2 hover:bg-[#101513] transition-colors"
          >
            Open workbench →
          </button>
        </div>
      </div>
    </div>
  )
}

function LedgerStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-obsidian-border bg-[#101513] px-3 py-2.5">
      <p className="text-[9px] uppercase tracking-wider text-[#7F948B]">{label}</p>
      <p className="font-mono text-lg font-semibold text-[#F3F7F5] tabular-nums mt-0.5">{value}</p>
    </div>
  )
}
