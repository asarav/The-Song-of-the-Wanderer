import { describe, expect, it } from 'vitest'

import type { ArcDef, EventDef } from '../content'
import { testContent } from '../testing'
import { reachableBeats, terminalBeats, validateArcs } from './arcs'

const scene = 'dlg.ugarit.amnit.meeting'

function arc(overrides: Partial<ArcDef> = {}): ArcDef {
  return {
    id: 'arc.test',
    pack: 'pack.test',
    contentVersion: 1,
    owner: 'char.ugarit.amnit',
    title: 'The winter contract',
    premise: 'A grain contract that has to survive a bad season.',
    stakes: 'Her household name.',
    beats: [
      { id: 'opening', title: 'A favour asked', scene, next: 'turn' },
      { id: 'turn', title: 'The debt falls due', scene },
    ],
    resolutionStates: [{ id: 'resolved', beat: 'turn', text: 'The contract holds.' }],
    failureStates: [{ id: 'failed', beat: 'turn', text: 'The contract is lost.' }],
    ...overrides,
    provenance: {
      confidence: 'fictional',
      sources: [],
      notes: 'Fixture for the arc validator.',
    },
  }
}

function indexWith(entry: ArcDef) {
  const base = testContent()
  return { ...base, arcs: new Map([...base.arcs, [entry.id, entry]]) }
}

describe('arc validation', () => {
  it('passes a two-beat arc with both endings on the terminal beat', () => {
    expect(validateArcs(indexWith(arc()))).toEqual([])
  })

  it('rejects an event that presents a scene an arc owns', () => {
    const index = indexWith(arc())
    const arrival = index.events.get('evt.test.arrival')
    if (!arrival) throw new Error('the fixture arrival event is missing')
    const claiming: EventDef = { ...arrival, scene }
    index.events.set(claiming.id, claiming)

    expect(validateArcs(index)).toContain(
      `event "${claiming.id}" presents arc-owned scene "${scene}" (arc.test beat "turn"); an arrival event must not claim an arc's scene`,
    )
  })

  it('rejects a beat with no player-facing title', () => {
    const problems = validateArcs(
      indexWith(
        arc({
          beats: [
            { id: 'opening', scene, next: 'turn' },
            { id: 'turn', title: 'The debt falls due', scene },
          ],
        }),
      ),
    )
    expect(problems).toContain(
      'arc "arc.test" beat "opening" has no title; the Stories list would have to print the id',
    )
  })

  it('reaches only what the authored next steps reach', () => {
    expect([...reachableBeats(arc())]).toEqual(['opening', 'turn'])
    expect(terminalBeats(arc())).toEqual(['turn'])
  })

  it('rejects an owner who is not a character', () => {
    const problems = validateArcs(indexWith(arc({ owner: 'char.nobody' })))
    expect(problems).toContain('arc "arc.test" is owned by unknown character "char.nobody"')
  })

  it('rejects a beat that plays a scene nobody wrote', () => {
    const problems = validateArcs(
      indexWith(arc({ beats: [{ id: 'opening', scene: 'dlg.nowhere' }] })),
    )
    expect(problems).toContain('arc "arc.test" beat "opening" plays unknown scene "dlg.nowhere"')
  })

  it('rejects a next step that does not exist', () => {
    const problems = validateArcs(
      indexWith(arc({ beats: [{ id: 'opening', scene, next: 'missing' }] })),
    )
    expect(problems).toContain('arc "arc.test" beat "opening" points at unknown beat "missing"')
  })

  it('rejects an ending that cannot be reached from the opening beat', () => {
    const problems = validateArcs(
      indexWith(
        arc({
          beats: [
            { id: 'opening', scene },
            { id: 'orphan', scene },
          ],
          resolutionStates: [{ id: 'resolved', beat: 'orphan', text: 'It holds.' }],
          failureStates: [{ id: 'failed', beat: 'opening', text: 'It fails.' }],
        }),
      ),
    )
    expect(problems).toContain(
      'arc "arc.test" ending "resolved" cannot be reached from the opening beat',
    )
  })

  it('rejects a beat that continues after its ending', () => {
    const problems = validateArcs(
      indexWith(
        arc({
          beats: [
            { id: 'opening', scene, next: 'turn' },
            { id: 'turn', scene, next: 'opening' },
          ],
        }),
      ),
    )
    expect(problems).toContain('arc "arc.test" beat "turn" continues after its ending "resolved"')
  })

  it('reports an arc with no reachable failure at all', () => {
    const problems = validateArcs(
      indexWith(
        arc({
          beats: [{ id: 'opening', scene }],
          failureStates: [{ id: 'failed', beat: 'somewhere', text: 'It fails.' }],
        }),
      ),
    )
    expect(problems.some((problem) => problem.includes('no failure reachable'))).toBe(true)
  })
})
