export type AutopilotRuleId =
  | 'payout-reserve'
  | 'vat-early-warning'
  | 'flag-reliefs'
  | 'monthly-export'

export interface AutopilotRule {
  id: AutopilotRuleId
  label: string
  description: string
  defaultOn: boolean
}

export const AUTOPILOT_RULES: AutopilotRule[] = [
  {
    id: 'payout-reserve',
    label: 'Auto-calculate payout reserve %',
    description: 'Show live set-aside on every platform payout in the command centre.',
    defaultOn: true,
  },
  {
    id: 'vat-early-warning',
    label: 'VAT £85k early-warning trigger',
    description: 'Surface amber radar when rolling turnover crosses £85k (ahead of £90k registration).',
    defaultOn: true,
  },
  {
    id: 'flag-reliefs',
    label: 'Auto-flag home-office, software & gear reliefs',
    description: 'Deterministic classifier promotes allowable expense moves into the action queue.',
    defaultOn: true,
  },
  {
    id: 'monthly-export',
    label: 'Monthly Accountant Pack & Xero journal on the 1st',
    description: 'Prepare export bundles locally — reminders only; nothing is sent server-side.',
    defaultOn: false,
  },
]

export type AutopilotSettings = Record<AutopilotRuleId, boolean>

export function defaultAutopilotSettings(): AutopilotSettings {
  return Object.fromEntries(
    AUTOPILOT_RULES.map((r) => [r.id, r.defaultOn]),
  ) as AutopilotSettings
}

export function vatEarlyWarningActive(settings: AutopilotSettings): boolean {
  return settings['vat-early-warning'] ?? true
}

export function payoutReserveAutopilot(settings: AutopilotSettings): boolean {
  return settings['payout-reserve'] ?? true
}