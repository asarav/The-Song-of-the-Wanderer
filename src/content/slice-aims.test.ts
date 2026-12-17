/**
 * M7-T12c: the first aims.
 *
 * Aims are chosen in the opening and recorded as ordinary journal entries plus flags.
 * There is no aim ledger, points track, class or quest log. Tiro lets the traveller
 * revise an aim at the cost of his trust; the old journal entry stays as a past aim.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'

const index = loadContentIndex()

function context(): KernelContext {
  const state = createInitialState({
    seed: 'slice-aims',
    location: 'dest.ugarit',
    money: 10,
    capacity: 20,
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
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
  const choice = scene?.choices.find((entry) => entry.id === choiceId)
  expect(choice, `${choiceId} must be offered`).toBeDefined()
  expect(choice?.available, `${choiceId} must be available`).toBe(true)
  const choiceIndex = choice?.index ?? -1
  expect(choiceIndex).toBeGreaterThanOrEqual(0)
  expect(resolveChoice(ctx, choiceIndex)).toBeNull()
}

function atGate(ctx: KernelContext): void {
  expect(startDialogue(ctx, 'dlg.slice.opening')).toBeNull()
  choose(ctx, 'go-up-the-hill')
  expect(ctx.state.narrative.pending?.dialogue).toBe('dlg.ugarit.arrival')
  choose(ctx, 'give-your-name-and')
  expect(ctx.state.narrative.pending?.node).toBe('ledger')
}

describe('the first aims', () => {
  it('can be skipped; the gate still lets the traveller up the hill', () => {
    const ctx = context()
    atGate(ctx)
    choose(ctx, 'go-up-the-hill')
    expect(ctx.state.narrative.pending).toBeNull()
    expect(Object.keys(ctx.state.player.flags).filter((flag) => flag.startsWith('aim.'))).toEqual(
      [],
    )
    expect(ctx.state.knowledge.journalEntries).toEqual([])
  })

  it('offers the first step after Hannu’s gate, not before it', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.slice.opening')).toBeNull()
    const openingChoices = deriveScene(ctx.state, index, ctx.content)?.choices.map((c) => c.id)
    expect(openingChoices).not.toContain('name-what-i-came-for')
    choose(ctx, 'ask-the-man-with')
    expect(ctx.state.narrative.pending?.node).toBe('price')
    choose(ctx, 'go-up-the-hill')
    choose(ctx, 'give-your-name-and')
    expect(ctx.state.narrative.pending?.node).toBe('ledger')
    const gateChoices = deriveScene(ctx.state, index, ctx.content)?.choices.map((c) => c.id)
    expect(gateChoices).toEqual(
      expect.arrayContaining(['go-up-the-hill', 'first-market', 'ask-where-a-person']),
    )
    choose(ctx, 'ask-where-a-person')
    expect(ctx.state.narrative.pending?.node).toBe('work')
    const workChoices = deriveScene(ctx.state, index, ctx.content)?.choices.map((c) => c.id)
    expect(workChoices).toEqual(
      expect.arrayContaining(['first-market', 'first-archive', 'first-workshop']),
    )
  })

  it('opens the market scene and records the trading aim', () => {
    const ctx = context()
    atGate(ctx)
    choose(ctx, 'first-market')
    expect(ctx.state.player.flags['aim.crossing']).toBe(true)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.aim-crossing')
    expect(ctx.state.narrative.pending?.dialogue).toBe('dlg.ugarit.amnit.meeting')
    expect(ctx.state.player.flags['aim.letters']).toBeUndefined()
    expect(ctx.state.player.flags['aim.house']).toBeUndefined()
    expect(ctx.state.narrative).not.toHaveProperty('aims')
  })

  it('opens the archive scene for the letters aim and the workshop scene for the house aim', () => {
    const archive = context()
    atGate(archive)
    choose(archive, 'ask-where-a-person')
    choose(archive, 'first-archive')
    expect(archive.state.player.flags['aim.letters']).toBe(true)
    expect(archive.state.narrative.pending?.dialogue).toBe('dlg.ugarit.yada.lesson')
    expect(archive.state.knowledge.journalEntries).toContain('journal.slice.aim-letters')

    const workshop = context()
    atGate(workshop)
    choose(workshop, 'ask-where-a-person')
    choose(workshop, 'first-workshop')
    expect(workshop.state.player.flags['aim.house']).toBe(true)
    expect(workshop.state.narrative.pending?.dialogue).toBe('dlg.ugarit.sibtu.ask')
    expect(workshop.state.knowledge.journalEntries).toContain('journal.slice.aim-house')
  })

  it('names a next person or place in each aim entry', () => {
    const crossing = index.journal.get('journal.slice.aim-crossing')?.text
    const letters = index.journal.get('journal.slice.aim-letters')?.text
    const house = index.journal.get('journal.slice.aim-house')?.text
    expect(crossing).toContain('Amnit')
    expect(letters).toContain('Yada')
    expect(house).toContain('Amnit')
  })

  it('revises an aim at the authored cost of Tiro’s trust', () => {
    const ctx = context()
    ctx.state.player.flags['met.tiro'] = true
    ctx.state.player.flags['aim.crossing'] = true

    expect(startDialogue(ctx, 'dlg.ugarit.tiro.passage')).toBeNull()
    expect(ctx.state.narrative.pending?.node).toBe('again')
    choose(ctx, 'change-what-im-after')
    expect(ctx.state.narrative.pending?.node).toBe('aim-revise')

    const scene = deriveScene(ctx.state, index, ctx.content)
    expect(scene?.choices.find((choice) => choice.id === 'aim-revise-crossing')?.available).toBe(
      false,
    )
    choose(ctx, 'aim-revise-letters')

    expect(ctx.state.player.flags['aim.crossing']).toBe(false)
    expect(ctx.state.player.flags['aim.letters']).toBe(true)
    expect(ctx.state.player.flags['aim.house']).toBe(false)
    expect(ctx.state.knowledge.journalEntries).toContain('journal.slice.aim-letters')
    expect(ctx.state.narrative.relationships['char.ugarit.tiro']?.trust).toBe(-1)
  })

  it('lets the traveller leave the revision without paying or changing anything', () => {
    const ctx = context()
    ctx.state.player.flags['met.tiro'] = true
    ctx.state.player.flags['aim.crossing'] = true

    expect(startDialogue(ctx, 'dlg.ugarit.tiro.passage')).toBeNull()
    choose(ctx, 'change-what-im-after')
    choose(ctx, 'aim-revise-keep')

    expect(ctx.state.narrative.pending).toBeNull()
    expect(ctx.state.player.flags['aim.crossing']).toBe(true)
    expect(ctx.state.narrative.relationships['char.ugarit.tiro']?.trust ?? 0).toBe(0)
    expect(ctx.state.knowledge.journalEntries).toEqual([])
  })
})
