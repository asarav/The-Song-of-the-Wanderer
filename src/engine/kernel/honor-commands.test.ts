import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, type ContentIndex } from '../content'
import { reduce, type Command } from '../kernel'
import { createInitialState, type GameState } from '../state'
import { loadPacks } from '../../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function base(mutate: (state: GameState) => void = () => {}): GameState {
  const state = createInitialState({ seed: 'kernel-honor', location: 'dest.kadesh' })
  state.narrative.pending = null
  state.player.money = 20
  mutate(state)
  return state
}

function play(state: GameState, command: Command) {
  const result = reduce(state, command, index)
  return result
}

const deed = 'honor.help.stranger'
const gate = 'honor.gate.gate-watch'

describe('the honorDeed command', () => {
  it('applies the authored deed through the one honor engine', () => {
    const result = play(base(), { type: 'honorDeed', entry: deed, caught: false })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.honor).toBe(54)
    expect(result.events.map((entry) => entry.event.type)).toContain('HonorDeed')
  })

  it('names a deed that is not in the content instead of moving honor', () => {
    const result = play(base(), { type: 'honorDeed', entry: 'honor.missing', caught: false })

    expect(result.rejected?.reason).toBe('That deed is not in the content.')
  })

  it('refuses a gate id where a deed is named', () => {
    const result = play(base(), { type: 'honorDeed', entry: gate, caught: false })

    expect(result.rejected?.reason).toBe('That deed is not in the content.')
  })
})

describe('the honorGate command', () => {
  it('opens on honor alone', () => {
    const result = play(
      base((state) => (state.player.honor = 70)),
      {
        type: 'honorGate',
        gate,
      },
    )

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.flags[gate]).toBe('honor')
    expect(result.events.map((entry) => entry.event.type)).toContain('HonorGatePassed')
  })

  it('names a gate that is not in the content', () => {
    const result = play(base(), { type: 'honorGate', gate: 'honor.missing' })

    expect(result.rejected?.reason).toBe('That gate is not in the content.')
  })

  it('refuses a deed id where a gate is named', () => {
    const result = play(base(), { type: 'honorGate', gate: deed })

    expect(result.rejected?.reason).toBe('That gate is not in the content.')
  })

  it('will not reopen a gate that is already open', () => {
    const result = play(
      base((state) => {
        state.player.honor = 70
        state.player.flags[gate] = 'honor'
      }),
      { type: 'honorGate', gate },
    )

    expect(result.rejected?.reason).toBe('That gate is already open.')
  })

  it('says honor is short before it offers an escape', () => {
    const result = play(base(), { type: 'honorGate', gate })

    expect(result.rejected?.reason).toBe('You are not held in honor enough here.')
  })

  it('refuses an escape the gate does not author', () => {
    const result = play(base(), { type: 'honorGate', gate, escape: 'honor.other.escape' })

    expect(result.rejected?.reason).toBe('That is not an authored way around.')
  })

  it('pays the authored restitution', () => {
    const result = play(base(), {
      type: 'honorGate',
      gate,
      escape: 'honor.gate.gate-watch.restitution',
    })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.money).toBe(14)
    expect(result.state.player.flags[gate]).toBe('restitution')
  })

  it('refuses restitution the purse cannot cover', () => {
    const result = play(
      base((state) => (state.player.money = 1)),
      {
        type: 'honorGate',
        gate,
        escape: 'honor.gate.gate-watch.restitution',
      },
    )

    expect(result.rejected?.reason).toBe('Restitution costs 6 silver.')
  })

  it('stands the watch as a debt in days', () => {
    const result = play(base(), { type: 'honorGate', gate, escape: 'honor.gate.gate-watch.debt' })

    expect(result.rejected).toBeUndefined()
    expect(result.state.calendar.day).toBe(3)
    expect(result.state.player.flags[gate]).toBe('debt')
    expect(result.events.map((entry) => entry.event)).toContainEqual({
      type: 'TimeAdvanced',
      days: 3,
      day: 3,
    })
  })

  it('needs a companion to take the blame, and spends that companion when there is one', () => {
    const alone = play(base(), { type: 'honorGate', gate, escape: 'honor.gate.gate-watch.blame' })
    expect(alone.rejected?.reason).toBe('No companion will take the blame.')

    const withAlly = play(
      base((state) => {
        state.narrative.relationships['char.kadesh.ahat-milku'] = {
          trust: 2,
          affection: 0,
          obligation: 0,
          fear: 0,
          respect: 0,
        }
      }),
      { type: 'honorGate', gate, escape: 'honor.gate.gate-watch.blame' },
    )
    expect(withAlly.rejected).toBeUndefined()
    expect(withAlly.state.narrative.relationships['char.kadesh.ahat-milku']?.trust).toBe(1)
    expect(withAlly.state.player.flags[gate]).toBe('blame')
  })

  it('pays the authored deed once, and says so on a second try', () => {
    const first = play(base(), { type: 'honorDeed', entry: deed, caught: false })
    expect(first.state.player.honor).toBe(54)

    const second = play(first.state, { type: 'honorDeed', entry: deed, caught: false })
    expect(second.rejected?.reason).toBe('That deed has already been done.')
    expect(second.state.player.honor).toBe(54)
  })
})
