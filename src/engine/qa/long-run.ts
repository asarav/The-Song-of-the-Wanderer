/**
 * Deterministic long-run simulation and the three authored personas.
 *
 * The world is advanced with the same `advanceTime` command a player would use. No wall
 * clock, no random source outside the save's RNG streams, and no scene is skipped silently:
 * a pending scene is answered by the persona's policy before time moves again.
 */

import type { ContentIndex } from '../content'
import { reduce, type Command } from '../kernel'
import { serialize, deserialize } from '../save'
import { createInitialState, type GameState } from '../state'
import { DAYS_PER_YEAR, formatDate, phaseAt } from '../time'
import { checkContinuity, type ContinuityFinding } from './continuity'

export type PersonaId = 'trader' | 'curious' | 'helper'

export interface Persona {
  id: PersonaId
  label: string
  /** Which answer the persona prefers when a scene is open. */
  intent: 'cost' | 'probe' | 'help' | 'reveal' | 'deflect' | 'refuse' | 'bargain'
  opening: (state: GameState, index: ContentIndex) => Command[]
}

function talkToFirst(
  state: GameState,
  index: ContentIndex,
  speaker: string,
): Command[] {
  if (state.narrative.pending) return []
  const character = index.characters.get(speaker)
  if (!character || character.home !== state.player.location) return []
  return [{ type: 'talkTo', character: speaker }]
}

function firstAvailable(state: GameState, index: ContentIndex, intents: string[]): Command[] {
  if (state.narrative.pending) return []
  for (const dialogue of index.dialogues.values()) {
    if (!dialogue.speaker) continue
    const character = index.characters.get(dialogue.speaker)
    if (!character || character.home !== state.player.location) continue
    const node = dialogue.nodes[dialogue.start]
    const choice = node?.choices.find((entry) => intents.includes(entry.intent ?? ''))
    if (choice?.id) {
      return [{ type: 'talkTo', character: dialogue.speaker }]
    }
  }
  return []
}

export const PERSONAS: Record<PersonaId, Persona> = {
  trader: {
    id: 'trader',
    label: 'Trader',
    intent: 'cost',
    opening: (state, index) => {
      const destination = index.destinations.get(state.player.location)
      const good = destination?.market?.goods.find((entry) => entry.stock > 2)
      if (!good || state.player.money < good.basePrice * 2) return []
      return [{ type: 'buy', item: good.item, quantity: 1 }]
    },
  },
  curious: {
    id: 'curious',
    label: 'Curious',
    intent: 'probe',
    opening: (state, index) =>
      talkToFirst(state, index, 'char.ugarit.yada').length > 0
        ? talkToFirst(state, index, 'char.ugarit.yada')
        : firstAvailable(state, index, ['probe', 'reveal']),
  },
  helper: {
    id: 'helper',
    label: 'Helper',
    intent: 'help',
    opening: (state, index) =>
      talkToFirst(state, index, 'char.ugarit.sibtu').length > 0
        ? talkToFirst(state, index, 'char.ugarit.sibtu')
        : firstAvailable(state, index, ['help', 'cost']),
  },
}

export function personaById(id: string): Persona {
  const persona = PERSONAS[id as PersonaId]
  if (!persona) throw new RangeError(`Unknown persona "${id}".`)
  return persona
}

export interface LongRunOptions {
  seed: string
  persona: PersonaId
  years?: number
  /** Check save/load equality every this many years. Default 10. */
  checkpointYears?: number
}

export interface LongRunReport {
  persona: PersonaId
  seed: string
  fromDay: number
  toDay: number
  years: number
  elapsedMs: number
  eventCounts: Record<string, number>
  openingEvents: string[]
  openingMoney: number
  finalMoney: number
  checkpoints: number
  scenesResolved: number
  destinationsVisited: string[]
  arcsActive: string[]
  languagesStudied: string[]
  languageExposure: number
  journalEntries: number
  /** The journal entry ids the run ended with, for path assertions. */
  journalEntryIds: string[]
  findings: ContinuityFinding[]
  ok: boolean
}

function resolvePending(
  state: GameState,
  persona: Persona,
  index: ContentIndex,
): { state: GameState; resolved: number } {
  let current = state
  let resolved = 0
  for (let guard = 0; guard < 64; guard += 1) {
    const pending = current.narrative.pending
    if (!pending) return { state: current, resolved }
    const dialogue = index.dialogues.get(pending.dialogue)
    const node = dialogue?.nodes[pending.node]
    if (!dialogue || !node) return { state: current, resolved }
    const preferred = node.choices.find((choice) => choice.intent === persona.intent)
    const fallback = node.choices[0]
    const choice = preferred ?? fallback
    const indexOfChoice = choice ? node.choices.indexOf(choice) : -1
    const command: Command | null =
      choice?.id !== undefined
        ? {
            type: 'chooseChoice',
            choiceId: choice.id,
            dialogue: dialogue.id,
            node: pending.node,
          }
        : indexOfChoice >= 0
          ? { type: 'chooseDialogue', choice: indexOfChoice }
          : null
    if (!command) return { state: current, resolved }
    const result = reduce(current, command, index)
    current = result.state
    resolved += 1
  }
  return { state: current, resolved }
}

function runOpening(
  state: GameState,
  persona: Persona,
  index: ContentIndex,
): { state: GameState; events: string[]; scenes: number } {
  let current = state
  const events: string[] = []
  let scenes = 0
  for (const command of persona.opening(state, index)) {
    const result = reduce(current, command, index)
    if (result.rejected) continue
    const resolved = resolvePending(result.state, persona, index)
    current = resolved.state
    scenes += resolved.resolved
    events.push(...result.events.map((entry) => entry.event.type))
  }
  return { state: current, events, scenes }
}

function phaseWindow(index: ContentIndex): { from: number; to: number } | null {
  let from = Infinity
  let to = -Infinity
  for (const phase of index.phases.values()) {
    const start = Date.parse(`${phase.from}T00:00:00Z`)
    const end = phase.to ? Date.parse(`${phase.to}T00:00:00Z`) : Infinity
    if (!Number.isNaN(start)) from = Math.min(from, start)
    if (Number.isFinite(end)) to = Math.max(to, end)
  }
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null
  return { from, to }
}

function invariantFindings(
  state: GameState,
  index: ContentIndex,
  eventCounts: Record<string, number>,
): ContinuityFinding[] {
  const findings = checkContinuity(state, index)
  const day = state.calendar.day

  for (const scheduled of state.world.scheduled) {
    if (!index.events.has(scheduled.event)) {
      findings.push({
        code: 'scheduled-missing',
        severity: 'error',
        entity: scheduled.event,
        day,
        message: 'a scheduled event is not in the content index',
      })
    }
    if (scheduled.dueDay < day - DAYS_PER_YEAR) {
      findings.push({
        code: 'scheduled-stale',
        severity: 'warning',
        entity: scheduled.event,
        day,
        message: `an event has been due since day ${scheduled.dueDay}`,
      })
    }
  }

  const window = phaseWindow(index)
  if (window) {
    const current = Date.parse(`${formatDate(day)}T00:00:00Z`)
    if (current >= window.from && current <= window.to) {
      for (const destination of index.destinations.values()) {
        const phase = phaseAt(index, destination.region, day)
        if (!phase) {
          findings.push({
            code: 'phase-missing',
            severity: 'error',
            entity: destination.id,
            day,
            message: `no phase is in force for ${destination.region}`,
          })
        } else if (phase.destinations && !phase.destinations.includes(destination.id)) {
          findings.push({
            code: 'phase-destination',
            severity: 'error',
            entity: destination.id,
            day,
            message: `destination is not present in phase ${phase.id}`,
          })
        }
      }
    }
  }

  for (const [event, count] of Object.entries(eventCounts)) {
    if (count > 10_000) {
      findings.push({
        code: 'event-loop',
        severity: 'error',
        entity: event,
        day,
        message: `event fired ${count} times; this is an unbounded loop`,
      })
    }
  }

  return findings
}

/** A conservative target: 1230-01-01 is day zero in the authored calendar. */
export function longRunStartDay(index: ContentIndex): number {
  const first = [...index.eras.values()][0]
  if (!first) return 0
  const parsed = Date.parse(`${first.from}T00:00:00Z`)
  if (Number.isNaN(parsed)) return 0
  return Math.max(0, Math.floor((parsed - Date.UTC(1230, 0, 1)) / 86_400_000))
}

export function runLongRun(options: LongRunOptions, index: ContentIndex): LongRunReport {
  const started = performance.now()
  const persona = PERSONAS[options.persona]
  if (!persona) throw new RangeError(`Unknown persona "${options.persona}".`)
  const years = options.years ?? 200
  const checkpointYears = options.checkpointYears ?? 10
  const fromDay = longRunStartDay(index)
  const targetDay = fromDay + years * DAYS_PER_YEAR

  let state = createStart(options.seed, index, fromDay)
  const opening = runOpening(state, persona, index)
  state = opening.state
  const openingMoney = state.player.money

  const eventCounts: Record<string, number> = {}
  const findings: ContinuityFinding[] = []
  const destinationsVisited = new Set([state.player.location])
  let scenesResolved = opening.scenes
  let checkpoints = 0
  let lastCheckpoint = state.calendar.day

  while (state.calendar.day < targetDay) {
    const days = Math.min(365, targetDay - state.calendar.day)
    const result = reduce(state, { type: 'advanceTime', days }, index)
    if (result.rejected) {
      const resolved = resolvePending(state, persona, index)
      if (resolved.state === state || resolved.state.narrative.pending) {
        findings.push({
          code: 'time-blocked',
          severity: 'error',
          entity: 'advanceTime',
          day: state.calendar.day,
          message: result.rejected.reason,
        })
        break
      }
      state = resolved.state
      scenesResolved += resolved.resolved
      continue
    }
    state = result.state
    for (const entry of result.events) {
      const type = entry.event.type
      eventCounts[type] = (eventCounts[type] ?? 0) + 1
    }
    const resolved = resolvePending(state, persona, index)
    state = resolved.state
    scenesResolved += resolved.resolved
    if (index.destinations.has(state.player.location)) destinationsVisited.add(state.player.location)

    if (state.calendar.day - lastCheckpoint >= checkpointYears * DAYS_PER_YEAR) {
      lastCheckpoint = state.calendar.day
      checkpoints += 1
      const text = JSON.stringify(serialize(state, { savedAt: '1970-01-01T00:00:00.000Z' }))
      const loaded = deserialize(JSON.parse(text) as unknown)
      if (!loaded.ok) {
        findings.push({
          code: 'save-load',
          severity: 'error',
          entity: 'save',
          day: state.calendar.day,
          message: loaded.error.message,
        })
      } else if (JSON.stringify(loaded.state) !== JSON.stringify(state)) {
        findings.push({
          code: 'save-load',
          severity: 'error',
          entity: 'save',
          day: state.calendar.day,
          message: 'a checkpoint did not survive save and load unchanged',
        })
      }
    }
  }

  findings.push(...invariantFindings(state, index, eventCounts))
  const elapsedMs = Math.round(performance.now() - started)
  if (elapsedMs > 30_000) {
    findings.push({
      code: 'budget',
      severity: 'error',
      entity: 'long-run',
      day: state.calendar.day,
      message: `200 years took ${elapsedMs}ms, over the 30s budget`,
    })
  }

  return {
    persona: persona.id,
    seed: options.seed,
    fromDay,
    toDay: state.calendar.day,
    years,
    elapsedMs,
    eventCounts,
    openingEvents: opening.events,
    openingMoney,
    finalMoney: state.player.money,
    checkpoints,
    scenesResolved,
    destinationsVisited: [...destinationsVisited].sort(),
    arcsActive: Object.keys(state.narrative.arcStates).sort(),
    languagesStudied: Object.keys(state.player.languages).sort(),
    languageExposure: Object.values(state.player.languageExposure).reduce(
      (sum, value) => sum + value,
      0,
    ),
    journalEntries: state.knowledge.journalEntries.length,
    journalEntryIds: [...state.knowledge.journalEntries],
    findings,
    ok: findings.every((entry) => entry.severity !== 'error'),
  }
}

function createStart(seed: string, index: ContentIndex, day: number): GameState {
  // A neutral road: all routes and destinations are known so the world can move, but the
  // persona still has to choose what to do and still carries the slice's ordinary purse.
  return createInitialState({
    seed,
    day,
    location: 'dest.ugarit',
    money: 40,
    health: 8,
    capacity: 20,
    knownDestinations: [...index.destinations.keys()],
    knownRoutes: [...index.routes.keys()],
    inventory: [{ item: 'good.grain', quantity: 4 }],
  })
}
