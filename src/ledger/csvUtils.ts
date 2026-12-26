export function parseCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur.trim())
  return out
}

export function splitCsvRows(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

export function parseMoney(raw: string): number | null {
  const cleaned = raw.replace(/[£$,]/g, '').trim()
  if (!cleaned || cleaned === '-' || cleaned.toLowerCase() === 'n/a') return null
  const n = Number.parseFloat(cleaned)
  if (Number.isNaN(n)) return null
  return n
}

export function indexByHeader(cells: string[]): Map<string, number> {
  const map = new Map<string, number>()
  cells.forEach((c, i) => map.set(c.toLowerCase().trim(), i))
  return map
}

export function col(map: Map<string, number>, ...names: string[]): number {
  for (const n of names) {
    const idx = map.get(n.toLowerCase())
    if (idx !== undefined) return idx
  }
  return -1
}

export function absMoney(n: number | null): number {
  if (n === null) return 0
  return Math.abs(n)
}