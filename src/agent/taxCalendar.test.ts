import { describe, expect, it } from 'vitest'
import { buildTaxCalendarQueue } from './taxCalendar'
import { calculateTaxPosition } from '../engine/calculator'
import { creatorUgcPersona } from '../data/personas'

describe('tax calendar queue', () => {
  it('includes SA and MTD milestones', () => {
    const result = calculateTaxPosition(creatorUgcPersona)
    const items = buildTaxCalendarQueue(creatorUgcPersona, result)
    expect(items.some((i) => i.title.includes('Self Assessment'))).toBe(true)
    expect(items.some((i) => i.title.includes('MTD'))).toBe(true)
  })

  it('marks accountant pack prepared', () => {
    const result = calculateTaxPosition(creatorUgcPersona)
    const pack = buildTaxCalendarQueue(creatorUgcPersona, result).find((i) => i.id === 'pack')
    expect(pack?.status).toBe('prepared')
  })
})