import { describe, expect, it } from 'vitest'
import {
  AUTOPILOT_RULES,
  defaultAutopilotSettings,
  payoutReserveAutopilot,
  vatEarlyWarningActive,
} from './autopilot'

describe('agent autopilot', () => {
  it('defaults match rule definitions', () => {
    const d = defaultAutopilotSettings()
    for (const rule of AUTOPILOT_RULES) {
      expect(d[rule.id]).toBe(rule.defaultOn)
    }
  })

  it('vat early warning can be toggled off', () => {
    const d = defaultAutopilotSettings()
    d['vat-early-warning'] = false
    expect(vatEarlyWarningActive(d)).toBe(false)
  })

  it('payout reserve autopilot on by default', () => {
    expect(payoutReserveAutopilot(defaultAutopilotSettings())).toBe(true)
  })
})