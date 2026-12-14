import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { ContentIndex, ReactionRule } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { applyEvent } from './scheduler'
import { RngCursor } from '../rng'
import { testContent } from '../testing'
import { remember, reactionsFor, runReactions, triggerMatches } from './reactions'

const AMNIT = 'char.ugarit.amnit'
const FACT = 'ugarit.gate-count'

function indexWith(rules: ReactionRule[]): ContentIndex {
  const base = testContent()
  const character = base.characters.get(AMNIT)
  if (!character) throw new Error('the test pack must keep Amnit')
  return {
    ...base,
    characters: new Map([...base.characters, [AMNIT, { ...character, reactionRules: rules }]]),
  }
}

function context(index: ContentIndex, trust: number): KernelContext {
  const state = newGame({ seed: 'reactions', location: 'dest.ugarit', day: 90 }, index).state
  state.narrative.pending = null
  state.narrative.relationships[AMNIT] = { trust, affection: 0, obligation: 0, respect: 0, fear: 0 }
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

const arrivalRule = {
  id: 'amnit.arrival',
  trigger: 'player-arrives',
  conditions: { relationship: { character: AMNIT, dimension: 'trust' as const, atLeast: 3 } },
  response: 'welcome' as const,
  effects: [{ money: 2 }],
  memory: { fact: FACT, belief: 'believed' as const },
}

describe('authored reactions', () => {
  it('fires a rule whose trigger and conditions hold, and records what was seen', () => {
    const ctx = context(indexWith([arrivalRule]), 3)
    const money = ctx.state.player.money
    const fired = runReactions(ctx, { moment: 'player-arrives', character: AMNIT })

    expect(fired.map((match) => match.rule.id)).toEqual(['amnit.arrival'])
    expect(ctx.state.player.money).toBe(money + 2)
    expect(ctx.state.narrative.characterStates[AMNIT]?.memory?.knows).toContain(FACT)
    expect(ctx.state.narrative.characterStates[AMNIT]?.memory?.believes[FACT]).toBe('believed')
    expect(ctx.events.filter((event) => event.type === 'CharacterReacted')).toEqual([
      { type: 'CharacterReacted', character: AMNIT, rule: 'amnit.arrival', response: 'welcome' },
    ])
  })

  it('skips the same rule when its condition is unmet', () => {
    const ctx = context(indexWith([arrivalRule]), 0)
    const money = ctx.state.player.money
    expect(reactionsFor(ctx, { moment: 'player-arrives', character: AMNIT })).toEqual([])
    expect(runReactions(ctx, { moment: 'player-arrives', character: AMNIT })).toEqual([])
    expect(ctx.state.player.money).toBe(money)
    expect(ctx.events).toEqual([])
    expect(ctx.state.narrative.characterStates[AMNIT]?.memory).toBeUndefined()
  })

  it('matches one moment at a time and leaves other moments alone', () => {
    expect(triggerMatches(arrivalRule, { moment: 'player-arrives' })).toBe(true)
    expect(triggerMatches(arrivalRule, { moment: 'promise-broken' })).toBe(false)
    expect(
      triggerMatches(
        { ...arrivalRule, trigger: 'evt.ugarit.market-day' },
        { eventId: 'evt.ugarit.market-day' },
      ),
    ).toBe(true)
    expect(
      triggerMatches(
        { ...arrivalRule, trigger: 'evt.ugarit.market-day' },
        { factId: 'ugarit.gate-count' },
      ),
    ).toBe(false)
  })

  it('fires a rule when the event it names is applied', () => {
    const ctx = context(
      indexWith([
        {
          id: 'amnit.news',
          trigger: 'evt.fellow-traveller',
          response: 'warn',
          effects: [{ money: 1 }],
        },
      ]),
      0,
    )
    const event = ctx.index.events.get('evt.fellow-traveller')
    if (!event) throw new Error('the test pack must keep the fellow traveller')
    const money = ctx.state.player.money
    applyEvent(ctx, event, { presentScene: false })

    expect(ctx.state.player.money).toBe(money + 1)
    expect(
      ctx.events.some((entry) => entry.type === 'CharacterReacted' && entry.rule === 'amnit.news'),
    ).toBe(true)
  })

  it('answers the same moment differently as the band changes', () => {
    const rule = {
      ...arrivalRule,
      id: 'amnit.only-warm',
      conditions: { regardBand: { character: AMNIT, band: 'warm' as const } },
    }
    const warm = context(indexWith([rule]), 5)
    expect(runReactions(warm, { moment: 'player-arrives', character: AMNIT })).toHaveLength(1)

    const wary = context(indexWith([rule]), -2)
    expect(runReactions(wary, { moment: 'player-arrives', character: AMNIT })).toEqual([])
  })

  it('answers differently by belief, allegiance and fame', () => {
    const base = testContent()
    const amnit = base.characters.get(AMNIT)
    if (!amnit) throw new Error('the test pack must keep Amnit')
    const rules: ReactionRule[] = [
      {
        id: 'amnit.doubts',
        trigger: 'player-arrives',
        conditions: { characterBelieves: { character: AMNIT, fact: FACT, belief: 'doubted' } },
        response: 'warn',
      },
      {
        id: 'amnit.loyal',
        trigger: 'player-arrives',
        conditions: { allegiance: { character: AMNIT, kind: 'loyalty' } },
        response: 'report',
      },
      {
        id: 'amnit.known',
        trigger: 'player-arrives',
        conditions: { fameAtLeast: { character: AMNIT, key: 'region.levant', atLeast: 2 } },
        response: 'help',
      },
    ]
    const index: ContentIndex = {
      ...base,
      characters: new Map([
        ...base.characters,
        [
          AMNIT,
          {
            ...amnit,
            reactionRules: rules,
            allegiances: [{ kind: 'loyalty', faction: 'faction.ugarit.merchants' }],
          },
        ],
      ]),
    }

    const quiet = context(index, 0)
    expect(
      runReactions(quiet, { moment: 'player-arrives', character: AMNIT }).map((m) => m.rule.id),
    ).toEqual(['amnit.loyal'])

    const famous = context(index, 0)
    famous.state.narrative.characterStates[AMNIT] = {
      status: 'alive',
      location: 'dest.ugarit',
      age: 'unknown',
      relationships: {},
      flags: {},
      fame: { 'region.levant': 2 },
      memory: { knows: [FACT], believes: { [FACT]: 'doubted' } },
    }
    expect(
      runReactions(famous, { moment: 'player-arrives', character: AMNIT }).map((m) => m.rule.id),
    ).toEqual(['amnit.doubts', 'amnit.known', 'amnit.loyal'])
  })

  it('writes a belief without ever writing world truth', () => {
    const ctx = context(indexWith([]), 0)
    expect(remember(ctx.state, ctx.index, AMNIT, FACT, 'doubted')).toBe(true)
    expect(ctx.state.narrative.characterStates[AMNIT]?.memory?.believes[FACT]).toBe('doubted')
    expect(ctx.state.knowledge.entries.some((entry) => entry.fact === FACT)).toBe(false)
  })
})
