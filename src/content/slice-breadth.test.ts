import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { createDslContent } from '@engine/content'
import { deriveMarket } from '@engine/economy'
import type { KernelContext } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'

const index = loadContentIndex()
const dialogues = [
  'dlg.ugarit.archive.baskets',
  'dlg.ugarit.archive.lamp',
  'dlg.ugarit.temple.hymn-short',
  'dlg.cyprus.yard.pouring',
  'dlg.ugarit.market.weighing',
  'dlg.cyprus.harbour.net',
] as const

function context(
  input: { location?: string; items?: { item: string; quantity: number }[] } = {},
): KernelContext {
  const state = createInitialState({
    seed: 'slice-breadth',
    location: input.location ?? 'dest.ugarit',
    money: 10,
    capacity: 20,
    inventory: input.items ?? [],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    knownRoutes: ['route.ugarit-cyprus'],
  })
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function play(ctx: KernelContext, choices: number[]): void {
  for (const choice of choices) {
    const pending = ctx.state.narrative.pending
    expect(pending, 'a scene must still be open').not.toBeNull()
    const error = resolveChoice(ctx, choice)
    expect(error).toBeNull()
  }
}

function assertJournal(ctx: KernelContext, entry: string): void {
  expect(ctx.state.knowledge.journalEntries).toContain(entry)
}

describe('slice breadth', () => {
  it('authors one contract of every kind and schedules the merchant follow-up', () => {
    const contracts = [...index.contracts.values()]
    expect(contracts).toHaveLength(11)
    expect(new Set(contracts.map((contract) => contract.kind))).toEqual(
      new Set(['delivery', 'escort', 'find-buyer', 'letter', 'procurement']),
    )
    expect(contracts.every((contract) => contract.terms.at(-1)?.when === undefined)).toBe(true)

    const grain = index.contracts.get('contract.ugarit.grain-palace')
    expect(grain?.onAccept).toContainEqual({
      schedule: { event: 'evt.ugarit.contract-merchant-word', inDays: 2 },
    })
    expect(index.events.has('evt.ugarit.contract-merchant-word')).toBe(true)
  })

  it('closes the incense stall once the palace is watching the market', () => {
    const market = index.destinations.get('dest.ugarit')
    expect(market).toBeDefined()
    if (!market) return

    const watched = context()
    expect(
      deriveMarket(watched.state, 'dest.ugarit', index)?.offers.map((offer) => offer.item),
    ).toContain('good.incense')

    watched.state.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 1,
    }
    expect(
      deriveMarket(watched.state, 'dest.ugarit', index)?.offers.map((offer) => offer.item),
    ).not.toContain('good.incense')
  })

  it('gates the palace grain turn-in on an open contract', () => {
    const ctx = context({ items: [{ item: 'good.grain', quantity: 2 }] })
    expect(startDialogue(ctx, 'dlg.ugarit.hannu.gate')).toBeNull()

    const choice = () =>
      deriveScene(ctx.state, index, ctx.content)?.choices.find(
        (entry) => entry.id === 'i-have-two-measures',
      )
    expect(choice()?.available).toBe(false)

    ctx.state.narrative.contracts.push({
      contract: 'contract.ugarit.grain-palace',
      status: 'open',
      acceptedDay: 0,
      dueDay: 12,
      reward: 18,
    })
    expect(choice()?.available).toBe(true)

    ctx.state.narrative.contracts[0]!.status = 'completed'
    expect(choice()?.available).toBe(false)
  })

  it.each(dialogues)('has no unreachable node or broken answer in %s', (dialogueId) => {
    const dialogue = index.dialogues.get(dialogueId)
    expect(dialogue, `${dialogueId} is declared but missing`).toBeDefined()
    if (!dialogue) return

    const seen = new Set<string>()
    const queue = [dialogue.start]
    while (queue.length > 0) {
      const nodeId = queue.shift()
      if (nodeId === undefined || seen.has(nodeId)) continue
      const node = dialogue.nodes[nodeId]
      expect(node, `${dialogueId}:${nodeId} is missing`).toBeDefined()
      if (!node) continue
      seen.add(nodeId)
      expect(node.text.trim().length).toBeGreaterThan(0)
      expect(new Set(node.choices.map((choice) => choice.id)).size).toBe(node.choices.length)
      for (const choice of node.choices) {
        expect(choice.text.trim().length).toBeGreaterThan(0)
        if (choice.next) {
          expect(
            dialogue.nodes[choice.next],
            `${dialogueId}:${nodeId} -> ${choice.next}`,
          ).toBeDefined()
          queue.push(choice.next)
        }
      }
    }

    expect(seen.size, `${dialogueId} has a node no answer reaches`).toBe(
      Object.keys(dialogue.nodes).length,
    )
  })

  it('reads the archive tag, keeps the dead man’s tag, and records the day', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.ugarit.archive.baskets')).toBeNull()
    play(ctx, [0, 0, 0, 0, 0, 0])
    expect(ctx.state.narrative.pending).toBeNull()
    assertJournal(ctx, 'journal.slice.archive-baskets')
  })

  it('writes Yada’s name on the sealed archive step', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.ugarit.archive.lamp')).toBeNull()
    play(ctx, [0, 0, 0, 0])
    expect(ctx.state.narrative.pending).toBeNull()
    expect(ctx.state.player.flags['yada.archive-tag']).toBe(true)
    assertJournal(ctx, 'journal.slice.archive-lamp')
  })

  it('keeps the name in the long hymn, or cuts it in the short one', () => {
    const kept = context()
    expect(startDialogue(kept, 'dlg.ugarit.temple.hymn-short')).toBeNull()
    play(kept, [0, 0, 0, 0, 0])
    expect(kept.state.player.flags['belet.hymn-kept']).toBe(true)
    expect(kept.state.player.flags['belet.hymn-cut']).toBeUndefined()
    assertJournal(kept, 'journal.slice.hymn-kept')

    const cut = context()
    expect(startDialogue(cut, 'dlg.ugarit.temple.hymn-short')).toBeNull()
    play(cut, [0, 0, 1, 0, 0])
    expect(cut.state.player.flags['belet.hymn-cut']).toBe(true)
    assertJournal(cut, 'journal.slice.hymn-cut')
  })

  it('spends the oil, warms Ada, and puts the blade on the shelf', () => {
    const ctx = context({
      location: 'dest.cyprus',
      items: [{ item: 'good.olive-oil', quantity: 1 }],
    })
    expect(startDialogue(ctx, 'dlg.cyprus.yard.pouring')).toBeNull()
    play(ctx, [0, 0, 0, 0, 0])
    expect(ctx.state.narrative.pending).toBeNull()
    expect(
      ctx.state.player.inventory.find((stack) => stack.item === 'good.olive-oil'),
    ).toBeUndefined()
    expect(ctx.state.player.flags['ada.votive']).toBe(true)
    assertJournal(ctx, 'journal.slice.votive')
  })

  it('pays the true weight, the shaded weight, or nothing at all', () => {
    const trueCount = context()
    expect(startDialogue(trueCount, 'dlg.ugarit.market.weighing')).toBeNull()
    play(trueCount, [0, 0, 0])
    expect(trueCount.state.player.money).toBe(13)
    assertJournal(trueCount, 'journal.slice.weighing-true')

    const shaded = context()
    expect(startDialogue(shaded, 'dlg.ugarit.market.weighing')).toBeNull()
    play(shaded, [1, 0, 0])
    expect(shaded.state.player.money).toBe(15)
    assertJournal(shaded, 'journal.slice.weighing-shaded')
    expect(shaded.state.narrative.factions['faction.ugarit.merchants']?.trust ?? 0).toBeLessThan(0)

    const refused = context()
    expect(startDialogue(refused, 'dlg.ugarit.market.weighing')).toBeNull()
    play(refused, [2, 0, 0])
    expect(refused.state.player.money).toBe(10)
    assertJournal(refused, 'journal.slice.weighing-refused')
  })

  it('frees the net, warms Shipti, and records the tide', () => {
    const ctx = context({ location: 'dest.cyprus' })
    expect(startDialogue(ctx, 'dlg.cyprus.harbour.net')).toBeNull()
    play(ctx, [0, 0, 0, 0, 0])
    expect(ctx.state.narrative.pending).toBeNull()
    assertJournal(ctx, 'journal.slice.net')
  })
})
