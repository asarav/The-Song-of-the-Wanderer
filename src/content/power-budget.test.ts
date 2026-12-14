import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { runEffects } from '../engine/dsl'
import { RngCursor } from '../engine/rng'
import { bodyOf, createInitialState } from '../engine/state'
import { EPILOGUE_FLAG } from '../engine/power'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

const POWERS = ['power.epilogue.hold-road', 'power.epilogue.remember-language']

function start(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.calendar.day = 1200
  state.player.money = 60
  state.narrative.relationships['char.ugarit.amnit'] = {
    trust: 3,
    affection: 2,
    obligation: 1,
    fear: 0,
    respect: 2,
  }
  return state
}

function spend(seed: string, power: string, epilogue: boolean) {
  const state = start(seed)
  if (epilogue) state.player.flags[EPILOGUE_FLAG] = true
  return runEffects(
    state,
    [{ power: { id: power } }],
    createDslContent(index),
    new RngCursor(state.rng),
  )
}

describe('the epilogue power', () => {
  it.each(POWERS)('%s is offered only in the epilogue', (power) => {
    const early = spend('power-reach-1', power, false)
    expect(early.state.narrative.power).toBe(null)
    expect(
      early.events.some((event) => event.type === 'EffectSkipped' && event.effect === 'power'),
    ).toBe(true)
  })

  it('holds a road open a night and never touches a fight', () => {
    const ready = start('power-reach-2')
    ready.player.flags[EPILOGUE_FLAG] = true
    const honor = ready.player.honor
    const health = ready.player.health
    const body = bodyOf(ready)
    // The authored consequences may open a road or teach a culture; what the traveller
    // *knows as fact* carries, so the power is never the answer to the mystery.
    const knowledge = JSON.stringify(ready.knowledge.entries)
    const day = ready.calendar.day

    const result = runEffects(
      ready,
      [{ power: { id: 'power.epilogue.hold-road' } }],
      createDslContent(index),
      new RngCursor(ready.rng),
    )
    const after = result.state

    expect(after.player.money).toBe(54)
    expect(after.calendar.day).toBe(day + 1)
    expect(after.narrative.power).toEqual({
      id: 'power.epilogue.hold-road',
      act: 'epilogue',
      day,
    })
    expect(result.events.some((event) => event.type === 'PowerTaken')).toBe(true)
    expect(after.world.routeStates['route.ugarit-cyprus']).toBe('open')
    expect(after.player.flags['power.road-held']).toBe(true)

    expect(after.player.honor).toBe(honor)
    expect(after.player.health).toBe(health)
    expect(bodyOf(after)).toBe(body)
    expect(after.narrative.conflict).toBe(null)
    expect(JSON.stringify(after.knowledge.entries)).toBe(knowledge)
  })

  it('remembers a language whole and spends the trust it says', () => {
    const ready = start('power-reach-3')
    ready.player.flags[EPILOGUE_FLAG] = true
    const day = ready.calendar.day

    const result = runEffects(
      ready,
      [{ power: { id: 'power.epilogue.remember-language' } }],
      createDslContent(index),
      new RngCursor(ready.rng),
    )
    const after = result.state

    expect(after.player.money).toBe(60)
    expect(after.calendar.day).toBe(day + 3)
    expect(after.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)
    expect(after.narrative.power?.id).toBe('power.epilogue.remember-language')
    expect(after.player.flags['power.language-remembered']).toBe(true)
    expect(after.player.health).toBe(ready.player.health)
    expect(after.narrative.conflict).toBe(null)
  })

  it('refuses a cost it cannot pay in full instead of clamping it', () => {
    const ready = start('power-reach-6')
    ready.player.flags[EPILOGUE_FLAG] = true
    const held = ready.narrative.relationships['char.ugarit.amnit']
    if (held) held.trust = -4

    const result = runEffects(
      ready,
      [{ power: { id: 'power.epilogue.remember-language' } }],
      createDslContent(index),
      new RngCursor(ready.rng),
    )

    expect(result.state.narrative.power).toBe(null)
    expect(result.state.narrative.relationships['char.ugarit.amnit']?.trust).toBe(-4)
    expect(result.state.calendar.day).toBe(ready.calendar.day)
    expect(
      result.events.some((event) => event.type === 'EffectSkipped' && event.effect === 'power'),
    ).toBe(true)
  })

  it('refuses every other form once one is taken', () => {
    const first = spend('power-reach-7', 'power.epilogue.hold-road', true)
    const spent = first.state

    const other = runEffects(
      spent,
      [{ power: { id: 'power.epilogue.remember-language' } }],
      createDslContent(index),
      new RngCursor(spent.rng),
    )

    expect(JSON.stringify(other.state)).toBe(JSON.stringify(spent))
    expect(other.events.some((event) => event.type === 'PowerTaken')).toBe(false)
  })

  it('is irreversible: a second use is refused and changes nothing', () => {
    const first = spend('power-reach-4', 'power.epilogue.hold-road', true)
    const spent = first.state

    const second = runEffects(
      spent,
      [{ power: { id: 'power.epilogue.hold-road' } }],
      createDslContent(index),
      new RngCursor(spent.rng),
    )

    expect(JSON.stringify(second.state)).toBe(JSON.stringify(spent))
    expect(
      second.events.some((event) => event.type === 'EffectSkipped' && event.effect === 'power'),
    ).toBe(true)
    expect(second.events.some((event) => event.type === 'PowerTaken')).toBe(false)
  })

  it('replays identically from the same seed', () => {
    const first = spend('power-reach-5', 'power.epilogue.remember-language', true)
    const again = spend('power-reach-5', 'power.epilogue.remember-language', true)

    expect(JSON.stringify(again.state)).toBe(JSON.stringify(first.state))
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(first.events))
  })
})
