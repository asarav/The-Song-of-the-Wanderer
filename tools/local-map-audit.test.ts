import { describe, expect, it } from 'vitest'

import { smoothClosedPath, smoothClosedShape } from '../src/engine/geo'
import type { LocalWaterView } from '../src/engine/views/map'
import { fieldProblems, footprintTouchesWater, shorelineProblems } from './local-map-audit'

function water(shape: { x: number; y: number }[], outline = ''): LocalWaterView {
  return { kind: 'sea', name: 'Test water', shape, outline, smoothShape: smoothClosedShape(shape) }
}

describe('local-map audit geometry', () => {
  it('sees water only when a footprint reaches it', () => {
    const sea = water([
      { x: 0, y: 80 },
      { x: 150, y: 80 },
      { x: 150, y: 100 },
      { x: 0, y: 100 },
    ])

    expect(footprintTouchesWater({ x: 50, y: 70, width: 19, height: 7 }, sea)).toBe(false)
    expect(footprintTouchesWater({ x: 50, y: 80, width: 19, height: 7 }, sea)).toBe(true)
  })

  it('accepts a rounded shoreline drawn with a smooth outline', () => {
    const shape = [
      { x: 0, y: 80 },
      { x: 25, y: 77 },
      { x: 50, y: 82 },
      { x: 75, y: 78 },
      { x: 100, y: 84 },
      { x: 125, y: 80 },
      { x: 150, y: 83 },
      { x: 150, y: 100 },
      { x: 0, y: 100 },
    ]

    expect(shorelineProblems('dest.test', water(shape, smoothClosedPath(shape)))).toEqual([])
  })

  it('rejects a rectangular or straight-run shoreline', () => {
    const rectangle = [
      { x: 0, y: 80 },
      { x: 150, y: 80 },
      { x: 150, y: 100 },
      { x: 0, y: 100 },
    ]
    const problems = shorelineProblems('dest.test', water(rectangle, smoothClosedPath(rectangle)))

    expect(problems.some((problem) => problem.includes('only 2 authored points'))).toBe(true)
    expect(problems.some((problem) => problem.includes('straight run'))).toBe(true)
  })

  it('rejects water whose rendered outline is not the smooth path', () => {
    const shape = [
      { x: 0, y: 80 },
      { x: 25, y: 77 },
      { x: 50, y: 82 },
      { x: 75, y: 78 },
      { x: 100, y: 84 },
      { x: 125, y: 80 },
      { x: 150, y: 83 },
      { x: 150, y: 100 },
      { x: 0, y: 100 },
    ]
    const problems = shorelineProblems('dest.test', water(shape, 'M 0 80 L 150 83 L 150 100 Z'))

    expect(problems).toContain('dest.test does not render its shoreline as a smooth curve')
  })

  it('rejects a field without curves or with a straight edge', () => {
    expect(fieldProblems([{ d: 'M 0 0 C 2 1 4 3 6 4 Z' }])).toEqual([])
    expect(fieldProblems([{ d: 'M 0 0 L 10 0 L 10 10 Z' }])).toContain(
      'a local field has a hard-cornered outline',
    )
    expect(fieldProblems([{ d: 'M 0 0 C 2 1 4 3 6 4 L 10 10 Z' }])).toContain(
      'a local field has a straight edge',
    )
    expect(fieldProblems([{ d: 'M 0 0 C 2 1 4 3 6 4' }])).toContain('a local field is not closed')
  })
})
