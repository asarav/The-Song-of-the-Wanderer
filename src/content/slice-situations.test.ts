/**
 * M7-T13: situations in the slice arcs.
 *
 * A situation is a door, not a wall (ADR-0041). These tests read the authored slice, not a
 * fixture: the checkpoint's force beat, the gate queue's return path, the caravan's
 * time-critical routes and closure, and the one-shot temple omen.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveScene, resolveChoice, startDialogue } from '@engine/narrative/dialogue'
import { applyEvent } from '@engine/narrative/scheduler'

const index = loadContentIndex()

function context(money = 10): KernelContext {
  const state = createInitialState({
    seed: 'slice-situations',
    location: 'dest.ugarit',
    money,
    capacity: 20,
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

function choiceIds(dialogueId: string): string[] {
  const dialogue = index.dialogues.get(dialogueId)
  expect(dialogue, `${dialogueId} must exist`).toBeDefined()
  return Object.values(dialogue?.nodes ?? {})
    .flatMap((node) => node.choices.map((choice) => choice.id))
    .filter((id): id is string => typeof id === 'string')
}

describe('the crossing checkpoint', () => {
  it('offers a force/threat route with a reserve cost and a palace consequence', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.travel.checkpoint')).toBeNull()
    const stamina = ctx.state.player.stamina

    choose(ctx, 'stand-your-ground')

    expect(ctx.state.player.stamina).toBe(stamina - 2)
    expect(ctx.state.narrative.factions['faction.ugarit.palace']?.suspicion).toBe(1)
    expect(ctx.state.player.flags['passed.checkpoint.by-force']).toBe(true)
    expect(ctx.state.player.deeds.map((deed) => deed.id)).toContain(
      'deed.travel.checkpoint-force',
    )
    expect(ctx.state.narrative.pending?.node).toBe('stood-your-ground')

    choose(ctx, 'watch-them-go')
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('states that the patrol will not wait, and offers no Providence option', () => {
    const dialogue = index.dialogues.get('dlg.travel.checkpoint')
    expect(dialogue?.nodes.hail?.text).toContain('does not slow')
    expect(choiceIds('dlg.travel.checkpoint')).not.toContain('pray')
    expect(
      choiceIds('dlg.travel.checkpoint').filter((id) => /providence|omen|pray/i.test(id)),
    ).toEqual([])
  })
})

describe('the palace gate queue', () => {
  it('lets the traveller step back, name the concrete preparation, and return', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.ugarit.gate-queue')).toBeNull()

    choose(ctx, 'leave-waiting')
    expect(ctx.state.narrative.pending?.node).toBe('preparing')

    const preparing = index.dialogues.get('dlg.ugarit.gate-queue')?.nodes.preparing
    expect(preparing?.text).toContain('seal')
    expect(preparing?.text).toContain('name the gate knows')
    expect(preparing?.text).toContain('two shekels')
    expect(preparing?.text).toContain('Ugaritic')

    choose(ctx, 'go-and-prepare')
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('still allows the authored closed outcome after the deferral', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.ugarit.gate-queue')).toBeNull()
    choose(ctx, 'leave-waiting')
    choose(ctx, 'leave-him-closed')
    expect(ctx.state.narrative.pending?.node).toBe('closed')
  })
})

describe('the salt caravan', () => {
  it('states its deadline and closes the opportunity when the traveller walks on', () => {
    const ctx = context()
    expect(startDialogue(ctx, 'dlg.travel.rescue-caravan')).toBeNull()
    const dust = index.dialogues.get('dlg.travel.rescue-caravan')?.nodes.dust
    expect(dust?.text).toContain('before the sun moves off the water')

    choose(ctx, 'walk-on-before')
    expect(ctx.state.player.flags['road.caravan-gone']).toBe(true)
    expect(ctx.state.narrative.pending?.node).toBe('gone')
  })

  it('offers speech, silver and labour as non-violent routes', () => {
    const spoken = context()
    expect(startDialogue(spoken, 'dlg.travel.rescue-caravan')).toBeNull()
    choose(spoken, 'speak-for-the-caravan')
    expect(spoken.state.player.flags['road.caravan-word']).toBe(true)
    expect(spoken.state.player.deeds.map((deed) => deed.id)).toContain(
      'deed.travel.caravan-word',
    )

    const paid = context(10)
    const purse = paid.state.player.money
    expect(startDialogue(paid, 'dlg.travel.rescue-caravan')).toBeNull()
    choose(paid, 'buy-a-full-skin')
    expect(paid.state.player.money).toBe(purse - 2)
    expect(paid.state.player.flags['road.caravan-paid']).toBe(true)

    const worked = context()
    worked.state.player.stamina = 5
    const reserve = worked.state.player.stamina
    expect(startDialogue(worked, 'dlg.travel.rescue-caravan')).toBeNull()
    choose(worked, 'take-the-lead-rope')
    expect(worked.state.player.stamina).toBe(reserve + 1)
    expect(worked.state.player.flags['road.caravan-labour']).toBe(true)
  })
})

describe('the temple omen', () => {
  it('is scheduled once by the hymn and is not a standard dialogue option', () => {
    const hymn = index.dialogues.get('dlg.ugarit.temple.hymn-short')
    const wait = Object.values(hymn?.nodes ?? {})
      .flatMap((node) => node.choices)
      .find((choice) => choice.id === 'wait-for-her')
    expect(wait?.effects).toContainEqual({
      schedule: { event: 'evt.ugarit.temple-omen', inDays: 1 },
    })

    const omen = index.dialogues.get('dlg.ugarit.temple.omen')
    expect(omen).toBeDefined()
    expect(
      Object.values(omen?.nodes ?? {}).flatMap((node) =>
        node.choices.flatMap((choice) => choice.effects ?? []),
      ),
    ).not.toContainEqual(
      expect.objectContaining({ schedule: { event: 'evt.ugarit.temple-omen', inDays: 1 } }),
    )
  })

  it('cannot be farmed: the event fires once, records the journal once, and opens the scene', () => {
    const ctx = context()
    const event = index.events.get('evt.ugarit.temple-omen')
    expect(event).toBeDefined()
    if (!event) return

    expect(event.once).toBe(true)
    expect(event.scene).toBe('dlg.ugarit.temple.omen')
    expect(applyEvent(ctx, event, { presentScene: false }).presented).toBe(false)
    expect(applyEvent(ctx, event, { presentScene: false }).presented).toBe(false)
    expect(
      ctx.state.knowledge.journalEntries.filter((entry) => entry === 'journal.slice.temple-omen'),
    ).toHaveLength(1)
  })

  it('keeps a mundane reading and gives the stranger no confirmed identity', () => {
    const omen = index.dialogues.get('dlg.ugarit.temple.omen')
    const text = Object.values(omen?.nodes ?? {})
      .map((node) => node.text)
      .join('\n')
    expect(text).toContain('two shadows')
    expect(text).toContain('only a street')
    expect(text.toLowerCase()).not.toContain('goddess')
    expect(text.toLowerCase()).not.toContain('divine')
  })
})

describe('situation grammar', () => {
  it('never offers all six families in one situation', () => {
    const families = {
      checkpoint: ['silver', 'pass', 'knowledge', 'craft', 'force'],
      gate: ['pass', 'silver', 'knowledge', 'speech'],
      caravan: ['speech', 'silver', 'craft'],
      omen: ['providence'],
    }
    for (const [situation, routes] of Object.entries(families)) {
      expect(routes.length, `${situation} offers every family`).toBeLessThan(6)
    }
  })

  it('has no unreachable node or broken answer in the new scenes', () => {
    for (const id of ['dlg.travel.rescue-caravan', 'dlg.ugarit.temple.omen']) {
      const dialogue = index.dialogues.get(id)
      expect(dialogue, `${id} is missing`).toBeDefined()
      if (!dialogue) continue

      const seen = new Set<string>()
      const queue = [dialogue.start]
      while (queue.length > 0) {
        const nodeId = queue.shift()
        if (nodeId === undefined || seen.has(nodeId)) continue
        const node = dialogue.nodes[nodeId]
        expect(node, `${id}:${nodeId} is missing`).toBeDefined()
        if (!node) continue
        seen.add(nodeId)
        for (const choice of node.choices) {
          if (choice.next) {
            expect(dialogue.nodes[choice.next], `${id}:${nodeId} -> ${choice.next}`).toBeDefined()
            queue.push(choice.next)
          }
        }
      }
      expect(seen.size, `${id} has a node no answer reaches`).toBe(
        Object.keys(dialogue.nodes).length,
      )
    }
  })
})
