/**
 * Road danger is derived, so it can be read without a save: the same route in the palace
 * century and after the collapse must not read the same, and the sea must carry no wildlife.
 */

import { describe, expect, it } from 'vitest'

import type { RouteDef } from '../content'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { dangerWeight, roadDanger, roadEra } from './danger'

const index = testContent()

function stateOn(day: number, collapse = false) {
  const state = createInitialState({ seed: 'danger-001', location: 'dest.ugarit' })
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

const base = index.routes.get('route.ugarit-cyprus')
if (!base) throw new Error('test route missing')

const landRoute: RouteDef = {
  ...base,
  kind: 'road',
  from: 'dest.ugarit',
  risk: 'moderate',
  segments: [{ id: 'leg.test', name: 'The test road', kind: 'pass', days: 4 }],
}

const seaRoute: RouteDef = { ...base, kind: 'sea', risk: 'moderate', segments: undefined }

describe('road danger', () => {
  it('rises after the collapse and loses its authority', () => {
    const palaces = roadDanger(stateOn(100), landRoute, index)
    const collapse = roadDanger(stateOn(1600, true), landRoute, index)
    expect(palaces.era).toBe('palaces')
    expect(collapse.era).toBe('collapse')
    expect(collapse.hostility).toBeGreaterThan(palaces.hostility)
    expect(collapse.law).toBeLessThan(palaces.law)
    expect(palaces.band).not.toBe('lawless')
    expect(collapse.band).toBe('lawless')
    expect(collapse.factors.some((factor) => factor.label === 'After the collapse')).toBe(true)
  })

  it('reads a high-risk road as more hostile than a low-risk one', () => {
    const low = roadDanger(stateOn(100), { ...landRoute, risk: 'low' }, index)
    const high = roadDanger(stateOn(100), { ...landRoute, risk: 'high' }, index)
    expect(high.hostility).toBeGreaterThan(low.hostility)
  })

  it('keeps the sea free of wildlife and gives it raiders after the collapse', () => {
    const sea = roadDanger(stateOn(100), seaRoute, index)
    expect(sea.wild).toBe(0)
    const raided = roadDanger(stateOn(1600, true), seaRoute, index)
    expect(raided.wild).toBe(0)
    expect(raided.factors.some((factor) => factor.label === 'Raiders on the sea roads')).toBe(true)
  })

  it('is a little more dangerous in broken ground than in open country', () => {
    const road = roadDanger(stateOn(100), { ...landRoute, segments: undefined }, index)
    const pass = roadDanger(stateOn(100), landRoute, index)
    expect(pass.wild).toBeGreaterThan(road.wild)
    expect(pass.factors.some((factor) => factor.label === 'Broken ground')).toBe(true)
  })

  it('reads a region with no phase as strained, not as the palace century', () => {
    const state = stateOn(1100)
    expect(roadEra(state, index, 'region.levant')).toBe('palaces')
    // The fixture authors one phase, for the Levant; a region without one is the gap between
    // the centuries, which is strained rather than patrolled.
    expect(roadEra(state, index, 'region.cyprus')).toBe('strained')
  })
})

describe('danger weight by kind', () => {
  const quiet = roadDanger(stateOn(100), { ...landRoute, risk: 'low' }, index)
  const lawless = roadDanger(stateOn(1600, true), { ...landRoute, risk: 'high' }, index)

  it('prices violence by hostility and animals by country, not by law', () => {
    expect(dangerWeight('violence', lawless)).toBeGreaterThan(dangerWeight('violence', quiet))
    expect(dangerWeight('wildlife', quiet)).toBeGreaterThan(0)
    expect(
      dangerWeight('wildlife', seaRoute ? roadDanger(stateOn(100), seaRoute, index) : quiet),
    ).toBe(dangerWeight('wildlife', { ...quiet, wild: 0 }))
  })

  it('prices patrols by the authority a road still has', () => {
    expect(dangerWeight('authority', quiet)).toBeGreaterThan(dangerWeight('authority', lawless))
  })

  it('leaves hardship and people at their authored weight', () => {
    expect(dangerWeight('hardship', lawless)).toBe(1)
    expect(dangerWeight('people', lawless)).toBe(1)
    expect(dangerWeight(undefined, lawless)).toBe(1)
  })
})
