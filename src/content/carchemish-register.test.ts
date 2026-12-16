/**
 * The Carchemish side thread, read from the shipped pack.
 *
 * `arc.carchemish.register` is the road that delays the bag in _A Borrowed Name_: a sealed bag
 * from last year, a register that becomes the court's at dusk, and two endings that put a dead
 * man's name into public record or hold the bag under a seal. The scenarios cover the answers;
 * this file covers the wiring those scenarios cannot show — that the arc waits for the bag, that
 * a beat does not step twice in a day, and that the thread ledger names it.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { newGame } from '@engine/kernel'
import { reachableBeats, terminalBeats, validateArcs } from '@engine/narrative/arcs'
import { fireDay, fireNight } from '@engine/narrative/scheduler'
import answered from '@engine/scenarios/m9-arc-carchemish-register-answered.json'
import settled from '@engine/scenarios/m9-arc-carchemish-register-settled.json'
import { runScenario, type Scenario } from '@engine/testing'
import {
  advanceBeat,
  dueBeats,
  markStranded,
  openArcs,
  presentChainedEnding,
  runDirector,
} from '@engine/narrative/director'
import { RngCursor } from '@engine/rng'
import { tryParseDate } from '@engine/time'
import { deriveLocalMap, deriveThreads, deriveWorldMap } from '@engine/views'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const ARC = 'arc.carchemish.register'

function game(): ReturnType<typeof newGame>['state'] {
  const state = newGame(
    {
      seed: 'carchemish-register',
      location: 'dest.carchemish',
      knownDestinations: ['dest.carchemish', 'dest.emar'],
      knownRoutes: ['route.carchemish-emar'],
    },
    index,
  ).state
  state.calendar.day = tryParseDate('1230-05-01') ?? 0
  state.narrative.pending = null
  return state
}

describe('arc.carchemish.register', () => {
  it('is the city side thread, owned by the clerk who keeps the register', () => {
    const arc = index.arcs.get(ARC)
    if (!arc) throw new Error('the pack is missing the Carchemish register arc')

    expect(arc.owner).toBe('char.carchemish.zida')
    expect(arc.beats.map((beat) => beat.id)).toEqual(['stop', 'settled', 'stayed'])
    for (const beat of arc.beats) {
      expect(index.dialogues.has(beat.scene), `${beat.id} names a scene`).toBe(true)
    }
    expect(arc.resolutionStates?.map((state) => state.beat)).toEqual(['settled'])
    expect(arc.failureStates?.map((state) => state.beat)).toEqual(['stayed'])
  })

  it('waits for the bag: no beat is due until a choice records the bag at the register', () => {
    const state = game()
    openArcs(state, index)
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    // The beat's own condition is what holds it: no bag at the register, no scene.
    expect(dueBeats(state, index, ctx).map((due) => due.arc.id)).not.toContain(ARC)

    state.player.flags['carchemish.bag-questioned'] = true
    state.narrative.arcStates[ARC]!.lastAdvanced = state.calendar.day - 2
    const due = dueBeats(state, index, ctx).filter((entry) => entry.arc.id === ARC)

    expect(due.map((entry) => entry.beat.id)).toEqual(['stop'])
    expect(due[0]?.present).toBe(true)
  })

  it('queues the register scene once and then waits for the next day', () => {
    const state = game()
    openArcs(state, index)
    state.player.flags['carchemish.bag-questioned'] = true
    state.narrative.arcStates[ARC]!.lastAdvanced = state.calendar.day - 2

    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const due = dueBeats(state, index, ctx).find((entry) => entry.arc.id === ARC)
    if (!due) throw new Error('the stop beat should be due')
    advanceBeat(ctx, due, state.calendar.day)

    expect(state.narrative.pending).toMatchObject({ dialogue: 'dlg.carchemish.register.stop' })
    expect(state.narrative.arcStates[ARC]?.visibility).toBe('player-present')
    // One beat per character per day: the day it advanced is a floor, not a hint.
    expect(runDirector(ctx)).toBe(0)
  })

  it('reaches its failure ending and stops there', () => {
    const state = game()
    openArcs(state, index)
    const runtime = state.narrative.arcStates[ARC]!
    runtime.current = 'stayed'
    runtime.lastAdvanced = state.calendar.day - 3
    state.player.flags['carchemish.seal-withheld'] = true

    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const due = dueBeats(state, index, ctx).find((entry) => entry.arc.id === ARC)
    expect(due?.beat.id).toBe('stayed')
    if (!due) throw new Error('the stayed beat should be due')
    advanceBeat(ctx, due, state.calendar.day)
    expect(state.narrative.pending).toMatchObject({
      dialogue: 'dlg.carchemish.register.end',
      node: 'stayed',
    })

    // A `once` beat has said what it has to say; late saves cannot be offered it again.
    state.narrative.pending = null
    runtime.lastAdvanced = state.calendar.day - 5
    expect(dueBeats(state, index, ctx).some((entry) => entry.arc.id === ARC)).toBe(false)
  })

  it('shows the ending in the same moment the register scene closes', () => {
    const state = game()
    openArcs(state, index)
    const runtime = state.narrative.arcStates[ARC]!
    // The stop scene is on screen and the player has just written the name.
    runtime.current = 'stop'
    runtime.visibility = 'player-present'
    runtime.lastAdvanced = state.calendar.day
    state.player.flags['carchemish.name-entered'] = true
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    expect(presentChainedEnding(ctx)).toBe(true)
    expect(runtime.current).toBe('settled')
    expect(state.narrative.pending).toMatchObject({
      dialogue: 'dlg.carchemish.register.end',
    })
  })

  it('holds the beat back while its own scene is open and while the arc is stranded', () => {
    const state = game()
    openArcs(state, index)
    const runtime = state.narrative.arcStates[ARC]!
    state.player.flags['carchemish.bag-questioned'] = true
    runtime.lastAdvanced = state.calendar.day - 2
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    // A scene already on screen owns the traveller's attention.
    runtime.visibility = 'player-present'
    expect(dueBeats(state, index, ctx).some((entry) => entry.arc.id === ARC)).toBe(false)

    // A stranded arc waits for the world to move, so the director skips it.
    runtime.visibility = 'offscreen'
    runtime.stranded = true
    expect(dueBeats(state, index, ctx).some((entry) => entry.arc.id === ARC)).toBe(false)

    // Neither state changes what the register holds; the beat is still there to be read.
    expect(index.arcs.get(ARC)?.beats.map((beat) => beat.id)).toContain('stop')
  })

  it('marks itself stranded when a played beat has nowhere left to go', () => {
    const state = game()
    openArcs(state, index)
    const runtime = state.narrative.arcStates[ARC]!
    runtime.current = 'stop'
    runtime.visibility = 'offscreen'
    runtime.stranded = false
    runtime.lastAdvanced = state.calendar.day
    // The stop beat has been played and no choice has set a flag, so its successors are
    // all condition-blocked: that is stranded, not paused.
    state.narrative.storyletCooldowns[`${ARC}:stop`] = state.calendar.day
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    expect(markStranded(state, index, ctx)).toContain(ARC)
    expect(runtime.stranded).toBe(true)

    // A player-present scene is waiting for an answer, never stranded.
    runtime.visibility = 'player-present'
    expect(markStranded(state, index, ctx)).not.toContain(ARC)
    expect(runtime.stranded).toBe(false)
  })

  it('names its ending beats as the only terminal beats', () => {
    const arc = index.arcs.get(ARC)
    if (!arc) throw new Error('the pack is missing the Carchemish register arc')

    const endings = terminalBeats(arc)
    expect(endings).toContain('settled')
    expect(endings).toContain('stayed')
    const reachable = reachableBeats(arc)
    for (const beat of ['stop', 'settled', 'stayed']) expect(reachable.has(beat)).toBe(true)
  })

  it('is accepted by the arc validator, and a broken sibling is not', () => {
    expect(validateArcs(index)).toEqual([])

    const arc = index.arcs.get(ARC)
    if (!arc) throw new Error('the pack is missing the Carchemish register arc')
    const broken = { ...arc, beats: [{ id: 'stop', scene: 'dlg.carchemish.register.stop' }] }
    expect(validateArcs({ ...index, arcs: new Map([[broken.id, broken]]) }).length).toBeGreaterThan(
      0,
    )
  })

  it('draws a day and a night at the city from its own pools, and never two at once', () => {
    const state = game()
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    fireDay(ctx)
    const afterDay = state.narrative.pending
    // A scene pauses the day: the night draw refuses to take the traveller's attention.
    const beforeNight = state.narrative.pending
    fireNight(ctx)
    expect(state.narrative.pending).toBe(beforeNight)

    state.narrative.pending = null
    fireNight(ctx)
    // The night band may be quiet, but it never moves the traveller or throws.
    expect(state.player.location).toBe('dest.carchemish')
    expect(afterDay === null || afterDay.kind === 'dialogue').toBe(true)
  })

  it('plays both checked-in register scenarios through the engine runner', () => {
    for (const scenario of [settled, answered]) {
      const result = runScenario(scenario as unknown as Scenario, index)
      expect(result.failures, scenario.id).toEqual([])
      expect(result.ok).toBe(true)
      expect(result.steps.every((step) => step.accepted)).toBe(true)
    }
  })

  it('stands on the world chart and on its own quarter map with the river beside it', () => {
    const state = game()

    const world = deriveWorldMap(state, index)
    const place = world.places.find((entry) => entry.id === 'dest.carchemish')
    if (!place) throw new Error('Carchemish is missing from the world chart')
    expect(place.name).toBe('Carchemish')

    const local = deriveLocalMap(state, index)
    if (!local) throw new Error('Carchemish has no quarter map')
    expect(local.destination.id).toBe('dest.carchemish')
    expect(local.marks.length).toBe(5)
    expect(local.layout).toBe('river')
    expect(local.water?.kind === 'river' || local.water?.kind === 'sea').toBe(true)
  })

  it('reads as a thread with a title, who gave it and where to return', () => {
    const state = game()
    openArcs(state, index)
    const runtime = state.narrative.arcStates[ARC]!
    runtime.current = 'stop'
    runtime.lastAdvanced = state.calendar.day - 1
    runtime.flags['thread.known'] = true

    const threads = deriveThreads(state, index)
    const row = threads.find((thread) => thread.id.includes(ARC))
    if (!row) throw new Error('the register arc should appear in the thread ledger')

    expect(row.title).toBe('The name in the register')
    expect(row.next).not.toBe('')
  })

  it('gives both terminal register answers an outcome line', () => {
    const ending = index.dialogues.get('dlg.carchemish.register.end')
    for (const nodeId of ['settled', 'stayed']) {
      const node = ending?.nodes[nodeId]
      expect(node).toBeDefined()
      for (const choice of node?.choices ?? []) {
        expect(choice.next, `${nodeId}/${choice.id} is terminal`).toBeNull()
        expect(choice.outcome?.trim(), `${nodeId}/${choice.id} has an outcome`).toBeTruthy()
      }
    }
  })
})
