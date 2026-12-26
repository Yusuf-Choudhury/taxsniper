import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { UNDER_THE_HOOD_LABEL } from '../../evals/constants'
import type { FlowStep } from '../ui/FlowProgress'
import type { ActionUserState } from '../../engine/actionState'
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
  flowStep: FlowStep
  onFlowStepChange: (step: FlowStep) => void
  actionState: Record<string, ActionUserState>
  onActionStateChange: (next: Record<string, ActionUserState>) => void
}

export function Workbench({
  input,
  onChange,
  analysis,
  activePersonaId,
  onPersonaChange,
  underHoodOpen,
  onUnderHoodOpen,
  flowStep,
  onFlowStepChange,
  actionState,
  onActionStateChange,
}: WorkbenchProps) {
  return (
    <section id="workbench" className="bg-canvas border-t border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-10 lg:py-12">
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
            Your position
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink-deep display mt-1">
            Snipe your tax in three steps
          </h2>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Enter income once — HMRC math, relief moves, and your accountant pack run under the
            hood.
          </p>
        </div>

        <ConsumerFlow
          input={input}
          onChange={onChange}
          analysis={analysis}
          activePersonaId={activePersonaId}
          onPersonaChange={onPersonaChange}
          flowStep={flowStep}
          onFlowStepChange={onFlowStepChange}
          actionState={actionState}
          onActionStateChange={onActionStateChange}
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