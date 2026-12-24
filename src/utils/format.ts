export function formatGBP(value: number, options?: { estimated?: boolean }): string {
  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(value)
  return options?.estimated ? `${formatted} (est.)` : formatted
}

export function formatRange(min: number, max: number): string {
  return formatEstimatedValueRange(min, max)
}

/** Action card ranges: `£0 – £500 est.` (single est. suffix). */
export function formatEstimatedValueRange(min: number, max: number): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    }).format(n)
  if (min === max) return `${fmt(min)} est.`
  return `${fmt(min)} – ${fmt(max)} est.`
}

export function formatOpportunityRange(min: number, max: number): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    }).format(n)
  if (min === max) return fmt(min)
  return `${fmt(min)} – ${fmt(max)}`
}

export const DISCLAIMER =
  'Estimate and checklist only — not definitive tax advice. Confirm with an accountant.'

export const CONTACT_EMAIL = 'Yusuf@yusuf-choudhury.com'