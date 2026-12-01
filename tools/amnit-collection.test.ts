import { describe, expect, it } from 'vitest'

import { createDslContent } from '../src/engine/content'
import type { KernelContext } from '../src/engine/kernel'
import { reduce } from '../src/engine/kernel'
import { startDialogue } from '../src/engine/narrative'
import { RngCursor } from '../src/engine/rng'
import { deserialize, serialize } from '../src/engine/save'
import { createInitialState, type GameState } from '../src/engine/state'
import { loadContent } from './simulate'

const DIALOGUE = 'dlg.cyprus.amnit.collection'
const SAVE_AT = '1970-01-01T00:00:00.000Z'

async function context(mutate: (state: GameState) => void = () => {}): Promise<KernelContext> {
  const index = await loadContent()
  const state = createInitialState({
    seed: 'amnit-collection',
    location: 'dest.cyprus',
    day: 100,
    money: 10,
    stamina: 8,
    capacity: 20,
  })
  mutate(state)
  const ctx: KernelContext = {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
  startDialogue(ctx, DIALOGUE)
  return ctx
}

function promise(state: GameState): void {
  state.narrative.promises.push({
    id: 'promise.amnit.witness',
    character: 'char.ugarit.amnit',
    kind: 'promise',
    owedBy: 'player',
    status: 'open',
    text: 'Stand as Amnit’s witness when she collects the debt',
    openedDay: 90,
  })
}

function choose(ctx: KernelContext, node: string, choiceId: string): void {
  const result = reduce(
    ctx.state,
    { type: 'chooseChoice', choiceId, dialogue: DIALOGUE, node },
    ctx.index,
  )
  expect(result.rejected).toBeUndefined()
  ctx.state = result.state
}

describe('Amnit collection confrontation', () => {
  it('settles through the witness route and records the resolution', async () => {
    const ctx = await context(promise)
    choose(ctx, 'yard', 'stand-witness')
    choose(ctx, 'wavers', 'hold-his-eyes')
    expect(ctx.state.player.flags['amnit.ledger-collected']).toBe(true)
    expect(ctx.state.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)
    expect(ctx.state.narrative.pending).toMatchObject({ dialogue: DIALOGUE, node: 'done' })
    choose(ctx, 'done', 'let-it-close')
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('covers the balance with silver', async () => {
    let money = 0
    const ctx = await context((state) => {
      money = state.player.money
    })
    choose(ctx, 'yard', 'cover-the-balance')
    choose(ctx, 'wavers', 'take-the-lesser')
    expect(ctx.state.player.money).toBe(money - 2)
    expect(ctx.state.player.flags['amnit.collection-silver']).toBe(true)
    expect(ctx.state.player.flags['amnit.ledger-collected']).toBe(true)
  })

  it('holds the yard by force and pays for it', async () => {
    let stamina = 0
    const ctx = await context((state) => {
      stamina = state.player.stamina
    })
    choose(ctx, 'yard', 'threaten-the-yard')
    choose(ctx, 'bluff', 'hold-the-yard')
    expect(ctx.state.player.stamina).toBe(stamina - 2)
    expect(ctx.state.player.flags['amnit.collection-force']).toBe(true)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.amnit-collection-force')
  })

  it('leaves a trace and opens the return visit the next day', async () => {
    const ctx = await context()
    choose(ctx, 'yard', 'leave-the-yard')
    ctx.state.calendar.day += 1
    expect(ctx.state.player.flags['amnit.collection-deferred']).toBe(true)
    expect(ctx.state.knowledge.journalEntries).toContain(
      'journal.slice.amnit-collection-deferred',
    )
    expect(ctx.state.narrative.pending).toBeNull()

    startDialogue(ctx, DIALOGUE)
    expect(ctx.state.narrative.pending).toMatchObject({ dialogue: DIALOGUE, node: 'return' })
    expect(ctx.state.player.flags['amnit.ledger-collected']).toBeUndefined()
  })

  it('survives a save and reload between beats', async () => {
    const ctx = await context(promise)
    choose(ctx, 'yard', 'stand-witness')
    const saved = JSON.parse(JSON.stringify(serialize(ctx.state, { savedAt: SAVE_AT }))) as unknown
    const loaded = deserialize(saved)
    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    ctx.state = loaded.state
    expect(ctx.state.narrative.pending).toMatchObject({ dialogue: DIALOGUE, node: 'wavers' })
    choose(ctx, 'wavers', 'hold-his-eyes')
    expect(ctx.state.player.flags['amnit.ledger-collected']).toBe(true)
  })
})
