import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { ArcDef, ContentIndex } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { testContent } from '../testing'
import { advanceBeat, dueBeats, markStranded, presentChainedEnding, runDirector } from './director'

const scene = 'dlg.ugarit.amnit.meeting'

function arc(overrides: Partial<ArcDef> = {}): ArcDef {
  return {
    id: 'arc.test',
    pack: 'pack.test',
    contentVersion: 1,
    owner: 'char.ugarit.amnit',
    title: 'The winter contract',
    premise: 'A grain contract that has to survive a bad season.',
    stakes: 'Her household name.',
    beats: [
      { id: 'opening', scene, priority: 1, next: 'turn' },
      { id: 'turn', scene },
    ],
    resolutionStates: [{ id: 'resolved', beat: 'turn', text: 'The contract holds.' }],
    failureStates: [{ id: 'failed', beat: 'turn', text: 'The contract is lost.' }],
    ...overrides,
    provenance: { confidence: 'fictional', sources: [], notes: 'Director fixture.' },
  }
}

function indexWith(entry: ArcDef): ContentIndex {
  const base = testContent()
  return { ...base, arcs: new Map([...base.arcs, [entry.id, entry]]) }
}

function context(
  index: ContentIndex,
  options: { day?: number; location?: string } = {},
): KernelContext {
  const state = newGame(
    { seed: 'director', location: options.location ?? 'dest.ugarit', day: options.day ?? 90 },
    index,
  ).state
  // The opening arrival scene is on screen; the director behaves for the moment after it.
  state.narrative.pending = null
  state.narrative.arcStates['arc.test'] = {
    arc: 'arc.test',
    owner: 'char.ugarit.amnit',
    current: 'opening',
    flags: {},
    lastAdvanced: 0,
    visibility: 'offscreen',
    stranded: false,
  }
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('arc director', () => {
  it('offers the current beat of a started arc', () => {
    const index = indexWith(arc())
    const ctx = context(index)
    expect(dueBeats(ctx.state, index).map((entry) => entry.beat.id)).toEqual(['opening'])
  })

  it('advances an absent owner off-screen and applies the beat effects', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn', effects: [{ money: 5 }] },
          { id: 'turn', scene },
        ],
      }),
    )
    const ctx = context(index, { location: 'dest.cyprus' })
    const money = ctx.state.player.money
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    expect(due.present).toBe(false)
    advanceBeat(ctx, due, 90)
    expect(ctx.state.player.money).toBe(money + 5)
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('turn')
    expect(ctx.state.narrative.arcStates['arc.test']?.flags['thread.known']).toBeUndefined()
    expect(ctx.events.some((event) => event.type === 'ArcAdvanced')).toBe(true)
  })

  it('queues a scene instead of interrupting when the owner is present', () => {
    const index = indexWith(arc())
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    expect(due.present).toBe(true)
    advanceBeat(ctx, due, 90)
    expect(ctx.state.narrative.pending).toMatchObject({ dialogue: scene })
    expect(ctx.state.narrative.arcStates['arc.test']?.visibility).toBe('player-present')
    expect(ctx.state.narrative.arcStates['arc.test']?.flags['thread.known']).toBe(true)
  })

  it('never fires twice for the same owner on the same day', () => {
    const index = indexWith(arc())
    const ctx = context(index)
    expect(runDirector(ctx)).toBe(1)
    expect(runDirector(ctx)).toBe(0)
  })

  it('does not advance past a deferred situation whose ending condition is unmet', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn' },
          { id: 'turn', scene, conditions: { flag: 'amnit.collection-resolved' } },
        ],
      }),
    )
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)
    // The situation beat stays current; the director does not skip to an ending the
    // world has not earned yet.
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('opening')
    expect(dueBeats(ctx.state, index)).toEqual([])

    // The player returns and resolves it: the next advance reaches the authored ending.
    ctx.state.player.flags['amnit.collection-resolved'] = true
    ctx.state.narrative.pending = null
    const runtime = ctx.state.narrative.arcStates['arc.test']!
    runtime.visibility = 'offscreen'
    runtime.lastAdvanced = 0
    ctx.state.calendar.day = 91
    const [again] = dueBeats(ctx.state, index)
    if (!again) throw new Error('the situation beat should be offered again')
    advanceBeat(ctx, again, 91)
    // The re-offered scene is still on screen; the director moves on only once it closes.
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('opening')
    ctx.state.narrative.pending = null
    runDirector(ctx)
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('turn')
  })

  it('chooses the next beat after a presented scene, not before it', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn' },
          { id: 'turn', scene, conditions: { flag: 'amnit.collection-resolved' } },
        ],
      }),
    )
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('opening')

    // The scene's own effects are what satisfy the next beat's condition.
    ctx.state.player.flags['amnit.collection-resolved'] = true
    ctx.state.narrative.pending = null
    runDirector(ctx)
    expect(ctx.state.narrative.arcStates['arc.test']?.current).toBe('turn')
    expect(ctx.state.narrative.arcStates['arc.test']?.visibility).toBe('offscreen')
  })

  it('presents an authored ending in the room where its cause closed', () => {
    const index = indexWith(arc())
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)

    // The opening scene closes on the same day. Its answer makes the ending due;
    // the ending must arrive now, not after the next day pass.
    ctx.state.narrative.pending = null
    expect(presentChainedEnding(ctx)).toBe(true)
    expect(ctx.state.narrative.arcStates['arc.test']).toMatchObject({
      current: 'turn',
      visibility: 'player-present',
      lastAdvanced: 90,
    })
    expect(ctx.state.narrative.pending).toMatchObject({ dialogue: scene })
    expect(ctx.state.calendar.day).toBe(90)
  })

  it('leaves an ending for the day pass when its owner is elsewhere', () => {
    const index = indexWith(arc())
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)

    // The player leaves the room before the ending can be spoken to them.
    ctx.state.narrative.pending = null
    ctx.state.player.location = 'dest.cyprus'
    expect(presentChainedEnding(ctx)).toBe(false)
    expect(ctx.state.narrative.arcStates['arc.test']).toMatchObject({
      current: 'turn',
      visibility: 'offscreen',
    })
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('does not chain a mid-arc beat in the same moment', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn' },
          { id: 'turn', scene, next: 'close' },
          { id: 'close', scene },
        ],
        resolutionStates: [{ id: 'resolved', beat: 'close', text: 'The contract holds.' }],
        failureStates: [],
      }),
    )
    const ctx = context(index)
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)

    ctx.state.narrative.pending = null
    expect(presentChainedEnding(ctx)).toBe(false)
    expect(ctx.state.narrative.arcStates['arc.test']).toMatchObject({
      current: 'turn',
      visibility: 'offscreen',
    })
    expect(ctx.state.narrative.pending).toBeNull()
  })

  it('never offers a once beat again after it has played', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, once: true, next: 'turn' },
          { id: 'turn', scene },
        ],
      }),
    )
    const ctx = context(index)
    ctx.state.narrative.storyletCooldowns['arc.test:opening'] = 89

    expect(dueBeats(ctx.state, index).map((entry) => entry.beat.id)).not.toContain('opening')
  })

  it('honours a cooldown before the same beat can fire again', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, cooldownDays: 3, next: 'turn' },
          { id: 'turn', scene },
        ],
      }),
    )
    const ctx = context(index)
    expect(runDirector(ctx)).toBe(1)
    ctx.state.narrative.arcStates['arc.test']!.current = 'opening'
    expect(dueBeats(ctx.state, index)).toEqual([])
  })

  it('resolves an off-screen beat into knowledge the owner keeps and the player can obtain', () => {
    const index = indexWith(
      arc({
        beats: [
          {
            id: 'opening',
            scene,
            next: 'turn',
            effects: [{ knowledge: { fact: 'ugarit.gate-count', source: 'witnessed' } }],
            memory: { fact: 'ugarit.gate-count' },
          },
          { id: 'turn', scene },
        ],
      }),
    )
    const ctx = context(index, { location: 'dest.cyprus' })
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)

    expect(ctx.state.knowledge.entries.some((entry) => entry.fact === 'ugarit.gate-count')).toBe(
      true,
    )
    expect(ctx.state.narrative.characterStates['char.ugarit.amnit']?.memory?.knows).toContain(
      'ugarit.gate-count',
    )
  })

  it("asks the owner's authored reaction when the beat touches them", () => {
    const base = indexWith(arc())
    const amnit = base.characters.get('char.ugarit.amnit')
    if (!amnit) throw new Error('the test pack must keep Amnit')
    const index: ContentIndex = {
      ...base,
      characters: new Map([
        ...base.characters,
        [
          amnit.id,
          {
            ...amnit,
            reactionRules: [
              {
                id: 'amnit.news',
                trigger: 'news-arrives',
                response: 'warn',
                effects: [{ money: 3 }],
              },
            ],
          },
        ],
      ]),
    }
    const ctx = context(index, { location: 'dest.cyprus' })
    const money = ctx.state.player.money
    const [due] = dueBeats(ctx.state, index)
    if (!due) throw new Error('the opening beat should be due')
    advanceBeat(ctx, due, 90)

    expect(ctx.state.player.money).toBe(money + 3)
    expect(ctx.events.some((event) => event.type === 'CharacterReacted')).toBe(true)
  })

  it('marks an arc stranded when its beat has nowhere to go and is not an ending', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene },
          { id: 'turn', scene },
        ],
        resolutionStates: [{ id: 'resolved', beat: 'turn', text: 'It holds.' }],
        failureStates: [{ id: 'failed', beat: 'turn', text: 'It fails.' }],
      }),
    )
    const state = context(index).state
    state.narrative.storyletCooldowns['arc.test:opening'] = state.calendar.day
    expect(markStranded(state, index)).toEqual(['arc.test'])
    expect(state.narrative.arcStates['arc.test']?.stranded).toBe(true)
  })

  it('does not strand an unplayed beat whose successors are all condition-blocked', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn' },
          { id: 'turn', scene, next: 'settled' },
          { id: 'settled', scene, conditions: { flag: 'ledger.collected' } },
        ],
        resolutionStates: [{ id: 'resolved', beat: 'settled', text: 'It holds.' }],
        failureStates: [],
      }),
    )
    const ctx = context(index)
    ctx.state.narrative.arcStates['arc.test']!.current = 'turn'

    expect(markStranded(ctx.state, index, ctx)).toEqual([])
    expect(dueBeats(ctx.state, index).map((entry) => entry.beat.id)).toEqual(['turn'])

    // Once the beat has played, the same condition-blocked exit is a dead end, not a
    // beat to repeat every morning.
    ctx.state.narrative.storyletCooldowns['arc.test:turn'] = ctx.state.calendar.day
    expect(markStranded(ctx.state, index, ctx)).toEqual(['arc.test'])
  })

  it('does not strand a beat whose scene is still waiting on the player', () => {
    const index = indexWith(
      arc({
        beats: [
          { id: 'opening', scene, next: 'turn' },
          { id: 'turn', scene, next: 'settled' },
          { id: 'settled', scene, conditions: { flag: 'ledger.collected' } },
        ],
        resolutionStates: [{ id: 'resolved', beat: 'settled', text: 'It holds.' }],
        failureStates: [],
      }),
    )
    const ctx = context(index)
    const runtime = ctx.state.narrative.arcStates['arc.test']!
    runtime.current = 'turn'
    runtime.visibility = 'player-present'
    ctx.state.narrative.storyletCooldowns['arc.test:turn'] = ctx.state.calendar.day

    // The branches set the flag that unlocks `settled`; until the player answers, the
    // beat is on screen, not a dead end.
    expect(markStranded(ctx.state, index, ctx)).toEqual([])
    expect(runtime.stranded).toBe(false)
  })
})
