import { useCallback, useState } from 'react'
import { AnnouncementBar } from './components/layout/AnnouncementBar'
import { TopNav } from './components/layout/TopNav'
import { SplitHero } from './components/hero/SplitHero'
import { Workbench } from './components/workbench/Workbench'
import { ComparisonSection } from './components/sections/ComparisonSection'
import { ProductFlowSection } from './components/sections/ProductFlowSection'
import { FaqSection } from './components/sections/FaqSection'
import { PricingSection } from './components/sections/PricingSection'
import { TaxSniperMark } from './components/brand/TaxSniperMark'
import { PERSONA_PRESETS, sideIncomeFreelancer } from './data/personas'
import type { WorkbenchTab } from './components/workbench/shared'
import { cloneInput } from './utils/metrics'
import type { TaxPositionInput } from './engine/types'
import { useTaxAnalysis } from './hooks/useTaxAnalysis'
import { CONTACT_EMAIL, DISCLAIMER } from './utils/format'
import {
  applyScenarioPatch,
  readScenarioFromLocationSearch,
} from './utils/scenarioShare'
import { trackFunnelEvent } from './utils/funnel'

function resolveInitialState(): { input: TaxPositionInput; personaId: string } {
  const base = cloneInput(sideIncomeFreelancer)
  const patch = readScenarioFromLocationSearch(window.location.search)
  if (!patch) {
    return { input: base, personaId: 'freelancer' }
  }
  const input = applyScenarioPatch(base, patch, { clearExpenseLines: true })
  const personaId =
    PERSONA_PRESETS.find((p) => inputsMatchPersona(input, p.input))?.id ?? 'custom'
  return { input, personaId }
}

function inputsMatchPersona(a: TaxPositionInput, b: TaxPositionInput): boolean {
  return (
    a.taxYearId === b.taxYearId &&
    a.employmentIncome === b.employmentIncome &&
    a.selfEmployedIncome === b.selfEmployedIncome &&
    a.allowableExpenses === b.allowableExpenses &&
    a.studentLoanPlan === b.studentLoanPlan &&
    a.pensionContributions === b.pensionContributions &&
    a.isaContributions === b.isaContributions &&
    a.otherIncome === b.otherIncome &&
    a.vatRegistered === b.vatRegistered
  )
}

export default function App() {
  const [initial] = useState(resolveInitialState)
  const [activePersonaId, setActivePersonaId] = useState(initial.personaId)
  const [input, setInput] = useState<TaxPositionInput>(() => initial.input)
  const [tab, setTab] = useState<WorkbenchTab>('overview')
  const analysis = useTaxAnalysis(input)

  const scrollWorkbench = useCallback(() => {
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const loadSample = useCallback(() => {
    trackFunnelEvent('sample_clicked')
    setActivePersonaId('freelancer')
    setInput(cloneInput(sideIncomeFreelancer))
    scrollWorkbench()
  }, [scrollWorkbench])

  const handleInputChange = useCallback((next: TaxPositionInput) => {
    setInput(next)
    const matched = PERSONA_PRESETS.find((p) => inputsMatchPersona(next, p.input))
    setActivePersonaId(matched?.id ?? 'custom')
  }, [])

  const selectHeroPersona = useCallback((personaId: string) => {
    const preset = PERSONA_PRESETS.find((p) => p.id === personaId)
    if (!preset) return
    setActivePersonaId(personaId)
    setInput(cloneInput(preset.input))
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden max-w-[100vw]">
      <AnnouncementBar onClick={scrollWorkbench} />
      <TopNav onTrySample={loadSample} onCheckPosition={scrollWorkbench} />
      <SplitHero
        input={input}
        analysis={analysis}
        activePersonaId={activePersonaId}
        onSelectPersona={selectHeroPersona}
        onLoadSample={loadSample}
        onOpenWorkbench={scrollWorkbench}
      />
      <ProductFlowSection />
      <ComparisonSection />
      <Workbench
        input={input}
        onChange={handleInputChange}
        analysis={analysis}
        activePersonaId={activePersonaId}
        onPersonaChange={setActivePersonaId}
        tab={tab}
        onTabChange={setTab}
      />
      <PricingSection />
      <FaqSection />
      <footer className="bg-stone border-t border-border py-8 text-center text-xs text-muted px-4">
        <div className="flex items-center justify-center gap-2 mb-3">
          <TaxSniperMark className="h-6 w-6 shrink-0" />
          <span className="text-sm font-medium text-ink-secondary tracking-tight">TaxSniper</span>
        </div>
        <p>{DISCLAIMER}</p>
        <p className="mt-2">{CONTACT_EMAIL}</p>
      </footer>
    </div>
  )
}