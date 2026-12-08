import { describe, expect, it } from 'vitest'

import type { ArcDef, PropagationDef } from '../content'
import { createDslContent } from '../content'
import type { DomainEvent } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import {
  applyPropagation,
  applyPropagations,
  propagationTarget,
  runPendingPropagations,
} from './propagation'

const index = testContent()

function state() {
  return createInitialState({ seed: 'propagation-001', location: 'dest.ugarit' })
}

function context(at = state()) {
  return {
    state: at,
    index,
    content: createDslContent(index),
    rng: new RngCursor({ ...at.rng }),
    events: [] as DomainEvent[],
  }
}

describe('propagation kinds', () => {
  it('applies every kind that targets something the pack owns', () => {
    const ctx = context()
    const list: PropagationDef[] = [
      { to: 'regionPhase', region: 'region.levant', phase: 'phase.levant.height' },
      { to: 'destinationState', destination: 'dest.ugarit', state: 'busy', active: true },
      { to: 'routeState', route: 'route.ugarit-cyprus', state: 'risky' },
      { to: 'market', destination: 'dest.ugarit', good: 'good.grain', priceMultiplier: 1.4 },
      { to: 'schedule', event: [...index.events.keys()][0] as string, inDays: 3 },
    ]

    for (const propagation of list) {
      expect(applyPropagation(ctx, propagation, 'test'), propagation.to).toBeNull()
    }

    expect(ctx.state.world.phaseOverrides['region.levant']).toBe('phase.levant.height')
    expect(ctx.state.world.destinationStates['dest.ugarit']).toEqual(['busy'])
    expect(ctx.state.world.routeStates['route.ugarit-cyprus']).toBe('risky')
    expect(ctx.state.world.marketModifiers).toHaveLength(1)
    expect(ctx.state.world.scheduled[0]?.dueDay).toBe(3)
  })

  it('removes a state delta rather than adding a negative one', () => {
    const ctx = context()
    ctx.state.world.destinationStates['dest.ugarit'] = ['busy', 'festival']

    applyPropagation(
      ctx,
      { to: 'destinationState', destination: 'dest.ugarit', state: 'busy', active: false },
      'test',
    )

    expect(ctx.state.world.destinationStates['dest.ugarit']).toEqual(['festival'])
  })

  it('clamps a target that does not exist, with a reason', () => {
    const ctx = context()
    const reason = applyPropagation(
      ctx,
      { to: 'routeState', route: 'route.ghost', state: 'closed' },
      'test',
    )

    expect(reason).toMatch(/unknown route/)
    expect(ctx.state.world.routeStates['route.ghost']).toBeUndefined()
  })

  it('clamps a phase that belongs to another region', () => {
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'regionPhase', region: 'region.cyprus', phase: 'phase.levant.height' },
        'test',
      ),
    ).toMatch(/belongs to/)

    expect(ctx.state.world.phaseOverrides['region.cyprus']).toBeUndefined()
  })

  it('opens a declared arc at the beat a propagation names', () => {
    const definition: ArcDef = {
      id: 'arc.test',
      pack: 'pack.test',
      contentVersion: 1,
      owner: 'char.ugarit.amnit',
      title: 'The winter contract',
      premise: 'A grain contract that has to survive a bad season.',
      stakes: 'Her household name.',
      beats: [
        { id: 'opening', scene: 'dlg.test.arrival', next: 'one' },
        { id: 'one', scene: 'dlg.test.arrival' },
      ],
      resolutionStates: [{ id: 'resolved', beat: 'one', text: 'It holds.' }],
      failureStates: [{ id: 'failed', beat: 'one', text: 'It fails.' }],
      provenance: { confidence: 'fictional', sources: [], notes: 'Propagation fixture.' },
    }
    const withArc = { ...index, arcs: new Map([...index.arcs, [definition.id, definition]]) }
    const ctx = { ...context(), index: withArc }
    expect(
      applyPropagation(
        ctx,
        { to: 'characterArc', character: 'char.ugarit.amnit', arc: 'arc.test', beat: 'one' },
        'test',
      ),
    ).toBeNull()
    expect(ctx.state.narrative.arcStates['arc.test']).toMatchObject({
      owner: 'char.ugarit.amnit',
      current: 'one',
      stranded: false,
    })
    expect(ctx.events.some((event) => event.type === 'ArcAdvanced')).toBe(true)
  })

  it('still clamps an arc that names no declared beat, because that is a content bug', () => {
    // The clamp no longer means "the arc has not started" — the director and this applier
    // both open declared arcs. It survives only for a beat the pack does not define.
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'characterArc', character: 'char.ugarit.amnit', arc: 'arc.test', beat: 'one' },
        'test',
      ),
    ).toBe('arc "arc.test" has no beat "one"')
  })

  it('clamps a character journal entry, which has no reader yet', () => {
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'journal', entry: [...index.journal.keys()][0] as string, audience: 'character' },
        'test',
      ),
    ).toMatch(/no reader/)
  })

  it('records a refusal as an event instead of throwing', () => {
    const ctx = context()
    applyPropagations(ctx, [{ to: 'routeState', route: 'route.ghost', state: 'closed' }], 'test')

    expect(ctx.events.map((event) => event.type)).toEqual(['PropagationClamped'])
  })
})

describe('deferred propagation', () => {
  it('waits in the save and applies when its day comes', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      {
        to: 'characterMove',
        character: 'char.ugarit.amnit',
        destination: 'dest.cyprus',
        afterDays: 4,
      },
      'test',
    )

    const start = ctx.state.calendar.day
    expect(ctx.state.world.pending).toHaveLength(1)
    expect(ctx.state.narrative.characterStates['char.ugarit.amnit']).toBeUndefined()

    ctx.state.calendar.day = start + 3
    runPendingPropagations(ctx)
    expect(ctx.state.narrative.characterStates['char.ugarit.amnit']).toBeUndefined()

    ctx.state.calendar.day = start + 4
    runPendingPropagations(ctx)
    expect(ctx.state.world.pending).toHaveLength(0)
    expect(ctx.state.narrative.characterStates['char.ugarit.amnit']?.location).toBe('dest.cyprus')
  })
})

describe('propagation order and labels', () => {
  it('applies in authored order, breadth-first', () => {
    const ctx = context()
    applyPropagations(
      ctx,
      [
        { to: 'destinationState', destination: 'dest.ugarit', state: 'first' },
        { to: 'destinationState', destination: 'dest.ugarit', state: 'second' },
      ],
      'test',
    )

    expect(ctx.state.world.destinationStates['dest.ugarit']).toEqual(['first', 'second'])
  })

  it('names every target readably', () => {
    expect(
      propagationTarget({ to: 'routeState', route: 'route.ugarit-cyprus', state: 'closed' }),
    ).toBe('route.ugarit-cyprus')
    expect(
      propagationTarget({
        to: 'faction',
        faction: 'faction.ugarit.palace',
        dimension: 'trust',
        delta: 1,
      }),
    ).toBe('faction.ugarit.palace')
  })
})
