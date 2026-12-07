import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { runEffects } from '../engine/dsl'
import { RngCursor } from '../engine/rng'
import { bodyOf, createInitialState } from '../engine/state'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function start(seed: string) {
  const state = createInitialState({ seed, location: 'region.levant' })
  state.narrative.pending = null
  state.player.money = 50
  state.player.inventory = [{ item: 'good.sibtu-cloth', quantity: 2 }]
  state.narrative.relationships['char.ugarit.amnit'] = {
    trust: 3,
    affection: 2,
    obligation: 1,
    fear: 0,
    respect: 2,
  }
  state.player.reputation['faction.hattusa.court'] = 'trusted'
  for (const id of index.contracts.keys()) {
    const thread = [...index.collapses.values()]
      .flatMap((entry) => entry.threads)
      .find((entry) => entry.thread === id)
    state.narrative.contracts.push({
      contract: id,
      status: 'open',
      acceptedDay: 1,
      dueDay: 5,
      reward: 1,
      fate: thread?.fate,
    })
  }
  return state
}

function collapse(seed: string) {
  const state = start(seed)
  return runEffects(
    state,
    [{ collapse: { region: 'region.levant' } }],
    createDslContent(index),
    new RngCursor(state.rng),
  )
}

describe('the collapse resets the world', () => {
  it('carries the traveler and takes only the authored losses', () => {
    const before = start('collapse-reach-1')
    const honor = before.player.honor
    const health = before.player.health
    const body = bodyOf(before)

    const result = collapse('collapse-reach-1')
    const after = result.state

    expect(after.player.honor).toBe(honor)
    expect(after.player.health).toBe(health)
    expect(bodyOf(after)).toBe(body)

    expect(after.player.money).toBe(45)
    expect(after.player.inventory).toEqual([{ item: 'good.sibtu-cloth', quantity: 1 }])
    expect(after.narrative.relationships['char.ugarit.amnit']?.trust).toBe(0)
    expect(after.player.reputation['faction.hattusa.court']).toBe('unknown')
    expect(after.narrative.collapse?.lostSilver).toBe(5)
  })

  it('closes and opens authored roads, and keeps one thread, loses one, changes one', () => {
    const after = collapse('collapse-reach-2').state
    const contract = (id: string) =>
      after.narrative.contracts.find((entry) => entry.contract === id)

    expect(after.narrative.collapse?.closed).toContain('route.ugarit-cyprus')
    expect(after.narrative.collapse?.opened).toContain('route.byblos-kadesh')
    expect(after.narrative.collapse?.closed).not.toContain('route.byblos-kadesh')
    expect(after.narrative.collapse?.opened).not.toContain('route.ugarit-cyprus')

    expect(contract('contract.byblos.cedar-road')?.status).toBe('open')
    expect(contract('contract.cyprus.copper-buyer')?.status).toBe('failed')
    expect(contract('contract.rhodes.copper-knossos')?.status).toBe('open')
    expect(after.player.flags['collapse.changed:contract.rhodes.copper-knossos']).toBe(true)
    expect(contract('contract.ugarit.escort-sibtu')?.status).toBe('open')
  })

  it('emits the collapse event once and replays identically from the same seed', () => {
    const first = collapse('collapse-reach-3')
    const again = collapse('collapse-reach-3')

    expect(first.events.some((entry) => entry.type === 'CollapseCame')).toBe(true)
    expect(JSON.stringify(again.state)).toBe(JSON.stringify(first.state))
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(first.events))

    const second = runEffects(
      first.state,
      [{ collapse: { region: 'region.levant' } }],
      createDslContent(index),
      new RngCursor(first.state.rng),
    )

    expect(JSON.stringify(second.state)).toBe(JSON.stringify(first.state))
    expect(
      second.events.some(
        (entry) => entry.type === 'EffectSkipped' && entry.effect === 'collapse',
      ),
    ).toBe(true)
  })
})
