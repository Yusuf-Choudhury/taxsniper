import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import {
  effectiveTaxRate,
  estimatedTakeHome,
  heroActionChips,
  taxBreakdownSlices,
  totalGrossInflow,
} from '../../utils/metrics'
import { formatGBP } from '../../utils/format'

interface PositionPreviewCardProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onChipClick: () => void
}

export function PositionPreviewCard({
  input,
  analysis,
  onChipClick,
}: PositionPreviewCardProps) {
  const { result } = analysis
  const gross = totalGrossInflow(input)
  const takeHome = estimatedTakeHome(input, result)
  const rate = effectiveTaxRate(input, result)
  const slices = taxBreakdownSlices(input, result)
  const total = slices.reduce((s, x) => s + x.amount, 0) || 1
  const chips = heroActionChips(result)

  return (
    <div className="relative rounded-2xl border border-obsidian-border bg-obsidian-elevated p-5 sm:p-6 shadow-float">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#8FA199] font-medium">
            Live position preview
          </p>
          <p className="mt-1 text-sm text-[#DDE5E1]">Active persona · estimated</p>
        </div>
        <span className="font-mono text-[11px] text-volt border border-obsidian-border rounded-full px-2 py-0.5">
          {result.taxYear.label}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <Metric label="Effective tax rate" value={`${rate}%`} />
        <Metric
          label="Total estimated tax"
          value={formatGBP(result.totalEstimatedDeductions)}
        />
      </div>

      <div className="mt-6">
        <div className="h-3 rounded-full overflow-hidden flex bg-obsidian border border-obsidian-border">
          {slices.map((slice) => (
            <div
              key={slice.key}
              title={`${slice.label}: ${formatGBP(slice.amount)}`}
              style={{
                width: `${(slice.amount / total) * 100}%`,
                background: slice.color,
              }}
              className="h-full min-w-[2px]"
            />
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-[#A8B2AD]">
          {slices.map((s) => (
            <li key={s.key} className="flex items-center gap-2 min-w-0">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ background: s.color }}
              />
              <span className="truncate">{s.label}</span>
              <span className="font-mono text-[#DCE4E0] ml-auto tabular-nums">
                {formatGBP(s.amount)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-[#8FA199] font-mono tabular-nums">
          Take-home (est.) {formatGBP(takeHome)} · Gross inflow {formatGBP(gross)}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={onChipClick}
            className="text-left rounded-full border border-obsidian-border bg-[#101513] px-3 py-1.5 text-[11px] text-[#E7EEEA] hover:border-volt/50 transition-colors"
          >
            <span className="font-medium">{chip.label}</span>
            <span className="text-[#8FA199]"> · {chip.confidence}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-obsidian-border bg-[#101513] px-3 py-3">
      <p className="text-[10px] uppercase tracking-wider text-[#8FA199]">{label}</p>
      <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F5F8F6] tabular-nums">
        {value}
      </p>
    </div>
  )
}