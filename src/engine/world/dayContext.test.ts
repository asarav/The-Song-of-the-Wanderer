import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveDayContext, deriveDayContextFor, knowsEvent, regionAt } from './dayContext'

const index = testContent()

function state() {
  return createInitialState({ seed: 'day-context-001', location: 'dest.ugarit' })
}

describe('deriveDayContext', () => {
  it('derives the date, era, phase, season and weather without storing them', () => {
    const context = deriveDayContext(state(), 'region.levant', index)

    expect(context.date).toMatchObject({
      year: 1230,
      month: 1,
      dayOfMonth: 1,
      season: 'season.year',
    })
    expect(context.era).toBe('era.bronze')
    expect(context.phase).toBe('phase.levant.height')
    expect(context.regionPhases['region.levant']).toBe('phase.levant.height')
    expect(context.weather).toEqual({ id: 'clear', text: 'The sky is clear.', kind: 'sun' })
  })

  it('gives the same answer twice and does not touch the RNG', () => {
    const at = state()
    const before = JSON.stringify(at.rng)

    expect(deriveDayContext(at, 'region.levant', index)).toEqual(
      deriveDayContext(at, 'region.levant', index),
    )
    expect(JSON.stringify(at.rng)).toBe(before)
  })

  it('uses a stored phase override instead of the table', () => {
    const at = state()
    at.world.phaseOverrides['region.levant'] = 'phase.levant.grown'

    expect(deriveDayContext(at, 'region.levant', index).phase).toBe('phase.levant.grown')
  })

  it('lists an active event only once the traveller has learned of it', () => {
    const at = state()
    const event = [...index.events.values()][0]
    if (!event) throw new Error('fixture event missing')
    at.world.scheduled.push({ event: event.id, dueDay: 0, source: 'test' })

    expect(deriveDayContext(at, 'region.levant', index).activeEvents).toEqual([])

    at.knowledge.entries.push({
      fact: `event.${event.id}`,
      learnedAt: 0,
      source: 'witnessed',
      reliability: 1,
      belief: 'believed',
    })
    expect(deriveDayContext(at, 'region.levant', index).activeEvents).toEqual([event.id])
  })

  it('reports a rumor as arriving where it is due', () => {
    const at = state()
    at.world.rumorDeliveries.push({
      rumor: 'rumor.test',
      destination: 'dest.ugarit',
      dueDay: 0,
      reliability: 0.8,
      source: 'test',
    })

    const context = deriveDayContext(at, 'region.levant', index)
    expect(context.arrivals).toEqual([{ rumor: 'rumor.test', destination: 'dest.ugarit' }])
  })

  it('finds the region from the place the traveller is standing in', () => {
    const at = state()
    expect(regionAt(at, index)).toBe('region.levant')
    expect(deriveDayContextFor(at, index).phase).toBe('phase.levant.height')
  })
})

describe('knowsEvent', () => {
  it('is a fact lookup, not a flag', () => {
    const at = state()
    expect(knowsEvent(at.knowledge, 'evt.test.one')).toBe(false)
    at.knowledge.entries.push({
      fact: 'event.evt.test.one',
      learnedAt: 0,
      source: 'told',
      reliability: 0.5,
      belief: 'doubted',
    })
    expect(knowsEvent(at.knowledge, 'evt.test.one')).toBe(true)
  })
})
