/**
 * The slice's recurring merchant as an authored arc (M6-T10).
 *
 * This walks the real pack, not a fixture: the opening beat waits for the traveller to
 * have met Amnit, the middle beat waits for its authored spring window, and the ending is
 * chosen by whether the witness promise is still open. Both endings are exercised.
 */

import { beforeAll, describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { ContentIndex } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { advanceDays } from '../time'
import { loadContent } from '../../../tools/simulate'
import { runDirector } from './director'

const ARC = 'arc.amnit.ledger'
const AMNIT = 'char.ugarit.amnit'

let index: ContentIndex

beforeAll(async () => {
  index = await loadContent()
  expect(index.arcs.has(ARC)).toBe(true)
})

function context(keptPromise: boolean): KernelContext {
  const state = newGame({ seed: 'amnit-arc', location: 'dest.cyprus', day: 0 }, index).state
  state.narrative.pending = null
  state.player.flags['amnit.met'] = true
  state.narrative.characterStates[AMNIT] = {
    status: 'alive',
    location: 'dest.cyprus',
    age: 'unknown',
    relationships: {},
    flags: {},
  }
  if (keptPromise) {
    state.narrative.promises.push({
      id: 'promise.amnit.witness',
      character: AMNIT,
      kind: 'promise',
      owedBy: 'player',
      text: 'Stand as Amnit’s witness when she collects the debt',
      openedDay: 0,
      status: 'open',
    })
  }
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

/** Finish whatever scene is on screen; the director is never asked to interrupt one. */
function clearScene(ctx: KernelContext): void {
  ctx.state.narrative.pending = null
}

function walk(keptPromise: boolean): string {
  const ctx = context(keptPromise)

  ctx.state = advanceDays(ctx.state, 1) // an arc opens on its day; it advances on the next
  runDirector(ctx) // the opening beat, now that the traveller has met her
  expect(ctx.state.narrative.pending?.dialogue).toBe('dlg.ugarit.amnit.meeting')
  clearScene(ctx)

  // The middle beat has an authored window; it cannot fire on the opening day.
  runDirector(ctx)
  expect(ctx.state.narrative.pending).toBeNull()

  ctx.state = advanceDays(ctx.state, 100) // 1230-01 → 1230-04, inside the window
  runDirector(ctx)
  expect(ctx.state.narrative.pending?.dialogue).toBe('dlg.cyprus.amnit')
  clearScene(ctx)

  // The collection confrontation is its own beat; it stays current until the yard resolves.
  ctx.state = advanceDays(ctx.state, 1)
  runDirector(ctx)
  expect(ctx.state.narrative.pending?.dialogue).toBe('dlg.cyprus.amnit.collection')
  clearScene(ctx)
  ctx.state.player.flags['amnit.ledger-collected'] = true

  // The collection beat carries a one-day cooldown, so the ending is offered the day after.
  ctx.state = advanceDays(ctx.state, 2)
  runDirector(ctx)
  const runtime = ctx.state.narrative.arcStates[ARC]
  expect(runtime).toBeDefined()
  return runtime?.current ?? ''
}

describe('the Amnit arc', () => {
  it('resolves when the witness promise was kept', () => {
    expect(walk(true)).toBe('settled')
  })

  it('fails when it was not', () => {
    expect(walk(false)).toBe('bad-credit')
  })
})
