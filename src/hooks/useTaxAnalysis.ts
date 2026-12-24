import { useMemo } from 'react'
import { calculateTaxPosition } from '../engine/calculator'
import type { TaxPositionInput, TaxPositionResult } from '../engine/types'
import { classifyExpenseSync } from '../slm/expenseClassifier'
import { generateAccountantQuestionsSync } from '../slm/questionGenerator'
import { explainTaxTopicSync } from '../slm/explainer'
import type { ExpenseClassifierOutput } from '../slm/schemas'

export interface AnalysisBundle {
  result: TaxPositionResult
  classifiedExpenses: Array<ExpenseClassifierOutput & { amount: number; description: string }>
  accountantQuestions: ReturnType<typeof generateAccountantQuestionsSync>
  explainer: ReturnType<typeof explainTaxTopicSync>
}

export function useTaxAnalysis(input: TaxPositionInput | null): AnalysisBundle | null {
  return useMemo(() => {
    if (!input) return null
    const result = calculateTaxPosition(input)
    const classifiedExpenses = input.expenseLines.map((line) => ({
      description: line.description,
      amount: line.amount,
      ...classifyExpenseSync({
        description: line.description,
        amount: line.amount,
      }),
    }))
    const accountantQuestions = generateAccountantQuestionsSync({
      employmentIncome: input.employmentIncome,
      selfEmployedIncome: input.selfEmployedIncome,
      expensesProvided: input.allowableExpenses,
      pensionContributions: input.pensionContributions,
      vatRegistered: input.vatRegistered,
      expenseCategories: classifiedExpenses.map((e) => e.category),
    })
    const explainer = explainTaxTopicSync({
      topic: 'Your estimated tax position',
      context: {
        incomeTax: result.incomeTax,
        class4: result.class4Nic,
        studentLoan: result.studentLoanRepayment,
      },
    })
    return { result, classifiedExpenses, accountantQuestions, explainer }
  }, [input])
}