/**
 * The three rare road beats, played through the real engine.
 *
 * The beats come from generated decks, so nothing here names a scene the deck must
 * draw: each test plays a seeded crossing with the same commands the UI dispatches,
 * answers the drawn scene by its authored id, and then reads the state. A change to a
 * deck, a weight, a choice's effects or the contract's terms breaks this, which is the
 * point of it.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { conflictMoveOrder } from '@engine/conflict'
import { createDslContent } from '@engine/content'
import type { Command, KernelContext } from '@engine/kernel'
import { newGame } from '@engine/kernel/newGame'
import { reduce } from '@engine/kernel/reduce'
import { continueJourney } from '@engine/narrative/journey'
import { RngCursor } from '@engine/rng'
import type { GameState } from '@engine/state'

const index = loadContentIndex()
const content = createDslContent(index)

interface Step {
  dialogue: string
  node: string
  choiceIds: string[]
}

function context(state: GameState): KernelContext {
  return { state, index, content, rng: new RngCursor(state.rng), events: [] }
}

function command(state: GameState, entry: Command): GameState {
  const result = reduce(state, entry, index)
  return result.rejected ? state : result.state
}

function step(state: GameState): Step | null {
  const pending = state.narrative.pending
  if (!pending || pending.kind !== 'dialogue') return null
  const node = index.dialogues.get(pending.dialogue)?.nodes[pending.node]
  return {
    dialogue: pending.dialogue,
    node: pending.node,
    choiceIds:
      node?.choices.map((choice) => choice.id).filter((id): id is string => Boolean(id)) ?? [],
  }
}

/** Play every open scene, a fight included, the way the same harness does. */
function play(
  state: GameState,
  pick?: (entry: Step) => string | null,
): {
  state: GameState
  seen: Step[]
} {
  let current = state
  const seen: Step[] = []
  for (let guard = 0; guard < 400; guard += 1) {
    const conflict = current.narrative.conflict
    if (conflict) {
      const def = index.conflicts.get(conflict.encounter)
      if (!def) break
      if (conflict.ended) {
        current = command(current, { type: 'leaveConflict' })
        continue
      }
      let moved = false
      for (const move of conflictMoveOrder(current, def, current.narrative.wild?.place ?? null)) {
        const attempt = reduce(current, { type: 'conflictMove', move }, index)
        if (attempt.rejected) continue
        current = attempt.state
        moved = true
        break
      }
      if (!moved) break
      continue
    }
    const next = step(current)
    if (!next) {
      if (!current.narrative.journey) break
      const ctx = context(current)
      continueJourney(ctx)
      current = ctx.state
      continue
    }
    seen.push(next)
    const wanted = pick?.(next)
    const choiceId = wanted && next.choiceIds.includes(wanted) ? wanted : next.choiceIds[0]
    if (!choiceId) break
    const result = reduce(
      current,
      { type: 'chooseChoice', choiceId, dialogue: next.dialogue, node: next.node },
      index,
    )
    if (result.rejected) break
    current = result.state
  }
  return { state: current, seen }
}

/** Start a run, provision, book the next sailing and cross, answering by name. */
function crossing(
  routeId: string,
  mode: string,
  seed: string,
  pick?: (entry: Step) => string | null,
): { state: GameState; seen: Step[] } {
  const route = index.routes.get(routeId)
  if (!route) throw new Error(`no route ${routeId}`)
  let state = newGame(
    {
      seed,
      location: route.from,
      money: 400,
      capacity: 60,
      health: 8,
      languages: { 'lang.akkadian': { xp: 40, tier: 'basic' } },
      knownRoutes: [routeId, 'route.ugarit-emar'],
      knownDestinations: [route.from, route.to, 'dest.ugarit', 'dest.emar'],
      inventory: [],
      // The Act I road thread opens on any day the traveller spends, and it would take
      // the scene slot this file is testing. Mark its first beat seen so the drawn road
      // beat is the one that presents. The Act I storylet that shares this crossing is
      // marked the same way, for the same reason: this file tests the deck beats.
      flags: { 'act1.seen.dying-man': true, 'act1.wild.tomb': true },
    },
    index,
  ).state
  state = play(state).state
  for (const supply of ['food', 'water'] as const) {
    state = command(state, { type: 'provision', supply, quantity: 3 })
  }
  const service = route.services?.find((entry) => entry.mode === mode)
  if (service) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const before = state
      state = command(state, { type: 'book', route: routeId, service: service.id })
      if (state !== before) break
      state = play(command(state, { type: 'advanceTime', days: 1 })).state
    }
  }
  state = play(command(state, { type: 'travel', route: routeId, mode }), pick).state
  return { state, seen: [] }
}

function restUp(state: GameState, days: number): GameState {
  for (const supply of ['food', 'water'] as const) {
    state = command(state, { type: 'provision', supply, quantity: days })
  }
  return play(command(state, { type: 'rest', days })).state
}

function ride(state: GameState, routeId: string, mode: string): GameState {
  const route = index.routes.get(routeId)
  if (!route) throw new Error(`no route ${routeId}`)
  let current = state
  const service = route.services?.find((entry) => entry.mode === mode)
  if (service) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const before = current
      current = command(current, { type: 'book', route: routeId, service: service.id })
      if (current !== before) break
      current = play(command(current, { type: 'advanceTime', days: 1 })).state
    }
  }
  current = command(current, { type: 'travel', route: routeId, mode })
  return play(current).state
}

const deeds = (state: GameState): { id: string; kind: string }[] =>
  state.player.deeds.map((deed) => ({ id: deed.id, kind: deed.kind }))

const pass = (state: GameState) =>
  state.narrative.passes.find((entry) => entry.id === 'pass.road.courier-tablet')

describe('the rare road beats, played', () => {
  it('draws a courier going the other way, and both of his answers close the scene', () => {
    for (const answer of ['passing-messenger-ask', 'passing-messenger-step-aside']) {
      const { state } = crossing(
        'route.ugarit-emar',
        'mode.own-pace',
        'soak-route.ugarit-emar-33',
        (entry) => (entry.node === 'passing-messenger' ? answer : null),
      )
      expect(state.player.location).toBe('dest.emar')
      expect(state.narrative.pending).toBeNull()
      // He is passing through: no object, no contract, no deed beyond the crossing itself.
      expect(state.narrative.contracts).toEqual([])
      expect(deeds(state).filter((deed) => deed.kind !== 'travelled')).toEqual([])
    }
  })

  it('takes the dying courier tablet and opens the letter to Emar', () => {
    const { state } = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-7',
      (entry) => (entry.node === 'dying-courier' ? 'dying-courier-take-tablet' : null),
    )
    const record = state.narrative.contracts.find(
      (entry) => entry.contract === 'contract.road.courier-tablet',
    )
    expect(record).toMatchObject({ status: 'open', reward: 9, penalty: 3 })
    expect(pass(state)).toMatchObject({ id: 'pass.road.courier-tablet' })
    expect(
      state.world.objects.find((object) => object.id === 'obj.road.courier-tablet'),
    ).toMatchObject({
      holder: { kind: 'player' },
    })
    expect(deeds(state)).toContainEqual({ id: 'deed.courier-promise', kind: 'helped' })
    expect(state.narrative.pending).toBeNull()
  })

  it('sits with him for a day, or leaves him, without opening the letter', () => {
    const sat = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-98',
      (entry) => (entry.node === 'dying-courier' ? 'dying-courier-sit' : null),
    ).state
    expect(sat.narrative.contracts).toEqual([])
    expect(pass(sat)).toBeUndefined()
    expect(deeds(sat)).toContainEqual({ id: 'deed.courier-watched', kind: 'preserved' })

    const left = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-146',
      (entry) => (entry.node === 'dying-courier' ? 'dying-courier-leave' : null),
    ).state
    expect(left.narrative.contracts).toEqual([])
    expect(deeds(left).filter((deed) => deed.kind !== 'travelled')).toEqual([])
  })

  it('loots the drowned merchant, covers him, or walks on', () => {
    const looted = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-185',
      (entry) => (entry.node === 'dead-merchant' ? 'dead-merchant-take-bales' : null),
    ).state
    expect(looted.player.inventory).toContainEqual({ item: 'good.textile', quantity: 1 })
    expect(deeds(looted)).toContainEqual({ id: 'deed.looted-drowned-merchant', kind: 'stole' })

    const covered = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-185',
      (entry) => (entry.node === 'dead-merchant' ? 'dead-merchant-cover-him' : null),
    ).state
    expect(covered.player.inventory).toEqual([])
    expect(deeds(covered)).toContainEqual({ id: 'deed.covered-the-drowned', kind: 'preserved' })

    const walked = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-185',
      (entry) => (entry.node === 'dead-merchant' ? 'dead-merchant-leave' : null),
    ).state
    expect(walked.player.inventory).toEqual([])
    expect(deeds(walked).filter((deed) => deed.kind !== 'travelled')).toEqual([])
  })

  it('carries the tablet to Emar and puts it in Šaggar-abu’s hand for the fee', () => {
    let state = crossing(
      'route.ugarit-cyprus',
      'mode.coastal',
      'soak-route.ugarit-cyprus-7',
      (entry) => (entry.node === 'dying-courier' ? 'dying-courier-take-tablet' : null),
    ).state
    expect(state.player.location).toBe('dest.cyprus')
    state = restUp(state, 2)
    state = ride(state, 'route.ugarit-cyprus', 'mode.coastal')
    expect(state.player.location).toBe('dest.ugarit')
    state = restUp(state, 2)
    state = ride(state, 'route.ugarit-emar', 'mode.own-pace')
    expect(state.player.location).toBe('dest.emar')

    const before = state.player.money
    state = command(state, { type: 'talkTo', character: 'char.emar.shaggar-abu' })
    const market = step(state)
    expect(market?.dialogue).toBe('dlg.emar.shaggar-abu.market')
    // The answer is offered only while the letter is open and the tablet is carried.
    expect(market?.choiceIds).toContain('courier-tablet')
    state = play(state, (entry) =>
      entry.dialogue === 'dlg.emar.shaggar-abu.market' ? 'courier-tablet' : null,
    ).state

    const record = state.narrative.contracts.find(
      (entry) => entry.contract === 'contract.road.courier-tablet',
    )
    expect(record?.status).toBe('completed')
    expect(state.player.money).toBe(before + 9)
    expect(pass(state)).toMatchObject({ revokedDay: expect.any(Number) })
    expect(
      state.world.objects.find((object) => object.id === 'obj.road.courier-tablet'),
    ).toMatchObject({
      holder: { kind: 'character', id: 'char.emar.shaggar-abu' },
    })
    expect(state.narrative.pending).toBeNull()
  })
})
