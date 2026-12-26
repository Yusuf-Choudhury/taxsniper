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
import { CopyToastHost } from './components/ui/CopyToast'
import { PERSONA_PRESETS, creatorUgcPersona } from './data/personas'
import type { ActionUserState } from './engine/actionState'
import { defaultAutopilotSettings } from './agent/autopilot'
import type { AutopilotSettings } from './agent/autopilot'
import { cloneInput } from './utils/metrics'
import type { TaxPositionInput } from './engine/types'
import { useTaxAnalysis } from './hooks/useTaxAnalysis'
import { CONTACT_EMAIL, DISCLAIMER } from './utils/format'
import {
  applyScenarioPatch,
  readScenarioFromLocationSearch,
} from './utils/scenarioShare'
import { trackEvent } from './utils/analytics'

function resolveInitialState(): {
  input: TaxPositionInput
  personaId: string
} {
  const base = cloneInput(creatorUgcPersona)
  const patch = readScenarioFromLocationSearch(window.location.search)
  if (!patch) {
    return { input: base, personaId: 'creator-ugc' }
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
  const [underHoodOpen, setUnderHoodOpen] = useState(false)
  const [actionState, setActionState] = useState<Record<string, ActionUserState>>({})
  const [autopilot, setAutopilot] = useState<AutopilotSettings>(() => defaultAutopilotSettings())
  const analysis = useTaxAnalysis(input)

  const scrollWorkbench = useCallback(() => {
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const loadSample = useCallback(() => {
    trackEvent('sample_tried', { preset: 'creator-ugc' })
    setActivePersonaId('creator-ugc')
    setInput(cloneInput(creatorUgcPersona))
    setActionState({})
    scrollWorkbench()
    window.setTimeout(() => {
      document.getElementById('agent-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 280)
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
      <CopyToastHost />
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
        underHoodOpen={underHoodOpen}
        onUnderHoodOpen={setUnderHoodOpen}
        actionState={actionState}
        onActionStateChange={setActionState}
        autopilot={autopilot}
        onAutopilotChange={setAutopilot}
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