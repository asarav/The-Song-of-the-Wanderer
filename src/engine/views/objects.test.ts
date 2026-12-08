import { describe, expect, it } from 'vitest'

import { evaluateCondition, runEffects } from '../dsl'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { stubContent, testContent } from '../testing'
import { deriveObjects, objectPlacement } from './objects'

const OBJECT = 'obj.test.letter'

function state(): GameState {
  return createInitialState({ seed: 'objects-view', location: 'dest.ugarit' })
}

describe('object truth and knowledge', () => {
  it('derives the authored placement without a saved record', () => {
    const placement = objectPlacement(testContent(), state(), OBJECT)
    expect(placement?.holder).toEqual({ kind: 'character', id: 'char.ugarit.amnit' })
  })

  it('does not reveal an object the traveller has not learned', () => {
    expect(deriveObjects(testContent(), state())).toEqual([])
  })

  it('reveals only the objects in the knowledge store', () => {
    const index = testContent()
    const current = state()
    current.knowledge.objects[OBJECT] = { learnedAt: 3, source: 'told' }

    const rows = deriveObjects(index, current)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      id: OBJECT,
      name: 'A test letter',
      holder: 'Amnit',
      learnedFrom: 'told',
      condition: 'sound',
    })
  })

  it('learns and moves an object through the DSL, with events', () => {
    const index = testContent()
    const current = state()
    const result = runEffects(
      current,
      [{ object: { id: OBJECT, holder: { kind: 'player' }, learn: true } }],
      stubContent({
        characters: { 'char.ugarit.amnit': { home: 'dest.ugarit' } },
        objects: { [OBJECT]: { holder: { kind: 'character', id: 'char.ugarit.amnit' } } },
      }),
      new RngCursor(current.rng),
    )

    expect(result.state.world.objects).toEqual([{ id: OBJECT, holder: { kind: 'player' } }])
    expect(result.state.knowledge.objects[OBJECT]).toEqual({
      learnedAt: 0,
      source: 'witnessed',
    })
    expect(result.events).toContainEqual({
      type: 'ObjectMoved',
      object: OBJECT,
      holder: 'player',
    })
    expect(result.events).toContainEqual({
      type: 'ObjectLearned',
      object: OBJECT,
      source: 'witnessed',
    })
    expect(deriveObjects(index, result.state)[0]?.holder).toBe('You')
  })

  it('refuses to move an object that has no definition', () => {
    const current = state()
    const result = runEffects(
      current,
      [{ object: { id: 'obj.missing', holder: { kind: 'player' } } }],
      stubContent(),
      new RngCursor(current.rng),
    )
    expect(result.state.world.objects).toEqual([])
    expect(result.events).toContainEqual({
      type: 'EffectSkipped',
      effect: 'object',
      reason: 'unknown object',
    })
  })
})

describe('holdsObject', () => {
  it('reads saved placement, not knowledge', () => {
    const current = state()
    const content = stubContent({
      objects: { [OBJECT]: { holder: { kind: 'player' } } },
    })
    expect(
      evaluateCondition(
        { holdsObject: OBJECT },
        { state: current, content, rng: new RngCursor(current.rng) },
      ),
    ).toBe(true)
    expect(current.knowledge.objects[OBJECT]).toBeUndefined()
  })

  it('is false for an object held by someone else', () => {
    const current = state()
    const content = stubContent({
      objects: { [OBJECT]: { holder: { kind: 'character', id: 'char.ugarit.amnit' } } },
    })
    expect(
      evaluateCondition(
        { holdsObject: OBJECT },
        { state: current, content, rng: new RngCursor(current.rng) },
      ),
    ).toBe(false)
  })
})
