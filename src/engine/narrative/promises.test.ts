import { describe, expect, it } from 'vitest'

import type { DomainEvent } from '../kernel'
import { newGame } from '../kernel'
import { testContent } from '../testing'
import { expirePromises } from './promises'

function state(day: number) {
  const game = newGame({ seed: 'promises', location: 'dest.ugarit', day }, testContent()).state
  return game
}

function promise(id: string, dueDay: number | undefined) {
  return {
    id,
    character: 'char.ugarit.amnit',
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
    const game = state(10)
    game.narrative.promises.push(promise('promise.late', 8))
    const events: DomainEvent[] = []
    const broken = expirePromises({ state: game, events })
    expect(broken).toBe(1)
    expect(game.narrative.promises[0]).toMatchObject({ status: 'broken', closedDay: 10 })
    expect(events).toEqual([
      { type: 'PromiseExpired', id: 'promise.late', character: 'char.ugarit.amnit', dueDay: 8 },
    ])
  })

  it('leaves a promise open on its due day', () => {
    const game = state(10)
    game.narrative.promises.push(promise('promise.today', 10))
    expect(expirePromises({ state: game, events: [] })).toBe(0)
    expect(game.narrative.promises[0]?.status).toBe('open')
  })

  it('never touches a promise with no due day, or one already settled', () => {
    const game = state(10)
    game.narrative.promises.push(promise('promise.open-ended', undefined))
    game.narrative.promises.push({ ...promise('promise.paid', 8), status: 'settled' })
    expect(expirePromises({ state: game, events: [] })).toBe(0)
    expect(game.narrative.promises.map((entry) => entry.status)).toEqual(['open', 'settled'])
  })
})
