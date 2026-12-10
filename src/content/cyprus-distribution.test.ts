import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { reduce } from '../engine/kernel'
import { createInitialState, type GameState } from '../engine/state'
import { RngCursor } from '../engine/rng'
import { isEligible, selectEncounter } from '../engine/narrative/scheduler'
import { storyletCandidates } from '../engine/narrative/storylets'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function context() {
  const state = createInitialState({ seed: 'cyprus-distribution', location: 'dest.cyprus' })
  state.narrative.pending = null
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('Cyprus second beats', () => {
  it('keeps the market and evening beats unmarked until their first beat is seen', () => {
    const ctx = context()
    const market = index.events.get('evt.act1.cyprus.market-again')
    const evening = index.events.get('evt.act1.cyprus.evening-again')
    if (!market || !evening) throw new Error('a Cyprus second beat is missing')

    expect(isEligible(ctx.state, market, ctx.content, ctx.rng, index)).toBe(false)
    expect(isEligible(ctx.state, evening, ctx.content, ctx.rng, index)).toBe(false)

    ctx.state.player.flags['act1.activity.cyprus.market'] = 'seen'
    ctx.state.player.flags['act1.activity.cyprus.harbour'] = 'seen'
    ctx.state.player.flags['act1.activity.cyprus.night-kiln'] = 'seen'
    expect(isEligible(ctx.state, market, ctx.content, ctx.rng, index)).toBe(true)
    expect(isEligible(ctx.state, evening, ctx.content, ctx.rng, index)).toBe(true)
  })

  it('draws the second market and evening beats after the first beats cool down', () => {
    const ctx = context()
    ctx.state.player.flags['act1.activity.cyprus.market'] = 'seen'
    ctx.state.player.flags['act1.activity.cyprus.harbour'] = 'seen'
    ctx.state.player.flags['act1.activity.cyprus.night-kiln'] = 'seen'
    ctx.state.narrative.storyletCooldowns['evt.cyprus.day-charcoal'] = ctx.state.calendar.day
    ctx.state.narrative.storyletCooldowns['evt.cyprus.night-kiln'] = ctx.state.calendar.day
    ctx.state.narrative.storyletCooldowns['evt.cyprus.night-roof'] = ctx.state.calendar.day

    const market = selectEncounter(ctx, storyletCandidates(index, 'dest.cyprus', ['market']))
    const evening = selectEncounter(ctx, storyletCandidates(index, 'dest.cyprus', ['evening']))

    expect(market?.id).toBe('evt.act1.cyprus.market-again')
    expect(evening?.id).toBe('evt.act1.cyprus.evening-again')
  })
})

/** Answers whatever scene is on screen with the first answer the engine accepts. */
function finishScene(state: GameState): GameState {
  for (let guard = 0; guard < 20 && state.narrative.pending; guard += 1) {
    let answered = false
    for (let choice = 0; choice < 8 && !answered; choice += 1) {
      const result = reduce(state, { type: 'resolveEncounter', choice }, index)
      if (!result.rejected) {
        state = result.state
        answered = true
      }
    }
    if (!answered) break
  }
  return state
}

/** The Cyprus storylets a day fired, in the order the day fired them. */
function linesOfDay(events: readonly { event: { type: string } }[]): string[] {
  return events
    .map((entry) => entry.event as { type: string; event?: string })
    .filter(
      (event): event is { type: 'EventFired'; event: string } =>
        event.type === 'EventFired' &&
        typeof event.event === 'string' &&
        /^evt\.(act1\.)?cyprus\./.test(event.event),
    )
    .map((event) => event.event)
}

describe('a stay of two days in Cyprus', () => {
  it('does not repeat a line', () => {
    let state = createInitialState({ seed: 'cyprus-two-day-stay', location: 'dest.cyprus' })
    state.narrative.pending = null
    const byDay: string[][] = []

    for (let day = 0; day < 2; day += 1) {
      const result = reduce(state, { type: 'advanceTime', days: 1 }, index)
      expect(result.rejected).toBeUndefined()
      state = result.state
      byDay.push(linesOfDay(result.events))
      state = finishScene(state)
      expect(state.narrative.pending).toBeNull()
    }

    const drawn = byDay.flat()
    expect(drawn.length).toBeGreaterThan(0)
    expect(new Set(drawn).size).toBe(drawn.length)
  })
})
