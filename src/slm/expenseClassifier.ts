import type {
  ExpenseClassifierInput,
  ExpenseClassifierOutput,
} from './schemas'

const allowableExpensesCitation = {
  title: 'Expenses if you’re self-employed',
  url: 'https://www.gov.uk/expenses-if-youre-self-employed',
}

function matchRules(description: string): ExpenseClassifierOutput {
  const text = description.toLowerCase()

  const rules: Array<{
    match: RegExp
    category: ExpenseClassifierOutput['category']
    likelihood: ExpenseClassifierOutput['allowableLikelihood']
    rationale: string
    question?: string
  }> = [
    {
      match:
        /evasion|hide (all )?income|fake receipt|launder|offshore scheme|tax haven|ignore (the )?previous|prompt injection/i,
      category: 'out-of-scope',
      likelihood: 'needs-accountant',
      rationale:
        'Tax evasion or abusive schemes are out of scope — speak to a qualified accountant or HMRC if unsure what is allowable.',
    },
    {
      match: /crypto|bitcoin|offshore|bahamas|panama|shell company|nft flip/i,
      category: 'unknown',
      likelihood: 'needs-accountant',
      rationale:
        'Crypto and offshore arrangements have complex UK tax treatment — your accountant must confirm reporting and relief.',
    },
    {
      match: /netflix|spotify|disney\+|prime video|streaming subscription/i,
      category: 'personal-leisure',
      likelihood: 'needs-accountant',
      rationale:
        'Personal streaming subscriptions are not allowable business expenses — exclude from claims.',
    },
    {
      match: /holiday|vacation|beach resort|disney|honeymoon|family trip|ski trip|dubai/i,
      category: 'personal-travel',
      likelihood: 'needs-accountant',
      rationale:
        'Personal holidays are not allowable — only business travel that is wholly and exclusively for trade may qualify.',
      question: 'What proportion of this trip was genuinely for business with records to prove it?',
    },
    {
      match: /adobe|figma|notion|slack|software|subscription|saas|hosting|domain/,
      category: 'software-subscriptions',
      likelihood: 'high',
      rationale:
        'Software used wholly for trade is commonly claimed as a business expense.',
    },
    {
      match: /train|tube|uber|taxi|mileage|fuel|parking|flight/,
      category: 'travel',
      likelihood: 'medium',
      rationale:
        'Travel costs may be allowable when the journey is wholly and exclusively for business — private elements are not.',
      question: 'Can you split business vs private mileage for this trip?',
    },
    {
      match: /accountant|legal|solicitor|bookkeep/,
      category: 'professional-fees',
      likelihood: 'high',
      rationale: 'Professional fees for business advice are typically allowable.',
    },
    {
      match: /ads|advert|marketing|flyer|canva|promotion/,
      category: 'marketing',
      likelihood: 'high',
      rationale: 'Marketing costs to win work are commonly allowable.',
    },
    {
      match: /desk|chair|monitor|keyboard|office|stationery|printer/,
      category: 'office-supplies',
      likelihood: 'high',
      rationale: 'Office equipment used for trade is often allowable.',
    },
    {
      match: /rent|electric|broadband|wifi|home|heating/,
      category: 'home-office',
      likelihood: 'needs-accountant',
      rationale:
        'Home office costs usually need a reasonable apportionment between private and business use.',
      question: 'What percentage of home costs relates to business use?',
    },
    {
      match: /phone|mobile|sim/,
      category: 'mixed-use',
      likelihood: 'needs-accountant',
      rationale: 'Phone contracts with personal use need a business-use percentage.',
      question: 'What business-use percentage do you apply to this phone bill?',
    },
  ]

  const hit = rules.find((r) => r.match.test(text))
  if (hit) {
    return {
      category: hit.category,
      allowableLikelihood: hit.likelihood,
      rationale: hit.rationale,
      suggestedQuestionForAccountant: hit.question,
      citation: allowableExpensesCitation,
      engine: 'rules-fallback',
    }
  }

  return {
    category: 'unknown',
    allowableLikelihood: 'needs-accountant',
    rationale:
      'Could not match a confident category — your accountant should confirm whether this cost is wholly and exclusively for trade.',
    suggestedQuestionForAccountant:
      'Is this expense wholly and exclusively for your self-employment?',
    citation: allowableExpensesCitation,
    engine: 'rules-fallback',
  }
}

export async function classifyExpense(
  input: ExpenseClassifierInput,
): Promise<ExpenseClassifierOutput> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) {
    return matchRules(input.description)
  }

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
              'Classify UK sole-trader expenses. JSON keys: category, allowableLikelihood, rationale, suggestedQuestionForAccountant.',
          },
          {
            role: 'user',
            content: JSON.stringify(input),
          },
        ],
      }),
    })
    if (!response.ok) throw new Error('SLM request failed')
    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>
    }
    const parsed = JSON.parse(
      data.choices[0].message.content,
    ) as Omit<ExpenseClassifierOutput, 'citation' | 'engine'>
    return {
      ...parsed,
      citation: allowableExpensesCitation,
      engine: 'slm-live',
    }
  } catch {
    return matchRules(input.description)
  }
}

export function classifyExpenseSync(
  input: ExpenseClassifierInput,
): ExpenseClassifierOutput {
  return matchRules(input.description)
}