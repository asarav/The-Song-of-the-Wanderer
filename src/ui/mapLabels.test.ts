import { describe, expect, it } from 'vitest'

import { labelProblems, localLabelsAbove, placeLabelLayout, regionLabelSize } from './mapLabels'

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
