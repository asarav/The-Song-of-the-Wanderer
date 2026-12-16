import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import {
  applyEvent,
  dueScheduled,
  fireDue,
  isEligible,
  selectEncounter,
  type SchedulerContext,
} from './scheduler'

const index = testContent()
const [firstId, secondId] = [...index.events.keys()]

function state() {
  const at = createInitialState({ seed: 'scheduler-001', location: 'dest.ugarit' })
  return at
}

function context(at = state()): SchedulerContext {
  return {
    state: at,
    index,
    content: createDslContent(index),
    rng: new RngCursor({ ...at.rng }),
    events: [],
  }
}

function withPriority(id: string, priority: number): void {
  const event = index.events.get(id)
  if (!event) throw new Error(`fixture event ${id} missing`)
  index.events.set(id, { ...event, priority })
}

describe('due order', () => {
  it('fires the earliest day first, then the higher authored priority, then the id', () => {
    if (!firstId || !secondId) throw new Error('fixture events missing')
    withPriority(firstId, 0)
    withPriority(secondId, 8)

    const at = state()
    at.world.scheduled.push(
      { event: firstId, dueDay: 0, source: 'test' },
      { event: secondId, dueDay: 0, source: 'test' },
    )

    expect(dueScheduled(at, index).map((entry) => entry.event)).toEqual([secondId, firstId])
  })

  it('breaks a tie by id, so a reload cannot reorder the queue', () => {
    if (!firstId || !secondId) throw new Error('fixture events missing')
    withPriority(firstId, 3)
    withPriority(secondId, 3)

    const at = state()
    at.calendar.day = 2
    at.world.scheduled.push(
      { event: secondId, dueDay: 2, source: 'test' },
      { event: firstId, dueDay: 2, source: 'test' },
    )

    expect(dueScheduled(at, index).map((entry) => entry.event)).toEqual(
      [firstId, secondId].sort((a, b) => a.localeCompare(b)),
    )
  })
})

describe('selectEncounter', () => {
  it('does not let a large low-priority pool drown a higher-priority scene', () => {
    if (!firstId || !secondId) throw new Error('fixture events missing')
    withPriority(firstId, 0)
    withPriority(secondId, 9)

    const ctx = context()
    const picked = selectEncounter(ctx, [
      { event: firstId, weight: 100 },
      { event: secondId, weight: 1 },
    ])
    expect(picked?.id).toBe(secondId)
  })

  it('never picks a major event from a random pool', () => {
    if (!firstId) throw new Error('fixture event missing')
    const event = index.events.get(firstId)
    if (!event) throw new Error('fixture event missing')
    index.events.set(firstId, { ...event, major: true })

    expect(selectEncounter(context(), [{ event: firstId, weight: 1 }])).toBeNull()
    index.events.set(firstId, event)
  })

  it('refuses an event outside its authored date range', () => {
    if (!firstId) throw new Error('fixture event missing')
    const event = index.events.get(firstId)
    if (!event) throw new Error('fixture event missing')
    index.events.set(firstId, { ...event, dateRange: { from: '1250-01-01', to: '1240-01-01' } })

    const ctx = context()
    const dated = ctx.index.events.get(firstId)
    if (!dated) throw new Error('fixture event missing')
    expect(isEligible(ctx.state, dated, ctx.content, ctx.rng, ctx.index)).toBe(false)
    index.events.set(firstId, event)
  })
})

describe('applying an event', () => {
  it('opens the authored scene node, not the dialogue start', () => {
    const event = index.events.get('evt.test.arrival')
    if (!event) throw new Error('fixture event missing')
    const ctx = context()

    expect(applyEvent(ctx, { ...event, sceneNode: 'after' }).presented).toBe(true)
    expect(ctx.state.narrative.pending?.node).toBe('after')
    expect(ctx.events).toContainEqual({
      type: 'DialoguePresented',
      dialogue: 'dlg.test.arrival',
      node: 'after',
    })
  })

  it('honours `once`, even when a stale schedule still names it', () => {
    if (!firstId) throw new Error('fixture event missing')
    const event = index.events.get(firstId)
    if (!event) throw new Error('fixture event missing')
    const once = { ...event, once: true }
    const ctx = context()

    applyEvent(ctx, once)
    expect(applyEvent(ctx, once).presented).toBe(false)
    expect(applyEvent(ctx, once).presented).toBe(false)
    expect(ctx.events.some((entry) => entry.type === 'EffectSkipped')).toBe(true)
  })
})

describe('a scene queues behind the open one', () => {
  it('holds a due scene until the scene in front of the player closes', () => {
    const base = index.events.get('evt.test.arrival')
    if (!base?.scene) throw new Error('fixture arrival missing')
    const id = 'evt.test.queued-scene'
    index.events.set(id, {
      ...base,
      id,
      once: false,
      priority: 5,
      place: 'anywhere',
      conditions: { all: [] },
      effects: [],
    })
    const at = state()
    const other = index.dialogues.get('dlg.test.fellow-traveller')
    if (!other) throw new Error('fixture dialogue missing')
    at.narrative.pending = { kind: 'dialogue', dialogue: other.id, node: other.start }
    const ctx = context(at)
    const event = index.events.get(id)
    if (!event) throw new Error('queued event missing')
    // An already queued copy for a later day must not stop the due day being queued now.
    at.world.scheduled.push({ event: id, dueDay: 1, source: 'test' })

    expect(applyEvent(ctx, event)).toEqual({ presented: false })
    expect(at.narrative.pending.dialogue).toBe(other.id)
    expect(at.world.scheduled).toContainEqual({ event: id, dueDay: 0, source: 'queued' })
    expect(at.world.scheduled).toContainEqual({ event: id, dueDay: 1, source: 'test' })

    at.narrative.pending = null
    fireDue(context(at))
    expect(at.narrative.pending).toMatchObject({ dialogue: base.scene })
  })

  it('does not fire a due scene over one that is still open', () => {
    const base = index.events.get('evt.test.arrival')
    if (!base?.scene) throw new Error('fixture arrival missing')
    const id = 'evt.test.waiting-scene'
    index.events.set(id, {
      ...base,
      id,
      once: false,
      priority: 4,
      place: 'anywhere',
      conditions: { all: [] },
      effects: [],
    })
    const at = state()
    const other = index.dialogues.get('dlg.test.fellow-traveller')
    if (!other) throw new Error('fixture dialogue missing')
    at.narrative.pending = { kind: 'dialogue', dialogue: other.id, node: other.start }
    at.world.scheduled.push({ event: id, dueDay: 0, source: 'test' })

    fireDue(context(at))

    expect(at.narrative.pending.dialogue).toBe(other.id)
    expect(at.world.scheduled.some((entry) => entry.event === id)).toBe(true)
  })
})

describe('a scene needs a stage', () => {
  /** One due scene, staged anywhere, on the fixture dialogue. */
  function dueAnywhereScene(): { id: string; dialogue: string } {
    const base = index.events.get('evt.test.arrival')
    const dialogue = base?.scene
    if (!base || !dialogue) throw new Error('fixture scene event missing')
    const id = 'evt.test.anywhere-scene'
    index.events.set(id, {
      ...base,
      id,
      once: false,
      priority: 5,
      place: 'anywhere',
      scene: dialogue,
      effects: [],
      conditions: { all: [] },
    })
    return { id, dialogue }
  }

  function onRoute(route: string): NonNullable<GameState['narrative']['journey']> {
    return { route } as unknown as NonNullable<GameState['narrative']['journey']>
  }

  it('waits on a sea leg and opens the moment the boat is behind them', () => {
    const { id, dialogue } = dueAnywhereScene()
    const at = state()
    at.narrative.pending = null
    at.world.scheduled.push({ event: id, dueDay: 0, source: 'test' })
    at.narrative.journey = onRoute('route.ugarit-cyprus')

    fireDue(context(at))

    // No deck, no gate, no path: the scene is owed, not shown.
    expect(at.narrative.pending).toBeNull()
    expect(at.world.scheduled.some((entry) => entry.event === id)).toBe(true)

    at.narrative.journey = null
    fireDue(context(at))

    expect(at.narrative.pending).toMatchObject({ dialogue })
  })

  it('opens on a road leg', () => {
    const { id, dialogue } = dueAnywhereScene()
    const at = state()
    at.narrative.pending = null
    at.world.scheduled.push({ event: id, dueDay: 0, source: 'test' })
    at.narrative.journey = onRoute('route.ugarit-inland')

    fireDue(context(at))

    expect(at.narrative.pending).toMatchObject({ dialogue })
  })
})
