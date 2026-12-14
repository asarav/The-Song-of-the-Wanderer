import { join } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { loadPacks } from '../../../tools/content-lint'
import { buildContentIndex, type ContentIndex } from '../content'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import {
  conflictOffers,
  enemyStatuses,
  fightChance,
  fightOptions,
  fightRefusal,
  openConflict,
  resolveConflictMove,
} from './engine'
import { CONFLICT_ODDS, type ConflictDef, type ConflictState } from './schema'

let index: ContentIndex
beforeAll(async () => {
  const loaded = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(loaded.packs).index
})

function def(): ConflictDef {
  const found = index.conflicts.get('conflict.road.bandits')
  if (!found) throw new Error('missing the bandit encounter')
  return found
}

function base(seed: string): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

function open(state: GameState, wild: string | null = null): ConflictState {
  const opened = openConflict({ state, rng: new RngCursor(state.rng) }, def(), () => true)
  state.narrative.conflict = opened.state
  const conflict = state.narrative.conflict
  if (!conflict) throw new Error('the encounter did not open')
  conflict.phase = 'fight'
  conflict.distance = 0
  conflict.morale = 10
  conflict.condition = 10
  state.narrative.wild = wild ? { place: wild, variant: 'variant.wild.forest.day', taken: 0 } : null
  return conflict
}

function play(state: GameState, move: string): boolean {
  return resolveConflictMove(
    { state, rng: new RngCursor(state.rng), wild: state.narrative.wild?.place ?? null },
    def(),
    move as never,
  )
}

describe('the fight menu', () => {
  it('opens the close moves at arm’s length and the ranged move on the road', () => {
    const state = base('fight-menu')
    const conflict = open(state)
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).toEqual(
      expect.arrayContaining([
        'feint',
        'strike',
        'sand',
        'guard',
        'trip',
        'grapple',
        'disarm',
        'distract',
        'terrain',
      ]),
    )
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).not.toContain('ranged')
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).not.toContain('shove')

    conflict.distance = 2
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).toContain('ranged')
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).toContain('shove')
    expect(conflictOffers(conflict, def(), 5, 'wild.forest')).not.toContain('trip')
    expect(fightRefusal(conflict, def(), 'trip', 5, 'wild.forest')).toBe('too far to reach it')
  })

  it('offers the ground only where a wild place authors it, and names its own trick', () => {
    const forest = base('fight-forest')
    const inForest = open(forest, 'wild.forest')
    expect(conflictOffers(inForest, def(), 5, 'wild.forest')).toContain('terrain')
    const terrain = fightOptions({ state: forest }, def(), 'wild.forest').find(
      (option) => option.move === 'terrain',
    )
    expect(terrain?.line).toContain('branch')

    const road = base('fight-road')
    const onRoad = open(road)
    expect(conflictOffers(onRoad, def(), 5, null)).not.toContain('terrain')
    expect(fightRefusal(onRoad, def(), 'terrain', 5, null)).toBe('there is no ground to use here')
  })

  it('recovers a heavy exertion with the traveller’s Body, not at once', () => {
    const state = base('fight-winded')
    const conflict = open(state)
    conflict.round = 1
    conflict.log.push('fight:trip:1')
    expect(fightRefusal(conflict, def(), 'trip', 2)).toBe('you are still winded')
    conflict.round = 4
    expect(fightRefusal(conflict, def(), 'trip', 2)).toBeNull()
  })

  it('leaves a status the next move can use, and lets it expire', () => {
    const state = base('fight-status')
    const conflict = open(state)
    conflict.round = 1
    conflict.log.push('status:prone:1')
    expect(enemyStatuses(conflict)).toContain('prone')
    expect(fightChance({ state }, 'strike')).toBeGreaterThan(CONFLICT_ODDS.fight.strike.base)
    conflict.round = 10
    expect(enemyStatuses(conflict)).not.toContain('prone')
  })

  it('costs health when an exertion fails, and the enemy still answers', () => {
    let found = false
    for (let n = 0; n < 100 && !found; n += 1) {
      const state = base(`fight-failure-${n}`)
      const conflict = open(state)
      const before = state.player.health
      play(state, 'trip')
      const missed = !conflict.log.some((line) => line.startsWith('status:'))
      if (!missed) continue
      found = true
      expect(state.player.health).toBeLessThan(before)
      expect(conflict.log.some((line) => line.startsWith('enemy:'))).toBe(true)
    }
    expect(found).toBe(true)
  })

  it('replays the whole menu identically from the same seed', () => {
    const first = base('fight-replay')
    const second = base('fight-replay')
    const a = open(first, 'wild.forest')
    const b = open(second, 'wild.forest')
    for (const move of ['trip', 'grapple', 'terrain', 'distract', 'shove', 'strike'] as const) {
      if (a.ended || b.ended) break
      play(first, move)
      play(second, move)
    }
    expect(first.narrative.conflict).toEqual(second.narrative.conflict)
  })

  it('never offers a fight move before violence', () => {
    const state = base('fight-menu-parley')
    const opened = openConflict({ state, rng: new RngCursor(state.rng) }, def(), () => true)
    state.narrative.conflict = opened.state
    const conflict = state.narrative.conflict
    if (!conflict) throw new Error('the encounter did not open')
    expect(conflictOffers(conflict, def(), 5)).not.toContain('trip')
    for (const move of ['trip', 'grapple', 'terrain'] as const) {
      expect(fightRefusal(conflict, def(), move, 5)).toBe(
        'the enemy has not been offered violence yet',
      )
    }
  })
})
