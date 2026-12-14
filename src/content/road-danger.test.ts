/**
 * Road danger against the shipped content.
 *
 * The engine test proves the arithmetic; this one proves the content: every region declares
 * how much order and how much wild it keeps, every route resolves to a band, and the same
 * crossing draws more violence and fewer patrols after the collapse than in the palace
 * century. That is the "it changes between acts" claim, measured rather than asserted.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { loadContentIndex } from '@store/content'
import { createInitialState } from '@engine/state'
import { RngCursor } from '@engine/rng'
import { generateSlots } from '@engine/narrative'
import { dangerWeight, roadDanger } from '@engine/world'

const index = loadContentIndex()

function stateOn(day: number, collapse: boolean) {
  const state = createInitialState({ seed: 'road-danger', location: 'dest.ugarit' })
  return {
    ...state,
    calendar: { ...state.calendar, day },
    narrative: {
      ...state.narrative,
      collapse: collapse
        ? {
            day,
            region: 'region.levant',
            closed: [],
            opened: [],
            scattered: [],
            reformed: [],
            lostSilver: 0,
            lostGoods: [],
          }
        : null,
    },
  }
}

const palaces = stateOn(100, false)
const collapse = stateOn(1600, true)

describe('the shipped regions', () => {
  it('declares order and wildness for every region', () => {
    for (const region of index.regions.values()) {
      expect(region.danger, `${region.id} has no danger`).toBeDefined()
      expect(region.danger?.law).toBeGreaterThanOrEqual(0)
      expect(region.danger?.law).toBeLessThanOrEqual(1)
      expect(region.danger?.wild).toBeGreaterThanOrEqual(0)
      expect(region.danger?.wild).toBeLessThanOrEqual(1)
    }
  })

  it('keeps the Hittite heartland better policed than the Cypriot hills are wild', () => {
    const anatolia = index.regions.get('region.anatolia')?.danger
    const cyprus = index.regions.get('region.cyprus')?.danger
    expect(anatolia?.law ?? 0).toBeGreaterThan(cyprus?.law ?? 1)
    expect(cyprus?.wild ?? 1).toBeLessThan(anatolia?.wild ?? 0)
  })
})

describe('the shipped routes', () => {
  it('reads every route in both eras and finds the collapse worse', () => {
    const rows: string[] = []
    for (const route of index.routes.values()) {
      const before = roadDanger(palaces, route, index)
      const after = roadDanger(collapse, route, index)
      rows.push(
        `${route.id}: ${before.band} ${before.hostility.toFixed(2)} → ${after.band} ${after.hostility.toFixed(2)}`,
      )
      expect(after.hostility, route.id).toBeGreaterThan(before.hostility)
      expect(after.law, route.id).toBeLessThan(before.law)
    }
    expect(rows.length).toBeGreaterThanOrEqual(13)
  })

  it('gives the sea no wildlife and the land some', () => {
    for (const route of index.routes.values()) {
      const danger = roadDanger(palaces, route, index)
      if (route.kind === 'sea') expect(danger.wild, route.id).toBe(0)
      else expect(danger.wild, route.id).toBeGreaterThan(0)
    }
  })

  it('shifts the deck toward violence and away from authority after the collapse', () => {
    const route = index.routes.get('route.ugarit-emar')
    if (!route) throw new Error('route.ugarit-emar missing')
    // The expected mix, not a sample: a deck never repeats a scene inside one crossing, so a
    // count of drawn scenes saturates at one per journey and would hide the shift.
    const share = (collapse: boolean, wanted: readonly string[]): number => {
      const danger = roadDanger(stateOn(collapse ? 1600 : 100, collapse), route, index)
      let total = 0
      let wantedWeight = 0
      for (const entry of route.encounters) {
        const kind = entry.kind ?? index.events.get(entry.event)?.archetype
        const weight = entry.weight * dangerWeight(kind, danger)
        total += weight
        if (kind && wanted.includes(kind)) wantedWeight += weight
      }
      return wantedWeight / total
    }
    expect(share(true, ['violence', 'archetype.ambush'])).toBeGreaterThan(
      share(false, ['violence', 'archetype.ambush']),
    )
    const authority = ['authority', 'archetype.patrol', 'archetype.toll', 'archetype.enforcer']
    expect(share(true, authority)).toBeLessThan(share(false, authority))
  })

  it('carries more beats on the same crossing after the collapse', () => {
    const route = index.routes.get('route.ugarit-emar')
    if (!route) throw new Error('route.ugarit-emar missing')
    const content = createDslContent(index)
    const slots = (collapse: boolean): number => {
      let total = 0
      for (let seed = 0; seed < 20; seed += 1) {
        const state = stateOn(collapse ? 1600 : 100, collapse)
        const ctx = { state, index, content, rng: new RngCursor(state.rng), events: [] }
        total += generateSlots(ctx, route, 12, 100).length
      }
      return total
    }
    expect(slots(true)).toBeGreaterThan(slots(false))
  })
})
