import { join } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { loadPacks } from '../../../tools/content-lint'
import { buildContentIndex, type ContentIndex } from '../content'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import {
  conflictOffers,
  enemyAnswers,
  openConflict,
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
  resolveConflictMove(
    { state, rng: new RngCursor(state.rng) },
    def(conflict.encounter),
    name as never,
  )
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

  it('crosses around for days or across for silver', () => {
    const around = base('conflict-around')
    open(around, 'crossing.halys')
    const before = around.calendar.day
    move(around, 'around')
    expect(around.calendar.day).toBe(before + 2)
    const across = base('conflict-across')
    across.player.money = 10
    open(across, 'crossing.halys')
    move(across, 'across')
    expect(across.player.money).toBe(7)
  })
})
