import { describe, expect, it } from 'vitest'

import { createDslContent, type DialogueDef } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { deriveScene, openingNodes, resolveChoice, startDialogue } from '@engine/narrative/dialogue'
import { applyEvent } from '@engine/narrative/scheduler'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { loadContentIndex } from '@store/content'

/**
 * The corrected Ugarit scroll-through, played through the real engine.
 *
 * A gate can prove a shape; this proves the shape the player actually meets.
 * It uses the authored pack and the same start/resolve path as the UI.
 */

const index = loadContentIndex()

function context(flags: string[] = []): KernelContext {
  const state = createInitialState({
    seed: 'ugarit-scroll',
    location: 'dest.ugarit',
    money: 40,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownDestinations: ['dest.ugarit'],
    knownRoutes: ['route.ugarit-cyprus'],
  })
  for (const flag of flags) state.player.flags[flag] = true

  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function open(ctx: KernelContext, dialogue: string) {
  expect(startDialogue(ctx, dialogue)).toBeNull()
  const scene = deriveScene(ctx.state, ctx.index, ctx.content)
  expect(scene).not.toBeNull()
  return scene!
}

function choose(ctx: KernelContext, id: string) {
  const scene = deriveScene(ctx.state, ctx.index, ctx.content)
  const choice = scene?.choices.find((entry) => entry.id === id)
  expect(choice, id).toBeDefined()
  expect(choice?.available, id).toBe(true)
  expect(resolveChoice(ctx, choice!.index)).toBeNull()
}

describe('the corrected Ugarit scroll-through', () => {
  it('opens Kinyras on his first greeting and never on “You again”', () => {
    const ctx = context()
    const first = open(ctx, 'dlg.cyprus.kinyras.meeting')

    expect(first.node).toBe('greet')
    expect(first.node).not.toBe('again')
    expect(first.text).not.toContain('You again')

    choose(ctx, 'ugarit')
    expect(ctx.state.narrative.pending?.node).toBe('offer')
    expect(ctx.state.narrative.pending?.node).not.toBe('again')
  })

  it('offers “Any word of Sibtu?” only while she has not been met', () => {
    const before = open(context(['amnit.harbour']), 'dlg.ugarit.amnit.meeting')
    expect(before.node).toBe('again-harbour')
    expect(
      before.choices.find((choice) => choice.id === 'any-word-of-sibtu')?.available,
    ).toBe(true)

    const after = open(context(['amnit.harbour', 'sibtu.met']), 'dlg.ugarit.amnit.meeting')
    const sibtu = after.choices.find((choice) => choice.id === 'any-word-of-sibtu')
    expect(sibtu?.available).toBe(false)
    expect(sibtu?.reason).toContain('already met Sibtu')
  })

  it('stages the name in the hymn at the temple through the event pipeline', () => {
    const ctx = context()
    const mystery = index.events.get('evt.ugarit.mystery')
    expect(mystery).toBeDefined()
    expect(mystery?.place).toBe('act.ugarit.temple')
    expect(mystery?.scene).toBe('dlg.ugarit.mystery')

    const applied = applyEvent(ctx, mystery!)
    expect(applied.presented).toBe(true)
    expect(ctx.state.narrative.pending).toMatchObject({
      dialogue: 'dlg.ugarit.mystery',
      place: 'act.ugarit.temple',
    })
    expect(ctx.state.player.location).toBe('dest.ugarit')
  })

  it('drives every Ugarit all-probe node back to its hub or an ending', () => {
    const ugarit = [...index.dialogues.values()].filter(
      (dialogue) =>
        dialogue.speaker?.startsWith('char.ugarit.') ||
        dialogue.id.includes('.ugarit.'),
    )
    expect(ugarit.length).toBeGreaterThan(0)

    for (const dialogue of ugarit) {
      for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
        const probes = node.choices.filter((choice) => choice.intent === 'probe')
        if (probes.length === 0 || probes.length !== node.choices.length) continue

        const result = driveProbe(context(['amnit.harbour']), dialogue, nodeId)
        expect(result, `${dialogue.id}/${nodeId}`).toBe(node.ending === true ? 'closed' : 'hub')
      }
    }
  })

  function reachesHub(dialogue: DialogueDef, from: string): boolean {
    const hubs = new Set([dialogue.start, ...(dialogue.entries ?? []).map((entry) => entry.node)])
    const seen = new Set<string>()
    const queue = (dialogue.nodes[from]?.choices ?? [])
      .map((choice) => choice.next)
      .filter((next): next is string => typeof next === 'string')

    while (queue.length > 0) {
      const next = queue.pop()
      if (!next || seen.has(next)) continue
      if (hubs.has(next)) return true
      seen.add(next)
      for (const choice of dialogue.nodes[next]?.choices ?? []) {
        if (choice.next) queue.push(choice.next)
      }
    }

    return false
  }

  function driveProbe(
    ctx: KernelContext,
    dialogue: DialogueDef,
    startNode: string,
  ): 'hub' | 'closed' | 'blocked' | 'loop' {
    const ending = dialogue.nodes[startNode]?.ending === true
    ctx.state.narrative.pending = { kind: 'dialogue', dialogue: dialogue.id, node: startNode }
    const seen = new Set<string>()

    for (let step = 0; step < 80; step += 1) {
      const scene = deriveScene(ctx.state, ctx.index, ctx.content)
      if (!scene) return 'closed'
      if (openingNodes(dialogue).has(scene.node)) return 'hub'
      if (seen.has(scene.node)) return 'loop'
      seen.add(scene.node)

      const available = scene.choices.filter(
        (entry) => entry.available && entry.id !== 'counsel',
      )
      if (available.length === 0) return 'blocked'

      const choice = ending
        ? available[0]
        : available.find((entry) => {
            const next = dialogue.nodes[scene.node]?.choices[entry.index]?.next
            return typeof next === 'string' && reachesHub(dialogue, next)
          })
      if (!choice) return 'blocked'
      expect(resolveChoice(ctx, choice.index), `${dialogue.id}/${scene.node}`).toBeNull()
    }

    return 'loop'
  }
})
