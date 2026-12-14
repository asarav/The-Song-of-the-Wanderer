import { describe, expect, it } from 'vitest'

import { createDslContent, EventSchema } from '../content'
import type { ContentIndex, EventDef } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { testContent } from '../testing'
import { applyEvent, isEligible, lastStorylet, selectEncounter } from './scheduler'
import { validateStorylets } from './storylets'

const base = {
  pack: 'pack.test',
  contentVersion: 1,
  major: false,
  priority: 10,
  provenance: { confidence: 'fictional' as const, sources: [] },
}

function storylet(overrides: Partial<EventDef> & Pick<EventDef, 'id'>): EventDef {
  return {
    ...base,
    kind: 'storylet',
    title: overrides.id,
    scope: { destinations: ['dest.ugarit'] },
    conditions: { all: [] },
    effects: [],
    pool: 'market',
    tags: ['errand'],
    ...overrides,
  } as EventDef
}

function indexWith(events: EventDef[]): ContentIndex {
  const baseIndex = testContent()
  return {
    ...baseIndex,
    events: new Map([
      ...baseIndex.events,
      ...events.map((event): [string, EventDef] => [event.id, event]),
    ]),
  }
}

function context(index: ContentIndex): KernelContext {
  const state = newGame({ seed: 'storylets', location: 'dest.ugarit', day: 40 }, index).state
  state.narrative.pending = null
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('storylets', () => {
  it('requires a pool and tone tags, and forbids a storylet from reaching above itself', () => {
    const withoutPool = EventSchema.safeParse({
      ...base,
      kind: 'storylet',
      id: 'evt.test.no-pool',
      title: 'No pool',
      conditions: { all: [] },
      effects: [],
      tags: ['small'],
    })
    expect(withoutPool.success).toBe(false)

    const phases = EventSchema.safeParse({
      ...base,
      kind: 'storylet',
      id: 'evt.test.phase',
      title: 'A phase change',
      conditions: { all: [] },
      pool: 'market',
      tags: ['politics'],
      effects: [{ destinationState: { destination: 'dest.ugarit', state: 'tense' } }],
    })
    expect(phases.success).toBe(false)

    const major = EventSchema.safeParse({
      ...base,
      kind: 'storylet',
      id: 'evt.test.major',
      title: 'A major storylet',
      conditions: { all: [] },
      pool: 'market',
      tags: ['politics'],
      effects: [],
      major: true,
    })
    expect(major.success).toBe(false)
  })

  it('reports a destination that cannot fill a pool', () => {
    const problems = validateStorylets(testContent())
    expect(problems).toContain('destination "dest.cyprus" has no arrival storylet')
    expect(problems.some((problem) => problem.includes('has no temple storylet'))).toBe(true)
    expect(problems).not.toContain('route "route.ugarit-cyprus" has no road storylet')
    expect(problems).toContain('route "route.ugarit-inland" has no road storylet')
  })

  it('passes once every pool has an authored storylet', () => {
    const pools = ['arrival', 'market', 'harbor', 'temple', 'evening'] as const
    const index = indexWith([
      ...['dest.ugarit', 'dest.cyprus'].flatMap((destination) =>
        pools.map((pool) =>
          storylet({
            id: `evt.test.${destination}.${pool}`,
            scope: { destinations: [destination] },
            pool,
            tags: [pool],
          }),
        ),
      ),
      storylet({
        id: 'evt.test.route.road',
        scope: { routes: ['route.ugarit-cyprus'] },
        pool: 'road',
        tags: ['road'],
      }),
      storylet({
        id: 'evt.test.route.inland',
        scope: { routes: ['route.ugarit-inland'] },
        pool: 'road',
        tags: ['road'],
      }),
    ])
    expect(validateStorylets(index)).toEqual([])
  })

  it('matches a route-scoped event against the route being planned', () => {
    const event = storylet({
      id: 'evt.test.route-scope',
      scope: { routes: ['route.ugarit-cyprus'] },
      pool: 'road',
      tags: ['road'],
    })
    const ctx = context(indexWith([event]))

    expect(ctx.state.player.location).toBe('dest.ugarit')
    expect(isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index)).toBe(false)
    expect(
      isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index, 'route.ugarit-cyprus'),
    ).toBe(true)
  })

  it('honours cooldown and once-only on the authored cooldown record', () => {
    const event = storylet({ id: 'evt.test.cooling', cooldownDays: 3 })
    const ctx = context(indexWith([event]))
    expect(isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index)).toBe(true)

    applyEvent(ctx, event, { presentScene: false })
    expect(ctx.state.narrative.storyletCooldowns[event.id]).toBe(ctx.state.calendar.day)
    expect(isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index)).toBe(false)
  })

  it('never draws a zero-weight or major event', () => {
    const light = storylet({ id: 'evt.test.light', tags: ['a'] })
    const none = storylet({ id: 'evt.test.zero', tags: ['b'] })
    const big = storylet({ id: 'evt.test.big', major: true, tags: ['c'] })
    const ctx = context(indexWith([light, none, big]))
    const picked = selectEncounter(ctx, [
      { event: light.id, weight: 1 },
      { event: none.id, weight: 0 },
      { event: big.id, weight: 50 },
    ])
    expect(picked?.id).toBe(light.id)
  })

  it('prefers a different tone than the last storylet', () => {
    const craft = storylet({ id: 'evt.test.craft', tags: ['craft'] })
    const sea = storylet({ id: 'evt.test.sea', tags: ['sea'] })
    const ctx = context(indexWith([craft, sea]))
    ctx.state.narrative.storyletCooldowns[craft.id] = ctx.state.calendar.day - 1
    expect(lastStorylet(ctx.state, ctx.index)?.id).toBe(craft.id)

    const picked = selectEncounter(ctx, [
      { event: craft.id, weight: 100 },
      { event: sea.id, weight: 1 },
    ])
    expect(picked?.id).toBe(sea.id)
  })

  it('returns nothing when every candidate is exhausted', () => {
    const first = storylet({ id: 'evt.test.first', cooldownDays: 30 })
    const second = storylet({ id: 'evt.test.second', cooldownDays: 30 })
    const ctx = context(indexWith([first, second]))
    ctx.state.narrative.storyletCooldowns[first.id] = ctx.state.calendar.day
    ctx.state.narrative.storyletCooldowns[second.id] = ctx.state.calendar.day
    expect(
      selectEncounter(ctx, [
        { event: first.id, weight: 1 },
        { event: second.id, weight: 1 },
      ]),
    ).toBeNull()
  })
})
