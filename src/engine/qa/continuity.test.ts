/**
 * Continuity v2: can the facts a save holds be true at the same time?
 *
 * Each finding is read from a state the game can actually reach: a pending scene whose
 * speaker is dead, a journey on a closed road, a saved tier that disagrees with XP, two
 * placements for one object, an arc pointing at a beat that is gone. The tests assert the
 * code and the entity, not the prose.
 */

import { describe, expect, it } from 'vitest'

import type { CharacterRuntimeState, GameState } from '../state'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { checkContinuity, type ContinuityFinding } from './continuity'

const fiction = { confidence: 'fictional' as const, sources: [], notes: 'Continuity fixture.' }

function state(): GameState {
  return createInitialState({ seed: 'continuity', location: 'dest.ugarit' })
}

function codes(findings: ContinuityFinding[]): string[] {
  return findings.map((entry) => entry.code)
}

function runtime(overrides: Partial<CharacterRuntimeState> = {}): CharacterRuntimeState {
  return {
    status: 'alive',
    location: 'dest.ugarit',
    age: 'unknown',
    relationships: {},
    flags: {},
    ...overrides,
  }
}

describe('a clean save', () => {
  it('has nothing to report', () => {
    expect(checkContinuity(state(), testContent())).toEqual([])
  })
})

describe('facts and scenes', () => {
  it('reports two values for one proposition, and can be told not to look', () => {
    const index = testContent()
    index.facts.set('fact.test.seven', {
      id: 'fact.test.seven',
      pack: 'pack.test',
      contentVersion: 1,
      subject: 'dest.ugarit',
      predicate: 'gates',
      value: 7,
      provenance: fiction,
    })
    index.facts.set('fact.test.eight', {
      id: 'fact.test.eight',
      pack: 'pack.test',
      contentVersion: 1,
      subject: 'dest.ugarit',
      predicate: 'gates',
      value: 8,
      provenance: fiction,
    })

    expect(codes(checkContinuity(state(), index))).toContain('fact-contradiction')
    expect(checkContinuity(state(), index, { checkFacts: false })).toEqual([])
  })

  it('refuses a pending scene with a dead speaker', () => {
    const index = testContent()
    const current = state()
    current.narrative.pending = { kind: 'dialogue', dialogue: 'dlg.test.arrival', node: 'gate' }
    current.narrative.characterStates['char.ugarit.amnit'] = runtime({ status: 'dead' })

    const findings = checkContinuity(current, index)
    expect(findings.map((entry) => entry.code)).toEqual(['dead-speaker'])
    expect(findings[0]?.entity).toBe('char.ugarit.amnit')
  })

  it('refuses a pending scene whose living speaker is in another harbour', () => {
    const index = testContent()
    const current = state()
    current.narrative.pending = { kind: 'dialogue', dialogue: 'dlg.test.arrival', node: 'gate' }
    current.narrative.characterStates['char.ugarit.amnit'] = runtime({ location: 'dest.cyprus' })

    expect(codes(checkContinuity(current, index))).toEqual(['speaker-elsewhere'])
  })

  it('allows a speaker who is travelling or has no destination yet', () => {
    const index = testContent()
    const current = state()
    current.narrative.pending = { kind: 'dialogue', dialogue: 'dlg.test.arrival', node: 'gate' }
    current.narrative.characterStates['char.ugarit.amnit'] = runtime({ location: 'travelling' })

    expect(checkContinuity(current, index)).toEqual([])
  })
})

describe('journeys', () => {
  it('reports a journey on a route the pack does not define', () => {
    const index = testContent()
    const current = state()
    current.narrative.journey = {
      route: 'route.ghost',
      mode: 'mode.caravan',
      origin: 'dest.ugarit',
      destination: 'dest.cyprus',
      departedAt: 0,
      arrivesAt: 3,
      slots: [],
      nextSlot: 0,
      legs: [],
      leg: 0,
    }

    expect(codes(checkContinuity(current, index))).toEqual(['journey-route'])
  })

  it('reports ends that are not ends of the route, and a road the world has closed', () => {
    const index = testContent()
    const current = state()
    current.world.routeStates['route.ugarit-cyprus'] = 'closed'
    current.narrative.journey = {
      route: 'route.ugarit-cyprus',
      mode: 'mode.caravan',
      origin: 'dest.levant.ghost',
      destination: 'dest.levant.phantom',
      departedAt: 0,
      arrivesAt: 3,
      slots: [],
      nextSlot: 0,
      legs: [],
      leg: 0,
    }

    expect(codes(checkContinuity(current, index)).sort()).toEqual([
      'closed-route-in-use',
      'journey-destination',
      'journey-origin',
    ])
    expect(
      checkContinuity(current, index, { checkJourney: false }).filter((entry) =>
        entry.code.startsWith('journey'),
      ),
    ).toEqual([])
  })
})

describe('the rest of the save', () => {
  it('reports a stored language tier that disagrees with its XP', () => {
    const current = state()
    current.player.languages['lang.akkadian'] = { xp: 0, tier: 'conversational' }

    const findings = checkContinuity(current, testContent())
    expect(codes(findings)).toEqual(['language-tier'])
    expect(findings[0]?.message).toMatch(/stored tier conversational/)
  })

  it('reports one object saved in two places', () => {
    const current = state()
    current.world.objects.push(
      { id: 'obj.test.letter', holder: { kind: 'player' } },
      { id: 'obj.test.letter', location: 'dest.ugarit' },
    )

    expect(codes(checkContinuity(current, testContent()))).toEqual(['object-uniqueness'])
  })

  it('reports a character present before their birth day, and skips an unreadable date', () => {
    const index = testContent()
    const ugarit = index.characters.get('char.ugarit.amnit')
    expect(ugarit).toBeDefined()
    if (!ugarit) return
    index.characters.set('char.test.unborn', {
      ...ugarit,
      id: 'char.test.unborn',
      // Day 0 is 1230-01-01 and the years run down, so 1229 is a year from now.
      born: '1229-01-01',
    })
    index.characters.set('char.test.undated', {
      ...ugarit,
      id: 'char.test.undated',
      born: 'long ago',
    })
    const current = state()
    current.narrative.characterStates['char.test.unborn'] = runtime()
    current.narrative.characterStates['char.test.undated'] = runtime()

    const findings = checkContinuity(current, index)
    expect(codes(findings)).toEqual(['birth-window'])
    expect(findings[0]?.entity).toBe('char.test.unborn')
  })

  it('reports an arc that is gone, a beat that is gone, and a stranded beat with no ending', () => {
    const index = testContent()
    const bare = {
      pack: 'pack.test',
      contentVersion: 1,
      owner: 'char.ugarit.amnit',
      premise: 'A fixture arc with no ending.',
      stakes: 'Nothing is risked.',
      beats: [{ id: 'one', scene: 'dlg.test.arrival' }],
      resolutionStates: [],
      failureStates: [],
      provenance: fiction,
    }
    index.arcs.set('arc.test.ends', { ...bare, id: 'arc.test.ends', title: 'The test arc' })
    index.arcs.set('arc.test.strands', {
      ...bare,
      id: 'arc.test.strands',
      title: 'The stranded arc',
    })
    const current = state()
    current.narrative.arcStates['arc.ghost'] = {
      arc: 'arc.ghost',
      owner: 'char.ugarit.amnit',
      current: 'one',
      flags: {},
      lastAdvanced: 0,
      visibility: 'offscreen',
      stranded: false,
    }
    current.narrative.arcStates['arc.test.ends'] = {
      arc: 'arc.test.ends',
      owner: 'char.ugarit.amnit',
      current: 'gone',
      flags: {},
      lastAdvanced: 0,
      visibility: 'offscreen',
      stranded: false,
    }
    current.narrative.arcStates['arc.test.strands'] = {
      arc: 'arc.test.strands',
      owner: 'char.ugarit.amnit',
      current: 'one',
      flags: {},
      lastAdvanced: 0,
      visibility: 'offscreen',
      stranded: true,
    }

    const findings = checkContinuity(current, index)
    expect(codes(findings).sort()).toEqual(['arc-beat', 'arc-missing', 'arc-stranded'])
    expect(findings.find((entry) => entry.code === 'arc-stranded')?.severity).toBe('warning')
  })

  it('reports duplicated places, market rows and route modes', () => {
    const index = testContent()
    const destination = index.destinations.get('dest.ugarit')
    const route = index.routes.get('route.ugarit-cyprus')
    expect(destination).toBeDefined()
    expect(route).toBeDefined()
    if (!destination || !route) return

    destination.places.push({
      id: 'act.ugarit.market',
      name: 'The market again',
      kind: 'market',
      description: 'A second mat with the same name.',
      actions: ['trade'],
    })
    destination.market.goods.push({ item: 'good.grain', basePrice: 4, stock: 2 })
    const mode = route.modes[0]
    if (mode) route.modes.push({ ...mode })

    expect(codes(checkContinuity(state(), index)).sort()).toEqual([
      'duplicate-market-row',
      'duplicate-mode',
      'duplicate-place',
    ])
  })
})
