import { describe, expect, it } from 'vitest'

import { applyEffects, evaluateCondition } from '../dsl'
import { createDslContent } from '../content'
import type { ContentIndex, EventDef } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { testContent } from '../testing'
import { beliefOf, shareEventKnowledge, tellingOf } from './memory'
import { applyEvent } from './scheduler'
import { remember } from './reactions'

const AMNIT = 'char.ugarit.amnit'
const KINYRAS = 'char.cyprus.kinyras'
const FACT = 'ugarit.gate-count'

const sharedEvent: EventDef = {
  id: 'evt.test.shared',
  pack: 'pack.test',
  contentVersion: 1,
  kind: 'local',
  title: 'A shared omen',
  scope: { destinations: ['dest.ugarit'] },
  conditions: { all: [] },
  priority: 10,
  major: false,
  cast: [AMNIT],
  effects: [{ knowledge: { fact: FACT, source: 'witnessed' } }],
  provenance: { confidence: 'fictional', sources: [] },
}

function indexWith(event: EventDef): ContentIndex {
  const base = testContent()
  return { ...base, events: new Map([...base.events, [event.id, event]]) }
}

function context(index: ContentIndex): KernelContext {
  const state = newGame({ seed: 'memory', location: 'dest.ugarit', day: 20 }, index).state
  state.narrative.pending = null
  return { state, index, content: createDslContent(index), rng: new RngCursor(state.rng), events: [] }
}

describe('character memory', () => {
  it('writes the shared event into everyone in the cast, and nobody else', () => {
    const ctx = context(indexWith(sharedEvent))
    const written = shareEventKnowledge(ctx, sharedEvent)
    expect(written).toBe(1)
    expect(beliefOf(ctx.state, AMNIT, FACT)).toBe('believed')
    expect(beliefOf(ctx.state, KINYRAS, FACT)).toBeUndefined()

    // An applied event shares the same facts through the scheduler's path.
    const runtime = ctx.state.narrative.characterStates[AMNIT]
    runtime!.memory = { knows: [], believes: {} }
    applyEvent(ctx, sharedEvent, { presentScene: false })
    expect(beliefOf(ctx.state, AMNIT, FACT)).toBe('believed')
  })

  it('lets two people hold the same fact differently', () => {
    const ctx = context(indexWith(sharedEvent))
    remember(ctx.state, ctx.index, AMNIT, FACT, 'believed')
    remember(ctx.state, ctx.index, KINYRAS, FACT, 'disbelieved')

    const condition = (belief: 'believed' | 'disbelieved') => ({
      characterBelieves: { character: AMNIT, fact: FACT, belief },
    })
    const evalCtx = { state: ctx.state, content: ctx.content, rng: ctx.rng }
    expect(evaluateCondition(condition('believed'), evalCtx)).toBe(true)
    expect(evaluateCondition(condition('disbelieved'), evalCtx)).toBe(false)

    expect(tellingOf(ctx.state, ctx.index, AMNIT, FACT)?.belief).toBe('believed')
    expect(tellingOf(ctx.state, ctx.index, KINYRAS, FACT)?.belief).toBe('disbelieved')
    expect(tellingOf(ctx.state, ctx.index, 'char.cyprus.ada', FACT)).toBeNull()

    expect(
      evaluateCondition(
        { characterKnows: { character: AMNIT, fact: FACT } },
        evalCtx,
      ),
    ).toBe(true)
  })

  it('repeats a belief, not the world’s record, when a character tells it', () => {
    const ctx = context(indexWith(sharedEvent))
    remember(ctx.state, ctx.index, AMNIT, FACT, 'doubted')

    applyEffects([{ tell: { character: AMNIT, fact: FACT, detail: 'A porter swears it.' } }], ctx)

    const entry = ctx.state.knowledge.entries.find((record) => record.fact === FACT)
    expect(entry?.source).toBe('rumor')
    expect(entry?.belief).toBe('doubted')
    expect(entry?.detail).toBe('A porter swears it.')

    // A character who does not hold the fact cannot repeat it.
    const before = ctx.state.knowledge.entries.length
    applyEffects([{ tell: { character: KINYRAS, fact: FACT } }], ctx)
    expect(ctx.state.knowledge.entries).toHaveLength(before)
    expect(ctx.events.some((event) => event.type === 'EffectSkipped')).toBe(true)
  })
})
