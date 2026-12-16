/**
 * World chart pointer targets (pre-human audit, 2026-12-16).
 *
 * The chart's marks can draw at 16 px while the chart still accepts a click anywhere
 * inside a 24 × 24 CSS px target around the nearest mark. A click just off the glyph
 * opens the mark card; a click beyond the box stays open ground and marks a point.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { Sketch, type SketchPlace } from './MapSketch'

const PX_PER_UNIT = 10

beforeAll(() => {
  Object.defineProperty(SVGSVGElement.prototype, 'getScreenCTM', {
    value: () => ({
      a: PX_PER_UNIT,
      d: PX_PER_UNIT,
      e: 0,
      f: 0,
      inverse: () => ({ a: 1 / PX_PER_UNIT, d: 1 / PX_PER_UNIT, e: 0, f: 0 }),
    }),
    writable: true,
  })
  Object.defineProperty(SVGSVGElement.prototype, 'createSVGPoint', {
    value: () => ({
      x: 0,
      y: 0,
      matrixTransform(matrix: { a?: number; d?: number; e?: number; f?: number }) {
        return {
          x: this.x * (matrix?.a ?? 1) + (matrix?.e ?? 0),
          y: this.y * (matrix?.d ?? 1) + (matrix?.f ?? 0),
        }
      },
    }),
    writable: true,
  })
})

afterEach(() => {
  cleanup()
})

const place: SketchPlace = {
  id: 'dest.pylos',
  name: 'Pylos',
  kind: 'port',
  x: 20,
  y: 20,
  current: false,
}

const landmark = {
  id: 'wild.tomb',
  name: 'The bench tomb',
  kind: 'tomb',
  x: 50,
  y: 70,
}

function frameOf(container: HTMLElement): Element {
  const frame = container.querySelector('.map-frame')
  if (!frame) throw new Error('the chart frame did not render')
  return frame
}

describe('nearest-hit chart targets', () => {
  it('opens a place from a click just off its 16 px glyph', () => {
    const onSelect = vi.fn()
    const onMark = vi.fn()
    const { container } = render(
      <Sketch
        regions={[]}
        places={[place]}
        routes={[]}
        features={[]}
        label="Test chart"
        nearestHit
        onSelect={onSelect}
        onMark={onMark}
      />,
    )

    // 9 px from the mark's centre is 1 px outside a 16 px glyph, inside the 24 px target.
    fireEvent.click(frameOf(container), {
      clientX: place.x * PX_PER_UNIT + 9,
      clientY: place.y * PX_PER_UNIT,
    })

    expect(onSelect).toHaveBeenCalledWith(place)
    expect(onMark).not.toHaveBeenCalled()
  })

  it('leaves a click beyond the 24 px target as open ground', () => {
    const onSelect = vi.fn()
    const onMark = vi.fn()
    const { container } = render(
      <Sketch
        regions={[]}
        places={[place]}
        routes={[]}
        features={[]}
        label="Test chart"
        nearestHit
        onSelect={onSelect}
        onMark={onMark}
      />,
    )

    fireEvent.click(frameOf(container), {
      clientX: place.x * PX_PER_UNIT + 13,
      clientY: place.y * PX_PER_UNIT,
    })

    expect(onSelect).not.toHaveBeenCalled()
    expect(onMark).toHaveBeenCalledTimes(1)
    expect(onMark.mock.calls[0]?.[0].x).toBeCloseTo(place.x + 1.3)
    expect(onMark.mock.calls[0]?.[0].y).toBeCloseTo(place.y)
  })

  it('opens a known wild place from a click inside its target', () => {
    const onSelectWild = vi.fn()
    const onMark = vi.fn()
    const { container } = render(
      <Sketch
        regions={[]}
        places={[]}
        landmarks={[landmark]}
        routes={[]}
        features={[]}
        label="Test chart"
        nearestHit
        onSelectWild={onSelectWild}
        onMark={onMark}
      />,
    )

    fireEvent.click(frameOf(container), {
      clientX: landmark.x * PX_PER_UNIT + 10,
      clientY: landmark.y * PX_PER_UNIT,
    })

    expect(onSelectWild).toHaveBeenCalledWith(landmark)
    expect(onMark).not.toHaveBeenCalled()
  })
})
