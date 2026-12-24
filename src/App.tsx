import { useCallback, useState } from 'react'
import { DEFAULT_TAX_YEAR_ID } from './config'
import { AccountantPack } from './components/AccountantPack'
import { ArchitectureSection } from './components/ArchitectureSection'
import { Hero } from './components/Hero'
import { InputForm } from './components/InputForm'
import { ResultsDashboard } from './components/ResultsDashboard'
import { SiteChrome } from './components/SiteChrome'
import { samplePersona } from './data/samplePersona'
import type { TaxPositionInput } from './engine/types'
import { useTaxAnalysis } from './hooks/useTaxAnalysis'
import { CONTACT_EMAIL, DISCLAIMER } from './utils/format'

function emptyInput(): TaxPositionInput {
  return {
    taxYearId: DEFAULT_TAX_YEAR_ID,
    employmentIncome: 0,
    selfEmployedIncome: 0,
    allowableExpenses: 0,
    expenseLines: [],
    pensionContributions: 0,
    isaContributions: 0,
    studentLoanPlan: 'none',
    vatRegistered: false,
    otherIncome: 0,
  }
}

export default function App() {
  const [formState, setFormState] = useState<TaxPositionInput>(emptyInput())
  const [activeInput, setActiveInput] = useState<TaxPositionInput | null>(null)
  const analysis = useTaxAnalysis(activeInput)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const runSample = useCallback(() => {
    setFormState(samplePersona)
    setActiveInput(samplePersona)
    requestAnimationFrame(() => scrollTo('results'))
  }, [])

  const submitForm = useCallback(() => {
    const hasIncome =
      formState.employmentIncome > 0 || formState.selfEmployedIncome > 0
    if (!hasIncome) {
      alert('Add at least employment or self-employed income to continue.')
      return
    }
    setActiveInput({ ...formState })
    scrollTo('results')
  }, [formState])

  return (
    <SiteChrome>
      <Hero
        onTrySample={runSample}
        onCheckPosition={() => scrollTo('check-position')}
      />
      <InputForm
        id="check-position"
        value={formState}
        onChange={setFormState}
        onSubmit={submitForm}
      />
      {analysis && activeInput ? (
        <>
          <ResultsDashboard analysis={analysis} />
          <AccountantPack input={activeInput} analysis={analysis} />
        </>
      ) : null}
      <ArchitectureSection />
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-6 text-sm text-ink-muted border-t hairline">
        <p>{DISCLAIMER}</p>
        <p className="mt-2">Contact {CONTACT_EMAIL}</p>
      </footer>
    </SiteChrome>
  )
}