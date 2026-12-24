import { useMemo, useState } from 'react'
import type { TaxPositionInput } from '../../engine/types'
import { computePensionWhatIf } from '../../engine/pensionWhatIf'
import { formatGBP } from '../../utils/format'

interface WhatIfPensionSimulatorProps {
  input: TaxPositionInput
  onApply: (totalPensionContributions: number) => void
}

export function WhatIfPensionSimulator({ input, onApply }: WhatIfPensionSimulatorProps) {
  const [extra, setExtra] = useState(4_000)
  const whatIf = useMemo(() => computePensionWhatIf(input, extra), [input, extra])

  return (
    <div className="workbench-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink-secondary">
            What-if pension & tax-trap simulator
          </h3>
          <p className="text-xs text-ink-subtle mt-1 max-w-xl leading-relaxed">
            Preview extra personal pension before 5 April against your live position (deterministic
            HMRC engine — estimated Income Tax relief only).
          </p>
        </div>
        <span className="text-[10px] font-mono text-ink-subtle tabular-nums">
          Current pension {formatGBP(input.pensionContributions)}
        </span>
      </div>

      <label className="block mt-5 text-xs font-medium text-ink-secondary" htmlFor="pension-extra">
        Extra pension contribution (preview):{' '}
        <span className="font-mono text-ink tabular-nums">{formatGBP(extra)}</span>
      </label>
      <input
        id="pension-extra"
        type="range"
        min={0}
        max={25_000}
        step={250}
        value={extra}
        onChange={(e) => setExtra(Number(e.target.value))}
        className="mt-2 w-full max-w-full accent-[#E4F222]"
      />
      <div className="flex justify-between text-[10px] font-mono text-ink-subtle tabular-nums">
        <span>£0</span>
        <span>£25,000</span>
      </div>

      <div className="mt-5 grid sm:grid-cols-3 gap-3">
        <Metric
          label="HMRC tax saved (est.)"
          value={formatGBP(whatIf.incomeTaxSaved)}
          highlight={whatIf.incomeTaxSaved > 0}
        />
        <Metric
          label="Net out-of-pocket after relief"
          value={formatGBP(whatIf.netOutOfPocketAfterRelief)}
        />
        <Metric
          label="Effective relief rate"
          value={`${whatIf.effectiveReliefRatePct}%`}
          highlight={whatIf.highlightsSixtyPctTrap}
          trap={whatIf.highlightsSixtyPctTrap}
        />
      </div>

      <p
        className={`mt-3 text-xs leading-relaxed ${
          whatIf.highlightsSixtyPctTrap ? 'text-amber-pill font-medium' : 'text-ink-muted'
        }`}
      >
        {whatIf.marginalNote}
      </p>

      <button
        type="button"
        className="mt-5 btn-volt text-[13px] !py-2.5"
        disabled={extra === 0}
        onClick={() => onApply(whatIf.totalPensionAfterApply)}
      >
        Apply to my position
      </button>
    </div>
  )
}

function Metric({
  label,
  value,
  highlight,
  trap,
}: {
  label: string
  value: string
  highlight?: boolean
  trap?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-3 py-3 min-w-0 ${
        trap
          ? 'border-amber-300 bg-amber-50/40'
          : highlight
            ? 'border-emerald-200 bg-emerald-50/30'
            : 'border-border bg-canvas'
      }`}
    >
      <p className="text-[10px] uppercase tracking-wider text-ink-subtle font-semibold">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold text-ink-secondary tabular-nums">{value}</p>
    </div>
  )
}