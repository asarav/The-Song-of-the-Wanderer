/**
 * Scheduled events and eligibility.
 *
 * Scheduling is keyed by due day with a stable ID tie-break, so two saves of the same
 * run fire in the same order. Events may be date-driven, condition-driven, or chained by
 * another event's `schedule` effect (`docs/WORLD_MODEL.md` §3).
 */

import type { DslContent } from '../dsl'
import { evaluateCondition } from '../dsl'
import { applyEffects } from '../dsl'
import type { EventDef } from '../content'
import type { ContentIndex } from '../content'
import type { RngCursor } from '../rng'
import type { GameState, ScheduledEvent } from '../state'
import type { DomainEvent } from '../kernel'
import { hash32 } from '../text/hash'
import { tryParseDate } from '../time'
import { applyPropagations, runPendingPropagations, variantFor } from '../world'
import { runReactions } from './reactions'
import { shareEventKnowledge } from './memory'
import { storyletCandidates } from './storylets'

export interface SchedulerContext {
  state: GameState
  index: ContentIndex
  content: DslContent
  rng: RngCursor
  events: DomainEvent[]
}

/** How many chained events may fire in one pass before we stop. */
const MAX_CHAIN = 64

export function lastFiredDay(state: GameState, eventId: string): number | undefined {
  return state.narrative.storyletCooldowns[eventId]
}

export function isOnCooldown(state: GameState, event: EventDef): boolean {
  const last = lastFiredDay(state, event.id)
  if (last === undefined) return false
  if (event.once) return true
  if (!event.cooldownDays) return false
  return state.calendar.day < last + event.cooldownDays
}

/** Where the player is: a destination ID, or a route ID while travelling. */
function playerScopeMatches(
  state: GameState,
  event: EventDef,
  index: ContentIndex,
  routeId?: string,
): boolean {
  const scope = event.scope
  if (!scope) return true

  // A route deck is planned before departure, while `player.location` is still the
  // origin. Read the route being planned, or every route-scoped event is refused.
  const location = routeId ?? state.player.location
  const inDestinations = scope.destinations?.includes(location) ?? false
  const onRoute = scope.routes?.includes(location) ?? false
  const waypoint =
    scope.waypoints?.some((entry) => {
      const [routeId, waypointId] = entry.split('#')
      return routeId === location && Boolean(waypointId)
    }) ?? false
  const inRegions =
    scope.regions?.some((region) => {
      const destination = index.destinations.get(location)
      if (destination) return destination.region === region
      const route = index.routes.get(location)
      if (!route) return false
      return (
        index.destinations.get(route.from)?.region === region ||
        index.destinations.get(route.to)?.region === region
      )
    }) ?? false
  const hasScope = Boolean(
    scope.destinations?.length ||
    scope.routes?.length ||
    scope.regions?.length ||
    scope.waypoints?.length,
  )
  if (!hasScope) return true
  return inDestinations || onRoute || waypoint || inRegions
}

export function isEligible(
  state: GameState,
  event: EventDef,
  content: DslContent,
  rng: RngCursor,
  index?: ContentIndex,
  routeId?: string,
): boolean {
  if (isOnCooldown(state, event)) return false
  if (event.dateRange) {
    const from = tryParseDate(event.dateRange.from)
    const to = event.dateRange.to ? tryParseDate(event.dateRange.to) : Infinity
    if (from === null || (to !== null && state.calendar.day < from)) return false
    if (to !== Infinity && to !== null && state.calendar.day > to) return false
  }
  if (index && !playerScopeMatches(state, event, index, routeId)) return false
  return evaluateCondition(event.conditions, { state, content, rng })
}

/**
 * Due events in firing order: earliest day, then the event's authored priority, then ID.
 * Priority is authored on every event and used to be ignored; a major event that is due
 * today must not wait behind a storylet that happens to sort first.
 */
export function dueScheduled(state: GameState, index?: ContentIndex): ScheduledEvent[] {
  return state.world.scheduled
    .filter((entry) => entry.dueDay <= state.calendar.day)
    .slice()
    .sort((a, b) => {
      if (a.dueDay !== b.dueDay) return a.dueDay - b.dueDay
      const left = index?.events.get(a.event)?.priority ?? 0
      const right = index?.events.get(b.event)?.priority ?? 0
      if (left !== right) return right - left
      return a.event.localeCompare(b.event)
    })
}

function removeScheduled(state: GameState, entry: ScheduledEvent): void {
  const index = state.world.scheduled.indexOf(entry)
  if (index >= 0) state.world.scheduled.splice(index, 1)
}

/** Apply an event's consequences. Shared by scheduled firing and encounter resolution. */
export function applyEvent(
  ctx: SchedulerContext,
  event: EventDef,
  options: { presentScene?: boolean } = {},
): { presented: boolean } {
  // An open scene owns the screen. A due scene waits in the queue until the player closes
  // the scene in front of them; it must never replace that scene mid-conversation.
  if (
    options.presentScene !== false &&
    event.scene &&
    ctx.state.narrative.pending &&
    ctx.state.narrative.pending.dialogue !== event.scene
  ) {
    const day = ctx.state.calendar.day
    if (
      !ctx.state.world.scheduled.some((entry) => entry.event === event.id && entry.dueDay <= day)
    ) {
      ctx.state.world.scheduled.push({ event: event.id, dueDay: day, source: 'queued' })
    }
    return { presented: false }
  }

  // `once` is not re-entered: a scheduled entry that fires twice is a content bug, and the
  // cooldown record is what makes the second refusal visible instead of silent.
  if (event.once && lastFiredDay(ctx.state, event.id) !== undefined) {
    ctx.events.push({ type: 'EffectSkipped', effect: event.id, reason: 'event already fired' })
    return { presented: false }
  }

  ctx.state.narrative.storyletCooldowns[event.id] = ctx.state.calendar.day
  ctx.events.push({ type: 'EventFired', event: event.id })

  applyEffects(event.effects, ctx)
  // Everyone the event names was there: they learn what it taught the traveller.
  shareEventKnowledge(ctx, event)
  // A character who authored an answer to this event gives it now, before follow-ups.
  runReactions(ctx, { eventId: event.id })
  applyPropagations(ctx, event.propagation, event.id)

  for (const followUp of event.followUps ?? []) {
    if (followUp.conditions && !evaluateCondition(followUp.conditions, ctx)) continue
    const dueDay = ctx.state.calendar.day + (followUp.inDays ?? 0)
    ctx.state.world.scheduled.push({ event: followUp.event, dueDay, source: event.id })
    ctx.events.push({ type: 'EventScheduled', event: followUp.event, dueDay })
  }

  if (typeof event.journal === 'string') {
    if (!ctx.state.knowledge.journalEntries.includes(event.journal)) {
      ctx.state.knowledge.journalEntries.push(event.journal)
    }
    ctx.events.push({ type: 'JournalEntryAdded', entry: event.journal })
  }

  if (options.presentScene !== false && event.scene) {
    const dialogue = ctx.index.dialogues.get(event.scene)
    if (dialogue) {
      // A scene with a place is staged there, without moving the traveller: the place
      // selects the stage, while `player.location` stays the destination the day belongs to.
      // A generated road variant opens on its own node in the archetype's scene; an
      // ordinary event starts the dialogue where its author put the beginning.
      const node =
        event.sceneNode && dialogue.nodes[event.sceneNode] ? event.sceneNode : dialogue.start
      ctx.state.narrative.pending = {
        kind: 'dialogue',
        dialogue: dialogue.id,
        node,
        event: event.id,
        ...(event.place && event.place !== 'anywhere' ? { place: event.place } : {}),
      }
      ctx.events.push({ type: 'DialoguePresented', dialogue: dialogue.id, node })
      return { presented: true }
    }
  }

  return { presented: false }
}

/**
 * Whether a scene event can open where the traveller is standing right now.
 *
 * A scene staged `anywhere` still needs a stage, and a deck is not one: a sea leg has no
 * road, no yard and no gate under it. Before this rule the Act I dying man could be met on
 * the Cyprus crossing, with his path and cistern nowhere near the boat. A scene that waits
 * keeps its place in the queue and opens at the next port or road.
 */
export function stageableNow(state: GameState, event: EventDef, index: ContentIndex): boolean {
  if (!event.scene) return true
  if (event.place && event.place !== 'anywhere') return true
  const journey = state.narrative.journey
  if (!journey) return true
  return index.routes.get(journey.route)?.kind !== 'sea'
}

/**
 * Fire everything due today, in stable order. A scene pauses the queue: the remaining
 * due events stay scheduled and fire on the next command.
 */
export function fireDue(ctx: SchedulerContext): void {
  runPendingPropagations(ctx)
  deliverRumors(ctx)
  // A pending scene or conflict holds the floor. Due events stay queued and fire on the
  // first command after the scene closes, in their stable order.
  if (ctx.state.narrative.pending || ctx.state.narrative.conflict) return

  for (let chain = 0; chain < MAX_CHAIN; chain += 1) {
    const due = dueScheduled(ctx.state, ctx.index)
    // A scene that waits for its stage stays scheduled; the day can fire the rest.
    const next = due.find((entry) => {
      const event = ctx.index.events.get(entry.event)
      return !event || stageableNow(ctx.state, event, ctx.index)
    })
    if (!next) return

    removeScheduled(ctx.state, next)
    const event = ctx.index.events.get(next.event)
    if (!event) {
      ctx.events.push({ type: 'EffectSkipped', effect: next.event, reason: 'unknown event' })
      continue
    }
    if (!isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index)) continue

    const applied = applyEvent(ctx, event)
    if (applied.presented) return
  }
}

/**
 * Deliver rumors whose day has come. The entry is knowledge, not truth: it records what the
 * traveller was told, with the variant's own words and its reliability after the hops.
 */
export function deliverRumors(ctx: SchedulerContext): void {
  const due = ctx.state.world.rumorDeliveries
    .filter((entry) => entry.dueDay <= ctx.state.calendar.day)
    .sort((a, b) => (a.dueDay === b.dueDay ? a.rumor.localeCompare(b.rumor) : a.dueDay - b.dueDay))

  for (const delivery of due) {
    const at = ctx.state.world.rumorDeliveries.indexOf(delivery)
    if (at >= 0) ctx.state.world.rumorDeliveries.splice(at, 1)
    const rumor = ctx.index.rumors.get(delivery.rumor)
    if (!rumor) {
      ctx.events.push({ type: 'EffectSkipped', effect: delivery.rumor, reason: 'unknown rumor' })
      continue
    }

    const roll = hash32(
      `${ctx.state.meta.seed}|${rumor.id}|${delivery.destination}|${delivery.dueDay}`,
    )
    const variant = variantFor(rumor, (roll % 1000) / 1000, (condition) =>
      evaluateCondition(condition, ctx),
    )

    ctx.state.knowledge.entries.push({
      fact: rumor.about,
      learnedAt: ctx.state.calendar.day,
      source: 'rumor',
      reliability: Math.max(0, Math.min(1, delivery.reliability * (1 - variant.distortion * 0.5))),
      belief: 'believed',
      detail: variant.text,
      rumor: rumor.id,
    })
    ctx.events.push({
      type: 'KnowledgeLearned',
      fact: rumor.about,
      source: 'rumor',
      belief: 'believed',
    })
    ctx.events.push({
      type: 'RumorArrived',
      rumor: rumor.id,
      destination: delivery.destination,
      day: ctx.state.calendar.day,
    })
  }
}

/**
 * The most recently fired storylet, if any. Its tone tags are what the next draw avoids:
 * three vignettes about the same craft in a row is a rut, not a world.
 */
export function lastStorylet(state: GameState, index: ContentIndex): EventDef | undefined {
  let latest: { event: EventDef; day: number } | undefined
  for (const event of index.events.values()) {
    if (event.kind !== 'storylet' || (event.tags ?? []).length === 0) continue
    const day = state.narrative.storyletCooldowns[event.id]
    if (day === undefined) continue
    if (
      !latest ||
      day > latest.day ||
      (day === latest.day && event.id.localeCompare(latest.event.id) < 0)
    ) {
      latest = { event, day }
    }
  }
  return latest?.event
}

/**
 * Choose an encounter for a journey slot.
 *
 * Only eligible, non-major events are drawn, by authored weight, from the seeded
 * `encounters` stream. Major events are scheduled, never random (spec §20.4). A candidate
 * that shares a tone tag with the last storylet is held back while another candidate
 * remains, so pools vary rather than repeat.
 */
export function selectEncounter(
  ctx: SchedulerContext,
  candidates: readonly { event: string; weight: number }[],
  routeId?: string,
): EventDef | null {
  const eligible = candidates
    .map((candidate) => ({
      event: ctx.index.events.get(candidate.event),
      weight: candidate.weight,
    }))
    .filter((entry): entry is { event: EventDef; weight: number } => Boolean(entry.event))
    .filter((entry) => !entry.event.major)
    .filter((entry) => entry.weight > 0)
    .filter((entry) => isEligible(ctx.state, entry.event, ctx.content, ctx.rng, ctx.index, routeId))

  if (eligible.length === 0) return null

  const lastTags = new Set(lastStorylet(ctx.state, ctx.index)?.tags ?? [])
  const fresh =
    lastTags.size === 0
      ? eligible
      : eligible.filter((entry) => !(entry.event.tags ?? []).some((tag) => lastTags.has(tag)))
  const varied = fresh.length > 0 ? fresh : eligible

  // Priority first, then seeded weight within the winning priority. A quiet scene with a
  // higher authored priority must not be drowned out by a larger pool of small ones.
  const best = Math.max(...varied.map((entry) => entry.event.priority))
  const pool = varied.filter((entry) => entry.event.priority === best)
  const picked = ctx.rng.weightedPick(
    'encounters',
    pool.map((entry) => ({ value: entry.event, weight: entry.weight })),
  )
  return picked ?? null
}

/**
 * The day a traveller spends at a destination.
 *
 * At most one authored encounter is drawn from the place's `day` band, before the night
 * that follows it. It uses the same authored weights, cooldowns and seeded stream as any
 * other encounter. Major events are never drawn here; they are scheduled.
 */
export function fireDay(ctx: SchedulerContext): void {
  if (ctx.state.narrative.pending || ctx.state.narrative.journey) return
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return

  // The place's own table plus its pooled day storylets. A pool can reach an event the
  // table does not list (a temple scene after a lesson, say), while a listed event keeps
  // its authored weight.
  const candidates = new Map<string, number>()
  for (const entry of destination.day?.events ?? []) candidates.set(entry.event, entry.weight)
  for (const entry of storyletCandidates(ctx.index, destination.id, [
    'arrival',
    'market',
    'harbor',
    'temple',
  ])) {
    if (!candidates.has(entry.event)) candidates.set(entry.event, entry.weight)
  }
  if (candidates.size === 0) return

  const event = selectEncounter(
    ctx,
    [...candidates].map(([id, weight]) => ({ event: id, weight })),
  )
  if (!event) return
  if (event.once && lastFiredDay(ctx.state, event.id) !== undefined) return
  applyEvent(ctx, event)
}

/**
 * The night that follows a day at a destination.
 *
 * At most one authored encounter is drawn from the place's `night` band, by authored
 * weight from the seeded encounters stream, and only when nothing else already has the
 * traveller's attention. Major events are never drawn here: they are scheduled. A night
 * with no encounter is still a night — the interface shows the place after dark and the
 * next command is morning.
 */
export function fireNight(ctx: SchedulerContext): void {
  if (ctx.state.narrative.pending || ctx.state.narrative.journey) return
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return

  const candidates = new Map<string, number>()
  for (const entry of destination.night?.events ?? []) candidates.set(entry.event, entry.weight)
  for (const entry of storyletCandidates(ctx.index, destination.id, ['evening'])) {
    if (!candidates.has(entry.event)) candidates.set(entry.event, entry.weight)
  }
  if (candidates.size === 0) return

  const event = selectEncounter(
    ctx,
    [...candidates].map(([id, weight]) => ({ event: id, weight })),
  )
  if (!event) return
  applyEvent(ctx, event)
}
