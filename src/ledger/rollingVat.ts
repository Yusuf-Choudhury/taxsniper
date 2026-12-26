const VAT_ROLLING_THRESHOLD = 90_000

/** Parse UK-ish dates to month bucket YYYY-MM. */
export function monthKeyFromDate(raw: string): string | null {
  const d = raw.trim()
  if (!d) return null
  const iso = /^(\d{4})-(\d{2})-\d{2}/.exec(d)
  if (iso) return `${iso[1]}-${iso[2]}`
  const uk = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(d)
  if (uk) {
    const mm = uk[2].padStart(2, '0')
    return `${uk[3]}-${mm}`
  }
  return null
}

export function rolling12MonthTurnover(
  datedAmounts: Array<{ date: string; amount: number }>,
  asOfMonth: string,
): number {
  const map = new Map<string, number>()
  for (const row of datedAmounts) {
    const key = monthKeyFromDate(row.date)
    if (!key) continue
    map.set(key, (map.get(key) ?? 0) + row.amount)
  }
  const [y, m] = asOfMonth.split('-').map(Number)
  let total = 0
  for (let i = 0; i < 12; i++) {
    let month = m - i
    let year = y
    while (month <= 0) {
      month += 12
      year -= 1
    }
    const key = `${year}-${String(month).padStart(2, '0')}`
    total += map.get(key) ?? 0
  }
  return total
}

export function vatRollingProgress(
  turnover: number,
  threshold = VAT_ROLLING_THRESHOLD,
): { turnover: number; threshold: number; pct: number; breached: boolean; headroom: number } {
  const pct = Math.min(100, Math.max(0, (turnover / threshold) * 100))
  return {
    turnover,
    threshold,
    pct,
    breached: turnover >= threshold,
    headroom: threshold - turnover,
  }
}