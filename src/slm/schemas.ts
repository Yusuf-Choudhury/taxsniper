export type SlmConfidence = 'high' | 'medium' | 'needs-accountant'

export interface SlmCitation {
  title: string
  url: string
}

export interface ExpenseClassifierInput {
  description: string
  amount: number
}

export interface ExpenseClassifierOutput {
  category:
    | 'office-supplies'
    | 'software-subscriptions'
    | 'travel'
    | 'professional-fees'
    | 'marketing'
    | 'home-office'
    | 'mixed-use'
    | 'personal-travel'
    | 'personal-leisure'
    | 'out-of-scope'
    | 'unknown'
  allowableLikelihood: SlmConfidence
  rationale: string
  suggestedQuestionForAccountant?: string
  citation: SlmCitation
  engine: 'slm-live' | 'rules-fallback'
}

export interface QuestionGeneratorInput {
  employmentIncome: number
  selfEmployedIncome: number
  expensesProvided: number
  pensionContributions: number
  vatRegistered: boolean
  expenseCategories: string[]
}

export interface QuestionGeneratorOutput {
  questions: Array<{
    id: string
    prompt: string
    reason: string
    confidence: SlmConfidence
    citation: SlmCitation
  }>
  engine: 'slm-live' | 'rules-fallback'
}

export interface ExplainerInput {
  topic: string
  context: Record<string, string | number>
}

export interface ExplainerOutput {
  headline: string
  body: string
  confidence: SlmConfidence
  citation: SlmCitation
  engine: 'slm-live' | 'rules-fallback'
}

export const EXPENSE_CLASSIFIER_PROMPT = `You are a UK sole-trader expense classifier. Never compute tax.
Return JSON matching the schema: category, allowableLikelihood, rationale, optional suggestedQuestionForAccountant.
Prefer GOV.UK guidance on allowable business expenses.`

export const QUESTION_GENERATOR_PROMPT = `You generate missing-evidence questions for a UK accountant pack.
Never invent tax law. Each question must help gather documents for Self Assessment.
Return JSON list of questions with reasons.`

export const EXPLAINER_PROMPT = `You explain UK tax concepts in plain English for side-income earners.
Never calculate tax figures — only explain concepts. Keep under 120 words.`