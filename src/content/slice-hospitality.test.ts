/**
 * M7-T08: hospitality and local law.
 *
 * Two host-household scenes and one harbour-board scene use the existing health, money,
 * relationship, obligation and promise ledgers. There is no lodging system, no law meter and
 * no punishment loop: each answer is an authored consequence that can be read and left.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import type { ContentIndex } from '@engine/content'
import { reduce } from '@engine/kernel'
import { applyEvent, isEligible } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import { createInitialState, type GameState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index: ContentIndex = loadContentIndex()

function state(): GameState {
  return createInitialState({
    seed: 'slice-hospitality',
    location: 'dest.ugarit',
    money: 20,
    health: 5,
  })
}

function present(game: GameState, eventId: string): GameState {
  game.narrative.pending = null
  const event = index.events.get(eventId)
  if (!event) throw new Error(`missing event ${eventId}`)
  applyEvent(
    {
      state: game,
      index,
      content: createDslContent(index),
      rng: new RngCursor(game.rng),
      events: [],
    },
    event,
  )
  return game
}

describe('T08 hospitality', () => {
  it('opens an ordinary obligation and a promise when a host takes the traveller in', () => {
    const game = state()
    game.player.flags['sibtu.met'] = true
    present(game, 'evt.ugarit.night-roof')

    expect(game.narrative.pending).toMatchObject({
      dialogue: 'dlg.ugarit.hospitality',
      node: 'roof',
    })
    const hosted = reduce(game, { type: 'chooseChoice', choiceId: 'accept-as-guest' }, index)

    expect(hosted.rejected).toBeUndefined()
    expect(hosted.state.narrative.obligations).toContainEqual(
      expect.objectContaining({
        id: 'obligation.sibtu.roof',
        debtor: { kind: 'character', id: 'char.ugarit.sibtu' },
        creditor: { kind: 'character', id: 'char.ugarit.amnit' },
        kind: 'favour',
        status: 'open',
      }),
    )
    expect(hosted.state.narrative.promises).toContainEqual(
      expect.objectContaining({
        id: 'promise.sibtu.roof',
        character: 'char.ugarit.sibtu',
        owedBy: 'player',
        status: 'open',
      }),
    )
    expect(hosted.state.player.health).toBe(8)
    expect(hosted.state.player.money).toBe(20)
  })

  it('lets the traveller pay for the same corner and creates no obligation', () => {
    const game = state()
    game.player.flags['sibtu.met'] = true
    present(game, 'evt.ugarit.night-roof')

    const paid = reduce(game, { type: 'chooseChoice', choiceId: 'pay-for-the-corner' }, index)
    expect(paid.rejected).toBeUndefined()
    expect(paid.state.player.money).toBe(18)
    expect(paid.state.player.health).toBe(7)
    expect(paid.state.narrative.obligations).toHaveLength(0)
    expect(paid.state.narrative.promises).toHaveLength(0)
    expect(paid.state.narrative.pending).toMatchObject({ node: 'paid' })

    const left = reduce(paid.state, { type: 'chooseChoice', choiceId: 'leave-paid' }, index)
    expect(left.state.narrative.pending).toBeNull()
  })

  it('keeps refusal a valid exit with no charge and no record', () => {
    const game = state()
    game.player.flags['sibtu.met'] = true
    present(game, 'evt.ugarit.night-roof')

    const refused = reduce(game, { type: 'chooseChoice', choiceId: 'find-another-roof' }, index)
    expect(refused.rejected).toBeUndefined()
    expect(refused.state.player.money).toBe(20)
    expect(refused.state.player.health).toBe(5)
    expect(refused.state.narrative.obligations).toHaveLength(0)
    expect(refused.state.narrative.pending).toBeNull()
  })

  it('offers the Cypriot yard the same paid and guest terms without a second ledger', () => {
    const game = state()
    game.player.location = 'dest.cyprus'
    game.knowledge.journalEntries.push('journal.slice.cyprus-arrival')
    present(game, 'evt.cyprus.night-roof')

    const hosted = reduce(game, { type: 'chooseChoice', choiceId: 'owe-the-yard-a-morning' }, index)
    expect(hosted.rejected).toBeUndefined()
    expect(hosted.state.narrative.obligations).toContainEqual(
      expect.objectContaining({
        id: 'obligation.ada.bench',
        debtor: { kind: 'character', id: 'char.cyprus.ada' },
        creditor: { kind: 'character', id: 'char.cyprus.kinyras' },
        kind: 'favour',
        status: 'open',
      }),
    )
    expect(hosted.state.player.health).toBe(8)
    expect(hosted.state.player.money).toBe(20)
  })

  it('does not pay out the same welcome twice', () => {
    const game = state()
    game.player.flags['sibtu.met'] = true
    present(game, 'evt.ugarit.night-roof')
    const hosted = reduce(game, { type: 'chooseChoice', choiceId: 'accept-as-guest' }, index)

    const again = present(hosted.state, 'evt.ugarit.night-roof')
    expect(again.narrative.pending).toBeNull()
    expect(again.narrative.obligations).toHaveLength(1)
    expect(again.player.health).toBe(8)
  })
})

describe('T08 local law', () => {
  it('does not accuse a traveller who has only just arrived', () => {
    const game = state()
    const event = index.events.get('evt.ugarit.day-law')
    if (!event) throw new Error('missing local-law event')
    const ctx = {
      state: game,
      index,
      content: createDslContent(index),
      rng: new RngCursor(game.rng),
      events: [],
    }

    game.knowledge.journalEntries.push('journal.slice.opening')
    expect(isEligible(game, event, ctx.content, ctx.rng, index)).toBe(false)

    game.knowledge.journalEntries.push('journal.slice.weighing-true')
    expect(isEligible(game, event, ctx.content, ctx.rng, index)).toBe(true)
  })

  it('takes the authored fine, records it and leaves the traveller clear to go', () => {
    const game = state()
    game.knowledge.journalEntries.push('journal.slice.weighing-true')
    present(game, 'evt.ugarit.day-law')

    const paid = reduce(game, { type: 'chooseChoice', choiceId: 'pay-the-fine' }, index)
    expect(paid.rejected).toBeUndefined()
    expect(paid.state.player.money).toBe(17)
    expect(paid.state.player.flags['law.fine-paid']).toBe(true)
    expect(paid.events.map((entry) => entry.event.type)).toContain('MoneyChanged')
  })

  it('lets a witness answer for the traveller instead of the fine', () => {
    const game = state()
    game.knowledge.journalEntries.push('journal.slice.opening')
    game.narrative.relationships['char.ugarit.amnit'] = {
      trust: 1,
      affection: 0,
      obligation: 0,
      fear: 0,
      respect: 0,
    }
    present(game, 'evt.ugarit.day-law')

    const witnessed = reduce(game, { type: 'chooseChoice', choiceId: 'call-amnit' }, index)
    expect(witnessed.rejected).toBeUndefined()
    expect(witnessed.state.player.money).toBe(20)
    expect(witnessed.state.player.flags['law.witness-spoke']).toBe(true)
    expect(witnessed.state.narrative.promises).toContainEqual(
      expect.objectContaining({ id: 'promise.law.amnit', owedBy: 'player' }),
    )
  })

  it('keeps refusal as a real exit and writes the cost on the relationship, not a meter', () => {
    const game = state()
    game.knowledge.journalEntries.push('journal.slice.weighing-true')
    present(game, 'evt.ugarit.day-law')

    const refused = reduce(game, { type: 'chooseChoice', choiceId: 'refuse-the-board' }, index)
    expect(refused.rejected).toBeUndefined()
    expect(refused.state.player.money).toBe(20)
    expect(refused.state.player.flags['law.fine-refused']).toBe(true)
    expect(refused.state.narrative.relationships['char.ugarit.hannu']?.trust).toBe(-1)
    expect(refused.state.narrative.pending).toMatchObject({ node: 'refused' })

    const left = reduce(refused.state, { type: 'chooseChoice', choiceId: 'leave-refused' }, index)
    expect(left.state.narrative.pending).toBeNull()
  })
})
