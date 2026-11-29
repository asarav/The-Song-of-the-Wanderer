import { describe, expect, it } from 'vitest'

import { createDslContent, type GateDef, type RouteDef } from '../content'
import { evaluateCondition, runEffects } from '../dsl'
import type { DomainEvent } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { deriveDestination } from '../views'
import { routeProblem } from '../world'
import { gateViews } from './access'
import { openObligation, settleObligation } from './obligations'
import { grantPass, passHeld, revokePass } from './passes'

const index = testContent()

function fresh(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({ seed: 'access', location: 'dest.ugarit', money: 40, ...overrides })
}

function holds(state: GameState, condition: Parameters<typeof evaluateCondition>[0]): boolean {
  return evaluateCondition(condition, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

function context(state = fresh()): { state: GameState; events: DomainEvent[] } {
  return { state, events: [] }
}

describe('gates', () => {
  const shut: GateDef = {
    id: 'gate.test.audience',
    kind: 'audience',
    when: { flag: 'palace.welcome' },
    note: 'The gate does not open for you.',
  }

  it('reads open or shut, with the authored sentence, and changes no state', () => {
    const state = fresh()
    const before = JSON.stringify(state)

    expect(gateViews(state, index, [shut])).toEqual([
      {
        id: 'gate.test.audience',
        kind: 'audience',
        open: false,
        note: 'The gate does not open for you.',
      },
    ])
    expect(JSON.stringify(state)).toBe(before)

    state.player.flags['palace.welcome'] = true
    expect(gateViews(state, index, [shut])).toEqual([
      { id: 'gate.test.audience', kind: 'audience', open: true },
    ])
  })

  it('hides the verb a shut place gate closes but keeps its note', () => {
    const viewIndex = testContent()
    const destination = viewIndex.destinations.get('dest.ugarit')
    const market = destination?.places.find((place) => place.id === 'act.ugarit.market')
    if (!market) throw new Error('test market missing')
    market.gates = [
      {
        id: 'gate.test.market',
        kind: 'market',
        action: 'trade',
        when: { flag: 'market.open' },
        note: 'The stalls are shut to strangers today.',
      },
    ]

    const shutView = deriveDestination(fresh(), 'dest.ugarit', viewIndex)
    const shutPlace = shutView?.places.find((place) => place.id === 'act.ugarit.market')
    expect(shutPlace?.actions).toEqual([])
    expect(shutPlace?.gates).toEqual([
      {
        id: 'gate.test.market',
        kind: 'market',
        action: 'trade',
        open: false,
        note: 'The stalls are shut to strangers today.',
      },
    ])

    const open = fresh()
    open.player.flags['market.open'] = true
    const openPlace = deriveDestination(open, 'dest.ugarit', viewIndex)?.places.find(
      (place) => place.id === 'act.ugarit.market',
    )
    expect(openPlace?.actions).toEqual(['trade'])
  })
})

describe('passes', () => {
  it('grants one pass, keeps it held, and revokes it once', () => {
    const ctx = context()
    const input = {
      id: 'pass.test.letter',
      kind: 'letter' as const,
      text: 'A letter with the harbour office seal on it.',
      issuer: { kind: 'faction' as const, id: 'faction.ugarit.palace' },
      authority: 'faction.ugarit.palace',
    }

    expect(grantPass(ctx, input)).toMatchObject({ id: input.id, kind: 'letter', grantedDay: 0 })
    expect(ctx.events).toContainEqual({
      type: 'PassGranted',
      id: 'pass.test.letter',
      kind: 'letter',
    })
    expect(grantPass(ctx, input)).toBeNull()
    expect(ctx.state.narrative.passes).toHaveLength(1)
    expect(passHeld(ctx.state, 'pass.test.letter')).toBe(true)
    expect(holds(ctx.state, { hasPass: 'pass.test.letter' })).toBe(true)

    expect(revokePass(ctx, 'pass.test.letter')).toBe(true)
    expect(ctx.events).toContainEqual({ type: 'PassRevoked', id: 'pass.test.letter', day: 0 })
    expect(passHeld(ctx.state, 'pass.test.letter')).toBe(false)
    expect(holds(ctx.state, { hasPass: 'pass.test.letter' })).toBe(false)
    expect(revokePass(ctx, 'pass.test.letter')).toBe(false)
  })

  it('does not reissue a revoked pass under the same id', () => {
    const ctx = context()
    grantPass(ctx, { id: 'pass.test.token', kind: 'token', text: 'A clay token.' })
    revokePass(ctx, 'pass.test.token')
    expect(
      grantPass(ctx, { id: 'pass.test.token', kind: 'token', text: 'A clay token.' }),
    ).toBeNull()
    expect(ctx.state.narrative.passes).toHaveLength(1)
  })
})

describe('institutional obligations as a condition', () => {
  it('reads only open obligations, narrowed by either party', () => {
    const ctx = context()
    openObligation(ctx, {
      id: 'obligation.test.favour',
      debtor: { kind: 'faction', id: 'faction.ugarit.palace' },
      creditor: { kind: 'character', id: 'char.ugarit.amnit' },
      kind: 'favour',
      text: 'A pilot for the palace boat',
    })

    expect(holds(ctx.state, { obligationOpen: {} })).toBe(true)
    expect(holds(ctx.state, { obligationOpen: { creditor: 'char.ugarit.amnit' } })).toBe(true)
    expect(
      holds(ctx.state, { obligationOpen: { debtor: 'faction.ugarit.palace', kind: 'favour' } }),
    ).toBe(true)
    expect(holds(ctx.state, { obligationOpen: { debtor: 'char.ugarit.amnit' } })).toBe(false)

    settleObligation(ctx, 'obligation.test.favour')
    expect(holds(ctx.state, { obligationOpen: {} })).toBe(false)
  })
})

describe('local reputation', () => {
  it('is a band of its own, not faction standing', () => {
    const state = fresh()
    expect(holds(state, { reputationBand: { key: 'dest.ugarit', band: 'unknown' } })).toBe(true)

    const result = runEffects(
      state,
      [{ reputation: { key: 'dest.ugarit', band: 'noted' } }],
      createDslContent(index),
      new RngCursor(state.rng),
    )

    expect(result.state.player.reputation['dest.ugarit']).toBe('noted')
    expect(result.events).toContainEqual({
      type: 'ReputationSet',
      key: 'dest.ugarit',
      band: 'noted',
    })
    expect(holds(result.state, { reputationBand: { key: 'dest.ugarit', band: 'noted' } })).toBe(
      true,
    )
    // A place's opinion of the traveller leaves the palace's standing alone.
    expect(holds(result.state, { factionStanding: { faction: 'faction.ugarit.palace', atLeast: 1 } })).toBe(
      false,
    )
    expect(result.state.narrative.factions).toEqual({})
  })
})

describe('a favour opens one road and closes another', () => {
  const base = index.routes.get('route.ugarit-cyprus')
  if (!base) throw new Error('test route missing')

  const merchantRoad: RouteDef = {
    ...base,
    id: 'route.test.merchant-road',
    gates: [
      {
        id: 'gate.test.merchant-mole',
        kind: 'checkpoint',
        when: { obligationOpen: { creditor: 'faction.ugarit.merchants', kind: 'favour' } },
        note: 'The merchant mole is closed to you.',
      },
    ],
  }

  const palaceRoad: RouteDef = {
    ...base,
    id: 'route.test.palace-road',
    gates: [
      {
        id: 'gate.test.palace-checkpoint',
        kind: 'checkpoint',
        when: { factionStanding: { faction: 'faction.ugarit.palace', atLeast: 0 } },
        note: 'The palace checkpoint turns you back.',
      },
    ],
  }

  function walker(): GameState {
    const state = fresh({
      knownRoutes: ['route.test.merchant-road', 'route.test.palace-road'],
    })
    state.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 0,
    }
    return state
  }

  it('opens the merchant road on a favour and shuts the palace road', () => {
    const ctx = context(walker())
    expect(routeProblem(ctx.state, merchantRoad, index)).toBe(
      'The merchant mole is closed to you.',
    )
    expect(routeProblem(ctx.state, palaceRoad, index)).toBeNull()

    // The traveller does the palace's errand for the merchant house; the palace now owes
    // that house a favour, and the palace's own standing cools in response.
    openObligation(ctx, {
      id: 'obligation.test.merchant-favour',
      debtor: { kind: 'faction', id: 'faction.ugarit.palace' },
      creditor: { kind: 'faction', id: 'faction.ugarit.merchants' },
      kind: 'favour',
      text: 'The palace owes the merchant houses a pilot',
    })
    ctx.state.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: -1,
      suspicion: 1,
    }

    expect(routeProblem(ctx.state, merchantRoad, index)).toBeNull()
    expect(routeProblem(ctx.state, palaceRoad, index)).toBe(
      'The palace checkpoint turns you back.',
    )
  })
})
