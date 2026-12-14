import { describe, expect, it } from 'vitest'

import { HonorDeedEntrySchema, HonorGateEntrySchema } from '../honor'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { stubContent } from '../testing'
import { applyEffects } from './effects'
import type { Effect, EffectContext } from './types'

const deed = HonorDeedEntrySchema.parse({
  id: 'honor.test.deed',
  kind: 'deed',
  title: 'A test deed',
  text: 'A test deed.',
  deed: 'helped',
  provenance: { confidence: 'fictional', sources: [] },
})

const caught = HonorDeedEntrySchema.parse({
  id: 'honor.test.caught',
  kind: 'deed',
  title: 'A caught deed',
  text: 'A caught deed.',
  deed: 'stole',
  faction: 'faction.hattusa.court',
  provenance: { confidence: 'fictional', sources: [] },
})

const gate = HonorGateEntrySchema.parse({
  id: 'honor.test.gate',
  kind: 'gate',
  title: 'A test gate',
  text: 'A test gate.',
  requires: 70,
  escapes: [
    {
      id: 'honor.test.gate.restitution',
      kind: 'restitution',
      title: 'Pay the wall',
      text: 'Pay the wall.',
      silver: 6,
    },
    {
      id: 'honor.test.gate.debt',
      kind: 'debt',
      title: 'Stand the watch',
      text: 'Stand the watch.',
      days: 3,
    },
    {
      id: 'honor.test.gate.blame',
      kind: 'blame',
      title: 'Let an ally answer',
      text: 'Let an ally answer.',
    },
  ],
  provenance: { confidence: 'fictional', sources: [] },
})

const content = stubContent({ honors: { [deed.id]: deed, [caught.id]: caught, [gate.id]: gate } })

function base(mutate: (state: GameState) => void = () => {}): GameState {
  const state = createInitialState({ seed: 'dsl-honor', location: 'dest.ugarit' })
  state.narrative.pending = null
  state.player.money = 20
  mutate(state)
  return state
}

function run(effects: Effect[], mutate?: (state: GameState) => void) {
  const state = base(mutate)
  const ctx: EffectContext = { state, content, rng: new RngCursor(state.rng), events: [] }
  applyEffects(effects, ctx)
  return ctx
}

const skipped = (effect: string, reason: string) =>
  expect.objectContaining({ type: 'EffectSkipped', effect, reason })

describe('honorDeed', () => {
  it('moves the one honor axis through the authored deed', () => {
    const ctx = run([{ honorDeed: { entry: deed.id } }])

    expect(ctx.state.player.honor).toBe(54)
    expect(ctx.events).toContainEqual({ type: 'HonorDeed', entry: deed.id, honor: 54 })
    expect(ctx.state.narrative.witness).toBeNull()
  })

  it('leaves a witness and drops the faction when the deed is authored as caught', () => {
    const ctx = run([{ honorDeed: { entry: caught.id, caught: true } }], (state) => {
      state.player.reputation['faction.hattusa.court'] = 'trusted'
    })

    expect(ctx.state.player.reputation['faction.hattusa.court']).toBe('noted')
    expect(ctx.events).toContainEqual(
      expect.objectContaining({ type: 'HonorWitnessed', faction: 'faction.hattusa.court' }),
    )
  })

  it('reports an authored deed that is not in the content instead of inventing one', () => {
    const ctx = run([{ honorDeed: { entry: 'honor.missing' } }])

    expect(ctx.events).toEqual([skipped('honorDeed', 'no deed honor.missing')])
    expect(ctx.state.player.honor).toBe(50)
  })

  it('refuses a gate id where a deed is named', () => {
    const ctx = run([{ honorDeed: { entry: gate.id } }])

    expect(ctx.events).toEqual([skipped('honorDeed', `no deed ${gate.id}`)])
  })

  it('pays a deed once, and reports the second attempt', () => {
    const state = base()
    const ctx: EffectContext = { state, content, rng: new RngCursor(state.rng), events: [] }
    applyEffects([{ honorDeed: { entry: deed.id } }], ctx)
    expect(state.player.honor).toBe(54)

    ctx.events = []
    applyEffects([{ honorDeed: { entry: deed.id } }], ctx)
    expect(state.player.honor).toBe(54)
    expect(ctx.events).toEqual([skipped('honorDeed', 'that deed has already been done')])
  })
})

describe('honorGate', () => {
  it('opens on honor alone, and records the way it opened', () => {
    const ctx = run([{ honorGate: { gate: gate.id } }], (state) => {
      state.player.honor = 70
    })

    expect(ctx.state.player.flags[gate.id]).toBe('honor')
    expect(ctx.events).toContainEqual({
      type: 'HonorGatePassed',
      gate: gate.id,
      via: 'honor',
    })
  })

  it('does not reopen a gate that is already open', () => {
    const ctx = run([{ honorGate: { gate: gate.id } }], (state) => {
      state.player.honor = 70
      state.player.flags[gate.id] = 'honor'
    })

    expect(ctx.events).toEqual([skipped('honorGate', 'that gate is already open')])
  })

  it('reports a gate that is not authored', () => {
    const ctx = run([{ honorGate: { gate: 'honor.missing' } }])

    expect(ctx.events).toEqual([skipped('honorGate', 'no gate honor.missing')])
  })

  it('will not pass on honor alone when honor is short', () => {
    const ctx = run([{ honorGate: { gate: gate.id } }])

    expect(ctx.events).toEqual([skipped('honorGate', 'honor is not enough here')])
    expect(ctx.state.player.flags[gate.id]).toBeUndefined()
  })

  it('reports an escape that is not authored on the gate', () => {
    const ctx = run([{ honorGate: { gate: gate.id, escape: 'honor.test.gate.leave-town' } }])

    expect(ctx.events).toEqual([skipped('honorGate', 'no escape honor.test.gate.leave-town')])
  })

  it('pays restitution, and refuses it when the silver is short', () => {
    const paid = run([{ honorGate: { gate: gate.id, escape: 'honor.test.gate.restitution' } }])
    expect(paid.state.player.money).toBe(14)
    expect(paid.state.player.flags[gate.id]).toBe('restitution')
    expect(paid.events).toContainEqual({
      type: 'HonorGatePassed',
      gate: gate.id,
      via: 'restitution',
    })

    const short = run(
      [{ honorGate: { gate: gate.id, escape: 'honor.test.gate.restitution' } }],
      (state) => {
        state.player.money = 2
      },
    )
    expect(short.events).toEqual([skipped('honorGate', 'Restitution costs 6 silver.')])
    expect(short.state.player.money).toBe(2)
  })

  it('works off the gate as a debt in days, and moves the clock for it', () => {
    const ctx = run([{ honorGate: { gate: gate.id, escape: 'honor.test.gate.debt' } }])

    expect(ctx.state.calendar.day).toBe(3)
    expect(ctx.state.player.flags[gate.id]).toBe('debt')
    expect(ctx.events).toContainEqual({ type: 'TimeAdvanced', days: 3, day: 3 })
  })

  it('needs a companion for blame, and spends that companion when one is there', () => {
    const alone = run([{ honorGate: { gate: gate.id, escape: 'honor.test.gate.blame' } }])
    expect(alone.events).toEqual([skipped('honorGate', 'No companion will take the blame.')])

    const withAlly = run(
      [{ honorGate: { gate: gate.id, escape: 'honor.test.gate.blame' } }],
      (state) => {
        state.narrative.relationships['char.ugarit.amnit'] = {
          trust: 2,
          affection: 0,
          obligation: 0,
          fear: 0,
          respect: 0,
        }
      },
    )
    expect(withAlly.state.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)
    expect(withAlly.state.player.flags[gate.id]).toBe('blame')
  })
})
