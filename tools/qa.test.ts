import { describe, expect, it } from 'vitest'

import { conflictMoveOrder } from '../src/engine/conflict'
import type { ContentIndex } from '../src/engine/content'
import { reduce, type Command } from '../src/engine/kernel'
import { PERSONAS, runLongRun } from '../src/engine/qa'
import { localeProblems } from './locale'
import { checkContinuity } from '../src/engine/qa/continuity'
import { deserialize, serialize } from '../src/engine/save'
import { createInitialState, type GameState } from '../src/engine/state'
import { loadContent } from './simulate'

const SAVE_AT = '1970-01-01T00:00:00.000Z'

function travelState(index: ContentIndex): GameState {
  let state = createInitialState({
    seed: 'continuity-emar',
    day: 0,
    location: 'dest.ugarit',
    money: 100,
    health: 8,
    capacity: 20,
    knownDestinations: ['dest.ugarit', 'dest.emar'],
    knownRoutes: ['route.ugarit-emar'],
    inventory: [{ item: 'good.grain', quantity: 4 }],
  })
  const booked = reduce(
    state,
    { type: 'book', route: 'route.ugarit-emar', service: 'service.emar.caravan' },
    index,
  )
  expect(booked.rejected).toBeUndefined()
  state = booked.state
  state = reduce(state, { type: 'advanceTime', days: 2 }, index).state
  const travelled = reduce(
    state,
    { type: 'travel', route: 'route.ugarit-emar', mode: 'mode.caravan' },
    index,
  )
  expect(travelled.rejected).toBeUndefined()
  state = travelled.state

  // A road conflict pauses the crossing (ADR-0082), so this helper resolves it the way
  // a player does before it answers the scenes after it.
  for (let guard = 0; guard < 60; guard += 1) {
    const conflict = state.narrative.conflict
    if (conflict) {
      if (conflict.ended) {
        const left = reduce(state, { type: 'leaveConflict' }, index)
        if (left.rejected) break
        state = left.state
        continue
      }
      const def = index.conflicts.get(conflict.encounter)
      if (!def) break
      let next: GameState | null = null
      for (const move of conflictMoveOrder(state, def, state.narrative.wild?.place ?? null)) {
        const attempt = reduce(state, { type: 'conflictMove', move }, index)
        if (attempt.rejected) continue
        next = attempt.state
        break
      }
      if (!next) break
      state = next
      continue
    }
    if (!state.narrative.pending) {
      if (!state.narrative.journey) break
      const advanced = reduce(state, { type: 'advanceTime', days: 1 }, index)
      if (advanced.rejected) break
      state = advanced.state
      continue
    }
    const pending = state.narrative.pending
    const dialogue = index.dialogues.get(pending.dialogue)
    const node = dialogue?.nodes[pending.node]
    const choice = node?.choices.find((entry) => entry.id)
    if (!choice?.id) break
    const command: Command = {
      type: 'chooseChoice',
      choiceId: choice.id,
      dialogue: pending.dialogue,
      node: pending.node,
    }
    const result = reduce(state, command, index)
    if (result.rejected) break
    state = result.state
  }
  return state
}

function roundTrip(state: GameState): GameState {
  const loaded = deserialize(
    JSON.parse(JSON.stringify(serialize(state, { savedAt: SAVE_AT }))) as unknown,
  )
  if (!loaded.ok) throw new Error(loaded.error.message)
  return loaded.state
}

describe('continuity v2 on the general model', () => {
  it('crosses to Emar on the authored caravan road without a continuity error', async () => {
    const index = await loadContent()
    const state = travelState(index)
    expect(state.player.location).toBe('dest.emar')
    expect(state.player.deeds.some((deed) => deed.subject === 'route.ugarit-emar')).toBe(true)
    expect(checkContinuity(state, index).filter((entry) => entry.severity === 'error')).toEqual([])
  })

  it('keeps learned knowledge and object placement across save and load', async () => {
    const index = await loadContent()
    const state = travelState(index)
    state.knowledge.entries.push({
      fact: 'amnit.buys-copper-on-the-island',
      learnedAt: state.calendar.day,
      source: 'told',
      reliability: 0.8,
      belief: 'believed',
    })
    state.world.objects.push({ id: 'obj.ugarit.hannu-letter', holder: { kind: 'player' } })
    state.knowledge.objects['obj.ugarit.hannu-letter'] = {
      learnedAt: state.calendar.day,
      source: 'witnessed',
    }

    const loaded = roundTrip(state)
    expect(
      loaded.knowledge.entries.some((entry) => entry.fact === 'amnit.buys-copper-on-the-island'),
    ).toBe(true)
    expect(loaded.knowledge.objects['obj.ugarit.hannu-letter']).toBeDefined()
    expect(loaded.world.objects).toContainEqual({
      id: 'obj.ugarit.hannu-letter',
      holder: { kind: 'player' },
    })
    expect(checkContinuity(loaded, index).filter((entry) => entry.severity === 'error')).toEqual([])
  })

  it('reports a journey on a closed road and a duplicate object placement', async () => {
    const index = await loadContent()
    const state = travelState(index)
    state.world.routeStates['route.ugarit-emar'] = 'closed'
    state.narrative.journey = {
      route: 'route.ugarit-emar',
      mode: 'mode.caravan',
      origin: 'dest.ugarit',
      destination: 'dest.emar',
      departedAt: 1,
      arrivesAt: 13,
      slots: [],
      nextSlot: 0,
      legs: [],
      leg: 0,
    }
    state.world.objects.push({ id: 'obj.ugarit.hannu-letter', holder: { kind: 'player' } })
    state.world.objects.push({ id: 'obj.ugarit.hannu-letter', location: 'dest.ugarit' })
    const findings = checkContinuity(state, index)
    expect(findings.some((entry) => entry.code === 'closed-route-in-use')).toBe(true)
    expect(findings.some((entry) => entry.code === 'object-uniqueness')).toBe(true)
  })

  it('is deterministic across two save/load checkpoints', async () => {
    const index = await loadContent()
    const first = travelState(index)
    const second = travelState(index)
    expect(JSON.stringify(serialize(first, { savedAt: SAVE_AT }))).toBe(
      JSON.stringify(serialize(second, { savedAt: SAVE_AT })),
    )
    expect(JSON.stringify(roundTrip(first))).toBe(JSON.stringify(first))
  })
})

describe('personas and long run', () => {
  it('author three policies that choose differently on the same opening', async () => {
    const index = await loadContent()
    const state = createInitialState({
      seed: 'persona-opening',
      location: 'dest.ugarit',
      money: 40,
    })
    const choices = Object.values(PERSONAS).map((persona) => ({
      id: persona.id,
      opening: persona.opening(state, index),
    }))
    expect(choices.find((entry) => entry.id === 'trader')?.opening[0]?.type).toBe('buy')
    expect(choices.find((entry) => entry.id === 'curious')?.opening[0]?.type).toBe('talkTo')
    expect(choices.find((entry) => entry.id === 'helper')?.opening[0]?.type).toBe('talkTo')
    expect(choices.find((entry) => entry.id === 'curious')?.opening[0]).not.toEqual(
      choices.find((entry) => entry.id === 'helper')?.opening[0],
    )
  })

  it('produces different observable behavior when the three personas play the same seed', async () => {
    const index = await loadContent()
    const reports = (['trader', 'curious', 'helper'] as const).map((persona) =>
      runLongRun({ seed: 'persona-difference', persona, years: 10 }, index),
    )
    const signatures = reports.map((report) =>
      JSON.stringify({
        money: report.finalMoney,
        scenes: report.scenesResolved,
        events: report.eventCounts,
      }),
    )
    expect(new Set(signatures).size).toBe(3)
  })

  it('fails a locale catalog that is missing a key or has drifted', () => {
    const expected = { 'destination.dest.ugarit.name': 'Ugarit' }
    expect(localeProblems(expected, expected)).toEqual([])
    expect(localeProblems(expected, {})).toEqual(['missing key destination.dest.ugarit.name'])
    expect(localeProblems(expected, { ...expected, 'extra.key': 'x' })).toEqual([
      'extra key extra.key',
    ])
    expect(localeProblems(expected, { 'destination.dest.ugarit.name': 'Ugarit ' })).toEqual([
      'text differs at destination.dest.ugarit.name',
    ])
  })

  it('runs 200 years identically for one seed and passes its invariants', async () => {
    const index = await loadContent()
    const first = runLongRun({ seed: 'long-run-test', persona: 'trader', years: 200 }, index)
    const second = runLongRun({ seed: 'long-run-test', persona: 'trader', years: 200 }, index)
    const shape = (report: typeof first) => ({
      ...report,
      elapsedMs: 0,
    })
    expect(shape(first)).toEqual(shape(second))
    expect(first.years).toBe(200)
    expect(first.checkpoints).toBeGreaterThanOrEqual(20)
    expect(first.ok, first.findings.map((entry) => entry.message).join('; ')).toBe(true)
    expect(first.elapsedMs).toBeLessThan(30_000)
  })
})
