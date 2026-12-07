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

function open(place: string, seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return runEffects(
    state,
    [{ wild: { place } }],
    createDslContent(index),
    new RngCursor(state.rng),
  ).state
}

describe('authored wild places in a run', () => {
  it('opens the forest through the wild effect and forces no conflict', () => {
    const state = open('wild.forest', 'wild-reach-1')

    expect(state.narrative.wild).toMatchObject({ place: 'wild.forest' })
    expect(state.narrative.wild?.taken).toBe(0)
    expect(state.narrative.conflict).toBeNull()
  })

  it('feeds through forage and sells through hunt, deterministically', () => {
    const opened = open('wild.forest', 'wild-reach-2')
    const beforeFood = opened.player.food
    const foraged = reduce(opened, { type: 'wildAction', action: 'forage' }, index)

    expect(foraged.rejected).toBeUndefined()
    expect(foraged.state.player.food).toBeGreaterThan(beforeFood)
    expect(foraged.state.narrative.conflict).toBeNull()

    const sold = reduce(foraged.state, { type: 'wildAction', action: 'hunt' }, index)

    expect(sold.rejected).toBeUndefined()
    expect(sold.state.player.money).toBeGreaterThan(foraged.state.player.money)

    const again = open('wild.forest', 'wild-reach-2')
    const againForaged = reduce(again, { type: 'wildAction', action: 'forage' }, index)

    expect(JSON.stringify(againForaged.state)).toBe(JSON.stringify(foraged.state))
  })

  it('gives a cave its knowledge once, and steps back out', () => {
    const opened = open('wild.cave', 'wild-reach-3')
    const before = opened.player.money
    const mined = reduce(opened, { type: 'wildAction', action: 'mine' }, index)

    expect(mined.rejected).toBeUndefined()
    expect(mined.state.player.money).toBeGreaterThan(before)
    expect(mined.state.knowledge.journalEntries).toContain('journal.slice.aim-letters')

    const left = reduce(mined.state, { type: 'leaveWild' }, index)

    expect(left.rejected).toBeUndefined()
    expect(left.state.narrative.wild).toBeNull()
  })
})
