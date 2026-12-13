import { join } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { loadPacks } from '../../../tools/content-lint'
import { buildContentIndex, type ContentIndex } from '../content'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import {
  bribeCost,
  conflictHonorDeed,
  conflictLine,
  conflictOffers,
  enemyAnswers,
  lootConflict,
  openConflict,
  parleyChance,
  refusalOf,
  resolveConflictMove,
  standingBand,
} from './engine'
import { CONFLICT_VICTORIES, ENEMY_BEHAVIOURS, type ConflictDef } from './schema'

let index: ContentIndex
beforeAll(async () => {
  const loaded = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(loaded.packs).index
})
function def(id: string): ConflictDef {
  const found = index.conflicts.get(id)
  if (!found) throw new Error(`missing ${id}`)
  return found
}
function base(seed = 'conflict-engine'): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}
function open(state: GameState, id: string): void {
  state.narrative.conflict = openConflict(
    { state, rng: new RngCursor(state.rng) },
    def(id),
    () => true,
  ).state
}
function move(state: GameState, name: string): void {
  const conflict = state.narrative.conflict
  if (!conflict) return
  // The cursor is kept across moves, as the reducer keeps it: a fresh cursor per move would
  // draw the same number every round.
  const rng = new RngCursor(state.rng)
  resolveConflictMove({ state, rng }, def(conflict.encounter), name as never)
  state.rng = rng.snapshot()
}

describe('authored conflict', () => {
  it('offers four ways out before violence and hides them in a fight', () => {
    const state = base()
    open(state, 'conflict.road.bandits')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    expect(conflictOffers(conflict, def('conflict.road.bandits'))).toEqual([
      'bribe',
      'persuade',
      'intimidate',
      'flee',
      'fight',
    ])
    conflict.phase = 'fight'
    const bandits = def('conflict.road.bandits')
    for (const verb of ['feint', 'strike', 'sand', 'ranged', 'guard', 'distract', 'terrain']) {
      if (verb === 'terrain') continue
      expect(conflictOffers(conflict, bandits)).toContain(verb)
    }
    expect(conflictOffers(conflict, bandits)).not.toContain('trip')
    conflict.distance = 0
    for (const verb of [
      'feint',
      'strike',
      'sand',
      'guard',
      'trip',
      'grapple',
      'disarm',
      'distract',
    ]) {
      expect(conflictOffers(conflict, bandits)).toContain(verb)
    }
    expect(conflictOffers(conflict, bandits)).not.toContain('ranged')
    expect(conflictOffers(conflict, bandits)).not.toContain('shove')
    for (const talk of ['bribe', 'persuade', 'intimidate']) {
      expect(conflictOffers(conflict, bandits)).not.toContain(talk)
    }
  })

  it('rolls every parley answer, with a bribe high but never certain', () => {
    const state = base()
    open(state, 'conflict.road.bandits')
    const bandits = def('conflict.road.bandits')

    state.player.honor = 100
    const high = parleyChance({ state }, bandits, 'bribe')
    state.player.honor = 10
    const low = parleyChance({ state }, bandits, 'bribe')

    expect(high).not.toBeNull()
    expect(low).not.toBeNull()
    expect(high ?? 0).toBeLessThan(1)
    expect(low ?? 0).toBeGreaterThan(0.7)
    expect(high ?? 0).toBeGreaterThan(low ?? 0)
    expect(parleyChance({ state }, bandits, 'persuade') ?? 0).toBeLessThan(1)
    expect(parleyChance({ state }, bandits, 'intimidate') ?? 0).toBeLessThan(1)
  })

  it('moves honor by who the enemy is when violence starts', () => {
    const lawful = base()
    open(lawful, 'conflict.ugarit.guards')
    lawful.player.honor = 50
    move(lawful, 'fight')
    expect(lawful.player.honor).toBe(44)

    const outlaw = base()
    open(outlaw, 'conflict.road.bandits')
    outlaw.player.honor = 50
    move(outlaw, 'fight')
    expect(outlaw.player.honor).toBe(54)

    const animal = base()
    open(animal, 'conflict.wild.lion')
    animal.player.honor = 50
    move(animal, 'fight')
    expect(animal.player.honor).toBe(50)
  })

  it('names the honor deed for each disposition', () => {
    expect(conflictHonorDeed(def('conflict.ugarit.guards'))).toBe('assaulted')
    expect(conflictHonorDeed(def('conflict.road.bandits'))).toBe('defended')
    // A robbery of travellers is an assault, like drawing on the watch.
    expect(conflictHonorDeed(def('conflict.road.mule-train'))).toBe('assaulted')
    expect(conflictHonorDeed(def('conflict.wild.lion'))).toBeNull()
    expect(conflictHonorDeed(def('crossing.orontes'))).toBeNull()
  })

  it('refuses parley with a predator and a bribe without standing', () => {
    const lion = def('conflict.wild.lion')
    const state = base('conflict-lion')
    open(state, 'conflict.wild.lion')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    expect(refusalOf(conflict, lion, 'bribe', 4)).toBe('this enemy takes no bribe')
    expect(conflictOffers(conflict, lion)).toEqual(['flee', 'fight'])
    expect(standingBand(base('conflict-bribe'))).toBe(0)
  })

  it('refuses ranged at no distance', () => {
    const bandits = def('conflict.road.bandits')
    const state = base('conflict-ranged')
    open(state, 'conflict.road.bandits')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    conflict.phase = 'fight'
    conflict.distance = 0
    expect(refusalOf(conflict, bandits, 'ranged', 0)).toBe('too close for a ranged move')
    conflict.distance = 2
    expect(refusalOf(conflict, bandits, 'ranged', 0)).toBeNull()
    expect(conflictOffers(conflict, bandits)).toContain('ranged')
  })

  it('forces the fight after a failed flee', () => {
    const bandits = def('conflict.road.bandits')
    let forced = false
    for (let n = 0; n < 60 && !forced; n += 1) {
      const state = base(`conflict-flee-${n}`)
      open(state, 'conflict.road.bandits')
      move(state, 'flee')
      const conflict = state.narrative.conflict
      if (!conflict?.fledFailed) continue
      forced = true
      expect(conflict.phase).toBe('fight')
      expect(conflict.ended).toBeNull()
      expect(conflictOffers(conflict, bandits)).not.toContain('flee')
    }
    expect(forced).toBe(true)
  })

  it('replays the same seed and inputs identically', () => {
    const first = base('conflict-replay')
    const second = base('conflict-replay')
    open(first, 'conflict.road.bandits')
    open(second, 'conflict.road.bandits')
    for (const name of ['persuade', 'strike', 'strike', 'sand', 'guard']) {
      move(first, name)
      move(second, name)
    }
    expect(first.narrative.conflict).toEqual(second.narrative.conflict)
  })

  it('routs or wounds, never kills, and loots only after', () => {
    let ended = 0
    for (let n = 0; n < 20; n += 1) {
      const state = base(`conflict-win-${n}`)
      open(state, 'conflict.road.bandits')
      move(state, 'fight')
      for (let round = 0; round < 40; round += 1) move(state, 'strike')
      const conflict = state.narrative.conflict
      if (!conflict?.ended) continue
      ended += 1
      expect(CONFLICT_VICTORIES).toContain(conflict.ended.kind)
    }
    expect(ended).toBeGreaterThan(0)
    expect(CONFLICT_VICTORIES).not.toContain('dead')
  })

  it('handles every enemy behaviour', () => {
    const seen = new Set<string>()
    const bandits = def('conflict.road.bandits')
    for (let n = 0; n < 120; n += 1) {
      const state = base(`conflict-enemy-${n}`)
      open(state, 'conflict.road.bandits')
      const conflict = state.narrative.conflict
      if (!conflict) continue
      conflict.morale = 1
      enemyAnswers({ state, rng: new RngCursor(state.rng) }, bandits, conflict)
      for (const line of conflict.log) if (line.startsWith('enemy:')) seen.add(line.slice(6))
    }
    for (const behaviour of ENEMY_BEHAVIOURS) expect(seen).toContain(behaviour)
    expect(bandits.enemy.kind).toBe('person')
  })

  it('refuses a move the ground or the enemy will not allow', () => {
    const bandits = def('conflict.road.bandits')
    const state = base('conflict-refusals')
    open(state, 'conflict.road.bandits')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    conflict.phase = 'fight'
    conflict.distance = 0
    conflict.log.push('status:prone:0')
    expect(refusalOf(conflict, bandits, 'trip', 5)).toBe('it is already down')
    conflict.log.push('status:grappled:0')
    expect(refusalOf(conflict, bandits, 'grapple', 5)).toBe('you already have hold of it')
    expect(refusalOf(conflict, bandits, 'shove', 5)).toBe('no room to drive it back')
    conflict.distance = 2
    expect(refusalOf(conflict, bandits, 'trip', 5)).toBe('too far to reach it')
    expect(refusalOf(conflict, bandits, 'terrain', 5)).toBe('there is no ground to use here')
  })

  it('gives every stage of the scene its own line', () => {
    const bandits = def('conflict.road.bandits')
    const lion = def('conflict.wild.lion')
    const state = base('conflict-line')
    open(state, 'conflict.road.bandits')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    expect(conflictLine(conflict, bandits)).toBe('They have not drawn yet')
    conflict.phase = 'fight'
    expect(conflictLine(conflict, bandits)).toBe('There is still road between you')
    conflict.distance = 0
    expect(conflictLine(conflict, bandits)).toBe('There is no room left between you')
    conflict.ended = { kind: 'routed', peace: true, loot: false }
    expect(conflictLine(conflict, bandits)).toBe('The road opens again')
    conflict.ended = { kind: 'routed', peace: false, loot: true }
    expect(conflictLine(conflict, bandits)).toBeTruthy()
    expect(conflictLine(conflict, bandits)).not.toBe('The road opens again')
    conflict.ended = { kind: 'wounded', peace: false, loot: true }
    expect(conflictLine(conflict, bandits)).toBeTruthy()
    const lionState = base('conflict-line-lion')
    open(lionState, 'conflict.wild.lion')
    const lionConflict = lionState.narrative.conflict
    if (!lionConflict) throw new Error('open')
    expect(conflictLine(lionConflict, lion)).toBe('It has not decided')
    expect(conflictLine({ ...lionConflict, ended: null, phase: 'fight' }, lion)).toBe(
      'There is still road between you',
    )
  })

  it('quotes the bribe price where the enemy takes one', () => {
    expect(bribeCost(def('conflict.road.bandits'))).toEqual({ silver: 5, standing: 0 })
    expect(bribeCost(def('conflict.wild.lion'))).toBeNull()
  })

  it('settles a bribe, a persuasion and a threat when the dice agree', () => {
    const bandits = def('conflict.road.bandits')
    for (const verb of ['bribe', 'persuade', 'intimidate'] as const) {
      let paid = false
      for (let n = 0; n < 80 && !paid; n += 1) {
        const state = base(`conflict-parley-${verb}-${n}`)
        state.player.money = 40
        state.player.honor = 40
        open(state, 'conflict.road.bandits')
        resolveConflictMove({ state, rng: new RngCursor(state.rng) }, bandits, verb)
        const conflict = state.narrative.conflict
        if (!conflict?.ended?.peace) continue
        paid = true
        if (verb === 'bribe') expect(state.player.money).toBe(35)
      }
      expect(paid).toBe(true)
    }
  })

  it('loots a beaten enemy and marks the honor once', () => {
    const state = base('conflict-loot')
    open(state, 'conflict.road.bandits')
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('open')
    conflict.ended = { kind: 'routed', peace: false, loot: true }
    state.player.honor = 50
    lootConflict({ state, rng: new RngCursor(state.rng) }, def('conflict.road.bandits'))
    const copper = state.player.inventory.find((line) => line.item === 'good.copper')
    expect(copper?.quantity).toBe(2)
    expect(state.player.honor).toBeGreaterThan(50)

    // A second beating tops up a line the traveller already carries.
    const carrying = base('conflict-loot-held')
    open(carrying, 'conflict.road.bandits')
    const again = carrying.narrative.conflict
    if (!again) throw new Error('open')
    again.ended = { kind: 'routed', peace: false, loot: true }
    carrying.player.inventory.push({ item: 'good.copper', quantity: 1 })
    lootConflict(
      { state: carrying, rng: new RngCursor(carrying.rng) },
      def('conflict.road.bandits'),
    )
    expect(carrying.player.inventory.filter((line) => line.item === 'good.copper')).toEqual([
      { item: 'good.copper', quantity: 3 },
    ])

    const spared = base('conflict-no-loot')
    open(spared, 'conflict.road.bandits')
    const none = spared.narrative.conflict
    if (!none) throw new Error('open')
    none.ended = { kind: 'routed', peace: true, loot: false }
    lootConflict({ state: spared, rng: new RngCursor(spared.rng) }, def('conflict.road.bandits'))
    expect(spared.player.inventory.find((line) => line.item === 'good.copper')).toBeUndefined()
  })

  it('turns wild ground into a status when the terrain move lands', () => {
    const bandits = def('conflict.road.bandits')
    let marked = false
    for (let n = 0; n < 60 && !marked; n += 1) {
      const state = base(`conflict-terrain-${n}`)
      open(state, 'conflict.road.bandits')
      const conflict = state.narrative.conflict
      if (!conflict) continue
      conflict.phase = 'fight'
      conflict.distance = 2
      resolveConflictMove(
        { state, rng: new RngCursor(state.rng), wild: 'forest' },
        bandits,
        'terrain',
      )
      if (!conflict.log.some((line) => line.startsWith('status:'))) continue
      marked = true
      expect(conflict.log.some((line) => line.startsWith('status:'))).toBe(true)
    }
    expect(marked).toBe(true)
  })

  it('crosses around for days or across for silver', () => {
    const around = base('conflict-around')
    open(around, 'crossing.orontes')
    const before = around.calendar.day
    move(around, 'around')
    expect(around.calendar.day).toBe(before + 2)
    const across = base('conflict-across')
    across.player.money = 10
    open(across, 'crossing.orontes')
    move(across, 'across')
    expect(across.player.money).toBe(7)
  })

  it('always gives way at a ford the traveller keeps trying (C36)', () => {
    for (let n = 0; n < 40; n += 1) {
      const state = base(`conflict-ford-${n}`)
      state.player.money = 90
      open(state, 'crossing.orontes')
      let tries = 0
      while (state.narrative.conflict && !state.narrative.conflict.ended && tries < 12) {
        move(state, 'across')
        tries += 1
      }
      expect(state.narrative.conflict?.ended?.peace).toBe(true)
    }
  })

  it('leaves a beaten traveller at one health, never at none (C35)', () => {
    for (let n = 0; n < 40; n += 1) {
      const state = base(`conflict-spent-${n}`)
      state.player.health = 2
      open(state, 'conflict.road.bandits')
      const conflict = state.narrative.conflict
      if (!conflict) throw new Error('open')
      conflict.phase = 'fight'
      conflict.distance = 1
      for (let round = 0; round < 12 && !conflict.ended; round += 1) {
        move(state, 'strike')
      }
      expect(state.player.health).toBeGreaterThanOrEqual(1)
    }
  })
})
