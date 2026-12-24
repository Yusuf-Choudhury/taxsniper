export function formatGBP(value: number, options?: { estimated?: boolean }): string {
  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(value)
  return options?.estimated ? `${formatted} (est.)` : formatted
}

export function formatRange(min: number, max: number): string {
  if (min === max) return formatGBP(min, { estimated: true })
  return `${formatGBP(min, { estimated: true })}–${formatGBP(max, { estimated: true })}`
}

export const DISCLAIMER =
  'Estimate and checklist only — not definitive tax advice. Confirm with an accountant.'

export const CONTACT_EMAIL = 'Yusuf@yusuf-choudhury.com'