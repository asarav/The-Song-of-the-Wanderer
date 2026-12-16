/**
 * Journeys.
 *
 * A journey is a corridor with authored slots. Slots are generated once, at departure,
 * from the seeded streams and then stored in the save, so a reload mid-crossing resumes
 * exactly (M2-T04).
 *
 * The player's `location` is the route ID while travelling. Arrival is the only place
 * that sets it back to a destination.
 */

import { advanceDaysLearning } from '../culture'
import { hash32 } from '../text/hash'
import { project } from '../geo'
import { wildsAlong } from '../wild'
import { applyEffects } from '../dsl'
import type { TravelGround } from '../content'
import type { EventDef, RouteDef, TravelModeDef } from '../content'
import type { Journey, JourneySlot } from '../state'
import type { KernelContext } from '../kernel'
import { advanceGenerations } from './families'
import { recognise } from './recognition'
import { applyEvent, isEligible, selectEncounter } from './scheduler'
import {
  assessHazard,
  dangerWeight,
  isOutlawKind,
  planLegs,
  plannedDays,
  roadDanger,
  spendSupplies,
} from '../world'
import type { JourneyLegPlan } from '../world'

/** The grounds on which a patrol may be offered (M9f-T04). */
const PATROL_GROUNDS: readonly TravelGround[] = ['coast', 'approach', 'river']

/** The archetype whose variants are written for the moment of setting out. */
const DEPARTURE_ARCHETYPE = 'archetype.departure'

/** A crossing of this many days or fewer is a short hop; beyond it, a long haul. */
const SHORT_TRIP_DAYS = 3

/** Days of travel one drawn beat covers: a leg of four days carries two beats. */
const DAYS_PER_BEAT = 2

/** The most beats one leg carries, however far it runs. */
const MAX_BEATS_PER_LEG = 4

/** The ground each leg of a crossing covers, by its authored segment kind. */
function legGrounds(route: RouteDef, legs: number): TravelGround[] {
  const fallback: TravelGround = route.kind === 'sea' ? 'coast' : 'road'
  return Array.from(
    { length: legs },
    (_, leg) => (route.segments?.[leg]?.kind ?? fallback) as TravelGround,
  )
}

/**
 * Draw the crossing's encounter slots.
 *
 * Each leg has a deck: the route's authored archetype variants that were written for
 * the ground underfoot. One or two are drawn, by authored weight — a scene has no draw
 * priority — and the road's danger decides how much weight violence, authority and wildlife
 * carry, and whether a leg carries one more beat than its length alone would. A variant is drawn at most once per crossing, so a later leg never
 * repeats the first leg's scene. Patrols are offered only near a coast, an approach or
 * a river; a scripted encounter is only eligible while its reading of the world (the
 * open thread it names) is true.
 */
export function generateSlots(
  ctx: KernelContext,
  route: RouteDef,
  days: number,
  departDay: number,
): JourneySlot[] {
  const legs = Math.max(1, route.segments?.length ?? Math.ceil(days / 2))
  const grounds = legGrounds(route, legs)
  // The leg windows are the same boundaries `planLegs` builds: segment days are
  // weights, so a draw belongs to the leg the traveller is actually on.
  const weights = (route.segments ?? []).map((segment) => segment.days ?? 1)
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let passed = 0
  const ends = weights.map((weight, index) => {
    passed += weight
    return index === weights.length - 1 ? days : Math.round((passed / total) * days)
  })
  // The floor an author sets for a leg. The ceiling is the leg's own length, not the
  // authored `max`: distance, not content, decides how many beats a long leg carries.
  const low = Math.max(0, route.encountersPerJourney.min)
  // The danger is derived once per crossing: a road cannot be safe on one leg and lawless on
  // the next, and the drawn scenes stay replayable because nothing here is stored.
  const danger = roadDanger(ctx.state, route, ctx.index)
  // A lawless road carries one more beat per leg than its length alone would give: travellers
  // are stopped more often, not merely stopped harder.
  const dangerBeats = danger.band === 'lawless' ? 1 : 0
  const slots: JourneySlot[] = []
  const scheduled = new Set<string>()
  const add = (atDay: number, event: string): void => {
    if (scheduled.has(event)) return
    scheduled.add(event)
    slots.push({ atDay, event })
  }
  const deckFor = (ground: TravelGround) =>
    route.encounters
      .map((entry) => ({ entry, event: ctx.index.events.get(entry.event) }))
      .filter((candidate): candidate is { entry: typeof candidate.entry; event: EventDef } =>
        Boolean(candidate.event),
      )
      .filter(({ entry }) => entry.weight > 0)
      .filter(({ event }) => !event.ground || event.ground.includes(ground))
      .filter(({ event }) =>
        isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index, route.id),
      )
      .filter(({ event }) => !scheduled.has(event.id))

  // The setting-out beat. Every crossing opens with one scene written for the ground it
  // leaves from and for how long it runs: a short hop or a long haul. It is drawn once,
  // at the first day, and the leg decks never draw it again, so a departure cannot
  // arrive halfway along the road.
  const band = days <= SHORT_TRIP_DAYS ? 'short' : 'long'
  // The pool is every authored setting-out beat, not a route deck: a deck holds three to
  // five archetypes, and the departure is not one of them.
  const departureDeck = [...ctx.index.events.values()]
    .filter((event) => event.archetype === DEPARTURE_ARCHETYPE)
    .filter((event) => event.tags?.includes(band) ?? false)
    // A route that names its setting-out beat keeps it. The pool knows the band and the
    // ground, not the harbour, so two short crossings drew the same opening (M9q-T14).
    .filter((event) => !route.departureVariant || event.variant === route.departureVariant)
    .filter((event) => !event.ground || event.ground.some((kind) => grounds.includes(kind)))
    .filter((event) => isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index, route.id))
    .sort((a, b) => a.id.localeCompare(b.id))
  if (departureDeck.length > 0) {
    // The beat is chosen by the route, the day and the band, never by the random streams:
    // the crossing's own draws stay exactly as they were, and a reload still replays this.
    const choice = hash32(`${route.id}:${departDay}:${band}`) % departureDeck.length
    const picked = departureDeck[choice]
    if (picked) add(departDay, picked.id)
  }

  for (let leg = 0; leg < legs; leg += 1) {
    const ground = grounds[leg] ?? 'road'
    const deck = deckFor(ground)
      .filter(({ event }) => event.placement !== 'patrol' || PATROL_GROUNDS.includes(ground))
      .filter(({ event }) => event.archetype !== DEPARTURE_ARCHETYPE)
    if (deck.length === 0) continue

    // The days the leg takes set how many beats it carries, not a die: one beat for every
    // two days, never below the route's authored floor and never above the cap. A two-day
    // leg carries one beat, a six-day leg three.
    const from = (leg === 0 ? 0 : (ends[leg - 1] ?? 0)) + 1
    const to = Math.max(from, ends[leg] ?? days)
    const legDays = Math.max(1, to - from + 1)
    // The beats a leg's length alone earns. A lawless leg adds one more, and that one is
    // trouble: the road that stops a traveller more often stops them with a patrol, a
    // toll, an animal or men in the way, not with a dry well.
    const earned = Math.max(low, Math.ceil(legDays / DAYS_PER_BEAT))
    const count = Math.min(MAX_BEATS_PER_LEG, earned + dangerBeats)
    if (count === 0) continue
    const outlaw = deck.filter(({ entry, event }) => isOutlawKind(entry.kind ?? event.archetype))
    for (let draw = 0; draw < count; draw += 1) {
      const offset = ctx.rng.nextInt('travel', from, to)
      const pool = draw >= earned && outlaw.length > 0 ? outlaw : deck
      const remaining = pool.filter(({ event }) => !scheduled.has(event.id))
      if (remaining.length === 0) break
      const picked = ctx.rng.weightedPick(
        'encounters',
        remaining.map(({ entry, event }) => ({
          value: event.id,
          weight: entry.weight * dangerWeight(entry.kind ?? event.archetype, danger),
        })),
      )
      if (picked) add(departDay + offset, picked)
    }
  }

  return slots.sort((a, b) =>
    a.atDay === b.atDay ? a.event.localeCompare(b.event) : a.atDay - b.atDay,
  )
}

/** The whole crossing, planned once: its length, its leg boundaries and its scenes. */
export interface RoadPlan {
  days: number
  legs: JourneyLegPlan[]
  slots: JourneySlot[]
}

/**
 * Plan a crossing from distance, pace and ground. `startJourney` stores this plan, so
 * the day count, the leg boundaries and the drawn scenes cannot disagree.
 */
export function planRoad(
  ctx: KernelContext,
  route: RouteDef,
  mode: TravelModeDef,
  days?: number,
  departDay: number = ctx.state.calendar.day,
): RoadPlan {
  const length = days ?? plannedDays(ctx.state, route, mode)
  return {
    days: length,
    legs: planLegs(ctx.state, route, mode, departDay, length),
    slots: generateSlots(ctx, route, length, departDay),
  }
}

export function startJourney(
  ctx: KernelContext,
  route: RouteDef,
  modeId: string,
  days?: number,
  /** The end of the corridor being sailed to; defaults to the route's authored end. */
  destination: string = route.to,
): Journey {
  const mode = route.modes.find((candidate) => candidate.id === modeId)
  if (!mode) throw new RangeError(`Unknown travel mode "${modeId}".`)

  // The line the traveller takes is seeable ground. A wild place near it becomes
  // knowledge at departure, in the same list the chart reads, so a ruin passed on the
  // road is drawn from then on and an unpassed one stays off the chart.
  const from = ctx.index.destinations.get(ctx.state.player.location)?.geo
  const to = ctx.index.destinations.get(destination)?.geo
  if (from && to) {
    const line: { x: number; y: number }[] = []
    for (let step = 0; step <= 12; step += 1) {
      const t = step / 12
      line.push(
        project({
          lon: from.lon + (to.lon - from.lon) * t,
          lat: from.lat + (to.lat - from.lat) * t,
        }),
      )
    }
    for (const id of wildsAlong(ctx.index, line)) {
      if (!ctx.state.knowledge.knownDestinations.includes(id)) {
        ctx.state.knowledge.knownDestinations.push(id)
      }
    }
  }

  const departDay = ctx.state.calendar.day
  const plan = planRoad(ctx, route, mode, days, departDay)
  const length = plan.days
  // Road work belongs to one crossing. A new departure clears the camp, the game in
  // hand, and the debts a failed search left on this crossing's legs.
  for (const flag of ['road.camped', 'road.game', 'road.hunt-failed', 'road.dry-well']) {
    delete ctx.state.player.flags[flag]
  }
  const legs = plan.legs
  // Departure is the first leg boundary. This is the only place the road spends
  // supplies before arrival; walking around the port and sailing a day never do.
  const first = legs[0]
  if (first) {
    spendSupplies(ctx, first.supplies, 'leg')
  }
  const journey: Journey = {
    route: route.id,
    mode: mode.id,
    origin: ctx.state.player.location,
    destination,
    departedAt: departDay,
    arrivesAt: departDay + length,
    slots: plan.slots,
    nextSlot: 0,
    legs,
    leg: 0,
  }

  // One derived question per journey. The answer is a scene from the route's authored
  // outcomes, never an inline random table. Rescues and wrecks are content.
  const hazard = assessHazard(ctx.state, route, mode, destination, ctx.index)
  if (hazard) {
    const roll = ctx.rng.nextInt('hazard', 1, 100)
    ctx.events.push({
      type: 'HazardRolled',
      route: route.id,
      mode: mode.id,
      chance: hazard.chance,
      roll,
    })
    if (roll <= hazard.chance) {
      const picked = ctx.rng.weightedPick(
        'hazard',
        route.hazard?.outcomes.map((outcome) => ({
          value: outcome.event,
          weight: outcome.weight,
        })) ?? [],
      )
      if (picked && !journey.slots.some((slot) => slot.event === picked)) {
        const atDay = departDay + ctx.rng.nextInt('hazard', 1, length)
        journey.slots.push({ atDay, event: picked })
        journey.slots.sort((a, b) =>
          a.atDay === b.atDay ? a.event.localeCompare(b.event) : a.atDay - b.atDay,
        )
        ctx.events.push({ type: 'HazardTriggered', route: route.id, event: picked })
      }
    }
  }

  // Boarding a crossing teaches it: the route is knowledge from the moment the
  // traveller is on it, whether they heard of it or marked a fogged point for it.
  if (!ctx.state.knowledge.knownRoutes.includes(route.id)) {
    ctx.state.knowledge.knownRoutes.push(route.id)
  }
  ctx.state.player.location = route.id
  ctx.state.narrative.journey = journey
  ctx.events.push({
    type: 'JourneyStarted',
    route: route.id,
    mode: mode.id,
    arrivesAt: journey.arrivesAt,
  })
  return journey
}

/**
 * Move the journey forward to its next stop, presenting a scene if one is due.
 *
 * Loops because a slot may hold an event that is no longer eligible: in that case the
 * journey skips it and continues.
 */
export function continueJourney(ctx: KernelContext, options: { advance?: boolean } = {}): void {
  const advance = options.advance !== false
  const journey = ctx.state.narrative.journey
  if (!journey) return
  // A fight or a parley holds the road. No later slot may fire while it is open, or an
  // authored conflict would be swallowed by one already on the screen.
  if (ctx.state.narrative.conflict) return
  if (ctx.state.narrative.pending) return

  // A choice on the road can spend the last of the traveller's strength. The road does
  // not kill them: it gives them back to the last port, lighter and later.
  if (ctx.state.player.flags['road.exhausted']) {
    collapseJourney(ctx, journey)
    return
  }

  for (let guard = 0; guard < 32; guard += 1) {
    // A slot earlier in this pass may have opened a conflict. Stop here, not at the top
    // of the call, or a second event that day would be swallowed by the first one.
    if (ctx.state.narrative.conflict) return
    // Pay a boundary before the scene on the same day. The leg is a road expense,
    // not a scene cost, and the player should see the supplies already spent. A
    // leg's supplies are paid when that leg begins: the current leg's last day.
    // Paying at the next leg's end would spend the last leg's cost on arrival.
    const nextLeg = journey.legs[journey.leg + 1]
    const currentLeg = journey.legs[journey.leg]
    if (nextLeg && currentLeg && ctx.state.calendar.day >= currentLeg.endsAt) {
      journey.leg += 1
      spendSupplies(ctx, nextLeg.supplies, 'leg')
      ctx.events.push({
        type: 'LegCompleted',
        route: journey.route,
        leg: nextLeg.id,
        endsAt: nextLeg.endsAt,
        food: ctx.state.player.food,
        water: ctx.state.player.water,
      })
      continue
    }

    const slot = journey.slots[journey.nextSlot]

    if (slot && slot.atDay <= journey.arrivesAt && slot.atDay <= ctx.state.calendar.day) {
      journey.nextSlot += 1
      const event = ctx.index.events.get(slot.event)
      if (!event) continue
      // A slot chosen at departure may have stopped being possible: the once-flag fired
      // elsewhere, a condition lapsed, the road's season turned. Re-check it here, or the
      // crossing plays a scene that the world has already ruled out.
      if (!isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index)) continue
      const applied = applyEvent(ctx, event)
      if (applied.presented) return
      continue
    }

    // Wait only until the next boundary or scene: the current leg's last day is
    // where the next leg begins and its supplies are paid. Arrival is the last
    // boundary and does not spend a leg of its own.
    const slotTarget = slot ? Math.min(slot.atDay, journey.arrivesAt) : journey.arrivesAt
    const boundary = nextLeg && currentLeg ? currentLeg.endsAt : journey.arrivesAt
    const target = Math.min(slotTarget, boundary)
    if (ctx.state.calendar.day < target) {
      // A scene that has just closed returns the player to the crossing screen. The
      // crossing does not spend unseen days or open the next scene by itself: the player
      // reads the day, the distance left and the next stop, then chooses to go on.
      if (!advance) return
      const days = target - ctx.state.calendar.day
      advanceDaysLearning(ctx, days)
      ctx.events.push({ type: 'TimeAdvanced', days, day: ctx.state.calendar.day })
      continue
    }

    arrive(ctx)
    return
  }
}

/** Resume a crossing after a scene without spending a day or opening the next scene. */
export function resumeJourney(ctx: KernelContext): void {
  continueJourney(ctx, { advance: false })
}

/**
 * The return from exhaustion. The traveller wakes at the port they left, two days later,
 * with one load gone and enough strength to try again. The journal and the story survive;
 * the time, the cargo and the distance do not.
 */
function collapseJourney(ctx: KernelContext, journey: Journey): void {
  const route = ctx.index.routes.get(journey.route)
  ctx.state.narrative.journey = null
  ctx.state.player.flags['road.exhausted'] = false
  ctx.state.player.location = journey.origin
  ctx.state.player.health = 2
  advanceDaysLearning(ctx, 2)
  ctx.events.push({ type: 'TimeAdvanced', days: 2, day: ctx.state.calendar.day })
  applyEffects([{ loseCargo: { quantity: 1 } }], ctx)
  ctx.events.push({
    type: 'JourneyCollapsed',
    route: journey.route,
    origin: journey.origin,
    day: ctx.state.calendar.day,
  })

  const dialogueId = route?.exhaustionDialogue
  const dialogue = dialogueId ? ctx.index.dialogues.get(dialogueId) : undefined
  if (dialogue) {
    ctx.state.narrative.pending = {
      kind: 'dialogue',
      dialogue: dialogue.id,
      node: dialogue.start,
    }
    ctx.events.push({
      type: 'DialoguePresented',
      dialogue: dialogue.id,
      node: dialogue.start,
    })
  }
}

function arrive(ctx: KernelContext): void {
  const journey = ctx.state.narrative.journey
  if (!journey) return

  ctx.state.player.location = journey.destination
  ctx.state.narrative.journey = null

  if (!ctx.state.knowledge.knownDestinations.includes(journey.destination)) {
    ctx.state.knowledge.knownDestinations.push(journey.destination)
  }

  ctx.state.player.deeds.push({
    id: `deed.travelled.${journey.route}.${ctx.state.calendar.day}`,
    kind: 'travelled',
    day: ctx.state.calendar.day,
    // Read as "travelled · <crossing>" at "<place>": the deed is the crossing, the
    // place is where it put the traveller.
    place: journey.destination,
    subject: journey.route,
    witnesses: [],
    knowledge: [],
  })

  ctx.events.push({
    type: 'JourneyArrived',
    destination: journey.destination,
    day: ctx.state.calendar.day,
  })

  // A dry arrival is not scenery. If the waterskin is empty when the hull touches, the
  // road leaves its mark: the thirsty state appears here, with the arrival, instead of
  // waiting for the map chip to explain it later.
  if (
    ctx.state.player.water <= 0 &&
    !ctx.state.player.afflictions.some((entry) => entry.id === 'aff.thirst')
  ) {
    applyEffects(
      [{ affliction: { id: 'aff.thirst', source: 'arrived with an empty waterskin' } }],
      ctx,
    )
  }

  // A long crossing can outlast an authored generation, so the family clock runs before
  // anyone is asked whether they know the traveller.
  advanceGenerations(ctx)

  // Arrival scenes are authored on the destination, never drawn at random.
  const destination = ctx.index.destinations.get(journey.destination)
  if (destination?.onArrival) {
    const event = ctx.index.events.get(destination.onArrival)
    if (event && isEligible(ctx.state, event, ctx.content, ctx.rng)) {
      applyEvent(ctx, event)
    }
  }

  recognise(ctx)
}

/** Present the next encounter slot without travelling further (used by tests and the UI). */
export function peekJourney(state: { narrative: { journey: Journey | null } }): Journey | null {
  return state.narrative.journey
}

export function routeEncounterCandidates(ctx: KernelContext, routeId: string) {
  const route = ctx.index.routes.get(routeId)
  if (!route) return null
  const danger = roadDanger(ctx.state, route, ctx.index)
  const weighted = route.encounters.map((entry) => ({
    event: entry.event,
    weight:
      entry.weight *
      dangerWeight(entry.kind ?? ctx.index.events.get(entry.event)?.archetype, danger),
  }))
  return selectEncounter(ctx, weighted, routeId)
}
