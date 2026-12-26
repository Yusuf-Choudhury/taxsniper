import { useMemo } from 'react'
import type { TaxPositionInput, TaxPositionResult } from '../../engine/types'
import { computeTaxReserve } from '../../engine/taxReserve'
import type { AutopilotSettings } from '../../agent/autopilot'
import {
  defaultAutopilotSettings,
  payoutReserveAutopilot,
  vatEarlyWarningActive,
} from '../../agent/autopilot'
import { summariseByPlatform } from '../../ledger/aggregate'
import { rolling12MonthTurnover, vatRollingProgress } from '../../ledger/rollingVat'
import { buildThresholdRadar } from '../../utils/metrics'
import { formatGBP } from '../../utils/format'

interface CommandCentreProps {
  input: TaxPositionInput
  result: TaxPositionResult
  autopilot?: AutopilotSettings
}

export function CommandCentre({ input, result, autopilot }: CommandCentreProps) {
  const reserve = useMemo(() => computeTaxReserve(input, result), [input, result])
  const platforms = useMemo(
    () => summariseByPlatform(input.ledgerLines ?? []),
    [input.ledgerLines],
  )
  const rollingVat = useMemo(() => {
    const rows = (input.ledgerLines ?? [])
      .filter((l) => l.kind === 'gross_revenue' || l.kind === 'payout')
      .map((l) => ({ date: l.date, amount: l.amount }))
    const turnover = rolling12MonthTurnover(rows, '2026-03')
    return vatRollingProgress(Math.max(turnover, input.selfEmployedIncome))
  }, [input.ledgerLines, input.selfEmployedIncome])

  const radar = useMemo(() => buildThresholdRadar(input, result), [input, result])
  const autopilotSettings = autopilot ?? defaultAutopilotSettings()
  const setAsidePer100 = reserve.setAsideFromNextPayout(100)
  const vatWarn =
    vatEarlyWarningActive(autopilotSettings) &&
    rollingVat.turnover >= 85_000 &&
    !rollingVat.breached

  const subParts = [
    `Income Tax ${reserve.incomeTaxReservePct.toFixed(1)}%`,
    `Class 4 NI ${reserve.class4NicReservePct.toFixed(1)}%`,
    `Student loan ${reserve.studentLoanReservePct.toFixed(1)}%`,
  ]

  return (
    <div className="workbench-card p-5 sm:p-6 space-y-6 min-w-0" id="command-centre">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
          Command centre
        </p>
        <h3 className="mt-1 text-lg font-semibold text-ink-secondary tracking-tight">
          Tax reserve &amp; platform profit
        </h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <ReserveStat
          label="Set aside per £100 payout"
          value={formatGBP(setAsidePer100)}
          sub={subParts.join(' · ')}
          muted={!payoutReserveAutopilot(autopilotSettings)}
        />
        <ReserveStat
          label="Sole trader vs Ltd (est.)"
          value={`${reserve.soleTraderEffectiveRatePct}%`}
          sub={`Ltd illustrative ${reserve.ltdEffectiveRatePct}% — not advice`}
        />
      </div>

      {platforms.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-ink-subtle">
                <th className="text-left py-2">Platform</th>
                <th className="text-right py-2">Gross</th>
                <th className="text-right py-2">Fees</th>
                <th className="text-right py-2">Net</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums text-xs">
              {platforms.map((p) => (
                <tr key={p.platform} className="border-t border-border">
                  <td className="py-2 pr-2 font-sans text-ink-secondary">{p.label}</td>
                  <td className="py-2 text-right">{formatGBP(p.grossRevenue)}</td>
                  <td className="py-2 text-right">{formatGBP(p.platformFees)}</td>
                  <td className="py-2 text-right font-semibold">{formatGBP(p.netProfit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[10px] text-ink-muted">Sample ledger breakdown when CSV/persona loaded.</p>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="text-xs font-semibold text-ink-secondary">HMRC threshold radar</p>
        <RadarBar
          label={`Rolling 12‑month VAT (${formatGBP(rollingVat.turnover)} / ${formatGBP(rollingVat.threshold)})`}
          pct={rollingVat.pct}
          urgent={rollingVat.breached || Boolean(vatWarn)}
        />
        {radar.map((item) => (
          <RadarBar
            key={item.id}
            label={item.label}
            pct={item.pct}
            urgent={item.breached}
          />
        ))}
      </div>
    </div>
  )
}

function ReserveStat({
  label,
  value,
  sub,
  muted,
}: {
  label: string
  value: string
  sub: string
  muted?: boolean
}) {
  return (
    <div className={`rounded-xl border border-border bg-canvas px-4 py-3 ${muted ? 'opacity-70' : ''}`}>
      <p className="text-[10px] uppercase tracking-wider text-ink-subtle">{label}</p>
      <p className="mt-1 text-xl font-mono font-semibold tabular-nums text-ink">{value}</p>
      <p className="mt-1.5 text-[11px] text-ink-muted leading-relaxed [word-spacing:0.02em]">{sub}</p>
    </div>
  )
}

function RadarBar({ label, pct, urgent }: { label: string; pct: number; urgent: boolean }) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-[11px] text-ink-muted mb-1">
        <span className="truncate">{label}</span>
        <span className="font-mono tabular-nums shrink-0">{Math.round(pct)}%</span>
      </div>
      <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${urgent ? 'bg-amber-500' : 'bg-[#1A1918]'}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  )
}