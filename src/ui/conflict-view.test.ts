import { describe, expect, it } from 'vitest'

import type { ConflictState } from '@engine/conflict'
import { loadContentIndex } from '@store/content'
import {
  DISPOSITION_LABELS,
  conflictCue,
  conflictFacts,
  conflictGroups,
  conflictHonorNote,
  conflictPlate,
  conflictPortrait,
  dispositionOf,
  stanceOf,
} from './conflict-view'

const index = loadContentIndex()

function fixture() {
  const def = index.conflicts.get('conflict.road.bandits')
  if (!def) throw new Error('the road watch is missing')
  const variant = def.variants[0]
  if (!variant) throw new Error('the road watch has no variant')
  return { def, variant }
}

const { def, variant } = fixture()

function state(overrides: Partial<ConflictState> = {}): ConflictState {
  return {
    encounter: def.id,
    variant: variant.id,
    phase: 'parley',
    round: 0,
    distance: 2,
    morale: 4,
    condition: 4,
    fledFailed: false,
    ended: null,
    log: [],
    ...overrides,
  }
}

function titles(conflict = state()): string[] {
  return conflictGroups(conflict, def).map((group) => group.title)
}

describe('the conflict screen reads the enemy, not the engine phase', () => {
  it('names the stance before blows from morale', () => {
    expect(stanceOf(state({ morale: 5 }))).toBe('Wary')
    expect(stanceOf(state({ morale: 4 }))).toBe('Wary')
    expect(stanceOf(state({ morale: 3 }))).toBe('Holding')
    expect(stanceOf(state({ morale: 2 }))).toBe('Shaken')
    expect(stanceOf(state({ morale: 1 }))).toBe('Shaken')
  })

  it('names the fight from condition and morale, then the aftermath', () => {
    expect(stanceOf(state({ phase: 'fight' }))).toBe('Fighting')
    expect(stanceOf(state({ phase: 'fight', condition: 2 }))).toBe('Wounded')
    expect(stanceOf(state({ phase: 'fight', morale: 1, condition: 4 }))).toBe('Breaking')
    expect(stanceOf(state({ ended: { kind: 'wounded', peace: false, loot: true } }))).toBe(
      'Wounded',
    )
    expect(stanceOf(state({ ended: { kind: 'routed', peace: true, loot: false } }))).toBe('Wary')
    expect(stanceOf(state({ ended: { kind: 'routed', peace: false, loot: true } }))).toBe(
      'Breaking',
    )
  })

  it('says whether words still work, and stops saying it once the scene ends', () => {
    expect(conflictCue(state(), def)).toBe('They can still be reasoned with.')
    expect(conflictCue(state({ phase: 'fight' }), def)).toBe('They will not hear you now.')
    expect(conflictCue(state({ ended: { kind: 'routed', peace: true, loot: false } }), def)).toBe(
      null,
    )
  })

  it('gives a crossing its own words, and says when a ford refused', () => {
    const river = index.conflicts.get('crossing.orontes')
    if (!river) throw new Error('the Orontes crossing is missing')
    const crossing = (overrides: Partial<ConflictState> = {}): ConflictState =>
      state({
        encounter: river.id,
        variant: river.variants[0]?.id ?? 'variant.crossing.orontes.ford',
        ...overrides,
      })

    expect(conflictCue(crossing(), river)).toBe('The water is not asking anything.')
    expect(conflictCue(crossing({ log: ['across'] }), river)).toBe(
      'The water is no lower. The next try is easier.',
    )
  })

  it('turns the raw numbers into distance, condition and status words', () => {
    expect(conflictFacts(state({ distance: 0, condition: 1 }))).toBe('At arm’s length · spent')
    expect(conflictFacts(state({ round: 0, log: ['status:prone:0'] }))).toBe(
      'Across the ground · unhurt · prone',
    )
  })

  it('changes the plate when the words stop and again after a fight, and keeps the portrait', () => {
    const parley = conflictPlate(state(), def, variant).src
    expect(parley).toContain('conflict-bandits-parley.jpg')
    // The fight has its own picture, so a peaceful meeting is not shown once blows start.
    const fight = conflictPlate(state({ phase: 'fight' }), def, variant).src
    expect(fight).toContain('conflict-bandits-fight.jpg')
    // A fight that ended shows the road it left behind.
    expect(
      conflictPlate(
        state({ phase: 'fight', ended: { kind: 'wounded', peace: false, loot: true } }),
        def,
        variant,
      ).src,
    ).toContain('conflict-bandits-aftermath.jpg')
    // A peace keeps the meeting's own picture; the road did not become a battlefield.
    expect(
      conflictPlate(state({ ended: { kind: 'routed', peace: true, loot: false } }), def, variant)
        .src,
    ).toBe(parley)
    expect(conflictPortrait(def)?.src).toContain('conflict-bandits-portrait.jpg')
  })

  it('gives each authored encounter its own place, and each guard variant its own', () => {
    const plates = [...index.conflicts.values()].map(
      (definition) => conflictPlate(state(), definition, definition.variants[0]).src,
    )
    expect(new Set(plates).size).toBe(plates.length)

    const guards = index.conflicts.get('conflict.ugarit.guards')
    if (!guards) throw new Error('the harbor watch is missing')
    const harbour = conflictPlate(state(), guards, guards.variants[0]).src
    const gate = conflictPlate(state(), guards, guards.variants[1]).src
    expect(harbour).toContain('conflict-guards-harbour.jpg')
    expect(gate).toContain('conflict-guards-gate.jpg')
  })

  it('gives every variant its own fight and aftermath plate', () => {
    const wounded = { kind: 'wounded', peace: false, loot: true } as const
    for (const [id, definition] of index.conflicts) {
      const seen = new Map<string, string>()
      const claim = (label: string, src: string) => {
        const prior = seen.get(src)
        expect(prior, `${id}: ${label} shows ${src}, already shown by ${prior}`).toBeUndefined()
        seen.set(src, label)
      }
      for (const entry of definition.variants) {
        claim(`${entry.id} meeting`, conflictPlate(state(), definition, entry).src)
        if (!(entry.fightArt ?? definition.fightArt)) continue
        claim(`${entry.id} fight`, conflictPlate(state({ phase: 'fight' }), definition, entry).src)
        claim(
          `${entry.id} aftermath`,
          conflictPlate(state({ phase: 'fight', ended: wounded }), definition, entry).src,
        )
      }
    }
  })

  it('names who the enemy is and what drawing on them does to honor', () => {
    expect(dispositionOf(def)).toBe('outlaw')
    expect(DISPOSITION_LABELS.outlaw).toBe('Outlaws')
    expect(conflictHonorNote(def)).toBe('Drawing on outlaws can raise honor.')

    const guards = index.conflicts.get('conflict.ugarit.guards')
    if (!guards) throw new Error('the harbor watch is missing')
    expect(dispositionOf(guards)).toBe('lawful')
    expect(conflictHonorNote(guards)).toBe('Drawing on them costs honor.')

    const lion = index.conflicts.get('conflict.wild.lion')
    if (!lion) throw new Error('the lion is missing')
    expect(dispositionOf(lion)).toBe('animal')
    expect(conflictHonorNote(lion)).toBe('There is no honor in this.')
  })

  it('falls back to the ground plate when the content names no picture', () => {
    expect(conflictPlate(state(), def, undefined).src).toContain('emar-road.jpg')
  })

  it('groups talk and pay, leaving, and violence before blows', () => {
    expect(titles()).toEqual(['Talk and pay', 'Leave the road', 'Draw on them'])
    const moves = conflictGroups(state(), def).flatMap((group) => group.moves)
    expect(moves).toEqual(['bribe', 'persuade', 'intimidate', 'flee', 'fight'])
    expect(conflictGroups(state(), def).find((group) => group.id === 'hostile')?.note).toBe(
      'Drawing on outlaws can raise honor.',
    )
  })

  it('groups a fight by reach and keeps talk and pay out of it', () => {
    const groups = conflictGroups(state({ phase: 'fight' }), def)
    expect(groups.map((group) => group.title)).toEqual([
      'At arm’s length',
      'At any distance',
      'At a distance',
      'Leave the fight',
    ])
    const moves = groups.flatMap((group) => group.moves)
    expect(moves).toContain('trip')
    expect(moves).toContain('ranged')
    expect(moves).toContain('flee')
    expect(moves).not.toContain('bribe')
    expect(moves).not.toContain('persuade')
    expect(moves).not.toContain('intimidate')
  })

  it('drops the menu once the scene ends', () => {
    expect(
      conflictGroups(state({ ended: { kind: 'routed', peace: true, loot: false } }), def),
    ).toEqual([])
  })
})
