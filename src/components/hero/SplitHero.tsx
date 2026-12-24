import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { TRUST_STRIP_COPY } from '../../evals/constants'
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
          <h1 className="display text-[2.35rem] sm:text-[3.1rem] lg:text-[3.45rem] font-medium leading-[1.02] text-ink-deep">
            Your tax, sniped.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
            UK freelancers and side-income earners catch missed HMRC reliefs before deadlines —
            deterministic math, GOV.UK citations, accountant-ready pack in minutes.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3">
            <button type="button" className="btn-volt" onClick={onLoadSample}>
              Snipe my tax free
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenWorkbench}>
              See how it works
            </button>
          </div>
          <p className="mt-5 text-[12px] text-muted-soft tracking-tight leading-relaxed">
            {TRUST_STRIP_COPY}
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