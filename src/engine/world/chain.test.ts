import { describe, expect, it } from 'vitest'

import type { EventDef } from '../content'
import { createDslContent } from '../content'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveRumors } from './rumors'
import { applyPropagations, type PropagationContext } from './propagation'
import { fireDue, type SchedulerContext } from '../narrative'

/**
 * T10's synthetic chain: a world-tier cause reaches a region, then a place, then a
 * traveller's ear. The repo has no authored world or regional event yet, so this test
 * pack is where the shape is proved.
 */
function scenario() {
  const index = testContent()
  const seed = index.facts.get('ugarit.gate-count')
  if (!seed) throw new Error('fixture fact missing')

  const local: EventDef = {
    id: 'evt.test.chain-local',
    pack: 'pack.test',
    contentVersion: 1,
    kind: 'local',
    title: 'A cart at the gate',
    priority: 4,
    once: true,
    conditions: { all: [] },
    scope: { destinations: ['dest.ugarit'] },
    effects: [],
    provenance: { confidence: 'fictional', sources: [] },
  } as unknown as EventDef
  index.events.set(local.id, local)

  index.rumors.set('rumor.chain', {
    id: 'rumor.chain',
    pack: 'pack.test',
    contentVersion: 1,
    aboutKind: 'fact',
    about: 'ugarit.gate-count',
    variants: [
      { text: 'A carter says the gate count has changed.', distortion: 0 },
      { text: 'A carter says the gate has fallen down.', distortion: 0.6 },
    ],
    baseDelayDays: 0,
    hops: [{ destination: 'dest.cyprus', delayDays: 1 }],
    provenance: { confidence: 'fictional', sources: [] },
  })

  const state = createInitialState({ seed: 'chain-001', location: 'dest.ugarit' })
  const ctx: SchedulerContext = {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor({ ...state.rng }),
    events: [],
  }
  return { ctx: ctx as PropagationContext & SchedulerContext, index, local }
}

describe('world → regional → local → rumor', () => {
  it('carries one cause down every tier in order', () => {
    const { ctx, index, local } = scenario()

    // The world-tier event's propagation: a region phase, a local scene, a rumor.
    applyPropagations(
      ctx,
      [
        { to: 'regionPhase', region: 'region.levant', phase: 'phase.levant.height' },
        { to: 'schedule', event: local.id, inDays: 0 },
        { to: 'rumor', rumor: 'rumor.chain', destination: 'dest.cyprus' },
      ],
      'evt.world.test',
    )

    expect(ctx.state.world.phaseOverrides['region.levant']).toBe('phase.levant.height')
    expect(ctx.state.world.rumorDeliveries).toHaveLength(1)

    fireDue(ctx)
    expect(ctx.events.map((entry) => entry.type)).toContain('EventFired')
    expect(ctx.state.narrative.storyletCooldowns[local.id]).toBe(0)

    // The rumor is not knowledge until its hop lands.
    expect(ctx.state.knowledge.entries).toHaveLength(0)
    ctx.state.calendar.day = 1
    fireDue(ctx)

    const entry = ctx.state.knowledge.entries.find((candidate) => candidate.rumor === 'rumor.chain')
    expect(entry).toBeDefined()
    expect(entry?.source).toBe('rumor')
    expect(entry?.fact).toBe('ugarit.gate-count')
    expect(index.rumors.get('rumor.chain')?.variants.map((variant) => variant.text)).toContain(
      entry?.detail,
    )

    // What the player can read is the telling, with its reliability.
    const views = deriveRumors(ctx.state, index)
    expect(views).toHaveLength(1)
    expect(views[0]).toMatchObject({ id: 'rumor.chain', aboutKind: 'fact' })
  })

  it('clamps an upward or undeclared consequence instead of inventing one', () => {
    const { ctx } = scenario()
    applyPropagations(
      ctx,
      [
        { to: 'regionPhase', region: 'region.levant', phase: 'phase.ghost' },
        { to: 'rumor', rumor: 'rumor.chain', destination: 'dest.ugarit' },
      ],
      'evt.world.test',
    )

    const clamped = ctx.events.filter((entry) => entry.type === 'PropagationClamped')
    expect(clamped).toHaveLength(2)
  })
})
