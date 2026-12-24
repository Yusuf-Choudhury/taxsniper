import {
  aniToAxisPercent,
  bandWidthOnAxis,
  TAX_CLIFF_VISUAL_MAX_ANI,
  UK_TAX_CLIFF_BANDS,
  type TaxCliffBandKind,
} from '../../engine/taxCliffBands'

const BAND_SURFACE: Record<TaxCliffBandKind, string> = {
  'personal-allowance': 'bg-white/10',
  basic: 'bg-white/14',
  higher: 'bg-white/18',
  'taper-trap': 'bg-[#E07A5F]/85',
  additional: 'bg-white/22',
}

interface TaxCliffVisualiserProps {
  currentAni: number
  afterSnipeAni: number
}

export function TaxCliffVisualiser({ currentAni, afterSnipeAni }: TaxCliffVisualiserProps) {
  const maxAni = TAX_CLIFF_VISUAL_MAX_ANI
  const currentPct = aniToAxisPercent(currentAni, maxAni)
  const afterPct = aniToAxisPercent(afterSnipeAni, maxAni)

  return (
    <div className="mt-5 min-w-0" aria-label="UK marginal rate bands visualiser">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ledger-muted mb-2">
        Live UK tax-cliff bands
      </p>

      <div className="relative h-3 sm:h-3.5 rounded-full overflow-hidden flex border border-ledger-border/60">
        {UK_TAX_CLIFF_BANDS.map((band) => {
          const widthPct = (bandWidthOnAxis(band, maxAni) / maxAni) * 100
          return (
            <div
              key={band.kind}
              className={`h-full ${BAND_SURFACE[band.kind]} ${band.kind === 'taper-trap' ? 'shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]' : ''}`}
              style={{ width: `${widthPct}%` }}
              title={`${band.label} (£${band.from.toLocaleString('en-GB')}–${band.to ? band.to.toLocaleString('en-GB') : '∞'})`}
            />
          )
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[8px] sm:text-[9px] text-ledger-muted leading-snug">
        {UK_TAX_CLIFF_BANDS.map((band) => (
          <span
            key={band.kind}
            className={
              band.kind === 'taper-trap'
                ? 'text-[#F4A89A] font-semibold'
                : 'text-ledger-muted'
            }
          >
            {band.displayRatePct}% {band.shortLabel}
            <span className="opacity-75 font-normal hidden sm:inline">
              {' '}
              (£{Math.round(band.from / 1000)}k–
              {band.to ? `£${(band.to / 1000).toFixed(2).replace(/\.00$/, '')}k` : '+'})
            </span>
          </span>
        ))}
      </div>

      <div className="relative mt-3 h-12 sm:h-11">
        <Marker
          pct={currentPct}
          label="Current"
          tone="current"
          valueAni={currentAni}
        />
        <Marker
          pct={afterPct}
          label="After snipe"
          tone="after"
          valueAni={afterSnipeAni}
        />
      </div>
    </div>
  )
}

function Marker({
  pct,
  label,
  tone,
  valueAni,
}: {
  pct: number
  label: string
  tone: 'current' | 'after'
  valueAni: number
}) {
  const isAfter = tone === 'after'
  return (
    <div
      className="absolute top-0 bottom-0 w-px pointer-events-none"
      style={{
        left: `${pct}%`,
        transition: isAfter ? 'left 0.12s ease-out' : undefined,
      }}
    >
      <div
        className={`absolute -top-0.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full border-2 ${
          isAfter
            ? 'bg-volt border-[#1A1918] shadow-[0_0_0_2px_rgba(228,242,34,0.35)]'
            : 'bg-white border-ledger-muted'
        }`}
      />
      <div
        className={`absolute top-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] sm:text-[10px] font-semibold tracking-tight ${
          isAfter ? 'text-volt' : 'text-white/90'
        }`}
      >
        {label}
      </div>
      <div className="absolute top-[1.35rem] sm:top-6 left-1/2 -translate-x-1/2 font-mono text-[9px] tabular-nums text-ledger-muted">
        £{Math.round(valueAni / 1000)}k
      </div>
    </div>
  )
}