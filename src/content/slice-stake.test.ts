/**
 * M7-T12a: the first stake.
 *
 * Amnit's winter grain share is an existing-ledger delivery contract: silver, a name or a
 * reading opens it, the fifth day is the deadline, and one measure at her scale closes it.
 * The test proves the refusal, the step-back path and the three authored routes.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'

const index = loadContentIndex()

function context(
  input: {
    money?: number
    inventory?: { item: string; quantity: number }[]
    languages?: Record<string, { xp: number; tier: 'basic' }>
  } = {},
): KernelContext {
  const state = createInitialState({
    seed: 'slice-stake',
    location: 'dest.ugarit',
    money: input.money ?? 10,
    capacity: 20,
    inventory: input.inventory ?? [],
    languages: input.languages ?? {},
  })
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
  const position = scene?.choices.findIndex((entry) => entry.id === choiceId) ?? -1
  expect(position, `${choiceId} must be offered`).toBeGreaterThanOrEqual(0)
  expect(scene?.choices[position]?.available, `${choiceId} must be available`).toBe(true)
  expect(resolveChoice(ctx, position)).toBeNull()
}

function contract(ctx: KernelContext) {
  return ctx.state.narrative.contracts.find(
    (entry) => entry.contract === 'contract.ugarit.grain-share',
  )
}

function openOffer(ctx: KernelContext): void {
  expect(startDialogue(ctx, 'dlg.ugarit.amnit.meeting')).toBeNull()
  choose(ctx, 'ask-about-the-winter')
  expect(ctx.state.narrative.pending?.node).toBe('grain-share')
}

describe('the first stake', () => {
  it('states why Amnit will not write a stranger into the tally, and the deadline', () => {
    const ctx = context()
    openOffer(ctx)
    const offer = index.dialogues.get('dlg.ugarit.amnit.meeting')?.nodes['grain-share']
    expect(offer?.text).toContain('will not write a stranger')
    expect(offer?.text).toContain('three shekels')
    expect(offer?.text).toContain('name')
    expect(offer?.text).toContain('read the measure')
    expect(offer?.text).toContain('five days after you take it up')
  })

  it('allows refusal without opening a contract', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'grain-share-refuse')
    expect(ctx.state.narrative.pending).toBeNull()
    expect(contract(ctx)).toBeUndefined()
  })

  it('allows the traveller to step back, prepare, and return to the offer', () => {
    const ctx = context({ money: 0 })
    openOffer(ctx)
    choose(ctx, 'grain-share-defer')
    expect(ctx.state.narrative.pending?.node).toBe('grain-share-deferred')
    choose(ctx, 'grain-share-return')
    expect(ctx.state.narrative.pending).toBeNull()
    expect(contract(ctx)).toBeUndefined()

    const deferred = index.dialogues.get('dlg.ugarit.amnit.meeting')?.nodes['grain-share-deferred']
    expect(deferred?.text).toContain('Three shekels')
    expect(deferred?.text).toContain('five days')
    expect(deferred?.text).toContain('tally closes')

    expect(startDialogue(ctx, 'dlg.ugarit.amnit.meeting')).toBeNull()
    const scene = deriveScene(ctx.state, index, ctx.content)
    expect(scene?.choices.find((choice) => choice.id === 'ask-about-the-winter')?.available).toBe(
      true,
    )
  })

  it('takes the silver route and writes a five-day contract', () => {
    const ctx = context({ money: 10 })
    openOffer(ctx)
    choose(ctx, 'grain-share-silver')
    expect(ctx.state.player.money).toBe(7)
    expect(contract(ctx)).toMatchObject({
      status: 'open',
      reward: 7,
      dueDay: 5,
    })
    expect(ctx.state.narrative.pending?.node).toBe('grain-share-taken')
  })

  it('takes the name route without spending silver', () => {
    const ctx = context({ money: 10 })
    openOffer(ctx)
    choose(ctx, 'grain-share-name')
    expect(ctx.state.player.money).toBe(10)
    expect(contract(ctx)?.status).toBe('open')
    expect(ctx.state.narrative.relationships['char.ugarit.amnit']?.trust ?? 0).toBe(1)
  })

  it('takes the reading route only with Ugaritic, and teaches a little more', () => {
    const ctx = context({
      languages: { 'lang.ugaritic': { xp: 25, tier: 'basic' } },
    })
    openOffer(ctx)
    choose(ctx, 'grain-share-read')
    expect(contract(ctx)?.status).toBe('open')
    expect(ctx.state.player.languages['lang.ugaritic']?.xp).toBe(27)
  })

  it('closes the share with one measure and pays the return', () => {
    const ctx = context({
      money: 10,
      inventory: [{ item: 'good.grain', quantity: 1 }],
    })
    openOffer(ctx)
    choose(ctx, 'grain-share-silver')
    choose(ctx, 'grain-share-accept')

    expect(startDialogue(ctx, 'dlg.ugarit.amnit.meeting')).toBeNull()
    choose(ctx, 'i-have-the-measure')

    expect(contract(ctx)?.status).toBe('completed')
    expect(ctx.state.player.money).toBe(14)
    expect(ctx.state.player.inventory.find((stack) => stack.item === 'good.grain')).toBeUndefined()
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.grain-share-settled')
    expect(ctx.state.narrative.pending?.node).toBe('grain-share-paid')
  })

  it('has an authored, recorded failure instead of a silent deadline', () => {
    const definition = index.contracts.get('contract.ugarit.grain-share')
    expect(definition?.onFail).toContainEqual({
      journal: { entry: 'journal.slice.grain-share-late' },
    })
    expect(definition?.onFail).toContainEqual({
      relationship: {
        character: 'char.ugarit.amnit',
        dimension: 'trust',
        delta: -1,
      },
    })
  })
})
