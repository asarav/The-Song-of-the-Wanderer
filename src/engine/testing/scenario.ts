/**
 * Scenario runner.
 *
 * A scenario is data: an opening state, a list of entries, and assertions on the final
 * state or the events the run emitted. It is the engine's regression tool — every
 * mechanic gets one, and a failure is a typed result naming the scenario, the seed and
 * the step, with a readable trace instead of a stack trace.
 *
 * Two registries keep the vocabulary open:
 *
 * - `SCENARIO_ACTIONS` — entry kinds that are not engine commands (`save`). An entry is
 *   either a `Command` (it has a `type`) or an action (it has a `kind`).
 * - `ASSERTION_MATCHERS` — the comparison kinds (`equals`, `contains`, `length`).
 *
 * Adding either is one registry line, never a branch in the runner.
 */

import type { ContentIndex } from '../content'
import { createDslContent } from '../content'
import { conflictMoveOrder } from '../conflict'
import { continueJourney } from '../narrative'
import type { Command, DomainEvent, KernelContext } from '../kernel'
import { newGame, reduce } from '../kernel'
import { advanceBeat, dueBeats, openArcs, runDirector, type DueBeat } from '../narrative'
import { RngCursor } from '../rng'
import { deserialize, serialize } from '../save'
import { createInitialState, type GameState, type NewGameInput } from '../state'
import { isGameDate, parseDate } from '../time'

/**
 * The timestamp every save step writes. The engine has no clock (ADR-0003), so the
 * runner injects a constant and two runs of one scenario stay byte-identical.
 */
export const SCENARIO_SAVED_AT = '1970-01-01T00:00:00.000Z'

export type ScenarioActionKind = 'save' | 'presentArcScene' | 'runDirector' | 'resolveTravel'

/** An entry that is not an engine command. */
export interface ScenarioAction {
  kind: ScenarioActionKind
  /** The arc whose current authored beat should be presented. */
  arc?: string
}

export type ScenarioEntry = Command | ScenarioAction

export interface ScenarioStart extends Omit<NewGameInput, 'seed'> {
  /** Defaults to the scenario's seed when omitted. */
  seed?: string
  /** `1230-04-01`. Converted to a day count before the first entry. */
  date?: string
}

export type AssertionTarget = 'state' | 'events' | 'steps'

export interface ScenarioAssertion {
  /** Resolve against the final state (default) or the run's emitted events. */
  target?: AssertionTarget
  /** Resolve against one step's record instead of the run. */
  step?: number
  path: string
  equals?: unknown
  contains?: unknown
  notContains?: unknown
  length?: number
  /** Count array entries matching a partial object. */
  count?: { match: Record<string, unknown>; equals: number }
  /** Require matching entries to appear in this order, with others between them allowed. */
  order?: Record<string, unknown>[]
  /** No two events of one type and key may share an in-world day. */
  noRepeatPerDay?: { event: string; key: string }
}

export interface Scenario {
  id: string
  seed: string
  start: ScenarioStart
  /** When true the run opens through `newGame`, so arrival scenes fire. */
  newGame?: boolean
  /** Rejections this branch deliberately tests. Every other rejection fails the run. */
  expectRejected?: number
  commands: ScenarioEntry[]
  assert: ScenarioAssertion[]
}

export interface ScenarioStep {
  index: number
  /** The in-world day after the step. */
  day: number
  /** `command` for engine intents, otherwise the action kind. */
  kind: string
  command?: Command | undefined
  accepted: boolean
  reason?: string | undefined
  eventTypes: string[]
  /** The events this step emitted, for payload assertions. */
  events: DomainEvent[]
}

export interface ScenarioFailure {
  path: string
  message: string
  /** The step the assertion was scoped to, when it named one. */
  step?: number
}

export interface ScenarioResult {
  id: string
  seed: string
  ok: boolean
  steps: ScenarioStep[]
  failures: ScenarioFailure[]
  /** Rejections this run deliberately expected. */
  expectedRejected: number
  finalState: GameState
}

interface StepContext {
  state: GameState
  index: ContentIndex
}

interface StepOutcome {
  state: GameState
  events: DomainEvent[]
  rejected?: string
}

type StepRuntime = (ctx: StepContext, action: ScenarioAction) => StepOutcome

/**
 * The action registry. `save` writes the run through the save module's plain-JSON
 * envelope, reads it back, and continues from the loaded state — the round trip M1-T07
 * checks, exercised inside a scenario instead of beside it.
 */
/** The health an answer spends, from its authored effects. */
function healthDelta(choice: { effects?: unknown[] | undefined } | undefined): number {
  if (!choice?.effects) return 0
  let delta = 0
  for (const effect of choice.effects) {
    if (!effect || typeof effect !== 'object') continue
    const value = (effect as { health?: unknown }).health
    if (typeof value === 'number') delta += value
  }
  return delta
}

/** Would taking this answer spend the traveller's last point of health? */
function wouldCollapse(
  choice: { effects?: unknown[] | undefined } | undefined,
  health: number,
): boolean {
  return healthDelta(choice) <= -health
}

export const SCENARIO_ACTIONS: Record<ScenarioActionKind, StepRuntime> = {
  save: ({ state }) => {
    const text = JSON.stringify(serialize(state, { savedAt: SCENARIO_SAVED_AT }))
    const loaded = deserialize(JSON.parse(text) as unknown)
    if (!loaded.ok) return { state, events: [], rejected: loaded.error.message }
    return { state: loaded.state, events: [] }
  },
  // A scenario may ask the director for a character's authored beat without waiting a
  // day. This is the same pipeline a due beat uses; it only removes the harness's clock.
  presentArcScene: ({ state, index }, action) => {
    if (!action.arc) return { state, events: [], rejected: 'Name the arc to present.' }
    if (!state.narrative.arcStates[action.arc]) openArcs(state, index)
    const runtime = state.narrative.arcStates[action.arc]
    if (!runtime) return { state, events: [], rejected: `Arc ${action.arc} has not started.` }
    if (state.narrative.pending) {
      return { state, events: [], rejected: 'Finish the scene in front of you first.' }
    }
    const arc = index.arcs.get(action.arc)
    const beat = arc?.beats.find((entry) => entry.id === runtime.current)
    if (!arc || !beat)
      return { state, events: [], rejected: `Arc ${action.arc} has no current beat.` }

    const ctx: KernelContext = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const due: DueBeat = {
      arc,
      beat,
      owner: arc.owner,
      present:
        dueBeats(state, index, ctx).find((entry) => entry.arc.id === arc.id)?.present ?? true,
    }
    if (!advanceBeat(ctx, due)) {
      return { state, events: [], rejected: `Arc ${action.arc} could not present ${beat.id}.` }
    }
    return { state: ctx.state, events: ctx.events }
  },
  // Travel is generated: the deck draws a different authored scene on each seed. A
  // scenario therefore resolves whichever travel scene is present instead of naming a
  // fixed scene that may not have been drawn.
  resolveTravel: ({ state, index }) => {
    const events: DomainEvent[] = []
    const ctx: KernelContext = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events,
    }
    // Travel through every generated scene until the crossing arrives: a journey is
    // no longer a single instant command now that each leg draws its own scene.
    for (let guard = 0; guard < 64; guard += 1) {
      const conflict = ctx.state.narrative.conflict
      if (conflict) {
        if (conflict.ended) {
          const left = reduce(ctx.state, { type: 'leaveConflict' }, index)
          if (left.rejected) return { state: ctx.state, events, rejected: left.rejected.reason }
          ctx.state = left.state
          ctx.rng = new RngCursor(ctx.state.rng)
          events.push(...left.events.map((sequenced) => sequenced.event))
          continue
        }
        const def = index.conflicts.get(conflict.encounter)
        if (!def) return { state: ctx.state, events, rejected: 'A travel conflict is missing.' }
        const wild = ctx.state.narrative.wild?.place ?? null
        const candidates = conflictMoveOrder(ctx.state, def, wild)
        let result: ReturnType<typeof reduce> | null = null
        let refusal = 'A travel conflict offers no move.'
        for (const move of candidates) {
          const attempted = reduce(ctx.state, { type: 'conflictMove', move }, index)
          if (attempted.rejected) {
            refusal = attempted.rejected.reason
            continue
          }
          result = attempted
          break
        }
        if (!result) return { state: ctx.state, events, rejected: refusal }
        ctx.state = result.state
        ctx.rng = new RngCursor(ctx.state.rng)
        events.push(...result.events.map((sequenced) => sequenced.event))
        continue
      }
      const pending = ctx.state.narrative.pending
      if (!pending) {
        if (!ctx.state.narrative.journey) {
          // The crossing has landed with no scene open. Run one no-op day command so the
          // scheduler fires anything the arrival made due, as the player's next command would.
          const flushed = reduce(ctx.state, { type: 'advanceTime', days: 0 }, index)
          if (!flushed.rejected) {
            ctx.state = flushed.state
            ctx.rng = new RngCursor(ctx.state.rng)
            events.push(...flushed.events.map((sequenced) => sequenced.event))
            if (ctx.state.narrative.pending) continue
          }
          break
        }
        continueJourney(ctx)
        continue
      }
      if (pending.kind !== 'dialogue') break
      // The crossing owns its road scenes and the arrival it puts in front of the
      // traveller. A scene the destination raises afterwards belongs to the scenario.
      if (
        !ctx.state.narrative.journey &&
        !pending.dialogue.endsWith('.arrival') &&
        !pending.event?.endsWith('.arrival')
      ) {
        break
      }
      const dialogue = index.dialogues.get(pending.dialogue)
      const node = dialogue?.nodes[pending.node]
      if (!node)
        return { state: ctx.state, events, rejected: 'A travel scene is missing from the content.' }
      if (node.choices.length === 0) {
        return { state: ctx.state, events, rejected: 'A travel scene offers no answer.' }
      }
      // The runner is not a player: it prefers an answer that does not spend health,
      // then one that does not spend the last of it, and only then any accepted answer.
      // A generated scene must not collapse a storyline the scenario is reaching.
      const deltas = node.choices.map((choice) => healthDelta(choice))
      const orders = [
        deltas.flatMap((delta, choice) => (delta >= 0 ? [choice] : [])),
        deltas.flatMap((_, choice) =>
          wouldCollapse(node.choices[choice], ctx.state.player.health) ? [] : [choice],
        ),
        node.choices.map((_, choice) => choice),
      ]
      let resolved = false
      let refusal = 'A travel scene offers no answer you can follow.'
      for (const order of orders) {
        for (const choice of order) {
          const result = reduce(ctx.state, { type: 'resolveEncounter', choice }, index)
          if (result.rejected) {
            refusal = result.rejected.reason
            continue
          }
          ctx.state = result.state
          ctx.rng = new RngCursor(ctx.state.rng)
          events.push(...result.events.map((sequenced) => sequenced.event))
          resolved = true
          break
        }
        if (resolved) break
      }
      if (!resolved) return { state: ctx.state, events, rejected: refusal }
    }
    return { state: ctx.state, events }
  },
  runDirector: ({ state, index }) => {
    const ctx: KernelContext = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    runDirector(ctx)
    return { state: ctx.state, events: ctx.events }
  },
}

export function isScenarioAction(entry: ScenarioEntry): entry is ScenarioAction {
  return 'kind' in entry
}

/**
 * Resolve `a.b.0.c` against a value.
 *
 * Keys may themselves contain dots (`relationships[\"char.ugarit.amnit\"]`), so at each
 * object step the longest matching key wins. Arrays use a single numeric segment.
 */
export function resolvePath(value: unknown, path: string): unknown {
  if (path === '') return value
  const segments = path.split('.')
  let current: unknown = value
  let index = 0

  while (index < segments.length) {
    if (current === null || current === undefined) return undefined

    if (Array.isArray(current)) {
      const arrayIndex = Number(segments[index])
      if (!Number.isInteger(arrayIndex)) return undefined
      current = current[arrayIndex]
      index += 1
      continue
    }

    if (typeof current !== 'object') return undefined
    const record = current as Record<string, unknown>

    let matched = false
    for (let end = segments.length; end > index; end -= 1) {
      const key = segments.slice(index, end).join('.')
      if (Object.prototype.hasOwnProperty.call(record, key)) {
        current = record[key]
        index = end
        matched = true
        break
      }
    }
    if (!matched) return undefined
  }

  return current
}

export type AssertionKind =
  'equals' | 'contains' | 'notContains' | 'length' | 'count' | 'order' | 'noRepeatPerDay'

interface AssertionMatcher {
  /** `null` when the assertion holds, otherwise the readable reason it does not. */
  check: (actual: unknown, assertion: ScenarioAssertion) => string | null
}

const show = (value: unknown): string => JSON.stringify(value) ?? String(value)

/** True when every field named by `expected` matches the corresponding field of `actual`. */
function matchesSubset(actual: unknown, expected: unknown): boolean {
  if (expected === null || typeof expected !== 'object') return show(actual) === show(expected)
  if (actual === null || typeof actual !== 'object') return false
  return Object.entries(expected as Record<string, unknown>).every(([key, value]) =>
    matchesSubset((actual as Record<string, unknown>)[key], value),
  )
}

/** The matcher registry. Checked in a fixed order so a failure message is stable. */
export const ASSERTION_MATCHERS: Record<AssertionKind, AssertionMatcher> = {
  equals: {
    check: (actual, assertion) =>
      show(actual) === show(assertion.equals)
        ? null
        : `expected ${show(assertion.equals)}, found ${show(actual)}`,
  },
  contains: {
    check: (actual, assertion) => {
      const expected = assertion.contains
      const holds = Array.isArray(actual)
        ? actual.some((item) => show(item) === show(expected))
        : typeof actual === 'string' && typeof expected === 'string'
          ? actual.includes(expected)
          : false
      return holds ? null : `expected to contain ${show(expected)}, found ${show(actual)}`
    },
  },
  notContains: {
    check: (actual, assertion) => {
      const expected = assertion.notContains
      const holds = Array.isArray(actual)
        ? actual.every((item) => show(item) !== show(expected))
        : typeof actual === 'string' && typeof expected === 'string'
          ? !actual.includes(expected)
          : true
      return holds ? null : `expected not to contain ${show(expected)}, found ${show(actual)}`
    },
  },
  length: {
    check: (actual, assertion) => {
      const actualLength =
        Array.isArray(actual) || typeof actual === 'string' ? actual.length : undefined
      return actualLength === assertion.length
        ? null
        : `expected length ${String(assertion.length)}, found ${String(actualLength)}`
    },
  },
  count: {
    check: (actual, assertion) => {
      const spec = assertion.count
      if (!spec) return 'count needs a match and an expected total'
      const found = Array.isArray(actual)
        ? actual.filter((item) => matchesSubset(item, spec.match)).length
        : 0
      return found === spec.equals
        ? null
        : `expected ${spec.equals} matching ${show(spec.match)}, found ${found}`
    },
  },
  order: {
    check: (actual, assertion) => {
      const list = Array.isArray(actual) ? actual : []
      let at = 0
      for (const expected of assertion.order ?? []) {
        while (at < list.length && !matchesSubset(list[at], expected)) at += 1
        if (at === list.length) {
          return `expected ${show(expected)} in order, but it is missing after ${at} entries`
        }
        at += 1
      }
      return null
    },
  },
  noRepeatPerDay: {
    check: (actual, assertion) => {
      const spec = assertion.noRepeatPerDay
      if (!spec) return 'noRepeatPerDay needs an event type and a key'
      const steps = Array.isArray(actual) ? (actual as ScenarioStep[]) : []
      const seen = new Set<string>()
      for (const step of steps) {
        for (const event of step.events) {
          if (event.type !== spec.event) continue
          const key = resolvePath(event, spec.key)
          const id = `${step.day}:${String(key)}`
          if (seen.has(id)) {
            return `${spec.event} ${String(key)} fired twice on day ${step.day}`
          }
          seen.add(id)
        }
      }
      return null
    },
  },
}

const ASSERTION_ORDER: AssertionKind[] = [
  'equals',
  'contains',
  'notContains',
  'length',
  'count',
  'order',
  'noRepeatPerDay',
]

function scopeOf(
  state: GameState,
  steps: ScenarioStep[],
  events: DomainEvent[],
  assertion: ScenarioAssertion,
): { value: unknown } | { failure: ScenarioFailure } {
  if (assertion.step !== undefined) {
    const step = steps[assertion.step]
    if (!step) {
      return {
        failure: {
          path: assertion.path,
          step: assertion.step,
          message: `step ${assertion.step} does not exist in this run`,
        },
      }
    }
    return {
      value: {
        kind: step.kind,
        command: step.command,
        accepted: step.accepted,
        reason: step.reason,
        eventTypes: step.eventTypes,
        events: step.events,
      },
    }
  }

  if (assertion.target === 'events') {
    return { value: { types: events.map((event) => event.type), events } }
  }

  if (assertion.target === 'steps') return { value: steps }

  return { value: state }
}

function checkAssertion(
  state: GameState,
  steps: ScenarioStep[],
  events: DomainEvent[],
  assertion: ScenarioAssertion,
): ScenarioFailure | null {
  const scope = scopeOf(state, steps, events, assertion)
  if ('failure' in scope) return scope.failure

  const actual = resolvePath(scope.value, assertion.path)

  for (const kind of ASSERTION_ORDER) {
    if (!(kind in assertion)) continue
    const message = ASSERTION_MATCHERS[kind].check(actual, assertion)
    if (message) {
      return {
        path: assertion.path,
        message,
        ...(assertion.step === undefined ? {} : { step: assertion.step }),
      }
    }
  }

  return null
}

function reasonOf(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  return message.split('\n')[0] ?? 'the scenario could not be run'
}

/**
 * Build the opening state, or say why it cannot be built.
 *
 * A scenario file is authored data, so a bad date or an override the state schema refuses
 * must come back as a failure naming the field — never as a thrown `RangeError`/ZodError.
 */
function openingOf(
  scenario: Scenario,
  index: ContentIndex,
): { state: GameState } | { failure: ScenarioFailure } {
  const start = { ...scenario.start }
  if (start.date) {
    if (!isGameDate(start.date)) {
      return {
        failure: {
          path: 'start.date',
          message: `"${start.date}" is not a valid game date (expected YYYY-MM-DD)`,
        },
      }
    }
    start.day = parseDate(start.date)
    delete start.date
  }

  /*
   * A road cannot be known without its far end: `unlockRoute` adds both ends in play, so a
   * scenario that seeds only `knownRoutes` must get the same map. Without this the known
   * crossing is drawn as fog and cannot be booked from the map (C27).
   */
  if ((start.knownRoutes?.length ?? 0) > 0) {
    const ends = new Set(start.knownDestinations ?? [])
    for (const id of start.knownRoutes ?? []) {
      const route = index.routes.get(id)
      if (!route) continue
      ends.add(route.from)
      ends.add(route.to)
    }
    start.knownDestinations = [...ends]
  }

  try {
    const state = scenario.newGame
      ? newGame({ ...start, seed: scenario.seed }, index).state
      : createInitialState({ ...start, seed: scenario.seed })
    return { state }
  } catch (error) {
    return {
      failure: { path: 'start', message: `The opening state was refused: ${reasonOf(error)}` },
    }
  }
}

export function runScenario(scenario: Scenario, index: ContentIndex): ScenarioResult {
  const opening = openingOf(scenario, index)

  if ('failure' in opening) {
    // Nothing ran, so nothing can be asserted. The result still carries a buildable opening
    // for the scenario's seed so `finalState` stays a state; `ok` is false and the single
    // failure names the field to fix.
    return {
      id: scenario.id,
      seed: scenario.seed,
      ok: false,
      steps: [],
      failures: [opening.failure],
      expectedRejected: scenario.expectRejected ?? 0,
      finalState: createInitialState({ seed: scenario.seed, location: 'dest.ugarit' }),
    }
  }

  let state = opening.state
  const steps: ScenarioStep[] = []
  const events: DomainEvent[] = []

  scenario.commands.forEach((entry, stepIndex) => {
    const failed = (reason: string, kind: string, command?: Command): void => {
      steps.push({
        index: stepIndex,
        day: state.calendar.day,
        kind,
        command,
        accepted: false,
        reason,
        eventTypes: [],
        events: [],
      })
    }

    try {
      if (isScenarioAction(entry)) {
        const runtime = SCENARIO_ACTIONS[entry.kind as ScenarioActionKind]
        if (!runtime) {
          failed(`Unknown scenario action "${String(entry.kind)}".`, String(entry.kind))
          return
        }

        const outcome = runtime({ state, index }, entry)
        steps.push({
          index: stepIndex,
          day: state.calendar.day,
          kind: entry.kind,
          accepted: !outcome.rejected,
          reason: outcome.rejected,
          eventTypes: outcome.events.map((event) => event.type),
          events: outcome.events,
        })
        events.push(...outcome.events)
        if (!outcome.rejected) state = outcome.state
        return
      }

      // An authored scenario that names the scene it wants should not fail because a
      // destination raised an ambient scene first. Answer that scene and let the day
      // continue to the named one; the scenario still asserts the scene it asked for.
      const dismissed: DomainEvent[] = []
      const target = entry.type === 'chooseChoice' ? entry.dialogue : undefined
      if (target || entry.type === 'travel' || entry.type === 'book') {
        for (let guard = 0; guard < 6; guard += 1) {
          const pending = state.narrative.pending
          if (!pending || pending.kind !== 'dialogue') break
          if (target && pending.dialogue === target) break
          const dialogue = index.dialogues.get(pending.dialogue)
          const node = dialogue?.nodes[pending.node]
          let advanced = false
          for (let choice = 0; choice < (node?.choices.length ?? 0); choice += 1) {
            const attempt = reduce(state, { type: 'resolveEncounter', choice }, index)
            if (attempt.rejected) continue
            state = attempt.state
            dismissed.push(...attempt.events.map((sequenced) => sequenced.event))
            advanced = true
            break
          }
          if (!advanced) break
        }
      }

      const result = reduce(state, entry, index)
      const emitted = [...dismissed, ...result.events.map((sequenced) => sequenced.event)]
      steps.push({
        index: stepIndex,
        day: result.rejected ? state.calendar.day : result.state.calendar.day,
        kind: 'command',
        command: entry,
        accepted: !result.rejected,
        reason: result.rejected?.reason,
        eventTypes: emitted.map((event) => event.type),
        events: emitted,
      })
      events.push(...emitted)
      if (!result.rejected) state = result.state
    } catch (error) {
      // A handler that throws is a bug, not an expected refusal; the run still ends with a
      // typed step failure naming the step instead of unwinding out of the runner.
      failed(
        `The runner could not run this step: ${reasonOf(error)}`,
        isScenarioAction(entry) ? String(entry.kind) : 'command',
        isScenarioAction(entry) ? undefined : entry,
      )
    }
  })

  const failures = scenario.assert
    .map((assertion) => checkAssertion(state, steps, events, assertion))
    .filter((failure): failure is ScenarioFailure => failure !== null)

  const rejected = steps.filter((step) => !step.accepted).length
  const expectedRejected = scenario.expectRejected ?? 0
  if (rejected !== expectedRejected) {
    failures.push({
      path: 'expectRejected',
      message: `expected ${String(expectedRejected)} rejected step(s), found ${String(rejected)}`,
    })
  }

  return {
    id: scenario.id,
    seed: scenario.seed,
    ok: failures.length === 0,
    steps,
    failures,
    expectedRejected,
    finalState: state,
  }
}

export function formatTrace(result: ScenarioResult): string {
  const lines: string[] = [
    `scenario ${result.id} (seed "${result.seed}") — ${result.ok ? 'ok' : 'FAILED'}`,
  ]

  for (const step of result.steps) {
    const marker = step.accepted ? '  ' : 'x '
    const what = step.command ? step.command.type : step.kind
    lines.push(
      `${marker}${step.index}. ${what}${
        step.reason ? ` (rejected: ${step.reason})` : ''
      }${step.eventTypes.length ? ` [${step.eventTypes.join(', ')}]` : ''}`,
    )
  }

  for (const failure of result.failures) {
    lines.push(
      `${failure.step === undefined ? '!' : `! step ${failure.step} ·`} ${failure.path}: ${failure.message}`,
    )
  }

  return lines.join('\n')
}
