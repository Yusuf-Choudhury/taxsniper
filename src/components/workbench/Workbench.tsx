import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { PERSONA_PRESETS } from '../../data/personas'
import { cloneInput } from '../../utils/metrics'
import { ControlRail } from './ControlRail'
import { DashboardPanels } from './DashboardPanels'
import { WorkbenchShareBar } from './WorkbenchShareBar'
import { TAB_LABELS, type WorkbenchTab } from './shared'

interface WorkbenchProps {
  input: TaxPositionInput
  onChange: (next: TaxPositionInput) => void
  analysis: AnalysisBundle
  activePersonaId: string
  onPersonaChange: (id: string) => void
  tab: WorkbenchTab
  onTabChange: (tab: WorkbenchTab) => void
}

export function Workbench({
  input,
  onChange,
  analysis,
  activePersonaId,
  onPersonaChange,
  tab,
  onTabChange,
}: WorkbenchProps) {
  return (
    <section id="workbench" className="bg-canvas border-t border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-10 lg:py-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Live workbench
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink-secondary mt-1">
              Position studio
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-xl">
              Tweak inputs on the left — KPIs, threshold radar, cited actions, and
              accountant pack update instantly.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-6">
          {PERSONA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onPersonaChange(p.id)
                onChange(cloneInput(p.input))
              }}
              className={`rounded-full border px-3 py-2 text-left sm:text-center text-[11px] sm:text-[12px] font-medium transition-colors leading-snug ${
                activePersonaId === p.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-border-strong'
              }`}
            >
              {p.chipLabel}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1 mb-4 border-b border-border pb-0">
          {(Object.keys(TAB_LABELS) as WorkbenchTab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              className={`px-3 sm:px-4 py-2.5 text-[12px] sm:text-[13px] font-semibold border-b-2 -mb-px transition-colors ${
                tab === key
                  ? 'border-ink text-ink-secondary'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              {TAB_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <ControlRail value={input} onChange={onChange} classified={analysis.classifiedExpenses} />
          <div className="lg:col-span-8 min-w-0">
            <WorkbenchShareBar input={input} analysis={analysis} onTabChange={onTabChange} />
            <DashboardPanels
              tab={tab}
              input={input}
              analysis={analysis}
              onChange={onChange}
              onInspectRedTeam={(description, amount) => {
                onChange({
                  ...input,
                  expenseLines: [
                    { id: `red-team-${Date.now()}`, description, amount },
                    ...input.expenseLines,
                  ],
                })
                onTabChange('classifier')
              }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}