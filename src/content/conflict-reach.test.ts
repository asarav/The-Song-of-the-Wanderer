import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { conflictMoveOrder, lootConflict } from '../engine/conflict'
import { reduce } from '../engine/kernel'
import { createInitialState, type GameState } from '../engine/state'
import { RngCursor } from '../engine/rng'
import { applyEvent, selectEncounter } from '../engine/narrative/scheduler'
import { generateSlots } from '../engine/narrative/journey'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

const CASES = [
  {
    event: 'evt.act1.road-ambush',
    route: 'route.ugarit-emar',
    conflict: 'conflict.road.bandits',
  },
  { event: 'evt.act1.wild-lion', route: 'route.byblos-kadesh', conflict: 'conflict.wild.lion' },
  {
    event: 'evt.act1.orontes-crossing',
    route: 'route.byblos-kadesh',
    conflict: 'crossing.orontes',
  },
] as const

describe('Act I conflicts on the road', () => {
  it.each(CASES)('puts $event in a route deck and makes it eligible there', ({ event, route }) => {
    const routeDef = index.routes.get(route)
    if (!routeDef) throw new Error(`missing route ${route}`)
    expect(routeDef.encounters.some((entry) => entry.event === event)).toBe(true)

    const state = createInitialState({ seed: `conflict-${event}`, location: routeDef.from })
    state.narrative.pending = null
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const picked = selectEncounter(ctx, [{ event, weight: 1 }], route)
    expect(picked?.id).toBe(event)
    if (!picked) throw new Error(`${event} was not selected`)

    const only = {
      ...routeDef,
      encounters: [{ event, weight: 1 }],
      encountersPerJourney: { min: 1, max: 1 },
    }
    const slots = generateSlots(ctx, only, 7, 0)
    expect(slots.some((slot) => slot.event === event)).toBe(true)

    applyEvent(ctx, picked)
    expect(ctx.state.narrative.conflict?.encounter).toBe(
      CASES.find((entry) => entry.event === event)?.conflict,
    )

    // The opened scene must accept real moves, not only exist in the state.
    let current = ctx.state
    for (
      let round = 0;
      round < 30 &&
      current.narrative.conflict &&
      !current.narrative.conflict.ended &&
      current.player.health > 0;
      round += 1
    ) {
      const scene = current.narrative.conflict
      const def = index.conflicts.get(scene.encounter)
      if (!def) throw new Error(`missing conflict ${scene.encounter}`)
      const wild = current.narrative.wild?.place ?? null
      // One shared order, so the test resolves the scene the way a replay does.
      let next: GameState | null = null
      for (const move of conflictMoveOrder(current, def, wild)) {
        const result = reduce(current, { type: 'conflictMove', move }, index)
        if (result.rejected) continue
        next = result.state
        break
      }
      if (!next) break
      current = next
    }
    expect(current.narrative.conflict?.ended).toBeTruthy()
    const left = reduce(current, { type: 'leaveConflict' }, index)
    expect(left.rejected).toBeUndefined()
  })

  it('keeps every route-scoped Act I event in every land deck it names', () => {
    const events = ['evt.act1.road-ambush', 'evt.act1.wild-lion', 'evt.act1.orontes-crossing']
    for (const id of events) {
      const event = index.events.get(id)
      if (!event) throw new Error(`missing event ${id}`)
      const routes = event.scope?.routes ?? []
      expect(routes.length).toBeGreaterThan(0)
      for (const routeId of routes) {
        const route = index.routes.get(routeId)
        if (!route) throw new Error(`missing route ${routeId}`)
        expect(route.kind).toBe('road')
        expect((route.segments ?? []).every((segment) => segment.kind !== 'open-water')).toBe(true)
        expect(route.encounters.some((entry) => entry.event === id)).toBe(true)
      }
    }

    // A sea crossing is not a place for a road ambush or a lion, even if both ends are land.
    const sea = index.routes.get('route.cyprus-byblos')
    if (!sea) throw new Error('missing route.cyprus-byblos')
    expect(sea.kind).toBe('sea')
    expect(sea.encounters.some((entry) => events.includes(entry.event))).toBe(false)

    for (const route of index.routes.values()) {
      for (const entry of route.encounters) {
        if (!entry.event.startsWith('evt.act1.')) continue
        const event = index.events.get(entry.event)
        expect(event?.scope?.routes ?? []).toContain(route.id)
      }
    }
  })

  it('lets silver open the road and takes the watch’s copper after a rout', () => {
    const routeDef = index.routes.get('route.ugarit-emar')
    if (!routeDef) throw new Error('missing route route.ugarit-emar')
    const state = createInitialState({ seed: 'conflict-bribe', location: routeDef.from })
    state.narrative.pending = null
    state.player.money = 20
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const picked = selectEncounter(ctx, [{ event: 'evt.act1.road-ambush', weight: 1 }], routeDef.id)
    if (!picked) throw new Error('road ambush was not selected')
    applyEvent(ctx, picked)

    const bribed = reduce(state, { type: 'conflictMove', move: 'bribe' }, index)
    expect(bribed.rejected).toBeUndefined()
    expect(bribed.state.narrative.conflict?.ended).toBeTruthy()
    expect(bribed.state.player.money).toBe(15)

    const def = index.conflicts.get('conflict.road.bandits')
    if (!def) throw new Error('missing conflict.road.bandits')
    const scene = bribed.state.narrative.conflict
    if (!scene) throw new Error('the bribe closed the scene without a record')
    scene.ended = { kind: 'routed', peace: false, loot: true }
    lootConflict({ ...ctx, state: bribed.state }, def)
    expect(bribed.state.player.inventory).toContainEqual({ item: 'good.copper', quantity: 2 })
  })
})
