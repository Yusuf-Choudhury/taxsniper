import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { HeroShowcase } from './HeroShowcase'

interface SplitHeroProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  activePersonaId: string
  onSelectPersona: (personaId: string) => void
  onLoadSample: () => void
  onOpenWorkbench: () => void
}

export function SplitHero({
  input,
  analysis,
  activePersonaId,
  onSelectPersona,
  onLoadSample,
  onOpenWorkbench,
}: SplitHeroProps) {
  return (
    <section className="bg-white border-b border-border">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 pt-10 pb-12 lg:pt-12 lg:pb-14">
        <div className="max-w-3xl">
          <h1 className="display text-[2.35rem] sm:text-[3.1rem] lg:text-[3.35rem] font-medium leading-[1.02] text-ink-deep">
            Keep more of what you earn. Catch every relief before HMRC deadlines.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
            UK freelancers use TaxSniper to surface missed reliefs, threshold traps, and a
            GOV.UK-cited Accountant Pack — deterministic math, zero LLM tax figures.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3">
            <button type="button" className="btn-volt" onClick={onLoadSample}>
              Load sample (£56k)
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenWorkbench}>
              Check my position
            </button>
          </div>
          <p className="mt-5 text-[12px] text-muted-soft tracking-tight">
            57 golden evals · 100% GOV.UK citations · £0 hosting · no card required
          </p>
        </div>

        <div className="mt-10 lg:mt-12">
          <HeroShowcase
            input={input}
            analysis={analysis}
            activePersonaId={activePersonaId}
            onSelectPersona={onSelectPersona}
            onOpenWorkbench={onOpenWorkbench}
          />
        </div>
      </div>
    </section>
  )
}