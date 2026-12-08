import { describe, expect, it } from 'vitest'

import { createInitialState } from '@engine/state'
import { seasonAt, weatherFor } from '@engine/time'
import { routeProblem } from '@engine/world'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

function stormOf(seasonId: string) {
  const season = index.seasons.get(seasonId)
  if (!season) throw new Error(`missing season ${seasonId}`)
  return season.weather?.find((entry) => entry.kind === 'storm')
}

function firstDayOf(seasonId: string, weatherId: string, seed: string): number {
  for (let day = 1; day <= 365; day += 1) {
    const season = seasonAt(index, day)
    if (season?.id !== seasonId) continue
    if (weatherFor(season, seed, day, 'region.levant')?.id === weatherId) return day
  }
  throw new Error(`no ${weatherId} in ${seasonId}`)
}

describe('authored seasonal storms', () => {
  it('leaves the spring water open while raising risk and prices', () => {
    const storm = stormOf('season.spring')
    expect(storm).toBeDefined()
    expect(storm?.id).toBe('thunderstorm')
    expect(storm?.riskDelta).toBeGreaterThan(0)
    expect(storm?.marketMultiplier).toBeGreaterThan(1)
    expect(storm?.blocksSea ?? false).toBe(false)
  })

  it('closes the water for the winter and autumn gales', () => {
    expect(stormOf('season.winter')?.id).toBe('coastal-gale')
    expect(stormOf('season.winter')?.blocksSea).toBe(true)
    expect(stormOf('season.autumn')?.id).toBe('first-gale')
    expect(stormOf('season.autumn')?.blocksSea).toBe(true)
  })

  it('applies the authored rule to a real sea crossing', () => {
    const route = index.routes.get('route.ugarit-cyprus')
    if (!route) throw new Error('missing Ugarit-Cyprus route')
    const seed = 'weather-seasons'
    const state = createInitialState({ seed, location: 'dest.ugarit' })
    state.knowledge.knownRoutes.push(route.id)

    state.calendar.day = firstDayOf('season.spring', 'thunderstorm', seed)
    expect(routeProblem(state, route, index)).toBeNull()

    state.calendar.day = firstDayOf('season.winter', 'coastal-gale', seed)
    expect(routeProblem(state, route, index)).toContain('No boat will put in at')
  })
})
