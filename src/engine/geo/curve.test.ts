import { describe, expect, it } from 'vitest'

import { smoothClosedPath, smoothClosedShape, type SketchPoint } from './curve'

const square: SketchPoint[] = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
]

describe('smoothClosedShape', () => {
  it('samples a closed outline through every authored point', () => {
    const shape = smoothClosedShape(square, 4)
    expect(shape).toHaveLength(square.length * 4)
    // Each authored point is the first sample of its own span.
    expect(shape[0]).toEqual({ x: 0, y: 0 })
    expect(shape[4]!.x).toBeCloseTo(10)
    expect(shape[8]!.y).toBeCloseTo(10)
    expect(shape[12]!.x).toBeCloseTo(0)
  })

  it('keeps a continuous ring near the authored outline', () => {
    const shape = smoothClosedShape(square, 6)
    // A Catmull-Rom curve rounds a corner outward, so the ring runs just past the hull —
    // never further than the control points, which sit a sixth of a span beyond it.
    for (const point of shape) {
      expect(point.x).toBeGreaterThanOrEqual(-2)
      expect(point.x).toBeLessThanOrEqual(12)
      expect(point.y).toBeGreaterThanOrEqual(-2)
      expect(point.y).toBeLessThanOrEqual(12)
    }
    // Consecutive samples are one step apart, so the drawn shoreline has no gap.
    for (let index = 1; index < shape.length; index += 1) {
      const step = Math.hypot(
        shape[index]!.x - shape[index - 1]!.x,
        shape[index]!.y - shape[index - 1]!.y,
      )
      expect(step).toBeLessThan(4)
    }
    // The final sample is the first point again, removed so the fill closes implicitly.
    expect(shape.at(-1)).not.toEqual(shape[0])
  })

  it('is deterministic, so the painted shoreline and the walked one agree', () => {
    expect(smoothClosedShape(square, 5)).toEqual(smoothClosedShape(square, 5))
  })

  it('passes a degenerate outline through unchanged', () => {
    const line = square.slice(0, 2)
    expect(smoothClosedShape(line)).toEqual(line)
  })
})

describe('smoothClosedPath', () => {
  it('emits one cubic per authored point and closes the subpath', () => {
    const path = smoothClosedPath(square)
    expect(path.startsWith('M 0 0')).toBe(true)
    expect(path.endsWith(' Z')).toBe(true)
    expect(path.match(/C /g)).toHaveLength(square.length)
  })

  it('rounds coordinates to two decimals so the attribute stays short', () => {
    const path = smoothClosedPath([
      { x: 0.123456, y: 1.987654 },
      { x: 5.55555, y: 0.00001 },
      { x: 9.99999, y: 8.44444 },
    ])
    expect(path).not.toMatch(/\d\.\d{3,}/)
    expect(path.startsWith('M 0.12 1.99')).toBe(true)
  })

  it('draws an open polyline for an outline too short to smooth', () => {
    expect(smoothClosedPath(square.slice(0, 2))).toBe('M 0 0 L 10 0')
  })

  it('emits nothing it cannot draw', () => {
    expect(smoothClosedPath([])).toBe('')
  })
})
