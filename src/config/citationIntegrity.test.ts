import { describe, expect, it } from 'vitest'
import {
  collectAllTaxYearRules,
  collectRuntimeActionRules,
  isValidGovUkCitation,
} from './collectSources'
import { TAX_YEARS } from './index'

describe('GOV.UK citation integrity', () => {
  it('every versioned threshold in both tax years has a valid GOV.UK source', () => {
    const bundles = collectAllTaxYearRules()
    expect(bundles).toHaveLength(2)
    for (const { yearId, rules } of bundles) {
      expect(rules.length).toBeGreaterThan(28)
      for (const { ruleId, source } of rules) {
        expect(
          isValidGovUkCitation(source, yearId),
          `Invalid citation for ${ruleId} in ${yearId}: ${JSON.stringify(source)}`,
        ).toBe(true)
      }
    }
  })

  it('runtime actions and threshold warnings cite GOV.UK for 2025/26 and 2026/27', () => {
    const runtime = collectRuntimeActionRules()
    expect(runtime.length).toBeGreaterThan(0)
    for (const { source } of runtime) {
      expect(source.url).toMatch(/^https:\/\/www\.gov\.uk\//)
      expect(source.title.length).toBeGreaterThan(0)
      expect(source.dateChecked.length).toBeGreaterThan(0)
    }
    const coverage = collectAllTaxYearRules().reduce((n, b) => n + b.rules.length, 0)
    expect(coverage).toBeGreaterThanOrEqual(56)
    void TAX_YEARS
  })
})