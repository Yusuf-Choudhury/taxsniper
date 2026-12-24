import { useCallback, useState } from 'react'
import { AnnouncementBar } from './components/layout/AnnouncementBar'
import { TopNav } from './components/layout/TopNav'
import { SplitHero } from './components/hero/SplitHero'
import { Workbench } from './components/workbench/Workbench'
import { FoundingBand } from './components/sections/FoundingBand'
import { sideIncomeFreelancer } from './data/personas'
import type { WorkbenchTab } from './components/workbench/shared'
import { cloneInput } from './utils/metrics'
import type { TaxPositionInput } from './engine/types'
import { useTaxAnalysis } from './hooks/useTaxAnalysis'
import { CONTACT_EMAIL, DISCLAIMER } from './utils/format'

export default function App() {
  const [activePersonaId, setActivePersonaId] = useState('freelancer')
  const [input, setInput] = useState<TaxPositionInput>(() => cloneInput(sideIncomeFreelancer))
  const [tab, setTab] = useState<WorkbenchTab>('overview')
  const analysis = useTaxAnalysis(input)

  const scrollWorkbench = useCallback(() => {
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const loadSample = useCallback(() => {
    setActivePersonaId('freelancer')
    setInput(cloneInput(sideIncomeFreelancer))
    scrollWorkbench()
  }, [scrollWorkbench])

  return (
    <div className="min-h-screen overflow-x-hidden">
      <AnnouncementBar onClick={scrollWorkbench} />
      <TopNav onTrySample={loadSample} onCheckPosition={scrollWorkbench} />
      <SplitHero
        input={input}
        analysis={analysis}
        onLoadSample={loadSample}
        onOpenWorkbench={scrollWorkbench}
      />
      <Workbench
        input={input}
        onChange={setInput}
        analysis={analysis}
        activePersonaId={activePersonaId}
        onPersonaChange={setActivePersonaId}
        tab={tab}
        onTabChange={setTab}
      />
      <FoundingBand />
      <footer className="bg-stone border-t border-border py-8 text-center text-xs text-muted px-4">
        <p>{DISCLAIMER}</p>
        <p className="mt-2">{CONTACT_EMAIL}</p>
      </footer>
    </div>
  )
}