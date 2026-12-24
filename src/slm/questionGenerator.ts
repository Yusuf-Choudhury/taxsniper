import type {
  QuestionGeneratorInput,
  QuestionGeneratorOutput,
} from './schemas'

const saCitation = {
  title: 'Self Assessment tax returns',
  url: 'https://www.gov.uk/self-assessment-tax-returns',
}

function fallbackQuestions(
  input: QuestionGeneratorInput,
): QuestionGeneratorOutput {
  const questions: QuestionGeneratorOutput['questions'] = []

  if (input.selfEmployedIncome > 0) {
    questions.push({
      id: 'bank-statements',
      prompt: 'Provide business bank statements covering the full tax year.',
      reason: 'Validates turnover and expense payments for Self Assessment.',
      confidence: 'high',
      citation: saCitation,
    })
  }

  if (input.expensesProvided > 0) {
    questions.push({
      id: 'expense-receipts',
      prompt:
        'Upload itemised receipts/invoices for each expense line totalling over £100.',
      reason: 'HMRC may ask for evidence that costs were wholly for trade.',
      confidence: 'high',
      citation: {
        title: 'Expenses if you’re self-employed',
        url: 'https://www.gov.uk/expenses-if-youre-self-employed',
      },
    })
  }

  if (input.pensionContributions === 0 && input.employmentIncome > 0) {
    questions.push({
      id: 'pension-statements',
      prompt:
        'Did you pay into any personal or workplace pensions not shown here? If yes, provide statements.',
      reason: 'Missing pension relief is a common year-end adjustment.',
      confidence: 'medium',
      citation: {
        title: 'Tax relief when you pay into a pension',
        url: 'https://www.gov.uk/tax-on-your-private-pension/annual-allowance',
      },
    })
  }

  if (!input.vatRegistered && input.selfEmployedIncome > 70_000) {
    questions.push({
      id: 'vat-rolling-turnover',
      prompt:
        'Confirm rolling 12-month taxable turnover for VAT registration tests.',
      reason: 'Registration can be required before a fixed tax-year total hits £90,000.',
      confidence: 'needs-accountant',
      citation: {
        title: 'Register for VAT',
        url: 'https://www.gov.uk/vat-registration',
      },
    })
  }

  for (const category of input.expenseCategories) {
    if (category === 'home-office' || category === 'mixed-use') {
      questions.push({
        id: `apportion-${category}`,
        prompt:
          'Document your method to split home/phone costs between business and private use.',
        reason: 'Apportionment must be reasonable and consistent.',
        confidence: 'needs-accountant',
        citation: {
          title: 'Simplified expenses if you’re self-employed',
          url: 'https://www.gov.uk/simpler-income-tax-simplified-expenses',
        },
      })
      break
    }
  }

  if (input.expenseCategories.includes('travel')) {
    questions.push({
      id: 'mileage-log',
      prompt: 'Provide a mileage log or travel diary for any vehicle expenses.',
      reason: 'Travel claims need business purpose and mileage evidence.',
      confidence: 'medium',
      citation: {
        title: 'Vehicle expenses if you’re self-employed',
        url: 'https://www.gov.uk/expenses-if-youre-self-employed/vehicle-expenses',
      },
    })
  }

  return { questions, engine: 'rules-fallback' }
}

export async function generateAccountantQuestions(
  input: QuestionGeneratorInput,
): Promise<QuestionGeneratorOutput> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) return fallbackQuestions(input)

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Generate UK accountant evidence questions as JSON { questions: [{id,prompt,reason,confidence}] }',
          },
          { role: 'user', content: JSON.stringify(input) },
        ],
      }),
    })
    if (!response.ok) throw new Error('SLM failed')
    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>
    }
    const parsed = JSON.parse(data.choices[0].message.content) as {
      questions: QuestionGeneratorOutput['questions']
    }
    return {
      questions: parsed.questions.map((q) => ({ ...q, citation: saCitation })),
      engine: 'slm-live',
    }
  } catch {
    return fallbackQuestions(input)
  }
}

export function generateAccountantQuestionsSync(
  input: QuestionGeneratorInput,
): QuestionGeneratorOutput {
  return fallbackQuestions(input)
}