import { describe, expect, it } from 'vitest'

import type { ContentIndex, FactionDef } from '../content'
import { runEffects } from '../dsl'
import type { DomainEvent } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState, FACTION_DIMENSIONS, type GameState } from '../state'
import { stubContent } from '../testing'
import { factionConflicts, factionCurrents, factionLineage } from './factions'
import {
  expireObligations,
  openObligation,
  seedFactionObligations,
  settleObligation,
} from './obligations'

const provenance = { confidence: 'fictional' as const, sources: [] }

function palace(): FactionDef {
  return {
    id: 'faction.test.palace',
    name: 'The palace',
    type: 'court',
    interests: ['the harbour'],
    goals: [{ id: 'goal.dues', text: 'Keep the dues' }],
    currents: ['faction.test.harbour'],
    conflicts: [
      { faction: 'faction.test.harbour', goal: 'goal.pilots', text: 'Who pays the pilots' },
    ],
    provenance,
  }
}

function harbour(): FactionDef {
  return {
    id: 'faction.test.harbour',
    name: 'The harbour office',
    type: 'guild',
    interests: ['pilots'],
    goals: [{ id: 'goal.pilots', text: 'Keep the pilots paid' }],
    parent: 'faction.test.palace',
    provenance,
  }
}

function index(): ContentIndex {
  return {
    factions: new Map([
      [palace().id, palace()],
      [harbour().id, harbour()],
    ]),
  } as unknown as ContentIndex
}

function context(day = 0): { state: GameState; events: DomainEvent[] } {
  const state = createInitialState({ seed: 'society', location: 'dest.ugarit', day })
  return { state, events: [] }
}

describe('faction institutions', () => {
  it('reads nested currents, lineage and authored conflicts without resolving them', () => {
    const content = index()
    expect(factionCurrents(content, palace().id).map((entry) => entry.id)).toEqual([harbour().id])
    expect(factionLineage(content, harbour().id).map((entry) => entry.id)).toEqual([
      palace().id,
      harbour().id,
    ])
    expect(factionConflicts(content, palace().id)).toEqual([
      {
        faction: harbour().id,
        goal: 'goal.pilots',
        text: 'Who pays the pilots',
        goalText: 'Keep the pilots paid',
      },
    ])
    const state = createInitialState({ seed: 'conflict-read', location: 'dest.ugarit' })
    factionConflicts(content, palace().id)
    expect(state.narrative.factions).toEqual({})
  })

  it('applies all five faction relationship dimensions and clamps them', () => {
    const state = createInitialState({ seed: 'dimensions', location: 'dest.ugarit' })
    for (const dimension of FACTION_DIMENSIONS) {
      const result = runEffects(
        state,
        [{ faction: { faction: palace().id, dimension, delta: 2 } }],
        stubContent(),
        new RngCursor(state.rng),
      )
      expect(result.state.narrative.factions[palace().id]?.[dimension]).toBe(2)
    }
  })
})

describe('institutional obligations', () => {
  it('opens and settles an obligation between two factions', () => {
    const ctx = context()
    const opened = openObligation(ctx, {
      id: 'obligation.palace-harbour',
      debtor: { kind: 'faction', id: palace().id },
      creditor: { kind: 'faction', id: harbour().id },
      kind: 'favour',
      text: 'A pilot for the palace boat',
      dueDay: 6,
    })
    expect(opened).toMatchObject({ status: 'open', openedDay: 0, dueDay: 6 })
    expect(ctx.events[0]).toMatchObject({ type: 'ObligationOpened', dueDay: 6 })

    expect(settleObligation(ctx, 'obligation.palace-harbour')).toBe(true)
    expect(ctx.state.narrative.obligations[0]).toMatchObject({
      status: 'settled',
      closedDay: 0,
    })
    expect(ctx.events).toContainEqual({
      type: 'ObligationSettled',
      id: 'obligation.palace-harbour',
      status: 'settled',
    })
  })

  it('expires an open faction-to-character obligation after its due day', () => {
    const ctx = context(10)
    openObligation(ctx, {
      id: 'obligation.harbour-amnit',
      debtor: { kind: 'faction', id: harbour().id },
      creditor: { kind: 'character', id: 'char.ugarit.amnit' },
      kind: 'duty',
      text: 'A mooring for Amnit',
      dueDay: 8,
    })

    expect(expireObligations(ctx)).toBe(1)
    expect(ctx.state.narrative.obligations[0]).toMatchObject({ status: 'broken', closedDay: 10 })
    expect(ctx.events).toContainEqual({
      type: 'ObligationExpired',
      id: 'obligation.harbour-amnit',
      dueDay: 8,
    })
  })

  it('seeds authored obligations once at the start of a run', () => {
    const content = index()
    const faction = palace()
    faction.obligations = [
      {
        id: 'obligation.seed.faction',
        counterpart: { kind: 'faction', id: harbour().id },
        direction: 'owes',
        kind: 'debt',
        text: 'A measure of grain',
        dueInDays: 4,
      },
      {
        id: 'obligation.seed.character',
        counterpart: { kind: 'character', id: 'char.ugarit.amnit' },
        direction: 'owed',
        kind: 'duty',
        text: 'A pilot for Amnit',
      },
    ]
    content.factions.set(faction.id, faction)
    const ctx = { ...context(2), index: content }

    expect(seedFactionObligations(ctx)).toBe(2)
    expect(seedFactionObligations(ctx)).toBe(0)
    expect(ctx.state.narrative.obligations).toHaveLength(2)
    expect(ctx.state.narrative.obligations[0]).toMatchObject({
      debtor: { kind: 'faction', id: palace().id },
      creditor: { kind: 'faction', id: harbour().id },
      dueDay: 6,
    })
    expect(ctx.state.narrative.obligations[1]).toMatchObject({
      debtor: { kind: 'character', id: 'char.ugarit.amnit' },
      creditor: { kind: 'faction', id: palace().id },
    })
  })
})
