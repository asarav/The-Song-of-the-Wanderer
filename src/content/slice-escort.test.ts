/**
 * The shipped escort: Sibtu, Ugarit to Cyprus.
 *
 * The engine unit tests hold the contract machinery. This walks the real pack: the offer in
 * Amnit's Ugarit dialogue, the turn-in at her Cypriot yard, the deadline and the set-down.
 * It proves the deal opens once, pays once, and puts Sibtu where the fiction says she is.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { reduce, type KernelContext } from '@engine/kernel'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const CONTRACT = 'contract.ugarit.escort-sibtu'
const SIBTU = 'char.ugarit.sibtu'

function context(input: { money?: number } = {}): KernelContext {
  const state = createInitialState({
    seed: 'slice-escort',
    location: 'dest.ugarit',
    money: input.money ?? 10,
    capacity: 20,
  })
  // The offer sits behind the harbor news, which is where Amnit first names Sibtu.
  state.player.flags['amnit.harbour'] = true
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

function offered(ctx: KernelContext): string[] {
  const scene = deriveScene(ctx.state, index, ctx.content)
  return (scene?.choices ?? []).map((choice) => {
    if (typeof choice.id !== 'string') throw new Error('a choice must carry an id')
    return choice.id
  })
}

function contract(ctx: KernelContext) {
  return ctx.state.narrative.contracts.find((entry) => entry.contract === CONTRACT)
}

function sibtu(ctx: KernelContext) {
  return ctx.state.narrative.characterStates[SIBTU]
}

/** Walk to Amnit's offer from the harbor news, with the cloth already settled. */
function openOffer(ctx: KernelContext): void {
  ctx.state.knowledge.journalEntries.push('journal.slice.sibtu-cloth-settled')
  expect(startDialogue(ctx, 'dlg.ugarit.amnit.meeting')).toBeNull()
  choose(ctx, 'any-word-of-sibtu')
  expect(ctx.state.narrative.pending?.node).toBe('sibtu')
  choose(ctx, 'ask-about-the-crossing')
  expect(ctx.state.narrative.pending?.node).toBe('escort-sibtu')
}

describe('the shipped escort', () => {
  it('offers the crossing only after Sibtu’s cloth is settled', () => {
    const closed = context()
    expect(startDialogue(closed, 'dlg.ugarit.amnit.meeting')).toBeNull()
    choose(closed, 'any-word-of-sibtu')
    expect(offered(closed)).not.toContain('ask-about-the-crossing')

    const settled = context()
    openOffer(settled)
    expect(contract(settled)).toBeUndefined()
  })

  it('writes one open deal, pays twenty and marks her travelling', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    expect(contract(ctx)).toMatchObject({
      status: 'open',
      reward: 20,
      dueDay: 8,
      penalty: 5,
    })
    expect(sibtu(ctx)?.location).toBe('travelling')
    expect(ctx.state.player.money).toBe(10)
    expect(ctx.events).toContainEqual(
      expect.objectContaining({ type: 'ContractAccepted', contract: CONTRACT, reward: 20 }),
    )
  })

  it('does not offer the crossing again once the deal exists', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    expect(startDialogue(ctx, 'dlg.ugarit.amnit.meeting')).toBeNull()
    choose(ctx, 'any-word-of-sibtu')
    expect(offered(ctx)).not.toContain('ask-about-the-crossing')
  })

  it('pays at Amnit’s Cypriot yard and puts Sibtu ashore', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    ctx.state.player.location = 'dest.cyprus'
    expect(startDialogue(ctx, 'dlg.cyprus.amnit')).toBeNull()
    expect(ctx.state.narrative.pending?.node).toBe('sibtu-ashore')
    choose(ctx, 'count-the-escort')

    expect(contract(ctx)).toMatchObject({ status: 'completed', reward: 20 })
    expect(ctx.state.player.money).toBe(30)
    expect(sibtu(ctx)?.location).toBe('dest.cyprus')
    expect(ctx.state.narrative.pending?.node).toBe('sibtu-ashore-paid')
    expect(ctx.events).toContainEqual(
      expect.objectContaining({ type: 'ContractCompleted', contract: CONTRACT, reward: 20 }),
    )

    // A second visit opens on her ordinary Cypriot scene, not on the turn-in.
    expect(startDialogue(ctx, 'dlg.cyprus.amnit')).toBeNull()
    expect(ctx.state.narrative.pending?.node).not.toBe('sibtu-ashore')
    expect(ctx.state.player.money).toBe(30)
  })

  it('brings her home and charges the forfeit when the traveller sets it down', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    const setDown = reduce(ctx.state, { type: 'abandonContract', contract: CONTRACT }, index)
    expect(setDown.rejected).toBeUndefined()
    expect(
      setDown.state.narrative.contracts.find((entry) => entry.contract === CONTRACT),
    ).toMatchObject({ status: 'abandoned', penalty: 5 })
    expect(setDown.state.player.money).toBe(5)
    expect(setDown.state.narrative.characterStates[SIBTU]?.location).toBe('dest.ugarit')
    expect(setDown.events).toContainEqual(
      expect.objectContaining({
        event: expect.objectContaining({ type: 'ContractFailed', reason: 'abandoned' }),
      }),
    )
  })

  it('brings her home and charges the forfeit once her crossing lapses', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    const late = reduce(ctx.state, { type: 'advanceTime', days: 9 }, index)
    expect(late.rejected).toBeUndefined()
    expect(
      late.state.narrative.contracts.find((entry) => entry.contract === CONTRACT),
    ).toMatchObject({ status: 'failed', penalty: 5 })
    expect(late.state.player.money).toBe(5)
    expect(late.state.narrative.characterStates[SIBTU]?.location).toBe('dest.ugarit')

    const later = reduce(late.state, { type: 'advanceTime', days: 10 }, index)
    expect(later.state.player.money).toBe(5)
    expect(later.events.filter((entry) => entry.event.type === 'ContractFailed')).toHaveLength(0)
  })

  it('does not offer the turn-in after the deal has failed', () => {
    const ctx = context()
    openOffer(ctx)
    choose(ctx, 'take-the-escort')

    const late = reduce(ctx.state, { type: 'advanceTime', days: 9 }, index)
    const after = {
      ...ctx,
      state: { ...late.state, player: { ...late.state.player, location: 'dest.cyprus' } },
    }
    expect(startDialogue(after, 'dlg.cyprus.amnit')).toBeNull()
    expect(after.state.narrative.pending?.node).not.toBe('sibtu-ashore')
  })
})
