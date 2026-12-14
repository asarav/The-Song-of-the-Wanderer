/**
 * The three land escorts: repeatable work on the coast, cedar and river roads.
 *
 * The engine holds the machinery and its unit tests hold the record rules. This walks the
 * real pack: the offer in the origin dialogue, the turn-in at the destination, the lost
 * traveller, and the job that can be signed again once its row is closed (ADR-0103).
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { reduce, type KernelContext } from '@engine/kernel'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

interface Escort {
  contract: string
  character: string
  origin: string
  destination: string
  reward: number
  dueDay: number
  penalty: number
  offerDialogue: string
  offerChoice: string
  takeChoice: string
  lostChoice: string
  turnInDialogue: string
  turnInNode: string
  turnInChoice: string
}

const ESCORTS: Escort[] = [
  {
    contract: 'contract.ugarit.escort-nebet',
    character: 'char.byblos.nebet',
    origin: 'dest.ugarit',
    destination: 'dest.byblos',
    reward: 14,
    dueDay: 9,
    penalty: 4,
    offerDialogue: 'dlg.ugarit.amnit.meeting',
    offerChoice: 'ask-about-the-coast-road',
    takeChoice: 'take-the-nebet-escort',
    lostChoice: 'take-the-lost-nebet',
    turnInDialogue: 'dlg.byblos.nebet',
    turnInNode: 'nebet-home',
    turnInChoice: 'count-the-nebet-escort',
  },
  {
    contract: 'contract.byblos.escort-teshub',
    character: 'char.kadesh.teshub-milku',
    origin: 'dest.byblos',
    destination: 'dest.kadesh',
    reward: 16,
    dueDay: 11,
    penalty: 5,
    offerDialogue: 'dlg.byblos.abiram.meet',
    offerChoice: 'ask-about-the-officer',
    takeChoice: 'take-the-teshub-escort',
    lostChoice: 'take-the-lost-officer',
    turnInDialogue: 'dlg.kadesh.teshub-milku.meet',
    turnInNode: 'teshub-home',
    turnInChoice: 'count-the-officer-escort',
  },
  {
    contract: 'contract.kadesh.escort-tiwata',
    character: 'char.carchemish.tiwata',
    origin: 'dest.kadesh',
    destination: 'dest.carchemish',
    reward: 28,
    dueDay: 30,
    penalty: 8,
    offerDialogue: 'dlg.kadesh.ahat-milku',
    offerChoice: 'ask-who-waits-by-the-ford',
    takeChoice: 'take-the-tiwata-escort',
    lostChoice: 'take-the-lost-pilot',
    turnInDialogue: 'dlg.carchemish.tiwata.landing',
    turnInNode: 'tiwata-home',
    turnInChoice: 'count-the-pilot-escort',
  },
]

function context(escort: Escort): KernelContext {
  const state = createInitialState({
    seed: 'slice-escort-land',
    location: escort.origin,
    money: 10,
    capacity: 20,
  })
  // The offer sits in Amnit's returning visit, so the clerk job opens after the first meeting.
  state.knowledge.journalEntries.push('journal.slice.amnit-met')
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function choose(ctx: KernelContext, choiceId: string): void {
  const scene = deriveScene(ctx.state, index, ctx.content)
  expect(scene, 'a scene must be open').not.toBeNull()
  const shown = scene?.choices.find((entry) => entry.id === choiceId)
  expect(shown, `${choiceId} must be offered`).toBeDefined()
  expect(shown?.available, `${choiceId} must be available`).toBe(true)
  // The scene hides an unavailable choice, so the raw node index is the one to resolve.
  const pending = ctx.state.narrative.pending
  const quest = pending ? ctx.index.dialogues.get(pending.dialogue) : undefined
  const node = pending?.node
  const choices = quest && node ? (quest.nodes[node]?.choices ?? []) : []
  const position = choices.findIndex((entry) => entry.id === choiceId)
  expect(position, `${choiceId} must sit in the node`).toBeGreaterThanOrEqual(0)
  expect(resolveChoice(ctx, position)).toBeNull()
}

function record(ctx: KernelContext, escort: Escort) {
  return ctx.state.narrative.contracts.find((entry) => entry.contract === escort.contract)
}

function traveller(ctx: KernelContext, escort: Escort) {
  return ctx.state.narrative.characterStates[escort.character]
}

/** Walk to the offer and take the job. */
function take(ctx: KernelContext, escort: Escort, choiceId = escort.takeChoice): void {
  expect(startDialogue(ctx, escort.offerDialogue)).toBeNull()
  choose(ctx, escort.offerChoice)
  expect(ctx.state.narrative.pending?.node).toMatch(/^escort-/)
  choose(ctx, choiceId)
}

describe.each(ESCORTS)('the land escort $contract', (escort) => {
  it('writes one deal with its own terms and puts the traveller on the road', () => {
    const ctx = context(escort)
    take(ctx, escort)

    expect(record(ctx, escort)).toMatchObject({
      status: 'open',
      reward: escort.reward,
      dueDay: escort.dueDay,
      penalty: escort.penalty,
    })
    expect(traveller(ctx, escort)?.location).toBe('travelling')
    expect(ctx.state.player.money).toBe(10)
  })

  it('closes the offer while the first deal is open', () => {
    const ctx = context(escort)
    take(ctx, escort)

    expect(startDialogue(ctx, escort.offerDialogue)).toBeNull()
    const scene = deriveScene(ctx.state, index, ctx.content)
    const ids = (scene?.choices ?? []).map((entry) => entry.id)
    expect(ids).not.toContain(escort.offerChoice)
    expect(
      ctx.state.narrative.contracts.filter((e) => e.contract === escort.contract),
    ).toHaveLength(1)
  })

  it('pays at the destination and puts the traveller there', () => {
    const ctx = context(escort)
    take(ctx, escort)
    ctx.state.player.location = escort.destination

    expect(startDialogue(ctx, escort.turnInDialogue)).toBeNull()
    expect(ctx.state.narrative.pending?.node).toBe(escort.turnInNode)
    choose(ctx, escort.turnInChoice)

    expect(record(ctx, escort)).toMatchObject({ status: 'completed', reward: escort.reward })
    expect(ctx.state.player.money).toBe(10 + escort.reward)
    expect(traveller(ctx, escort)?.location).toBe(escort.destination)
    expect(ctx.state.narrative.pending?.node).not.toBe(escort.turnInNode)
  })

  it('can be signed again once it is paid, with one row in the ledger', () => {
    const ctx = context(escort)
    take(ctx, escort)
    ctx.state.player.location = escort.destination
    expect(startDialogue(ctx, escort.turnInDialogue)).toBeNull()
    choose(ctx, escort.turnInChoice)

    ctx.state.player.location = escort.origin
    take(ctx, escort)
    expect(record(ctx, escort)).toMatchObject({ status: 'open', reward: escort.reward })
    expect(
      ctx.state.narrative.contracts.filter((e) => e.contract === escort.contract),
    ).toHaveLength(1)
  })

  it('leaves the traveller missing when the road takes them, and finds them again', () => {
    const ctx = context(escort)
    take(ctx, escort)

    const setDown = reduce(ctx.state, { type: 'abandonContract', contract: escort.contract }, index)
    expect(setDown.rejected).toBeUndefined()
    expect(
      setDown.state.narrative.contracts.find((entry) => entry.contract === escort.contract),
    ).toMatchObject({ status: 'abandoned', penalty: escort.penalty })
    expect(setDown.state.player.money).toBe(10 - escort.penalty)
    expect(setDown.state.narrative.characterStates[escort.character]?.status).toBe('missing')

    const after = { ...ctx, state: setDown.state }
    after.state.player.location = escort.origin
    take(after, escort, escort.lostChoice)
    expect(traveller(after, escort)).toMatchObject({ status: 'alive', location: 'travelling' })
    expect(record(after, escort)?.status).toBe('open')
  })

  it('hides the turn-in while the traveller is missing', () => {
    const ctx = context(escort)
    take(ctx, escort)
    const setDown = reduce(ctx.state, { type: 'abandonContract', contract: escort.contract }, index)

    const after = {
      ...ctx,
      state: {
        ...setDown.state,
        player: { ...setDown.state.player, location: escort.destination },
      },
    }
    expect(startDialogue(after, escort.turnInDialogue)).toBeNull()
    expect(after.state.narrative.pending?.node).not.toBe(escort.turnInNode)
  })
})
