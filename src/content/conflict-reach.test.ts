import { join } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { loadPacks } from '../../tools/content-lint'
import { createDslContent, type ContentIndex } from '@engine/content'
import { runEffects } from '@engine/dsl'
import { reduce } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'

let index: ContentIndex
beforeAll(async () => {
  const loaded = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = (await import('@engine/content')).buildContentIndex(loaded.packs).index
})

/** A real opening state, then the authored opener through the real DSL. */
function open(encounter: string, seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  const result = runEffects(
    state,
    [{ conflict: { encounter } }],
    createDslContent(index),
    new RngCursor(state.rng),
  )
  return result.state
}

function send(state: ReturnType<typeof open>, move: string) {
  return reduce(state, { type: 'conflictMove', move }, index)
}

describe('authored conflict in a run', () => {
  it('opens a hostile encounter through the DSL, then leaves by bribe', () => {
    const opened = open('conflict.road.bandits', 'reach-bribe')
    expect(opened.narrative.conflict).toMatchObject({ phase: 'parley' })
    opened.player.money = 20
    const paid = send(opened, 'bribe')
    expect(paid.rejected).toBeUndefined()
    expect(paid.state.narrative.conflict?.ended).toMatchObject({ peace: true })
    expect(paid.state.player.money).toBe(15)
    const left = reduce(paid.state, { type: 'leaveConflict' }, index)
    expect(left.state.narrative.conflict).toBeNull()
  })

  it('fights to a victory and picks up the loot through the reducer', () => {
    let won = false
    for (let n = 0; n < 30 && !won; n += 1) {
      const state = open('conflict.road.bandits', `reach-fight-${n}`)
      const first = send(state, 'fight')
      expect(first.rejected).toBeUndefined()
      let current = first.state
      for (let round = 0; round < 40; round += 1) {
        const step = send(current, 'strike')
        current = step.state
        if (step.rejected) break
        const conflict = step.state.narrative.conflict
        if (!conflict?.ended) continue
        won = true
        expect(['wounded', 'routed']).toContain(conflict.ended.kind)
        if (conflict.ended.loot) {
          const copper = step.state.player.inventory.find((line) => line.item === 'good.copper')
          expect(copper?.quantity).toBe(2)
        }
        expect(
          reduce(step.state, { type: 'leaveConflict' }, index).state.narrative.conflict,
        ).toBeNull()
        break
      }
    }
    expect(won).toBe(true)
  })

  it('opens a predator and a crossing through the same effect', () => {
    const lion = open('conflict.wild.lion', 'reach-lion')
    expect(lion.narrative.conflict?.encounter).toBe('conflict.wild.lion')
    expect(lion.narrative.conflict?.phase).toBe('parley')

    const ford = open('crossing.halys', 'reach-crossing')
    const day = ford.calendar.day
    const crossed = send(ford, 'around')
    expect(crossed.rejected).toBeUndefined()
    expect(crossed.state.calendar.day).toBe(day + 2)
  })

  it('replays the same seed and the same commands identically', () => {
    const first = open('conflict.road.bandits', 'reach-replay')
    const second = open('conflict.road.bandits', 'reach-replay')
    for (const move of ['fight', 'strike', 'strike', 'sand', 'guard', 'strike']) {
      send(first, move)
      send(second, move)
    }
    expect(first.narrative.conflict).toEqual(second.narrative.conflict)
  })
})
