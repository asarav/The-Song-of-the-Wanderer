import { describe, expect, it } from 'vitest'

import { evaluateCondition, runEffects } from '../dsl'
import { createDslContent } from '../content'
import type { CharacterDef, ContentIndex, RecognitionRule } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { testContent } from '../testing'
import { isBorn } from './families'
import { recognise, validateRecognition } from './recognition'

const AMNIT = 'char.ugarit.amnit'
const FACT = 'ugarit.gate-count'

const tokenRule: RecognitionRule = {
  id: 'amnit.token',
  basis: 'token',
  via: { item: 'good.palace-seal' },
  requires: { knowsFact: FACT },
  outcome: 'recognises-name',
  effects: [{ money: 1 }],
  memory: { fact: FACT, belief: 'believed' },
}

function indexWith(
  rules: RecognitionRule[],
  extra: Record<string, CharacterDef> = {},
): ContentIndex {
  const base = testContent()
  const character = base.characters.get(AMNIT)
  if (!character) throw new Error('the test pack must keep Amnit')
  return {
    ...base,
    characters: new Map([
      ...base.characters,
      [AMNIT, { ...character, recognitionRules: rules }],
      ...Object.entries(extra),
    ]),
  }
}

function context(index: ContentIndex): KernelContext {
  const state = newGame({ seed: 'recognition', location: 'dest.ugarit', day: 30 }, index).state
  state.narrative.pending = null
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function learn(ctx: KernelContext, fact: string): void {
  ctx.state.knowledge.entries.push({
    fact,
    learnedAt: ctx.state.calendar.day,
    source: 'witnessed',
    reliability: 1,
    belief: 'believed',
  })
}

describe('recognition', () => {
  it('does not place the traveller without the basis its rule names', () => {
    const ctx = context(indexWith([tokenRule]))
    expect(recognise(ctx)).toEqual([])
    expect(ctx.state.narrative.characterStates[AMNIT]?.flags['recognised']).toBeUndefined()

    learn(ctx, FACT)
    expect(recognise(ctx)).toEqual(['amnit.token'])
    const runtime = ctx.state.narrative.characterStates[AMNIT]
    expect(runtime?.flags['recognition']).toBe('recognises-name')
    expect(runtime?.memory?.knows).toContain(FACT)
    expect(ctx.events.some((event) => event.type === 'CharacterRecognised')).toBe(true)

    // A person who has already placed the traveller keeps that placement.
    expect(recognise(ctx)).toEqual([])
  })

  it('recognises a descendant through the family story, not a face', () => {
    const descendant: CharacterDef = {
      id: 'char.cyprus.pygmalion',
      name: 'Kinyras',
      languages: ['lang.akkadian'],
      home: 'dest.cyprus',
      tier: 'local',
      roles: ['smith'],
      born: '1130-03-01',
      recognitionRules: [
        {
          id: 'descendant.family-story',
          basis: 'family-story',
          via: { fact: FACT },
          requires: {
            all: [
              { characterKnows: { character: 'char.cyprus.pygmalion', fact: FACT } },
              { knowsFact: FACT },
            ],
          },
          outcome: 'recognises-name',
        },
      ],
      provenance: { confidence: 'fictional', sources: [] },
    }
    const ctx = context(indexWith([], { [descendant.id]: descendant }))
    ctx.state.player.location = 'dest.cyprus'
    ctx.state.calendar.day = 40_000
    expect(isBorn(descendant, ctx.state.calendar.day)).toBe(true)

    learn(ctx, FACT)
    expect(recognise(ctx)).toEqual([]) // the descendant has not heard the story yet

    ctx.state.narrative.characterStates[descendant.id] = {
      status: 'alive',
      location: 'dest.cyprus',
      age: 28,
      relationships: {},
      flags: {},
      memory: { knows: [FACT], believes: { [FACT]: 'believed' } },
    }
    expect(recognise(ctx)).toEqual(['descendant.family-story'])
  })

  it('records a local name per region and on the character who uses it', () => {
    const ctx = context(indexWith([]))
    const result = runEffects(
      ctx.state,
      [{ localName: { region: 'region.levant', name: 'the tablet-carrier', character: AMNIT } }],
      ctx.content,
      ctx.rng,
    )
    expect(result.state.player.identity.localNames['region.levant']).toEqual(['the tablet-carrier'])
    expect(result.state.narrative.characterStates[AMNIT]?.nameUsedByPlayer).toEqual([
      'the tablet-carrier',
    ])

    const condition = { knownAs: { region: 'region.levant', name: 'the tablet-carrier' } }
    expect(
      evaluateCondition(condition, {
        state: result.state,
        content: createDslContent(ctx.index),
        rng: ctx.rng,
      }),
    ).toBe(true)
    expect(
      evaluateCondition(
        { knownAs: { region: 'region.levant', name: 'someone else' } },
        { state: result.state, content: createDslContent(ctx.index), rng: ctx.rng },
      ),
    ).toBe(false)
  })

  it('rejects a divine claim with no ambiguity, and a family story with no basis', () => {
    const problems = validateRecognition(
      indexWith([
        {
          id: 'amnit.divine',
          basis: 'ritual',
          outcome: 'claims-divine',
        },
        {
          id: 'amnit.story',
          basis: 'family-story',
          outcome: 'recognises-name',
        },
      ]),
    )
    expect(problems).toContain(
      'character "char.ugarit.amnit" recognition "amnit.divine" claims divinity without recording the ambiguity it rests on',
    )
    expect(problems).toContain(
      'character "char.ugarit.amnit" recognition "amnit.story" has a family-story basis but names no fact or object',
    )
  })
})
