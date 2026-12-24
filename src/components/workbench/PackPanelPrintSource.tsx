import type { AnalysisBundle } from '../../hooks/useTaxAnalysis'
import type { TaxPositionInput } from '../../engine/types'
import { formatGBP, DISCLAIMER } from '../../utils/format'

interface PackPanelPrintSourceProps {
  input: TaxPositionInput
  analysis: AnalysisBundle
}

/** Off-screen printable accountant pack for consumer PDF handoff. */
export function PackPanelPrintSource({ input, analysis }: PackPanelPrintSourceProps) {
  const { result, accountantQuestions, explainer } = analysis

  return (
    <div
      id="accountant-pack-print"
      className="hidden print:block accountant-pack print-surface p-8"
      aria-hidden
    >
      <header className="border-b border-border pb-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-subtle">Executive memo</p>
        <h2 className="mt-2 text-xl font-semibold text-ink-secondary tracking-tight">
          Accountant pack — {result.taxYear.label} (estimated)
        </h2>
        <p className="mt-2 text-sm text-ink-muted">{DISCLAIMER}</p>
      </header>
      <div className="mt-6 grid md:grid-cols-2 gap-6 text-sm">
        <table className="w-full text-left">
          <tbody className="font-mono tabular-nums text-ink-secondary [&_td]:py-1">
            <tr>
              <td className="text-ink-muted pr-4">Employment</td>
              <td>{formatGBP(input.employmentIncome)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Self-employed</td>
              <td>{formatGBP(input.selfEmployedIncome)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Expenses</td>
              <td>{formatGBP(input.allowableExpenses)}</td>
            </tr>
          </tbody>
        </table>
        <table className="w-full text-left">
          <tbody className="font-mono tabular-nums text-ink-secondary [&_td]:py-1">
            <tr>
              <td className="text-ink-muted pr-4">Income Tax</td>
              <td>{formatGBP(result.incomeTax)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Class 4 NIC</td>
              <td>{formatGBP(result.class4Nic)}</td>
            </tr>
            <tr>
              <td className="text-ink-muted pr-4">Student loan</td>
              <td>{formatGBP(result.studentLoanRepayment)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <section className="mt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Actions</h3>
        <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-ink-secondary">
          {result.actions.map((a) => (
            <li key={a.id}>
              {a.title}
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Evidence questions
        </h3>
        <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-ink-muted">
          {accountantQuestions.questions.map((q) => (
            <li key={q.id}>{q.prompt}</li>
          ))}
        </ol>
      </section>
      <p className="mt-6 text-sm text-ink-muted border-t border-border pt-4">{explainer.body}</p>
    </div>
  )
}