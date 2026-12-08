import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { ContentIndex } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { regardBand } from '../state'
import { testContent } from '../testing'
import { expirePromises } from './promises'

const CREDITOR = 'char.ugarit.amnit'
const FACT = 'ugarit.gate-count'

/** The test pack plus one authored betrayal rule on the creditor. */
function betrayingIndex(): ContentIndex {
  const base = testContent()
  const creditor = base.characters.get(CREDITOR)
  if (!creditor) throw new Error('the test pack must keep Amnit')
  return {
    ...base,
    characters: new Map([
      ...base.characters,
      [
        CREDITOR,
        {
          ...creditor,
          reactionRules: [
            {
              id: 'amnit.betrayal',
              trigger: 'promise-broken',
              response: 'refuse',
              effects: [
                {
                  relationship: { character: CREDITOR, dimension: 'trust', delta: -6 },
                },
              ],
              memory: { fact: FACT, belief: 'disbelieved' },
            },
          ],
        },
      ],
    ]),
  }
}

function context(index: ContentIndex, day = 10): KernelContext {
  const state = newGame({ seed: 'promises', location: 'dest.ugarit', day }, index).state
  // The opening arrival scene has been dismissed; the day is what matters here.
  state.narrative.pending = null
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function promise(id: string, dueDay: number | undefined) {
  return {
    id,
    character: CREDITOR,
    kind: 'debt' as const,
    owedBy: 'player' as const,
    text: 'Five shekels, by the new moon.',
    openedDay: 90,
    ...(dueDay === undefined ? {} : { dueDay }),
    status: 'open' as const,
  }
}

describe('obligation expiry', () => {
  it('breaks an open promise the day after it falls due', () => {
    const ctx = context(testContent())
    ctx.state.narrative.promises.push(promise('promise.late', 8))
    const broken = expirePromises(ctx)
    expect(broken).toBe(1)
    expect(ctx.state.narrative.promises[0]).toMatchObject({ status: 'broken', closedDay: 10 })
    expect(ctx.events).toEqual([
      { type: 'PromiseExpired', id: 'promise.late', character: CREDITOR, dueDay: 8 },
    ])
  })

  it('leaves the band untouched when nobody authored a betrayal answer', () => {
    const index = testContent()
    const ctx = context(index)
    ctx.state.narrative.relationships[CREDITOR] = {
      trust: 5,
      affection: 0,
      obligation: 0,
      respect: 0,
      fear: 0,
    }
    ctx.state.narrative.promises.push(promise('promise.late', 8))
    expirePromises(ctx)
    expect(regardBand(ctx.state.narrative.relationships[CREDITOR]!)).toBe('warm')
    expect(ctx.events.map((event) => event.type)).toEqual(['PromiseExpired'])
  })

  it('walks a kept promise from made to broken to its aftermath', () => {
    const index = betrayingIndex()
    const ctx = context(index)
    ctx.state.narrative.relationships[CREDITOR] = {
      trust: 5,
      affection: 0,
      obligation: 0,
      respect: 0,
      fear: 0,
    }
    ctx.state.narrative.promises.push(promise('promise.shipti.brother', 20))

    // Made: the promise is open and the band the player reads is warm.
    expect(ctx.state.narrative.promises[0]?.status).toBe('open')
    expect(regardBand(ctx.state.narrative.relationships[CREDITOR]!)).toBe('warm')
    expect(expirePromises(ctx)).toBe(0)

    // Broken: the day passes, the promise is recorded broken, and the authored answer
    // moves trust far enough that the player reads a different band.
    ctx.state.calendar.day = 21
    expect(expirePromises(ctx)).toBe(1)
    const relationship = ctx.state.narrative.relationships[CREDITOR]!
    expect(relationship.trust).toBe(-1)
    expect(regardBand(relationship)).toBe('wary')

    // Aftermath: the reaction is on record, the creditor remembers what she decided,
    // and a second pass does not break her answer again.
    expect(ctx.events.map((event) => event.type)).toEqual([
      'PromiseExpired',
      'RelationshipChanged',
      'RegardChanged',
      'CharacterReacted',
    ])
    expect(ctx.events.find((event) => event.type === 'CharacterReacted')).toMatchObject({
      type: 'CharacterReacted',
      character: CREDITOR,
      response: 'refuse',
    })
    expect(ctx.state.narrative.characterStates[CREDITOR]?.memory?.believes[FACT]).toBe(
      'disbelieved',
    )
    ctx.state.calendar.day = 22
    expect(expirePromises(ctx)).toBe(0)
    expect(relationship.trust).toBe(-1)
  })

  it('breaks an open promise at its authored point, before the due day', () => {
    const ctx = context(testContent())
    ctx.state.narrative.promises.push({ ...promise('promise.point', 30), pointOfNoReturnDay: 11 })
    ctx.state.calendar.day = 12

    expect(expirePromises(ctx)).toBe(1)
    expect(ctx.state.narrative.promises[0]).toMatchObject({ status: 'broken', closedDay: 12 })
    expect(ctx.events).toEqual([
      {
        type: 'PromiseFailedAtPoint',
        id: 'promise.point',
        character: CREDITOR,
        pointOfNoReturnDay: 11,
      },
    ])
  })

  it('leaves an open promise alone on its point day', () => {
    const ctx = context(testContent())
    ctx.state.narrative.promises.push({ ...promise('promise.point', 30), pointOfNoReturnDay: 10 })

    expect(expirePromises(ctx)).toBe(0)
    expect(ctx.state.narrative.promises[0]?.status).toBe('open')
  })

  it('leaves a promise open on its due day', () => {
    const ctx = context(testContent())
    ctx.state.narrative.promises.push(promise('promise.today', 10))
    expect(expirePromises(ctx)).toBe(0)
    expect(ctx.state.narrative.promises[0]?.status).toBe('open')
  })

  it('never touches a promise with no due day, or one already settled', () => {
    const ctx = context(testContent())
    ctx.state.narrative.promises.push(promise('promise.open-ended', undefined))
    ctx.state.narrative.promises.push({ ...promise('promise.paid', 8), status: 'settled' })
    expect(expirePromises(ctx)).toBe(0)
    expect(ctx.state.narrative.promises.map((entry) => entry.status)).toEqual(['open', 'settled'])
  })
})
