import { describe, expect, it } from 'vitest'

import {
  labelProblems,
  landmarkLabelLayout,
  localLabelsAbove,
  placeLabelLayout,
  regionLabelSize,
} from './mapLabels'

const at = (id: string, name: string, x: number, y: number) => ({ id, name, x, y })

describe('map label layout', () => {
  it('anchors a label at the near edge instead of writing off the sketch', () => {
    const east = placeLabelLayout([at('a', 'Hattusa', 94, 40)]).get('a')
    expect(east?.anchor).toBe('end')
    expect(east?.right).toBeLessThanOrEqual(100)
    const west = placeLabelLayout([at('b', 'Mycenae', 6, 40)]).get('b')
    expect(west?.anchor).toBe('start')
    expect(west?.left).toBeGreaterThanOrEqual(0)
  })

  it('stacks two close places instead of writing one over the other', () => {
    const places = [at('pylos', 'Pylos', 40, 40), at('mycena', 'Mycenae', 46, 42)]
    const layout = placeLabelLayout(places)
    expect(layout.get('mycena')!.nameY).toBeGreaterThan(layout.get('pylos')!.nameY)
    expect(labelProblems(places)).toEqual([])
  })

  it('keeps every placed destination on the sketch', () => {
    const places = [
      at('byblos', 'Byblos', 12, 30),
      at('ugarit', 'Ugarit', 65, 38),
      at('kadesh', 'Kadesh', 55, 55),
      at('hattusa', 'Hattusa', 92, 62),
      at('rhodes', 'Rhodes', 25, 70),
      at('knossos', 'Knossos', 20, 84),
      at('pylos', 'Pylos', 45, 78),
      at('mycena', 'Mycenae', 49, 80),
      at('cyprus', 'The Cypriot harbor', 70, 66),
    ]
    expect(labelProblems(places)).toEqual([])
  })

  it('moves crowded local names above their buildings, not over each other', () => {
    const above = localLabelsAbove([
      { id: 'temple', x: 48, y: 16 },
      { id: 'high-city', x: 38, y: 22 },
      { id: 'palace', x: 74, y: 22 },
      { id: 'archive', x: 64, y: 28 },
      { id: 'workshop', x: 26, y: 34 },
      { id: 'market', x: 58, y: 44 },
      { id: 'harbor', x: 24, y: 75 },
    ])

    expect([...above].sort()).toEqual(['palace', 'temple'])
  })

  it('shrinks a long region name over a small shape', () => {
    expect(regionLabelSize('Ugarit', 30)).toBe(3.4)
    expect(regionLabelSize('unexplored · no account', 4)).toBeLessThan(2.6)
  })
})

describe('landmark label layout', () => {
  const places = [at('ugarit', 'Ugarit', 74.66, 45)]
  const nearby = [
    { id: 'wild.cave', name: 'The cave mouth', x: 74.84, y: 42.5, radius: 2.4 },
    { id: 'wild.ruin', name: 'The ashlar ruin', x: 75.47, y: 47.19, radius: 2.4 },
    { id: 'wild.tomb', name: 'The bench tomb', x: 71.72, y: 46.25, radius: 2.4 },
  ]

  it('finds a free row for each name in a cluster', () => {
    const layout = landmarkLabelLayout(places, nearby)
    expect([...layout.keys()]).toEqual(['wild.cave', 'wild.ruin', 'wild.tomb'])
    const boxes = [...layout.values()]
    for (const [index, first] of boxes.entries()) {
      for (const second of boxes.slice(index + 1)) {
        expect(Math.abs(first.y - second.y)).toBeGreaterThan(1.2)
      }
    }
  })

  it('leaves out a name the chart has no room for, and keeps the rest', () => {
    const crowded = Array.from({ length: 16 }, (_, step) => ({
      id: `wild.cluster.${step}`,
      name: 'A very long wild name',
      x: 50,
      y: 50,
      radius: 2.4,
    }))
    const layout = landmarkLabelLayout([], crowded)
    expect(layout.size).toBeGreaterThan(0)
    expect(layout.size).toBeLessThan(crowded.length)
  })

  it('lays the same marks out the same way every time', () => {
    expect([...landmarkLabelLayout(places, nearby)]).toEqual([
      ...landmarkLabelLayout(places, nearby),
    ])
  })
})

describe('a name at the edge of the crop', () => {
  const edge = [
    { id: 'dest.byblos', name: 'Byblos', x: 50, y: 96 },
    { id: 'dest.ugarit', name: 'Ugarit', x: 50, y: 50 },
  ]

  it('moves above the mark rather than being cut by the edge', () => {
    // The chart is cropped just below Byblos: the row under the mark runs off the chart,
    // so the name takes a row above it and is drawn whole.
    const frame = { left: 0, top: 0, right: 100, bottom: 97 }
    const layout = placeLabelLayout(edge, { frame })
    const box = layout.get('dest.byblos')
    expect(box).toBeDefined()
    expect(box!.bottom).toBeLessThanOrEqual(frame.bottom)
    expect(box!.top).toBeGreaterThanOrEqual(frame.top)
  })

  it('is left out when no row sets it whole inside the crop', () => {
    // A crop too small for the name in any row: no fragment is drawn at all.
    const frame = { left: 40, top: 40, right: 56, bottom: 52 }
    const layout = placeLabelLayout(
      [{ id: 'dest.byblos', name: 'The Cypriot harbor', x: 48, y: 46 }],
      { frame },
    )
    expect(layout.size).toBe(0)
  })

  it('is drawn whole when the crop has room for it', () => {
    const layout = placeLabelLayout(edge, { frame: { left: 0, top: 0, right: 100, bottom: 100 } })
    const box = layout.get('dest.byblos')
    expect(box).toBeDefined()
    expect(box!.left).toBeGreaterThanOrEqual(0)
    expect(box!.right).toBeLessThanOrEqual(100)
    expect(box!.top).toBeGreaterThanOrEqual(0)
    expect(box!.bottom).toBeLessThanOrEqual(100)
  })

  it('never lays a name outside the crop it was given', () => {
    const cluster = Array.from({ length: 8 }, (_, step) => ({
      id: `place.${step}`,
      name: 'A long coastal name',
      x: 6 + step * 12,
      y: 8 + step * 11,
    }))
    const frame = { left: 10, top: 10, right: 70, bottom: 60 }
    for (const box of placeLabelLayout(cluster, { frame }).values()) {
      expect(box.left).toBeGreaterThanOrEqual(frame.left)
      expect(box.right).toBeLessThanOrEqual(frame.right)
      expect(box.top).toBeGreaterThanOrEqual(frame.top)
      expect(box.bottom).toBeLessThanOrEqual(frame.bottom)
    }
  })

  it('leaves a landmark name out when it cannot sit whole in the crop', () => {
    // A crop too small for the name in any row: the wild place keeps its mark and its
    // hover text, and no fragment is written at the edge.
    const layout = landmarkLabelLayout(
      [],
      [{ id: 'wild.tomb', name: 'The bench tomb', x: 48, y: 46, radius: 2.4 }],
      1,
      // Six units wide; the name is wider than the crop at its smallest type size.
      { left: 46, top: 44, right: 52, bottom: 48 },
    )
    expect(layout.has('wild.tomb')).toBe(false)
  })
})

describe('the name of the place you stand in', () => {
  it('pushes a neighbour name off its box instead of writing through it', () => {
    const here = { id: 'dest.ugarit', name: 'Ugarit', x: 50, y: 50 }
    // A box just above the mark, where a neighbour's name would otherwise land.
    const taken = { left: 40, right: 60, top: 38, bottom: 44 }
    const layout = placeLabelLayout([here], { taken: [taken] })
    const box = layout.get('dest.ugarit')
    expect(box).toBeDefined()
    const overlaps =
      box!.left < taken.right &&
      taken.left < box!.right &&
      box!.top < taken.bottom &&
      taken.top < box!.bottom
    expect(overlaps).toBe(false)
  })
})
