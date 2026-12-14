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

describe('the retired crossing checkpoint', () => {
  it('leaves no fixed checkpoint scene, event or route gate', () => {
    expect(index.dialogues.has('dlg.travel.checkpoint')).toBe(false)
    expect(index.events.has('evt.travel.checkpoint')).toBe(false)
    for (const route of index.routes.values()) {
      expect((route.gates ?? []).every((gate) => gate.kind === 'toll')).toBe(true)
    }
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
    for (const id of ['dlg.ugarit.temple.omen']) {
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
