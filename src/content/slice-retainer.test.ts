/**
 * M7-T12b: the first retainer.
 *
 * Ilu-habdu is a named guide hired for one crossing. His wage is an ordinary promise,
 * and his one authored edge is the patrol at the rail. The test proves the refusal, the
 * three hire routes, the stated wage deadline and both settled and broken outcomes.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'

const index = loadContentIndex()

function context(input: { money?: number; customs?: boolean } = {}): KernelContext {
  const state = createInitialState({
    seed: 'slice-retainer',
    location: 'dest.ugarit',
    money: input.money ?? 10,
    capacity: 20,
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
  if (input.customs) {
    state.player.knacks.push({ id: 'knack.customs', day: 0, reason: 'A test beat' })
  }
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
  const choice = scene?.choices.find((entry) => entry.id === choiceId)
  expect(choice, `${choiceId} must be offered`).toBeDefined()
  expect(choice?.available, `${choiceId} must be available`).toBe(true)
  const choiceIndex = choice?.index ?? -1
  expect(choiceIndex).toBeGreaterThanOrEqual(0)
  expect(resolveChoice(ctx, choiceIndex)).toBeNull()
}

function promise(ctx: KernelContext) {
  return ctx.state.narrative.promises.find(
    (entry) => entry.id === 'promise.ugarit.ilu-habdu-wage',
  )
}

function offer(ctx: KernelContext): void {
  expect(startDialogue(ctx, 'dlg.ugarit.tiro.passage')).toBeNull()
  choose(ctx, 'ask-about-a-guide')
  expect(ctx.state.narrative.pending?.node).toBe('guide-offer')
}

describe('Ilu-habdu, the first retainer', () => {
  it('states why the patrol will not take the traveller’s word, and what helps', () => {
    const ctx = context()
    offer(ctx)
    const text = index.dialogues.get('dlg.ugarit.tiro.passage')?.nodes['guide-offer']?.text
    expect(text).toContain('will not take your word')
    expect(text).toContain('Two shekels')
    expect(text).toContain('favor')
    expect(text).toContain('harbor')
  })

  it('allows refusal without hiring, paying or opening a promise', () => {
    const ctx = context()
    offer(ctx)
    choose(ctx, 'guide-refuse')
    expect(ctx.state.narrative.pending).toBeNull()
    expect(ctx.state.player.flags['guide.hired']).toBeUndefined()
    expect(ctx.state.player.money).toBe(10)
    expect(promise(ctx)).toBeUndefined()
  })

  it('hires with silver now, and thanks him at the rail without a wage debt', () => {
    const ctx = context()
    offer(ctx)
    choose(ctx, 'guide-silver')
    expect(ctx.state.player.money).toBe(8)
    expect(ctx.state.player.flags['guide.hired']).toBe(true)
    expect(promise(ctx)).toBeUndefined()
    expect(ctx.state.narrative.characterStates['char.ugarit.ilu-habdu']?.location).toBe(
      'travelling',
    )
    choose(ctx, 'guide-understood')

    expect(startDialogue(ctx, 'dlg.travel.checkpoint')).toBeNull()
    choose(ctx, 'let-ilu-habdu-speak')
    expect(ctx.state.narrative.pending?.node).toBe('guide-answers')
    expect(
      deriveScene(ctx.state, index, ctx.content)?.choices.find(
        (choice) => choice.id === 'guide-thanked',
      )?.available,
    ).toBe(true)
    choose(ctx, 'guide-thanked')
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('opens a two-shekel promise and settles it before the patrol boat is out of sight', () => {
    const ctx = context()
    offer(ctx)
    choose(ctx, 'guide-promise')
    expect(ctx.state.player.flags['guide.hired']).toBe(true)
    expect(ctx.state.player.flags['guide.wage-owed']).toBe(true)
    expect(promise(ctx)).toMatchObject({ status: 'open', kind: 'debt' })
    choose(ctx, 'guide-understood')

    expect(startDialogue(ctx, 'dlg.travel.checkpoint')).toBeNull()
    choose(ctx, 'let-ilu-habdu-speak')

    const rail = index.dialogues.get('dlg.travel.checkpoint')?.nodes['guide-answers']?.text
    expect(rail).toContain('still in sight')
    expect(rail).toContain('Two shekels')

    choose(ctx, 'guide-wage-paid')
    expect(ctx.state.player.money).toBe(8)
    expect(promise(ctx)?.status).toBe('settled')
    expect(ctx.state.player.flags['guide.wage-owed']).toBe(false)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.guide-wage-paid')
  })

  it('allows the wage to fail as an authored broken promise', () => {
    const ctx = context({ money: 0 })
    offer(ctx)
    choose(ctx, 'guide-promise')
    choose(ctx, 'guide-understood')

    expect(startDialogue(ctx, 'dlg.travel.checkpoint')).toBeNull()
    choose(ctx, 'let-ilu-habdu-speak')
    choose(ctx, 'guide-wage-broken')

    expect(promise(ctx)?.status).toBe('broken')
    expect(ctx.state.player.flags['guide.wage-owed']).toBe(false)
    expect(
      ctx.state.narrative.relationships['char.ugarit.ilu-habdu']?.trust,
    ).toBe(-1)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.guide-wage-broken')
    expect(ctx.state.narrative.pending?.node).toBe('guide-unpaid')
    choose(ctx, 'guide-let-it-go')
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('can pay the wage as a favor when the traveller knows the harbor’s forms', () => {
    const ctx = context({ customs: true })
    offer(ctx)
    choose(ctx, 'guide-favor')
    expect(promise(ctx)).toMatchObject({ status: 'open', kind: 'promise' })
    expect(ctx.state.player.money).toBe(10)
    choose(ctx, 'guide-understood')

    expect(startDialogue(ctx, 'dlg.travel.checkpoint')).toBeNull()
    choose(ctx, 'let-ilu-habdu-speak')
    choose(ctx, 'guide-favor-kept')

    expect(promise(ctx)?.status).toBe('settled')
    expect(ctx.state.player.money).toBe(10)
    expect(ctx.state.player.flags['guide.wage-favor']).toBe(false)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.guide-wage-paid')
  })

  it('states the wage deadline before the traveller commits', () => {
    const ctx = context()
    offer(ctx)
    const offerText = index.dialogues.get('dlg.ugarit.tiro.passage')?.nodes['guide-offer']?.text
    expect(offerText).toContain('patrol is past')
    expect(offerText).toContain('at the rail')

    choose(ctx, 'guide-promise')
    const hired = index.dialogues.get('dlg.ugarit.tiro.passage')?.nodes['guide-hired']?.text
    expect(hired).toContain('before the boat is out of sight')
  })
})
