import type { AnalysisBundle } from '../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../engine/types'
import { DISCLAIMER, formatGBP } from '../utils/format'
import { Disclaimer } from './Disclaimer'
import { SectionShell } from './SiteChrome'

interface AccountantPackProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
}

export function AccountantPack({ input, analysis }: AccountantPackProps) {
  const { result, accountantQuestions, explainer } = analysis

  const copySummary = async () => {
    const text = buildPlainTextSummary(input, analysis)
    await navigator.clipboard.writeText(text)
    alert('Summary copied to clipboard')
  }

  return (
    <SectionShell
      id="accountant-pack"
      eyebrow="Export"
      title="Accountant pack"
      className="border-t hairline bg-surface-elevated/50"
    >
      <div className="flex flex-wrap gap-3 no-print -mt-4 mb-6">
        <button type="button" onClick={() => window.print()} className="btn-primary">
          Print / Save PDF
        </button>
        <button type="button" onClick={copySummary} className="btn-secondary">
          Copy summary
        </button>
      </div>
      <article className="accountant-pack ledger-card p-8 sm:p-10 print:shadow-none print:border-0">
        <header className="border-b hairline pb-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            TaxSniper
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink-secondary mt-2">
            Estimated position — {result.taxYear.label}
          </h2>
          <Disclaimer className="mt-4 !shadow-none" />
        </header>

        <section className="mt-8 grid sm:grid-cols-2 gap-8 text-sm">
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Inputs
            </h3>
            <ul className="mt-3 space-y-2 text-ink-secondary tabular-nums">
              <li>Employment: {formatGBP(input.employmentIncome)} (est.)</li>
              <li>Self-employed turnover: {formatGBP(input.selfEmployedIncome)} (est.)</li>
              <li>Expenses: {formatGBP(input.allowableExpenses)} (est.)</li>
              <li>Pension: {formatGBP(input.pensionContributions)} (est.)</li>
              <li>Student loan: {input.studentLoanPlan}</li>
              <li>VAT registered: {input.vatRegistered ? 'Yes' : 'No'}</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Estimated liabilities
            </h3>
            <ul className="mt-3 space-y-2 tabular-nums">
              <li>Income Tax: {formatGBP(result.incomeTax)} (est.)</li>
              <li>Class 4 NIC: {formatGBP(result.class4Nic)} (est.)</li>
              <li>Student loan: {formatGBP(result.studentLoanRepayment)} (est.)</li>
              <li className="pt-2 font-medium text-ink-secondary">
                Total: {formatGBP(result.totalEstimatedDeductions)} (est.)
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-8">
          <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Suggested actions
          </h3>
          <ol className="mt-3 list-decimal pl-5 text-sm space-y-2 text-ink-secondary">
            {result.actions.map((a) => (
              <li key={a.id}>
                {a.title} · {a.confidence} · {a.source.title}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8">
          <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Evidence questions ({accountantQuestions.engine})
          </h3>
          <ol className="mt-3 list-decimal pl-5 text-sm space-y-2 text-ink-muted">
            {accountantQuestions.questions.map((q) => (
              <li key={q.id}>
                <span className="text-ink-secondary">{q.prompt}</span> — {q.reason}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8 text-sm border-t hairline pt-6">
          <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Plain-English note
          </h3>
          <p className="mt-3 text-ink-muted leading-relaxed">{explainer.body}</p>
        </section>

        <footer className="mt-8 text-xs text-ink-muted border-t hairline pt-5">
          {DISCLAIMER} Generated {new Date().toLocaleDateString('en-GB')}.
        </footer>
      </article>
    </SectionShell>
  )
}

export function buildPlainTextSummary(
  input: TaxPositionInput,
  analysis: AnalysisBundle,
): string {
  const { result, accountantQuestions } = analysis
  return [
    'TaxSniper accountant pack (estimated)',
    DISCLAIMER,
    `Tax year: ${result.taxYear.label}`,
    `Employment: ${formatGBP(input.employmentIncome)} · Self-employed: ${formatGBP(input.selfEmployedIncome)}`,
    `Income Tax (est.): ${formatGBP(result.incomeTax)}`,
    `Class 4 NIC (est.): ${formatGBP(result.class4Nic)}`,
    `Student loan (est.): ${formatGBP(result.studentLoanRepayment)}`,
    'Actions:',
    ...result.actions.map((a) => `- ${a.title} [${a.confidence}] ${a.source.url}`),
    'Evidence questions:',
    ...accountantQuestions.questions.map((q) => `- ${q.prompt}`),
  ].join('\n')
}