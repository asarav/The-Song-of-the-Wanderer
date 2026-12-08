import { describe, expect, it } from 'vitest'

import type { SeasonDef } from '../content'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { priceFactors } from '../economy'
import { routeProblem, assessHazard, deriveDayContext } from '../world'
import { weatherFor } from './weather'

const base = testContent()
const season = base.seasons.get('season.year')
if (!season) throw new Error('test season missing')

const storm = {
  id: 'storm',
  text: 'A storm shuts the harbor.',
  kind: 'storm' as const,
  weight: 1,
  marketMultiplier: 1.2,
  riskDelta: 6,
  blocksSea: true,
}
const stormIndex = {
  ...base,
  seasons: new Map(base.seasons).set('season.year', {
    ...season,
    weather: [storm],
  }),
}

const route = base.routes.get('route.ugarit-cyprus')
if (!route) throw new Error('test sea route missing')
const inland = base.routes.get('route.ugarit-inland')
if (!inland) throw new Error('test road missing')

describe('weatherFor', () => {
  it('is deterministic and does not touch the save', () => {
    const pool = {
      weather: [{ id: 'sun', text: 'Clear.', kind: 'sun', weight: 9 }, storm],
    } satisfies Pick<SeasonDef, 'weather'>

    expect(weatherFor(pool, 'weather-a', 12, 'region.levant')).toEqual(
      weatherFor(pool, 'weather-a', 12, 'region.levant'),
    )
  })

  it('keeps a low weight rare across a year', () => {
    const pool = {
      weather: [
        { id: 'sun', text: 'Clear.', kind: 'sun', weight: 19 },
        { id: 'rain', text: 'Rain.', kind: 'rain', weight: 5 },
        storm,
      ],
    } satisfies Pick<SeasonDef, 'weather'>

    const days = Array.from({ length: 500 }, (_, day) => weatherFor(pool, 'seed', day, undefined))
    const storms = days.filter((entry) => entry?.id === 'storm').length
    expect(storms).toBeGreaterThan(0)
    expect(storms).toBeLessThan(100)
  })

  it('filters by region and falls back only to entries that name no region', () => {
    const pool = {
      weather: [
        { id: 'sun', text: 'Clear.', kind: 'sun', weight: 1 },
        { id: 'gale', text: 'A gale.', kind: 'storm', weight: 50, regions: ['region.cyprus'] },
      ],
    } satisfies Pick<SeasonDef, 'weather'>

    const levant = Array.from({ length: 40 }, (_, day) =>
      weatherFor(pool, 'seed', day, 'region.levant'),
    )
    expect(levant.every((entry) => entry?.id === 'sun')).toBe(true)
    expect(
      Array.from({ length: 40 }, (_, day) => weatherFor(pool, 'seed', day, 'region.cyprus')).some(
        (entry) => entry?.id === 'gale',
      ),
    ).toBe(true)

    const onlyCyprus = {
      weather: [
        { id: 'gale', text: 'A gale.', kind: 'storm', weight: 1, regions: ['region.cyprus'] },
      ],
    } satisfies Pick<SeasonDef, 'weather'>
    expect(weatherFor(onlyCyprus, 'seed', 3, 'region.levant')).toBeNull()
  })

  it('returns the authored effects with the chosen weather', () => {
    expect(weatherFor({ weather: [storm] }, 'seed', 0, 'region.levant')).toEqual({
      id: storm.id,
      text: storm.text,
      kind: storm.kind,
      marketMultiplier: storm.marketMultiplier,
      riskDelta: storm.riskDelta,
      blocksSea: storm.blocksSea,
    })
  })
})

describe('weather in the world', () => {
  it('shuts a sea crossing for the day but leaves the road open', () => {
    const state = createInitialState({ seed: 'weather-route', location: 'dest.ugarit' })
    state.knowledge.knownRoutes.push(route.id, inland.id)

    expect(routeProblem(state, route, stormIndex)).toContain('No boat will put in at')
    expect(routeProblem(state, inland, stormIndex)).toBeNull()
  })

  it('moves road risk and the day context together', () => {
    const state = createInitialState({ seed: 'weather-risk', location: 'dest.ugarit' })

    const risked = {
      ...route,
      hazard: { baseChance: 14, outcomes: [{ event: 'evt.test.arrival', weight: 1 }] },
    }
    const calm = assessHazard(state, risked, route.modes[0]!, 'dest.cyprus', base)
    const hazard = assessHazard(state, risked, route.modes[0]!, 'dest.cyprus', stormIndex)
    expect(hazard?.chance).toBe((calm?.chance ?? 0) + 6)
    expect(hazard?.factors).toContainEqual({ label: 'Weather: storm', delta: 6 })

    const context = deriveDayContext(state, 'region.levant', stormIndex)
    expect(context.weather).toEqual({
      id: storm.id,
      text: storm.text,
      kind: storm.kind,
      marketMultiplier: storm.marketMultiplier,
      riskDelta: storm.riskDelta,
      blocksSea: storm.blocksSea,
    })
    expect(context.modifiers.risk).toBe(6)
    expect(context.modifiers.market).toBeCloseTo(1.2)
  })

  it('adds a labelled weather step to the price pipeline', () => {
    const state = createInitialState({ seed: 'weather-market', location: 'dest.ugarit' })
    const destination = base.destinations.get('dest.ugarit')
    const grain = destination?.market.goods.find((entry) => entry.item === 'good.grain')
    if (!destination || !grain) throw new Error('market fixture missing')

    const factors = priceFactors(state, destination, grain, 'food', stormIndex, 'buy')
    expect(factors).toContainEqual({ kind: 'weather', source: 'storm', multiplier: 1.2 })
  })
})
