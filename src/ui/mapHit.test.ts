import { describe, expect, it } from 'vitest'

import { MARK_HIT_PX, nearestMarkHit } from './mapHit'

const mark = (id: string, x: number, y: number) => ({ id, x, y })

describe('nearestMarkHit', () => {
  it('keeps a target at least 24 CSS px wide', () => {
    expect(MARK_HIT_PX).toBeGreaterThanOrEqual(24)
    expect(nearestMarkHit({ x: 112, y: 100 }, [mark('a', 100, 100)])?.id).toBe('a')
    expect(nearestMarkHit({ x: 113, y: 100 }, [mark('a', 100, 100)])).toBeNull()
  })

  it('accepts the whole 24 × 24 box around a mark', () => {
    expect(nearestMarkHit({ x: 112, y: 112 }, [mark('a', 100, 100)])?.id).toBe('a')
    expect(nearestMarkHit({ x: 113, y: 100 }, [mark('a', 100, 100)])).toBeNull()
  })

  it('picks the nearest mark by screen distance, not list or paint order', () => {
    const marks = [mark('first', 100, 100), mark('nearest', 120, 100)]
    expect(nearestMarkHit({ x: 116, y: 100 }, marks)?.id).toBe('nearest')
    expect(nearestMarkHit({ x: 103, y: 100 }, marks)?.id).toBe('first')
  })

  it('breaks an exact tie in list order', () => {
    const marks = [mark('first', 100, 100), mark('second', 120, 100)]
    expect(nearestMarkHit({ x: 110, y: 100 }, marks)?.id).toBe('first')
  })
})
