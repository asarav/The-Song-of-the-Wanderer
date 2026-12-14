/**
 * The two short sea crossings open on different words (M9q-T14).
 *
 * Until 2026-12-14 the setting-out beat was drawn from a pool that knew the band and the
 * ground but not the harbour, so every short crossing opened on the same scene. A route now
 * names its `departureVariant`, and this file fails if two sea routes collide again.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { generateSlots } from '@engine/narrative/journey'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

function context(): KernelContext {
  const state = createInitialState({
    seed: 'sea-departure',
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    knownRoutes: ['route.ugarit-cyprus', 'route.ugarit-byblos-sea'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus', 'dest.byblos'],
  })
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

interface Opening {
  route: string
  event: string
  scene: string
  text: string
}

function opening(routeId: string): Opening {
  const route = index.routes.get(routeId)
  if (!route) throw new Error(`no route ${routeId}`)
  const slot = generateSlots(context(), route, 3, 10).find((entry) =>
    entry.event.startsWith('evt.road.departure'),
  )
  if (!slot) throw new Error(`no setting-out beat on ${routeId}`)
  const event = index.events.get(slot.event)
  if (!event) throw new Error(`no event ${slot.event}`)
  if (!event.scene) throw new Error(`event ${event.id} names no scene`)
  const dialogue = index.dialogues.get(event.scene)
  if (!dialogue) throw new Error(`no dialogue ${event.scene}`)
  const node = event.sceneNode ? dialogue.nodes[event.sceneNode] : dialogue.nodes[dialogue.start]
  if (!node) throw new Error(`${dialogue.id} has no node ${event.sceneNode ?? dialogue.start}`)
  return {
    route: routeId,
    event: event.id,
    scene: event.sceneNode ?? dialogue.start,
    text: node.text,
  }
}

describe('the setting-out beat', () => {
  it('opens the Cyprus and the coast crossing on different scenes', () => {
    const cyprus = opening('route.ugarit-cyprus')
    const byblos = opening('route.ugarit-byblos-sea')
    expect(cyprus.event).not.toBe(byblos.event)
    expect(cyprus.scene).not.toBe(byblos.scene)
    expect(cyprus.text).not.toBe(byblos.text)
  })

  it('gives every sea route with a named beat an event that exists', () => {
    for (const route of index.routes.values()) {
      if (!route.departureVariant) continue
      const found = [...index.events.values()].filter(
        (event) =>
          event.archetype === 'archetype.departure' && event.variant === route.departureVariant,
      )
      expect(found.length, `no event for ${route.id}`).toBeGreaterThanOrEqual(1)
      for (const event of found) expect(event.ground?.length ?? 0).toBeGreaterThan(0)
    }
  })

  it('sends no two sea routes to the same opening scenes', () => {
    const seen = new Map<string, string>()
    for (const route of index.routes.values()) {
      if (route.kind !== 'sea' || !route.departureVariant) continue
      const beat = opening(route.id)
      const clash = seen.get(beat.scene)
      expect(clash, `${route.id} and ${clash} share ${beat.scene}`).toBeUndefined()
      seen.set(beat.scene, route.id)
    }
    expect(seen.size).toBeGreaterThanOrEqual(2)
  })
})
