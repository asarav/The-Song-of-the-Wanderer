/**
 * Threads are given, kept and counted (R4, G1, G31).
 *
 * R4: the Act I main thread is a promise record, not a flag the card cannot count.
 * G1: an arc row appears only after a beat has been given, never because the owner is known.
 * G31: Amnit's refusal and her acceptance answer to one rule.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import type { KernelContext } from '@engine/kernel'
import { deriveScene, resolveChoice } from '@engine/narrative/dialogue'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { deriveThreads } from '@engine/views/threads'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

function context(seed = 'threads-given'): KernelContext {
  const state = createInitialState({
    seed,
    location: 'dest.ugarit',
    money: 40,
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

function open(ctx: KernelContext, dialogue: string, node: string): void {
  ctx.state.narrative.pending = { kind: 'dialogue', dialogue, node }
}

function choose(ctx: KernelContext, id: string): void {
  const scene = deriveScene(ctx.state, index, ctx.content)
  expect(scene, 'a scene must be open').not.toBeNull()
  const shown = scene?.choices.find((entry) => entry.id === id)
  expect(shown, `${id} must be shown`).toBeDefined()
  expect(shown?.available, `${id} must be available`).toBe(true)
  const pending = ctx.state.narrative.pending
  const dialogue = pending ? index.dialogues.get(pending.dialogue) : undefined
  const node = pending?.node
  const choices = dialogue && node ? (dialogue.nodes[node]?.choices ?? []) : []
  const position = choices.findIndex((entry) => entry.id === id)
  expect(position, `${id} must sit in the node`).toBeGreaterThanOrEqual(0)
  expect(resolveChoice(ctx, position)).toBeNull()
}

describe('the main thread is a promise', () => {
  it('opens on the answer that takes the bag', () => {
    const ctx = context()
    open(ctx, 'dlg.act1.dying-man', 'promise')
    choose(ctx, 'carry-it-home')
    const promise = ctx.state.narrative.promises.find((entry) => entry.id === 'promise.act1.bag')
    expect(promise, 'the bag must become a promise').toBeDefined()
    expect(promise?.status).toBe('open')
    expect(promise?.character).toBe('char.mycena.alkemene')
  })

  it('is kept at the door and counted by the Act I ledger', () => {
    const ctx = context()
    open(ctx, 'dlg.act1.dying-man', 'promise')
    choose(ctx, 'carry-it-home')
    open(ctx, 'dlg.act1.door', 'knock')
    choose(ctx, 'hold-out-the-bag')
    const promise = ctx.state.narrative.promises.find((entry) => entry.id === 'promise.act1.bag')
    expect(promise?.status).toBe('settled')
    const thread = deriveThreads(ctx.state, index).find((entry) => entry.id === 'promise.act1.bag')
    expect(thread, 'the Journal must show the main thread').toBeDefined()
    expect(thread?.state).toBe('closed')
    expect(thread?.giverName).toBe('Alkmene')
    expect(thread?.returnPlace).toBe('dest.mycena')
  })
})

describe('an arc row is given, not known', () => {
  const arc = [...index.arcs.values()].find((entry) => entry.owner === 'char.ugarit.hannu')

  function arcContext(known: boolean): KernelContext {
    if (!arc) throw new Error('no Hannu arc in content')
    const ctx = context()
    ctx.state.knowledge.characterIndex['char.ugarit.hannu'] = { name: 'Hannu', notes: [] }
    ctx.state.narrative.arcStates[arc.id] = {
      arc: arc.id,
      owner: arc.owner,
      current: arc.beats[0]?.id ?? 'start',
      flags: known ? { 'thread.known': true } : {},
      lastAdvanced: 1,
      visibility: 'offscreen',
      stranded: false,
    }
    return ctx
  }

  it('hides the row when the player only knows the owner', () => {
    const ctx = arcContext(false)
    const rows = deriveThreads(ctx.state, index).filter((entry) => entry.source === 'arc')
    expect(rows.map((entry) => entry.id)).not.toContain(arc?.id)
  })

  it('shows the row once a beat has been given', () => {
    const ctx = arcContext(true)
    const rows = deriveThreads(ctx.state, index).filter((entry) => entry.source === 'arc')
    expect(rows.map((entry) => entry.id)).toContain(arc?.id)
  })
})

describe("Amnit's measure rule", () => {
  function shareContext(grain: number): KernelContext {
    const ctx = context('amnit-measure')
    ctx.state.player.location = 'dest.ugarit'
    ctx.state.narrative.contracts.push({
      contract: 'contract.ugarit.grain-share',
      status: 'open',
      acceptedDay: 1,
      dueDay: 6,
      reward: 7,
    })
    if (grain > 0) ctx.state.player.inventory.push({ item: 'good.grain', quantity: grain })
    return ctx
  }

  it('accepts the measure the player carries with the share open', () => {
    const ctx = shareContext(2)
    open(ctx, 'dlg.ugarit.amnit.meeting', 'again')
    choose(ctx, 'i-have-the-measure')
    const record = ctx.state.narrative.contracts.find(
      (entry) => entry.contract === 'contract.ugarit.grain-share',
    )
    expect(record?.status).toBe('completed')
  })

  it('refuses with the whole rule named when there is no measure', () => {
    const ctx = shareContext(0)
    open(ctx, 'dlg.ugarit.amnit.meeting', 'again')
    const scene = deriveScene(ctx.state, index, ctx.content)
    const shown = scene?.choices.find((entry) => entry.id === 'i-have-the-measure')
    expect(shown).toBeDefined()
    expect(shown?.available).toBe(false)
    expect(shown?.reason).toBe('You need a share open and one measure of grain with you.')
  })
})
