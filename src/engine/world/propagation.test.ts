import { describe, expect, it } from 'vitest'

import type { ArcDef, ContentIndex, EventDef, FactDef, PropagationDef, RumorDef } from '../content'
import { createDslContent } from '../content'
import { reduce } from '../kernel'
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
    const definition = ripple
    const withArc = indexWith({ arcs: [definition] })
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

const control: FactDef = {
  id: 'dest.ugarit.control',
  pack: 'pack.test',
  contentVersion: 1,
  subject: 'dest.ugarit',
  predicate: 'control',
  value: 'faction.ugarit.palace',
  certainty: 'authored',
  provenance: { confidence: 'fictional', sources: [], notes: 'Propagation fixture.' },
}

const harbourRumor: RumorDef = {
  id: 'rumor.test.harbour',
  pack: 'pack.test',
  contentVersion: 1,
  aboutKind: 'event',
  about: 'evt.test.day',
  variants: [
    { text: 'They say a squall took a hull off the point.', distortion: 0.4 },
    { text: 'A hull went down off the point.', distortion: 0.1 },
  ],
  baseDelayDays: 2,
  hops: [{ destination: 'dest.cyprus', delayDays: 3 }],
  provenance: { confidence: 'fictional', sources: [], notes: 'Propagation fixture.' },
}

const ripple: ArcDef = {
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

/** The test pack with the definitions a clamp test needs injected. */
function indexWith(
  parts: { facts?: FactDef[]; rumors?: RumorDef[]; events?: EventDef[]; arcs?: ArcDef[] } = {},
): ContentIndex {
  return {
    ...index,
    facts: new Map([
      ...index.facts,
      ...(parts.facts ?? []).map((entry) => [entry.id, entry] as const),
    ]),
    rumors: new Map([
      ...index.rumors,
      ...(parts.rumors ?? []).map((entry) => [entry.id, entry] as const),
    ]),
    events: new Map([
      ...index.events,
      ...(parts.events ?? []).map((entry) => [entry.id, entry] as const),
    ]),
    arcs: new Map([
      ...index.arcs,
      ...(parts.arcs ?? []).map((entry) => [entry.id, entry] as const),
    ]),
  }
}

function contextIn(indexOverride: ContentIndex, at = state()) {
  return {
    state: at,
    index: indexOverride,
    content: createDslContent(indexOverride),
    rng: new RngCursor({ ...at.rng }),
    events: [] as DomainEvent[],
  }
}

describe('faction propagation', () => {
  it('moves a dimension and clamps at both ends of the ledger band', () => {
    const ctx = context()
    const faction = 'faction.ugarit.palace'

    applyPropagation(ctx, { to: 'faction', faction, dimension: 'trust', delta: 4 }, 'test')
    applyPropagation(ctx, { to: 'faction', faction, dimension: 'trust', delta: 4 }, 'test')
    expect(ctx.state.narrative.factions[faction]?.trust).toBe(5)
    expect(ctx.events.filter((event) => event.type === 'FactionChanged').at(-1)).toMatchObject({
      delta: 1,
      value: 5,
    })

    applyPropagation(ctx, { to: 'faction', faction, dimension: 'suspicion', delta: -9 }, 'test')
    expect(ctx.state.narrative.factions[faction]?.suspicion).toBe(-5)
  })

  it('creates the ledger row a faction starts without, seeded at zero', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      { to: 'faction', faction: 'faction.cyprus.merchants', dimension: 'favour', delta: 2 },
      'test',
    )

    expect(ctx.state.narrative.factions['faction.cyprus.merchants']).toEqual({
      trust: 0,
      favour: 2,
      obligation: 0,
      standing: 0,
      suspicion: 0,
    })
  })

  it('clamps an unknown dimension without inventing a ledger row for it', () => {
    const ctx = context()
    const reason = applyPropagation(
      ctx,
      { to: 'faction', faction: 'faction.ugarit.palace', dimension: 'piety', delta: 1 },
      'test',
    )

    expect(reason).toBe('unknown faction dimension "piety"')
    expect(ctx.state.narrative.factions['faction.ugarit.palace']).toBeUndefined()
  })
})

describe('world row propagation', () => {
  it('does not duplicate a destination state that is already held', () => {
    const ctx = context()
    ctx.state.world.destinationStates['dest.ugarit'] = ['tense']

    applyPropagation(
      ctx,
      { to: 'destinationState', destination: 'dest.ugarit', state: 'tense' },
      'test',
    )

    expect(ctx.state.world.destinationStates['dest.ugarit']).toEqual(['tense'])
  })

  it('clamps a destination state for a destination the pack does not own', () => {
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'destinationState', destination: 'dest.ghost', state: 'tense' },
        'test',
      ),
    ).toBe('unknown destination "dest.ghost"')
    expect(ctx.state.world.destinationStates['dest.ghost']).toBeUndefined()
  })

  it('records a market modifier with its multiplier and availability', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      {
        to: 'market',
        destination: 'dest.ugarit',
        good: 'good.grain',
        priceMultiplier: 1.4,
        availabilityDelta: -3,
      },
      'test',
    )

    expect(ctx.state.world.marketModifiers[0]).toMatchObject({
      destination: 'dest.ugarit',
      good: 'good.grain',
      priceMultiplier: 1.4,
      availabilityDelta: -3,
      source: 'propagation',
    })
    expect(ctx.events.at(-1)).toMatchObject({ type: 'MarketChanged', multiplier: 1.4 })
  })

  it('clamps a market change for an unknown good or destination', () => {
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'market', destination: 'dest.ugarit', good: 'good.amber', priceMultiplier: 1.2 },
        'test',
      ),
    ).toBe('unknown good "good.amber"')
    expect(
      applyPropagation(
        ctx,
        { to: 'market', destination: 'dest.ghost', good: 'good.grain', priceMultiplier: 1.2 },
        'test',
      ),
    ).toBe('unknown destination "dest.ghost"')
    expect(ctx.state.world.marketModifiers).toHaveLength(0)
  })

  it('records a migration immediately, and clamps an unknown origin', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      {
        to: 'migration',
        group: 'group.levant.herders',
        from: 'dest.ugarit',
        destination: 'dest.cyprus',
      },
      'test',
    )

    expect(ctx.state.world.migrations[0]).toMatchObject({
      group: 'group.levant.herders',
      from: 'dest.ugarit',
      to: 'dest.cyprus',
      day: ctx.state.calendar.day,
    })
    expect(ctx.events.at(-1)).toMatchObject({
      type: 'MigrationRecorded',
      group: 'group.levant.herders',
    })

    expect(
      applyPropagation(
        ctx,
        {
          to: 'migration',
          group: 'group.levant.herders',
          from: 'dest.ghost',
          destination: 'dest.cyprus',
        },
        'test',
      ),
    ).toBe('unknown origin "dest.ghost"')
    expect(ctx.state.world.migrations).toHaveLength(1)
  })

  it('stages a migration for a later day and applies it unchanged when it comes due', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      {
        to: 'migration',
        group: 'group.levant.herders',
        from: 'dest.ugarit',
        destination: 'dest.cyprus',
        afterDays: 2,
      },
      'test',
    )
    expect(ctx.state.world.pending[0]?.propagation).not.toHaveProperty('afterDays')
    expect(ctx.state.world.migrations).toHaveLength(0)

    ctx.state.calendar.day += 2
    runPendingPropagations(ctx)
    expect(ctx.state.world.migrations).toHaveLength(1)
    expect(ctx.state.world.pending).toHaveLength(0)
  })

  it('clamps a scheduled event the pack does not declare', () => {
    const ctx = context()
    expect(applyPropagation(ctx, { to: 'schedule', event: 'evt.ghost', inDays: 2 }, 'test')).toBe(
      'unknown event "evt.ghost"',
    )
    expect(ctx.state.world.scheduled).toHaveLength(0)
  })

  it('asserts a declared control fact, and clamps one the destination has not declared', () => {
    const declared = contextIn(indexWith({ facts: [control] }))
    expect(
      applyPropagation(
        declared,
        { to: 'factionControl', destination: 'dest.ugarit', faction: 'faction.ugarit.palace' },
        'test',
      ),
    ).toBeNull()
    expect(declared.state.world.facts).toEqual([
      {
        fact: 'dest.ugarit.control',
        validFrom: declared.state.calendar.day,
        source: 'propagation',
      },
    ])

    const undeclared = context()
    expect(
      applyPropagation(
        undeclared,
        { to: 'factionControl', destination: 'dest.ugarit', faction: null },
        'test',
      ),
    ).toBe('undeclared fact "dest.ugarit.control"')
    expect(undeclared.state.world.facts).toHaveLength(0)
  })

  it('clamps a phase the pack does not declare', () => {
    const ctx = context()
    expect(
      applyPropagation(
        ctx,
        { to: 'regionPhase', region: 'region.levant', phase: 'phase.ghost' },
        'test',
      ),
    ).toBe('unknown phase "phase.ghost"')
    expect(ctx.state.world.phaseOverrides['region.levant']).toBeUndefined()
  })
})

describe('rumor propagation', () => {
  it('schedules a delivery after the base delay, the hop and any authored delay', () => {
    const at = state()
    at.calendar.day = 10
    const ctx = contextIn(indexWith({ rumors: [harbourRumor] }), at)

    expect(
      applyPropagation(
        ctx,
        { to: 'rumor', rumor: 'rumor.test.harbour', destination: 'dest.cyprus', afterDays: 1 },
        'test',
      ),
    ).toBeNull()

    // 10 + 1 authored + 2 base + 3 hop. Reliability is one minus the least-distorted variant.
    expect(ctx.state.world.rumorDeliveries[0]).toEqual({
      rumor: 'rumor.test.harbour',
      destination: 'dest.cyprus',
      dueDay: 16,
      reliability: 0.9,
      source: 'test',
    })
    expect(ctx.events.at(-1)).toMatchObject({ type: 'RumorScheduled', dueDay: 16 })
  })

  it('clamps an unknown rumor and a destination the rumor has no hop to', () => {
    const ctx = contextIn(indexWith({ rumors: [harbourRumor] }))
    expect(
      applyPropagation(
        ctx,
        { to: 'rumor', rumor: 'rumor.ghost', destination: 'dest.cyprus' },
        'test',
      ),
    ).toBe('unknown rumor "rumor.ghost"')
    expect(
      applyPropagation(
        ctx,
        { to: 'rumor', rumor: 'rumor.test.harbour', destination: 'dest.ugarit' },
        'test',
      ),
    ).toBe('rumor "rumor.test.harbour" has no hop to "dest.ugarit"')
    expect(ctx.state.world.rumorDeliveries).toHaveLength(0)
  })
})

describe('journal and character propagation', () => {
  it('adds a journal entry once, and stays quiet on a second application', () => {
    const ctx = context()
    applyPropagation(ctx, { to: 'journal', entry: 'journal.test.day' }, 'test')
    applyPropagation(ctx, { to: 'journal', entry: 'journal.test.day' }, 'test')

    expect(ctx.state.knowledge.journalEntries).toEqual(['journal.test.day'])
    expect(ctx.events.filter((event) => event.type === 'JournalEntryAdded')).toHaveLength(1)
  })

  it('clamps a journal entry the pack does not declare', () => {
    const ctx = context()
    expect(applyPropagation(ctx, { to: 'journal', entry: 'journal.ghost' }, 'test')).toBe(
      'unknown journal entry "journal.ghost"',
    )
    expect(ctx.state.knowledge.journalEntries).toEqual([])
  })

  it('changes a character status and records the change', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      { to: 'characterStatus', character: 'char.ugarit.amnit', status: 'missing' },
      'test',
    )

    expect(ctx.state.narrative.characterStates['char.ugarit.amnit']?.status).toBe('missing')
    expect(ctx.events.at(-1)).toMatchObject({
      type: 'CharacterStatusChanged',
      status: 'missing',
    })
    expect(
      applyPropagation(
        ctx,
        { to: 'characterStatus', character: 'char.ghost', status: 'dead' },
        'test',
      ),
    ).toBe('unknown character "char.ghost"')
  })

  it('moves a character immediately with the destination it left in the event', () => {
    const ctx = context()
    applyPropagation(
      ctx,
      { to: 'characterMove', character: 'char.cyprus.kinyras', destination: 'dest.ugarit' },
      'test',
    )

    expect(ctx.state.narrative.characterStates['char.cyprus.kinyras']?.location).toBe('dest.ugarit')
    expect(ctx.events.at(-1)).toMatchObject({
      type: 'CharacterMoved',
      from: 'dest.cyprus',
      to: 'dest.ugarit',
    })
    expect(
      applyPropagation(
        ctx,
        { to: 'characterMove', character: 'char.cyprus.kinyras', destination: 'dest.ghost' },
        'test',
      ),
    ).toBe('unknown destination "dest.ghost"')
    expect(
      applyPropagation(
        ctx,
        { to: 'characterMove', character: 'char.ghost', destination: 'dest.ugarit' },
        'test',
      ),
    ).toBe('unknown character "char.ghost"')
  })

  it('advances an arc that is already running and clears its stranded mark', () => {
    const definition = ripple
    const second = definition.beats[1] as ArcDef['beats'][number]
    const ctx = contextIn(indexWith({ arcs: [definition] }))
    ctx.state.narrative.arcStates[definition.id] = {
      arc: definition.id,
      owner: definition.owner,
      current: definition.beats[0]?.id ?? second.id,
      flags: {},
      lastAdvanced: 0,
      visibility: 'player-present',
      stranded: true,
    }
    ctx.state.calendar.day = 4

    expect(
      applyPropagation(
        ctx,
        {
          to: 'characterArc',
          character: definition.owner,
          arc: definition.id,
          beat: second.id,
        },
        'test',
      ),
    ).toBeNull()

    expect(ctx.state.narrative.arcStates[definition.id]).toMatchObject({
      current: second.id,
      lastAdvanced: 4,
      stranded: false,
      visibility: 'player-present',
    })
  })
})

describe('every propagation names its target', () => {
  it('reads one label per kind, taken from the id the kind targets', () => {
    const labels: [PropagationDef, string][] = [
      [
        { to: 'regionPhase', region: 'region.levant', phase: 'phase.levant.height' },
        'region.levant',
      ],
      [{ to: 'destinationState', destination: 'dest.ugarit', state: 'tense' }, 'dest.ugarit'],
      [{ to: 'routeState', route: 'route.ugarit-cyprus', state: 'closed' }, 'route.ugarit-cyprus'],
      [
        { to: 'faction', faction: 'faction.ugarit.palace', dimension: 'trust', delta: 1 },
        'faction.ugarit.palace',
      ],
      [{ to: 'factionControl', destination: 'dest.ugarit', faction: null }, 'dest.ugarit'],
      [
        { to: 'characterStatus', character: 'char.ugarit.amnit', status: 'alive' },
        'char.ugarit.amnit',
      ],
      [
        { to: 'characterMove', character: 'char.ugarit.amnit', destination: 'dest.cyprus' },
        'char.ugarit.amnit',
      ],
      [
        { to: 'characterArc', character: 'char.ugarit.amnit', arc: 'arc.test', beat: 'one' },
        'char.ugarit.amnit',
      ],
      [
        { to: 'market', destination: 'dest.ugarit', good: 'good.grain', priceMultiplier: 1 },
        'dest.ugarit',
      ],
      [
        {
          to: 'migration',
          group: 'group.levant.herders',
          from: 'dest.ugarit',
          destination: 'dest.cyprus',
        },
        'dest.cyprus',
      ],
      [{ to: 'schedule', event: 'evt.test.day', inDays: 1 }, 'evt.test.day'],
      [
        { to: 'rumor', rumor: 'rumor.test.harbour', destination: 'dest.cyprus' },
        'rumor.test.harbour',
      ],
      [{ to: 'journal', entry: 'journal.test.day' }, 'journal.test.day'],
    ]

    for (const [propagation, label] of labels) {
      expect(propagationTarget(propagation)).toBe(label)
    }
  })

  it('clamps a kind outside the vocabulary instead of throwing', () => {
    const ctx = context()
    const reason = applyPropagation(ctx, { to: 'weather' } as unknown as PropagationDef, 'test')
    expect(reason).toBe('unknown propagation "weather"')
  })

  it('applies an absent list as nothing at all', () => {
    const ctx = context()
    applyPropagations(ctx, undefined, 'test')
    expect(ctx.events).toHaveLength(0)
  })
})

describe('pending propagation', () => {
  it('applies entries due the same day in source order, not insertion order', () => {
    const ctx = context()
    ctx.state.world.pending.push(
      {
        dueDay: 0,
        source: 'b.source',
        propagation: { to: 'destinationState', destination: 'dest.ugarit', state: 'late' },
      },
      {
        dueDay: 0,
        source: 'a.source',
        propagation: { to: 'destinationState', destination: 'dest.ugarit', state: 'early' },
      },
    )

    runPendingPropagations(ctx)
    expect(ctx.state.world.destinationStates['dest.ugarit']).toEqual(['early', 'late'])
    expect(ctx.state.world.pending).toHaveLength(0)
  })

  it('records a clamp when what it names has gone since it was staged', () => {
    const ctx = context()
    ctx.state.world.pending.push({
      dueDay: 0,
      source: 'evt.test.day',
      propagation: { to: 'routeState', route: 'route.ghost', state: 'closed' },
    })

    runPendingPropagations(ctx)

    expect(ctx.state.world.pending).toHaveLength(0)
    expect(ctx.events).toEqual([
      {
        type: 'PropagationClamped',
        propagation: 'routeState',
        target: 'route.ghost',
        reason: 'unknown route "route.ghost"',
        source: 'evt.test.day',
      },
    ])
  })
})

describe('propagation through the kernel', () => {
  it('moves the world when a scheduled event fires through advanceTime', () => {
    // The day event's authored guard is for the day pool; a scheduled firing must pass.
    const errand: EventDef = {
      ...(index.events.get('evt.test.day') as EventDef),
      conditions: { all: [] },
      propagation: [
        { to: 'faction', faction: 'faction.ugarit.palace', dimension: 'trust', delta: 1 },
        { to: 'characterMove', character: 'char.cyprus.kinyras', destination: 'dest.ugarit' },
        { to: 'journal', entry: 'journal.test.letter' },
        { to: 'rumor', rumor: 'rumor.test.harbour', destination: 'dest.cyprus' },
      ],
    }
    const fixture = indexWith({ events: [errand], rumors: [harbourRumor] })

    const start = state()
    start.world.scheduled.push({
      event: 'evt.test.day',
      dueDay: start.calendar.day,
      source: 'test.schedule',
    })

    const result = reduce(start, { type: 'advanceTime', days: 1 }, fixture)
    expect(result.rejected).toBeUndefined()

    expect(result.state.narrative.factions['faction.ugarit.palace']?.trust).toBe(1)
    expect(result.state.narrative.characterStates['char.cyprus.kinyras']?.location).toBe(
      'dest.ugarit',
    )
    expect(result.state.knowledge.journalEntries).toContain('journal.test.letter')
    expect(result.state.world.rumorDeliveries).toHaveLength(1)
    expect(result.state.world.rumorDeliveries[0]?.dueDay).toBe(result.state.calendar.day + 5)
    expect(result.state.world.rumorDeliveries[0]?.reliability).toBeCloseTo(0.9)
    expect(result.events.filter((entry) => entry.event.type === 'PropagationApplied')).toHaveLength(
      4,
    )
  })
})
