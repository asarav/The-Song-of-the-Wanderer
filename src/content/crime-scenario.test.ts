import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { commitCrime, CRIME_DEEDS } from '../engine/crime'
import { eventTypes, reduce } from '../engine/kernel/reduce'
import { enemyAnswers, resolveConflictMove } from '../engine/conflict'
import type { DomainEvent } from '../engine/kernel'
import { RngCursor } from '../engine/rng'
import { DEED_HONOR, createInitialState, runOver } from '../engine/state'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

const STEAL = 'crime.ugarit.market-steal'

function start(seed: string, busy: boolean) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.calendar.day = 1200
  state.player.money = 20
  state.player.honor = 50
  state.player.reputation['faction.ugarit.merchants'] = 'trusted'
  state.player.flags['market.busy'] = busy
  return state
}

function steal(seed: string, busy: boolean) {
  const state = start(seed, busy)
  const events: DomainEvent[] = []
  const result = commitCrime(
    { state, events, content: createDslContent(index), rng: new RngCursor(state.rng) },
    STEAL,
  )
  return { state, result, events }
}

describe('crime', () => {
  it('moves honor for the act whether or not there is a witness', () => {
    const quiet = steal('crime-quiet', false)
    const caught = steal('crime-caught', true)

    expect(quiet.state.player.honor).toBe(50 + DEED_HONOR[CRIME_DEEDS.steal])
    expect(caught.state.player.honor).toBe(50 + DEED_HONOR[CRIME_DEEDS.steal])
    expect('outcome' in quiet.result && quiet.result.outcome.witnessed).toBe(false)
    expect(quiet.state.narrative.witness).toBe(null)
    expect(quiet.state.narrative.conflict).toBe(null)
    expect(quiet.state.player.reputation['faction.ugarit.merchants']).toBe('trusted')
  })

  it('diverges when witnessed: standing, witness, guard response and a rival', () => {
    const quiet = steal('crime-diverge', false)
    const caught = steal('crime-diverge', true)

    expect(caught.state.player.reputation['faction.ugarit.merchants']).toBe('noted')
    expect(quiet.state.player.reputation['faction.ugarit.merchants']).toBe('trusted')
    expect(caught.state.narrative.witness?.faction).toBe('faction.ugarit.merchants')
    expect(caught.state.narrative.conflict?.encounter).toBe('conflict.ugarit.guards')
    expect(quiet.state.narrative.conflict).toBe(null)
    expect(caught.state.player.reputation['faction.hattusa.court']).toBe('noted')
    expect(caught.state.player.flags['crime.rival-favour:faction.hattusa.court']).toBe(true)
    expect(quiet.state.player.reputation['faction.hattusa.court']).toBe(undefined)
  })

  it('replays identically from the same seed', () => {
    const first = steal('crime-replay', true)
    const again = steal('crime-replay', true)

    expect(JSON.stringify(again.state)).toBe(JSON.stringify(first.state))
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(first.events))
  })

  it('ends the run at 0 health on Perilous when the crime turns into a fatal fight', () => {
    const guard = index.conflicts.get('conflict.ugarit.guards')
    expect(guard).toBeDefined()

    let fatal = start('crime-fatal', true)
    let found = false
    for (let seed = 1; seed <= 50 && !found && guard; seed += 1) {
      const probe = start(`crime-fatal-${seed}`, true)
      probe.meta.difficulty = 'perilous'
      probe.player.health = 1
      const events: DomainEvent[] = []
      const result = commitCrime(
        { state: probe, events, content: createDslContent(index), rng: new RngCursor(probe.rng) },
        STEAL,
      )
      if ('reason' in result || !probe.narrative.conflict) continue

      const cursor = new RngCursor(probe.rng)
      const ctx = { state: probe, rng: cursor }
      if (!resolveConflictMove(ctx, guard, 'fight')) continue
      for (let round = 0; round < 50 && probe.player.health > 0; round += 1) {
        const scene = probe.narrative.conflict
        if (!scene || scene.ended || scene.phase !== 'fight') break
        enemyAnswers(ctx, guard, scene)
      }
      if (probe.player.health === 0) {
        found = true
        fatal = probe
      }
    }

    expect(found).toBe(true)
    expect(fatal.player.health).toBe(0)
    expect(runOver(fatal)).toBe(true)

    const after = reduce(fatal, { type: 'advanceTime', days: 1 }, index)
    expect(after.rejected?.reason).toBe('The run is over.')
    expect(after.events).toEqual([])
    expect(eventTypes(after)).toEqual([])

    const wanderer = start('crime-quiet-run', true)
    wanderer.player.health = 0
    expect(runOver(wanderer)).toBe(false)
  })
})
