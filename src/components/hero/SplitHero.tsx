import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { HeroShowcase } from './HeroShowcase'

interface SplitHeroProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
  onLoadSample: () => void
  onOpenWorkbench: () => void
}

const proof = [
  '13 boundary tests',
  '0 LLM tax calculations',
  'HMRC source URLs',
  '£0 API key required',
]

export function SplitHero({
  input,
  analysis,
  onLoadSample,
  onOpenWorkbench,
}: SplitHeroProps) {
  return (
    <section className="bg-obsidian text-[#F4F6F5]">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-8 lg:py-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center min-h-[calc(900px-7.5rem)] max-h-[780px]">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center rounded-full border border-obsidian-border bg-obsidian-elevated/80 px-3 py-1 text-[11px] font-medium tracking-wide text-[#9AADA3]">
            UK 2025/26 &amp; 2026/27 · GOV.UK-CITED ENGINE
          </div>
          <h1 className="mt-5 text-[2.1rem] sm:text-[2.75rem] xl:text-[3.05rem] font-semibold tracking-[-0.045em] leading-[1.02] text-white max-w-[22rem] sm:max-w-lg">
            Find the tax-efficiency actions your software missed.
          </h1>
          <p className="mt-4 text-[15px] sm:text-base text-[#9AADA3] max-w-md leading-relaxed tracking-tight">
            Deterministic UK tax rules + three narrow small-model modules + an
            accountant-ready evidence pack. Zero LLM tax math.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button type="button" className="btn-volt" onClick={onLoadSample}>
              Load sample (£56k)
            </button>
            <button type="button" className="btn-ghost-dark" onClick={onOpenWorkbench}>
              Check my position
            </button>
          </div>
          <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-2 max-w-md">
            {proof.map((item) => (
              <li
                key={item}
                className="text-[11px] text-[#7F948B] leading-snug flex items-start gap-2"
              >
                <span className="mt-1.5 h-1 w-1 rounded-full bg-volt shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7">
          <HeroShowcase
            input={input}
            analysis={analysis}
            onOpenWorkbench={onOpenWorkbench}
          />
        </div>
      </div>
    </section>
  )
}