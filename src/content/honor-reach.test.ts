import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { runEffects } from '../engine/dsl'
import { reduce } from '../engine/kernel'
import { RngCursor } from '../engine/rng'
import { createInitialState } from '../engine/state'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function start(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.player.reputation['faction.hattusa.court'] = 'trusted'
  state.player.money = 10
  return runEffects(
    state,
    [{ honor: 0 }],
    createDslContent(index),
    new RngCursor(state.rng),
  ).state
}

describe('authored honor in a run', () => {
  it('helps someone and moves honor up through the real reducer', () => {
    const helped = reduce(
      start('honor-reach-1'),
      { type: 'honorDeed', entry: 'honor.help.stranger', caught: false },
      index,
    )

    expect(helped.rejected).toBeUndefined()
    expect(helped.events.some((entry) => entry.event.type === 'HonorDeed')).toBe(true)
    expect(helped.state.narrative.witness).toBeNull()
  })

  it('steals, gets caught, and the faction standing drops with a witness', () => {
    const opened = start('honor-reach-2')
    const before = opened.player.honor
    const stolen = reduce(
      opened,
      { type: 'honorDeed', entry: 'honor.steal.market', caught: true },
      index,
    )

    expect(stolen.rejected).toBeUndefined()
    expect(stolen.state.player.honor).toBeLessThan(before)
    expect(stolen.state.player.reputation['faction.hattusa.court']).toBe('noted')
    expect(stolen.state.narrative.witness).toMatchObject({
      deed: 'honor.steal.market',
      faction: 'faction.hattusa.court',
    })
    expect(stolen.events.some((entry) => entry.event.type === 'HonorWitnessed')).toBe(true)

    // Same seed, same command: the same state and events.
    const replay = reduce(
      start('honor-reach-2'),
      { type: 'honorDeed', entry: 'honor.steal.market', caught: true },
      index,
    )
    expect(JSON.stringify(replay.state)).toBe(JSON.stringify(stolen.state))
    expect(replay.events.map((entry) => entry.event)).toEqual(
      stolen.events.map((entry) => entry.event),
    )
  })

  it('refuses a gate below honor, then works off a debt to pass it', () => {
    const opened = start('honor-reach-3')
    const refused = reduce(
      opened,
      { type: 'honorGate', gate: 'honor.gate.gate-watch' },
      index,
    )

    expect(refused.rejected?.reason).toBe('You are not held in honor enough here.')

    const dayBefore = opened.calendar.day
    const passed = reduce(
      opened,
      {
        type: 'honorGate',
        gate: 'honor.gate.gate-watch',
        escape: 'honor.gate.gate-watch.debt',
      },
      index,
    )

    expect(passed.rejected).toBeUndefined()
    expect(passed.state.calendar.day).toBe(dayBefore + 3)
    expect(passed.state.player.flags['honor.gate.honor.gate.gate-watch']).toBe('debt')
    expect(
      passed.events.some((entry) => entry.event.type === 'HonorGatePassed'),
    ).toBe(true)
  })

  it('pays restitution with silver and never opens the same gate twice', () => {
    const opened = start('honor-reach-4')
    opened.player.honor = 100
    const passed = reduce(
      opened,
      { type: 'honorGate', gate: 'honor.gate.gate-watch' },
      index,
    )

    expect(passed.rejected).toBeUndefined()
    expect(passed.state.player.money).toBe(10)
    expect(passed.state.player.flags['honor.gate.honor.gate.gate-watch']).toBe('honor')

    const again = reduce(
      passed.state,
      { type: 'honorGate', gate: 'honor.gate.gate-watch' },
      index,
    )
    expect(again.rejected?.reason).toBe('That gate is already open.')
  })
})
