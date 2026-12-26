import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { UNDER_THE_HOOD_LABEL } from '../../evals/constants'
import type { ActionUserState } from '../../engine/actionState'
import type { AutopilotSettings } from '../../agent/autopilot'
import { ConsumerFlow } from './ConsumerFlow'
import { UnderHoodModal } from './UnderHoodModal'

interface WorkbenchProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  analysis: AnalysisBundle
  activePersonaId: string
  onPersonaChange: (id: string) => void
  underHoodOpen: boolean
  onUnderHoodOpen: (open: boolean) => void
  actionState: Record<string, ActionUserState>
  onActionStateChange: (next: Record<string, ActionUserState>) => void
  autopilot: AutopilotSettings
  onAutopilotChange: (next: AutopilotSettings) => void
}

export function Workbench({
  input,
  onChange,
  analysis,
  activePersonaId,
  onPersonaChange,
  underHoodOpen,
  onUnderHoodOpen,
  actionState,
  onActionStateChange,
  autopilot,
  onAutopilotChange,
}: WorkbenchProps) {
  return (
    <section id="workbench" className="bg-canvas border-t border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-10 lg:py-12">
        <div className="mb-8 max-w-2xl mx-auto text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
            Autonomous agent workspace
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink-deep display mt-1">
            Your UK tax agent, always on
          </h2>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            TaxSniper autonomously normalises platform CSVs, classifies ledger lines, audits GOV.UK
            thresholds, and prepares filings — for creators, Shopify &amp; Amazon sellers, and
            freelancers with PAYE income. Deterministic HMRC maths only.
          </p>
        </div>

        <ConsumerFlow
          input={input}
          onChange={onChange}
          analysis={analysis}
          activePersonaId={activePersonaId}
          onPersonaChange={onPersonaChange}
          actionState={actionState}
          onActionStateChange={onActionStateChange}
          autopilot={autopilot}
          onAutopilotChange={onAutopilotChange}
        />

        <div className="mt-10 max-w-3xl mx-auto">
          <button
            type="button"
            className="w-full workbench-card px-4 py-3.5 min-h-[44px] text-left text-[13px] font-semibold text-ink-secondary hover:bg-surface-muted/50 transition-colors rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            onClick={() => onUnderHoodOpen(true)}
          >
            {UNDER_THE_HOOD_LABEL}
          </button>
        </div>
      </div>

      <UnderHoodModal open={underHoodOpen} onClose={() => onUnderHoodOpen(false)} />
    </section>
  )
}