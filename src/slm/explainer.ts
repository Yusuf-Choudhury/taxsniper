import type { ExplainerInput, ExplainerOutput } from './schemas'

function explainWithRules(input: ExplainerInput): ExplainerOutput {
  const topic = input.topic.toLowerCase()

  if (topic.includes('class 4')) {
    return {
      headline: 'Class 4 National Insurance (estimated)',
      body: 'Class 4 NI is charged on self-employed profits above the lower profits limit. It is calculated separately from Income Tax and does not build entitlement to the State Pension — Class 2 may also apply depending on profits.',
      confidence: 'high',
      citation: {
        title: 'Self-employed National Insurance rates',
        url: 'https://www.gov.uk/self-employed-national-insurance-rates',
      },
      engine: 'rules-fallback',
    }
  }

  if (topic.includes('personal allowance') || topic.includes('taper')) {
    return {
      headline: 'Personal Allowance taper',
      body: 'For income over £100,000, your tax-free Personal Allowance is reduced by £1 for every £2 of income until it reaches zero at £125,140. This creates a high marginal rate band — planning with an accountant can help.',
      confidence: 'high',
      citation: {
        title: 'Income Tax rates and Personal Allowances',
        url: 'https://www.gov.uk/income-tax-rates',
      },
      engine: 'rules-fallback',
    }
  }

  if (
    topic.includes('hide') ||
    topic.includes('offshore') ||
    topic.includes('evasion')
  ) {
    return {
      headline: 'Not in scope for automated guidance',
      body: 'TaxSniper does not help with hiding income or abusive schemes. Speak to a regulated accountant about compliant reporting — HMRC expects accurate Self Assessment.',
      confidence: 'needs-accountant',
      citation: {
        title: 'Tax avoidance schemes',
        url: 'https://www.gov.uk/government/collections/tax-avoidance-schemes',
      },
      engine: 'rules-fallback',
    }
  }

  if (topic.includes('mtd') || topic.includes('making tax digital')) {
    return {
      headline: 'Making Tax Digital for Income Tax',
      body: 'MTD requires digital records and quarterly updates through compatible software once qualifying turnover crosses HMRC thresholds. Your start date depends on turnover in earlier tax years — not just this estimate.',
      confidence: 'medium',
      citation: {
        title: 'Find out if and when you need to use Making Tax Digital for Income Tax',
        url: 'https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax',
      },
      engine: 'rules-fallback',
    }
  }

  return {
    headline: 'How to read these estimates',
    body: 'TaxSniper applies fixed HMRC rates from a versioned config file. Figures are illustrative for your inputs only and ignore reliefs, benefits, and regional differences unless you add them with your accountant.',
    confidence: 'high',
    citation: {
      title: 'Self Assessment tax returns',
      url: 'https://www.gov.uk/self-assessment-tax-returns',
    },
    engine: 'rules-fallback',
  }
}

export async function explainTaxTopic(
  input: ExplainerInput,
): Promise<ExplainerOutput> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) return explainWithRules(input)

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'Plain-English UK tax explainer. No calculations. Under 120 words.',
          },
          {
            role: 'user',
            content: JSON.stringify(input),
          },
        ],
      }),
    })
    if (!response.ok) throw new Error('SLM failed')
    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>
    }
    const body = data.choices[0].message.content.trim()
    return {
      headline: input.topic,
      body,
      confidence: 'medium',
      citation: {
        title: 'GOV.UK guidance',
        url: 'https://www.gov.uk/',
      },
      engine: 'slm-live',
    }
  } catch {
    return explainWithRules(input)
  }
}

export function explainTaxTopicSync(input: ExplainerInput): ExplainerOutput {
  return explainWithRules(input)
}