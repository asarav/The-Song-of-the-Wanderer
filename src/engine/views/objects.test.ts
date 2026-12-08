import { describe, expect, it } from 'vitest'

import { evaluateCondition, runEffects } from '../dsl'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { stubContent, testContent } from '../testing'
import { deriveObjects, objectHolderLabel, objectPlacement } from './objects'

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

  it('labels a holder as you, a person, a faction, a place, or nowhere', () => {
    const index = testContent()

    expect(objectHolderLabel(index, { kind: 'player' }, undefined)).toBe('You')
    expect(
      objectHolderLabel(index, { kind: 'character', id: 'char.ugarit.amnit' }, undefined),
    ).toBe('Amnit')
    expect(
      objectHolderLabel(index, { kind: 'faction', id: 'faction.ugarit.palace' }, undefined),
    ).not.toMatch(/faction\./)
    expect(objectHolderLabel(index, { kind: 'place', id: 'dest.ugarit' }, undefined)).toBe('Ugarit')
    expect(objectHolderLabel(index, undefined, 'dest.ugarit')).toBe('Ugarit')
    expect(objectHolderLabel(index, undefined, undefined)).toBe('Nowhere you can name')
  })

  it('prefers a saved placement over the authored one, condition included', () => {
    const index = testContent()
    const current = state()
    current.world.objects.push({ id: OBJECT, holder: { kind: 'player' }, condition: 'worn' })
    current.knowledge.objects[OBJECT] = { learnedAt: 1, source: 'witnessed' }

    expect(objectPlacement(index, current, OBJECT)).toMatchObject({
      holder: { kind: 'player' },
      condition: 'worn',
    })
    expect(deriveObjects(index, current)[0]).toMatchObject({ holder: 'You', condition: 'worn' })
  })

  it('has no placement for an object the pack does not define', () => {
    expect(objectPlacement(testContent(), state(), 'obj.ghost')).toBeUndefined()
  })

  it('orders known objects by name and skips one the pack no longer defines', () => {
    const index = testContent()
    const current = state()
    index.objects.set('obj.test.ring', {
      id: 'obj.test.ring',
      pack: 'pack.test',
      contentVersion: 1,
      name: 'A copper ring',
      description: 'A ring of hammered copper.',
      kind: 'writing',
      holder: { kind: 'player' },
      provenance: { confidence: 'fictional', sources: [], notes: 'Objects fixture.' },
    })
    current.knowledge.objects[OBJECT] = { learnedAt: 1, source: 'told' }
    current.knowledge.objects['obj.test.ring'] = { learnedAt: 2, source: 'witnessed' }
    current.knowledge.objects['obj.ghost'] = { learnedAt: 3, source: 'told' }

    expect(deriveObjects(index, current).map((entry) => entry.name)).toEqual([
      'A copper ring',
      'A test letter',
    ])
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
