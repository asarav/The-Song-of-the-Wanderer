/**
 * Continuity v2: the world as a save actually holds it.
 *
 * Content validation answers "is this entity legal?"; continuity answers "can these facts
 * be true at the same time?" It reads definitions and state together and never mutates
 * either. A finding names the entity and the day, so a long run can report the first
 * moment a contradiction appears.
 */

import type { ContentIndex } from '../content'
import { thresholdsOrDefault, tierForXp } from '../culture'
import type { GameState } from '../state'
import { formatDate, parseDate, tryParseDate } from '../time'

export type ContinuitySeverity = 'error' | 'warning'

export interface ContinuityFinding {
  code: string
  severity: ContinuitySeverity
  entity: string
  day: number
  message: string
}

export interface ContinuityOptions {
  /** Treat a journey route closed on the departure day as an error. Default true. */
  checkJourney?: boolean
  /** Report content fact contradictions. Default true. */
  checkFacts?: boolean
}

function add(
  findings: ContinuityFinding[],
  severity: ContinuitySeverity,
  code: string,
  entity: string,
  day: number,
  message: string,
): void {
  findings.push({ code, severity, entity, day, message })
}

function factKey(subject: string, predicate: string): string {
  return `${subject}|${predicate}`
}

/** Every active content fact must agree with every other fact about the same proposition. */
function checkFactContradictions(index: ContentIndex, findings: ContinuityFinding[]): void {
  const byProposition = new Map<string, { id: string; value: string }[]>()
  for (const fact of index.facts.values()) {
    const key = factKey(fact.subject, fact.predicate)
    const rows = byProposition.get(key) ?? []
    rows.push({ id: fact.id, value: JSON.stringify(fact.value) })
    byProposition.set(key, rows)
  }
  for (const [key, rows] of byProposition) {
    const values = new Set(rows.map((row) => row.value))
    if (values.size > 1) {
      const [first] = rows
      add(
        findings,
        'error',
        'fact-contradiction',
        first?.id ?? key,
        0,
        `${key} is asserted with different values (${[...values].join(', ')})`,
      )
    }
  }
}

function dialogueSpeaker(state: GameState, index: ContentIndex): string | null {
  const pending = state.narrative.pending
  if (!pending) return null
  const dialogue = index.dialogues.get(pending.dialogue)
  return dialogue?.speaker ?? null
}

/**
 * A scene cannot put a dead speaker in front of the player, and it cannot put a living
 * speaker somewhere the speaker is not. The second half only applies when the speaker has
 * a runtime location that is a destination.
 */
function checkPendingScene(
  state: GameState,
  index: ContentIndex,
  findings: ContinuityFinding[],
): void {
  const speaker = dialogueSpeaker(state, index)
  if (!speaker) return
  const runtime = state.narrative.characterStates[speaker]
  if (!runtime) return
  if (runtime.status === 'dead') {
    add(
      findings,
      'error',
      'dead-speaker',
      speaker,
      state.calendar.day,
      'a pending scene has a dead speaker',
    )
  }
  if (
    runtime.status === 'alive' &&
    runtime.location !== 'travelling' &&
    runtime.location !== 'unknown' &&
    index.destinations.has(runtime.location) &&
    runtime.location !== state.player.location
  ) {
    add(
      findings,
      'error',
      'speaker-elsewhere',
      speaker,
      state.calendar.day,
      `a pending scene puts the speaker at ${runtime.location}, not ${state.player.location}`,
    )
  }
}

function checkJourney(state: GameState, index: ContentIndex, findings: ContinuityFinding[]): void {
  const journey = state.narrative.journey
  if (!journey) return
  const route = index.routes.get(journey.route)
  if (!route) {
    add(
      findings,
      'error',
      'journey-route',
      journey.route,
      state.calendar.day,
      'a journey uses a missing route',
    )
    return
  }
  if (journey.origin !== route.from && journey.origin !== route.to) {
    add(
      findings,
      'error',
      'journey-origin',
      journey.route,
      state.calendar.day,
      `a journey starts at ${journey.origin}, which is not an end of the route`,
    )
  }
  if (journey.destination !== route.from && journey.destination !== route.to) {
    add(
      findings,
      'error',
      'journey-destination',
      journey.route,
      state.calendar.day,
      `a journey ends at ${journey.destination}, which is not an end of the route`,
    )
  }
  if (state.world.routeStates[journey.route] === 'closed') {
    add(
      findings,
      'error',
      'closed-route-in-use',
      journey.route,
      state.calendar.day,
      'a journey is underway on a route the world has closed',
    )
  }
}

function checkLanguages(
  state: GameState,
  index: ContentIndex,
  findings: ContinuityFinding[],
): void {
  for (const [id, language] of Object.entries(state.player.languages)) {
    if (!index.languages.has(id)) continue
    const thresholds = thresholdsOrDefault(index.languages.get(id)?.thresholds)
    const expected = tierForXp(language.xp, thresholds)
    if (language.tier !== expected) {
      add(
        findings,
        'error',
        'language-tier',
        id,
        state.calendar.day,
        `stored tier ${language.tier} does not match ${expected} for ${language.xp} XP`,
      )
    }
  }
}

function checkObjects(state: GameState, findings: ContinuityFinding[]): void {
  const seen = new Set<string>()
  for (const record of state.world.objects) {
    if (seen.has(record.id)) {
      add(
        findings,
        'error',
        'object-uniqueness',
        record.id,
        state.calendar.day,
        'an object has two saved placements',
      )
    }
    seen.add(record.id)
  }
}

function checkAges(state: GameState, index: ContentIndex, findings: ContinuityFinding[]): void {
  const today = formatDate(state.calendar.day)
  const todayDay = parseDate(today)
  for (const [id, runtime] of Object.entries(state.narrative.characterStates)) {
    const character = index.characters.get(id)
    if (!character?.born) continue
    // A malformed date is content the linter already rejects; continuity reports what it
    // can and must not throw in the middle of a long run, so it reuses the lenient parse.
    const bornDay = tryParseDate(character.born)
    if (bornDay === null) continue
    const present = runtime.status === 'alive' && index.destinations.has(runtime.location)
    if (present && bornDay > todayDay) {
      add(
        findings,
        'error',
        'birth-window',
        id,
        state.calendar.day,
        `a character born ${character.born} is present at ${runtime.location} on ${today}`,
      )
    }
  }
}

function checkArcs(state: GameState, index: ContentIndex, findings: ContinuityFinding[]): void {
  for (const [id, runtime] of Object.entries(state.narrative.arcStates)) {
    const arc = index.arcs.get(id)
    if (!arc) {
      add(
        findings,
        'error',
        'arc-missing',
        id,
        state.calendar.day,
        'an arc state points at a missing arc',
      )
      continue
    }
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    if (!beat) {
      add(
        findings,
        'error',
        'arc-beat',
        id,
        state.calendar.day,
        `current beat ${runtime.current} is not in the arc`,
      )
      continue
    }
    const endings = [...arc.resolutionStates, ...arc.failureStates]
    if (runtime.stranded && !endings.some((ending) => ending.beat === beat.id)) {
      add(
        findings,
        'warning',
        'arc-stranded',
        id,
        state.calendar.day,
        `beat ${beat.id} has no successor and no ending`,
      )
    }
  }
}

function checkDuplicates(index: ContentIndex, findings: ContinuityFinding[]): void {
  for (const destination of index.destinations.values()) {
    const placeIds = new Set<string>()
    for (const place of destination.places) {
      if (placeIds.has(place.id)) {
        add(
          findings,
          'error',
          'duplicate-place',
          destination.id,
          0,
          `place ${place.id} appears twice`,
        )
      }
      placeIds.add(place.id)
    }
    const goods = new Set<string>()
    for (const row of destination.market?.goods ?? []) {
      if (goods.has(row.item)) {
        add(
          findings,
          'error',
          'duplicate-market-row',
          destination.id,
          0,
          `${row.item} has two market rows`,
        )
      }
      goods.add(row.item)
    }
  }
  for (const route of index.routes.values()) {
    const modes = new Set<string>()
    for (const mode of route.modes) {
      if (modes.has(mode.id)) {
        add(findings, 'error', 'duplicate-mode', route.id, 0, `mode ${mode.id} appears twice`)
      }
      modes.add(mode.id)
    }
  }
}

export function checkContinuity(
  state: GameState,
  index: ContentIndex,
  options: ContinuityOptions = {},
): ContinuityFinding[] {
  const findings: ContinuityFinding[] = []
  if (options.checkFacts !== false) checkFactContradictions(index, findings)
  checkPendingScene(state, index, findings)
  if (options.checkJourney !== false) checkJourney(state, index, findings)
  checkLanguages(state, index, findings)
  checkObjects(state, findings)
  checkAges(state, index, findings)
  checkArcs(state, index, findings)
  checkDuplicates(index, findings)
  return findings
}
