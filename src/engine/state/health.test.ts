import { describe, expect, it } from 'vitest'

import { createInitialState, type GameState } from './index'
import { runOver, sceneFloor, spendHealth } from './run'

function base(seed = 'health-spend'): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

function onTheRoad(state: GameState): void {
  state.narrative.journey = {
    route: 'route.byblos-kadesh',
  } as unknown as NonNullable<GameState['narrative']['journey']>
}

describe('the one health spend', () => {
  it('clamps at both ends and reports the amount kept', () => {
    const state = base()
    state.player.health = 3
    expect(spendHealth(state, -10)).toBe(0)
    expect(spendHealth(state, 20)).toBe(8)
  })

  it('stops a scene at one health on Gentle and Wanderer, and at none on Perilous (C35)', () => {
    const gentle = base()
    gentle.player.health = 2
    expect(sceneFloor(gentle)).toBe(1)
    expect(spendHealth(gentle, -5, sceneFloor(gentle))).toBe(1)

    const perilous = base('health-perilous')
    perilous.meta.difficulty = 'perilous'
    perilous.player.health = 2
    expect(sceneFloor(perilous)).toBe(0)
    expect(spendHealth(perilous, -5, sceneFloor(perilous))).toBe(0)
    expect(runOver(perilous)).toBe(true)
  })

  it('marks the road spent only when the last of it goes on a leg (C35)', () => {
    const atPort = base()
    atPort.player.health = 1
    spendHealth(atPort, -1)
    expect(atPort.player.flags['road.exhausted']).toBeUndefined()

    const onLeg = base()
    onTheRoad(onLeg)
    onLeg.player.health = 1
    spendHealth(onLeg, -1)
    expect(onLeg.player.flags['road.exhausted']).toBe(true)
  })
})
