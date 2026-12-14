import { describe, expect, it } from 'vitest'

import { HonorDeedEntrySchema, HonorGateEntrySchema } from './schema'
import { applyHonorDeed, escapeRefusal, honorGatePasses, payHonorEscape } from './engine'
import { createInitialState } from '../state'

const start = () => {
  const state = createInitialState({ seed: 'honor-001', location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

const deed = (caughtFaction?: string) =>
  HonorDeedEntrySchema.parse({
    id: 'honor.test.deed',
    kind: 'deed',
    title: 'A test deed',
    text: 'A test deed.',
    deed: caughtFaction ? 'stole' : 'helped',
    ...(caughtFaction ? { faction: caughtFaction } : {}),
    provenance: { confidence: 'fictional', sources: [] },
  })

const gate = HonorGateEntrySchema.parse({
  id: 'honor.test.gate',
  kind: 'gate',
  title: 'A test gate',
  text: 'A test gate.',
  requires: 90,
  escapes: [
    {
      id: 'honor.test.gate.restitution',
      kind: 'restitution',
      title: 'Pay the wall',
      text: 'Pay the wall.',
      silver: 4,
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

describe('honor deeds', () => {
  it('moves honor by the authored deed and leaves no witness when not caught', () => {
    const state = start()
    const before = state.player.honor

    const applied = applyHonorDeed(state, deed(), false)

    expect(applied.honor).toBeGreaterThan(before)
    expect(applied.witness).toBeNull()
    expect(state.narrative.witness).toBeNull()
  })

  it('moves honor without a witness when a caught deed names no faction', () => {
    const state = start()
    const before = state.player.honor

    const applied = applyHonorDeed(state, deed(), true)

    expect(applied.honor).toBeGreaterThan(before)
    expect(applied.witness).toBeNull()
    expect(applied.standing).toBeNull()
  })

  it('keeps honor but leaves no witness when the faction has no standing yet', () => {
    const state = start()
    const before = state.player.honor

    const applied = applyHonorDeed(state, deed('faction.hattusa.court'), true)

    expect(applied.honor).toBeLessThan(before)
    expect(applied.witness).toBeNull()
    expect(applied.standing).toBeNull()
    expect(state.player.reputation['faction.hattusa.court']).toBeUndefined()
  })

  it('drops faction standing one band and leaves a witness when caught', () => {
    const state = start()
    state.player.reputation['faction.hattusa.court'] = 'trusted'
    const before = state.player.honor

    const applied = applyHonorDeed(state, deed('faction.hattusa.court'), true)

    expect(applied.honor).toBeLessThan(before)
    expect(applied.standing).toBe('noted')
    expect(state.player.reputation['faction.hattusa.court']).toBe('noted')
    expect(applied.witness).toEqual({
      deed: 'honor.test.deed',
      faction: 'faction.hattusa.court',
      day: state.calendar.day,
    })
    expect(state.narrative.witness).toEqual(applied.witness)
  })
})

describe('honor gates', () => {
  it('opens on honor alone, and never turns a low traveler away without an escape', () => {
    const state = start()
    state.player.honor = 95
    expect(honorGatePasses(state, gate)).toBe(true)

    const low = start()
    low.player.honor = 50
    low.player.money = 10
    expect(honorGatePasses(low, gate)).toBe(false)
    const restitution = gate.escapes.find((escape) => escape.kind === 'restitution')
    const blame = gate.escapes.find((escape) => escape.kind === 'blame')
    expect(restitution).toBeDefined()
    expect(blame).toBeDefined()
    if (!restitution || !blame) throw new Error('test escapes missing')
    expect(escapeRefusal(low, restitution)).toBeNull()
    expect(escapeRefusal(low, blame)).toBe('No companion will take the blame.')

    const poor = start()
    poor.player.money = 1
    expect(escapeRefusal(poor, restitution)).toBe('Restitution costs 4 silver.')

    const partnered = start()
    partnered.narrative.relationships['char.ugarit.amnit'] = {
      trust: 1,
      affection: 0,
      obligation: 0,
      fear: 0,
      respect: 0,
    }
    expect(escapeRefusal(partnered, blame)).toBeNull()
  })

  it('pays an authored restitution or lets an ally answer, and never resets the gate', () => {
    const state = start()
    state.player.honor = 50
    state.player.money = 10
    const restitution = gate.escapes.find((escape) => escape.kind === 'restitution')
    if (!restitution) throw new Error('test restitution missing')
    payHonorEscape(state, restitution)
    expect(state.player.money).toBe(6)

    const blamed = start()
    blamed.narrative.relationships['char.ugarit.amnit'] = {
      trust: 2,
      affection: 0,
      obligation: 0,
      fear: 0,
      respect: 0,
    }
    const blame = gate.escapes.find((escape) => escape.kind === 'blame')
    if (!blame) throw new Error('test blame missing')
    payHonorEscape(blamed, blame)
    expect(blamed.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)

    // A debt comes back as days for the caller to move on its own clock; blame with no
    // companion already paid nothing and moves nothing.
    const debt = HonorGateEntrySchema.parse({
      id: 'honor.test.debt-gate',
      kind: 'gate',
      title: 'A debt gate',
      text: 'A debt gate.',
      requires: 90,
      escapes: [
        {
          id: 'honor.test.debt',
          kind: 'debt',
          title: 'Work it off',
          text: 'Work it off.',
          days: 3,
        },
      ],
      provenance: { confidence: 'fictional', sources: [] },
    })
    const worker = start()
    const owed = debt.escapes[0]
    if (!owed) throw new Error('test debt missing')
    expect(payHonorEscape(worker, owed)).toBe(3)
    expect(worker.calendar.day).toBe(0)

    const lonely = start()
    payHonorEscape(lonely, blame)
    expect(lonely.narrative.relationships).toEqual({})
  })
})
