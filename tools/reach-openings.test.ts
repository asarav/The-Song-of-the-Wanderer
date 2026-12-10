import { describe, expect, it } from 'vitest'

import { dialogueOpenings } from './lib/reach-openings'

const dialogue = {
  id: 'dlg.test.road',
  start: 'greet',
  entries: [{ node: 'return' }],
  counsel: { node: 'ask' },
  nodes: { greet: {}, return: {}, ask: {}, 'broken-axle': {}, 'lost-oar': {} },
}

describe('dialogue openings', () => {
  it('opens on the start, its remembered entries and the counsel node', () => {
    expect(dialogueOpenings(dialogue, [])).toEqual(['greet', 'return', 'ask'])
  })

  it('opens a generated variant at the node its event names, not only at start', () => {
    const openings = dialogueOpenings(dialogue, [
      { scene: 'dlg.test.road', sceneNode: 'broken-axle' },
      { scene: 'dlg.test.road', sceneNode: 'lost-oar' },
    ])

    expect(openings).toContain('broken-axle')
    expect(openings).toContain('lost-oar')
  })

  it('ignores an event for another scene, and a node the scene does not have', () => {
    const openings = dialogueOpenings(dialogue, [
      { scene: 'dlg.test.other', sceneNode: 'missing' },
      { scene: 'dlg.test.road', sceneNode: 'missing' },
    ])

    expect(openings).toEqual(['greet', 'return', 'ask'])
  })

  it('does not repeat a node named twice', () => {
    const openings = dialogueOpenings(dialogue, [{ scene: 'dlg.test.road', sceneNode: 'greet' }])

    expect(openings.filter((node) => node === 'greet')).toHaveLength(1)
  })
})
