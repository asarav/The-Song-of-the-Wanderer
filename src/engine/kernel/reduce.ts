/**
 * `reduce(state, command, content) → { state, events, rejected? }`
 *
 * Pure and deterministic (ADR-0003). The reducer clones the incoming state, runs one
 * handler from a registry, fires any due scheduled events, then commits RNG state and
 * event sequence numbers. Expected failure returns the original state and a reason.
 */

import { applyWildYield, enterWildPlace, resolveWildAction } from '../wild'
import { commitCrime } from '../crime'
import { applyHonorDeed, honorDeedRecorded, recordHonorDeed, resolveHonorGate } from '../honor'
import { lootConflict, refusalOf, resolveConflictMove, standingBand } from '@engine/conflict'
import { characterName, createDslContent, type ContentIndex } from '../content'
import { applyEffects, evaluateCondition } from '../dsl'
import {
  CARAVAN_MODE,
  cargoWeight,
  deriveMarket,
  deriveService,
  quoteBuy,
  quoteSell,
  serviceOffered,
} from '../economy'
import { abandonContract, expireContracts } from '../contracts'
import { resolveChoice, startDialogue } from '../narrative'
import { continueJourney, startJourney } from '../narrative'
import {
  advanceGenerations,
  applyEvent,
  expirePromises,
  fireDay,
  fireDue,
  fireNight,
  isEligible,
  presentChainedEnding,
  runDirector,
  stageableNow,
} from '../narrative'
import { RngCursor } from '../rng'
import { blockingGate, expireObligations } from '../society'
import { bodyOf, cloneState, runOver, type GameState } from '../state'
import { advanceDaysLearning } from '../culture'
import {
  exertionOf,
  foodReserve,
  FREE_WATER_FLAG,
  freeWaterReady,
  journeyFare,
  performSurvivalAction,
  plannedDays,
  quoteTravel,
  resolveExploreLeg,
  routeProblem,
  routeTolls,
  spendSupplies,
  supplyCapacity,
} from '../world'
import {
  COMMAND_SCHEMAS,
  commandTypeOf,
  type Command,
  type CommandDefinition,
  type CommandType,
} from './commands'
import type { KernelContext } from './context'
import type { SequencedEvent } from './events'

export interface CommandResult {
  state: GameState
  events: SequencedEvent[]
  rejected?: { reason: string }
}

type Handler = (ctx: KernelContext, command: Command) => string | null

/** Longest single time jump a command may request. */
const MAX_JUMP_DAYS = 365

function guardTravel(ctx: KernelContext): string | null {
  if (ctx.state.narrative.journey) return 'You are already on the road.'
  return null
}

/**
 * A booked place is good for its departure day only. Waiting past the day loses the fare;
 * a carrier that does not sail returns it. The record is cleared once, so no later command
 * can charge or refund the same booking twice.
 */
function settleBooking(ctx: KernelContext): void {
  const booking = ctx.state.narrative.booking
  if (!booking) return

  const route = ctx.index.routes.get(booking.route)
  const service = route?.services?.find((candidate) => candidate.id === booking.service)
  if (!route || !service) {
    ctx.state.narrative.booking = null
    return
  }

  const view = deriveService(ctx.state, route, service, ctx.index)
  const hereSize = ctx.index.destinations.get(ctx.state.player.location)?.size
  if (!serviceOffered(view, ctx.state.player.location, hereSize)) {
    ctx.state.narrative.booking = null
    applyEffects([{ money: booking.farePaid }], ctx)
    ctx.events.push({
      type: 'PassageCancelled',
      route: route.id,
      service: service.id,
      refund: booking.farePaid,
    })
    return
  }

  if (ctx.state.calendar.day < booking.departureDay) return

  if (view.cancelled) {
    ctx.state.narrative.booking = null
    applyEffects([{ money: booking.farePaid }], ctx)
    ctx.events.push({
      type: 'PassageCancelled',
      route: route.id,
      service: service.id,
      refund: booking.farePaid,
    })
    return
  }

  if (ctx.state.calendar.day > booking.departureDay) {
    ctx.state.narrative.booking = null
    ctx.events.push({
      type: 'PassageMissed',
      route: route.id,
      service: service.id,
      day: booking.departureDay,
      farePaid: booking.farePaid,
    })
  }
}

/** Take a place aboard a scheduled passage; the fare is paid now, not at the rail. */
const explore: Handler = (ctx, command) => {
  if (command.type !== 'explore') return 'Wrong command.'
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  if (ctx.state.narrative.pending) return 'Finish what is in front of you first.'
  if (ctx.state.narrative.journey) return 'You are already on the road.'

  const resolution = resolveExploreLeg(ctx.state, ctx.index, command, command.mode)
  if ('reason' in resolution) return resolution.reason

  // A fogged point is not a discount. It is quoted before its route is knowledge, and it
  // pays the same fare, the same open tolls and the same exertion a heard crossing pays.
  // A refusal here leaves the fog exactly as it was.
  const quote = quoteTravel(ctx.state, resolution.route.id, resolution.mode.id, ctx.index, 0, false)
  if (!quote.ok || !quote.mode) return quote.reason ?? 'You cannot travel that way.'
  const mode = quote.mode

  const tolls = routeTolls(ctx.state, resolution.route, ctx.index)
  const tollTotal = tolls.reduce((sum, toll) => sum + toll.amount, 0)
  for (const toll of tolls) {
    ctx.events.push({
      type: 'TollPaid',
      route: resolution.route.id,
      gate: toll.gate,
      amount: toll.amount,
    })
  }
  applyEffects(
    [{ money: -(journeyFare(ctx.state, mode) + tollTotal) }, { health: -exertionOf(mode) }],
    ctx,
  )
  ctx.state.narrative.booking = null
  delete ctx.state.player.flags['road.exhausted']

  // Knowledge is written only after the crossing is paid for: a refused mark teaches
  // nothing, and a point seen along the line clears the fog as saved knowledge. The
  // names that were new are kept for the chart, which says what the fog gave up.
  const fresh: string[] = []
  for (const id of resolution.revealed) {
    if (!ctx.state.knowledge.knownDestinations.includes(id)) {
      ctx.state.knowledge.knownDestinations.push(id)
      fresh.push(id)
    }
  }
  if (fresh.length > 0) ctx.state.player.flags['map.fresh'] = fresh.join(',')
  for (const id of resolution.learnedRoutes) {
    if (!ctx.state.knowledge.knownRoutes.includes(id)) {
      ctx.state.knowledge.knownRoutes.push(id)
    }
  }
  ctx.state.player.flags['map.markedPoint'] = `${command.x.toFixed(2)},${command.y.toFixed(2)}`
  startJourney(
    ctx,
    resolution.route,
    mode.id,
    plannedDays(ctx.state, resolution.route, mode),
    resolution.landfall.id,
  )
  continueJourney(ctx)
  return null
}

const book: Handler = (ctx, command) => {
  if (command.type !== 'book') return 'Wrong command.'
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  if (ctx.state.narrative.pending) return 'Finish what is in front of you first.'
  if (ctx.state.narrative.booking) return 'You have already taken a place aboard.'

  const route = ctx.index.routes.get(command.route)
  if (!route) return 'There is no such crossing.'
  const problem = routeProblem(ctx.state, route, ctx.index)
  if (problem) return problem
  if (ctx.state.player.location !== route.from && ctx.state.player.location !== route.to) {
    return 'You are not at either end of this crossing.'
  }

  const service = route.services?.find((candidate) => candidate.id === command.service)
  if (!service) return 'No passage leaves this crossing under that name.'
  const mode = route.modes.find((candidate) => candidate.id === service.mode)
  if (!mode) return 'That passage has no boat.'

  const view = deriveService(ctx.state, route, service, ctx.index)
  if (view.cancelled) return view.cancelNote ?? 'That passage is not sailing.'
  if (!view.available) return view.unavailableNote ?? 'That passage is not open to you.'
  const hereSize = ctx.index.destinations.get(ctx.state.player.location)?.size
  if (!serviceOffered(view, ctx.state.player.location, hereSize)) {
    return view.mode === CARAVAN_MODE
      ? 'No caravan is leaving from here.'
      : 'That passage does not leave from here.'
  }
  if (cargoWeight(ctx.state, ctx.index) > service.capacity) {
    return 'Your cargo is too heavy for this passage.'
  }
  if (view.fare > ctx.state.player.money) return 'You cannot pay the passage.'

  applyEffects([{ money: -view.fare }], ctx)
  ctx.state.narrative.booking = {
    service: service.id,
    route: route.id,
    mode: mode.id,
    owner: service.owner.id,
    departureDay: view.nextDeparture,
    farePaid: view.fare,
  }
  ctx.events.push({
    type: 'PassageBooked',
    route: route.id,
    service: service.id,
    departureDay: view.nextDeparture,
    fare: view.fare,
  })
  return null
}

/** Set down an open contract and apply its authored failure consequences. */
const abandonContractCommand: Handler = (ctx, command) => {
  if (command.type !== 'abandonContract') return 'Wrong command.'
  const def = ctx.content.contract(command.contract)
  if (!def) return 'That contract is not in the content.'
  if (!abandonContract(ctx, command.contract)) return 'That contract is not open.'
  applyEffects(def.onFail ?? [], ctx)
  return null
}

/** Give up a booked place on purpose. The fare is forfeited; the record is cleared. */
const giveUpBooking: Handler = (ctx, command) => {
  if (command.type !== 'giveUpBooking') return 'Wrong command.'
  const booking = ctx.state.narrative.booking
  if (!booking) return 'You have not taken a place aboard.'

  ctx.state.narrative.booking = null
  ctx.events.push({
    type: 'PassageGivenUp',
    route: booking.route,
    service: booking.service,
    farePaid: booking.farePaid,
  })
  return null
}

/**
 * The clock and everything an ordinary day brings: learning, bookings, promises,
 * obligations, contracts, generations, the director, and a town's shade and water.
 * One implementation, so a day taken as a debt is the same day as any other.
 */
function passDays(ctx: KernelContext, days: number): void {
  advanceDaysLearning(ctx, days)
  ctx.events.push({ type: 'TimeAdvanced', days, day: ctx.state.calendar.day })
  settleBooking(ctx)
  expirePromises(ctx)
  expireObligations(ctx)
  for (const contract of expireContracts(ctx)) {
    applyEffects(ctx.content.contract(contract)?.onFail ?? [], ctx)
  }
  advanceGenerations(ctx)
  runDirector(ctx)
  // Time in a settled place is not only the clock: water, shade and a roof are
  // treatments an ordinary day can supply. It never cures a wound or a curse.
  if (ctx.index.destinations.has(ctx.state.player.location)) {
    applyEffects([{ treatment: 'town' }], ctx)
  }
}

const advanceTime: Handler = (ctx, command) => {
  if (command.type !== 'advanceTime') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 0 || command.days > MAX_JUMP_DAYS) {
    return 'Time cannot pass that way.'
  }
  /*
   * A day on the crossing is the crossing's own control: the boat goes on. A journey still
   * refuses a montage, so an authored beat cannot be skipped by jumping over its day, and
   * it refuses to be left at all except one day at a time. Before this, the crossing screen
   * had nothing to press when no scene was open (ADR-0088).
   */
  const onTheRoad = Boolean(ctx.state.narrative.journey)
  if (onTheRoad && command.days > 1) return 'One day at a time on the crossing.'
  const blocked = guardTravel(ctx)
  if (blocked && !onTheRoad) return blocked
  if (command.days === 0) return null

  passDays(ctx, command.days)
  if (onTheRoad) continueJourney(ctx)
  return null
}

const rest: Handler = (ctx, command) => {
  if (command.type !== 'rest') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 1 || command.days > 30) {
    return 'You can rest for between one and thirty days.'
  }
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  const provisions = Math.max(1, Math.ceil(command.days / 2))
  const short = foodReserve(ctx.state) < provisions || ctx.state.player.water < provisions
  /*
   * A traveller who has collapsed in a settlement is taken in: with nothing to eat, one
   * day's rest still returns one reserve, so zero health is never a dead end where the run
   * is still alive (Perilous ends the run before this command is reached). With provisions
   * in hand, rest works as normal.
   */
  const collapsed = short && ctx.state.player.health === 0
  if (short && ctx.state.player.health > 0) {
    return 'You do not have the provisions to rest that long.'
  }
  if (collapsed && command.days !== 1) return 'You can only lie up a day at a time.'

  advanceDaysLearning(ctx, command.days)
  ctx.events.push({ type: 'TimeAdvanced', days: command.days, day: ctx.state.calendar.day })
  settleBooking(ctx)
  expirePromises(ctx)
  expireObligations(ctx)
  for (const contract of expireContracts(ctx)) {
    applyEffects(ctx.content.contract(contract)?.onFail ?? [], ctx)
  }
  advanceGenerations(ctx)
  runDirector(ctx)
  // Rest is the only command that restores the one health track, and it now draws on
  // the same food and water a passage does. The healing keeps its authored pace; the
  // price is what makes a long rest a choice rather than a free reset.
  applyEffects([{ health: collapsed ? 1 : command.days * 2 }], ctx)
  if (!collapsed) spendSupplies(ctx, { food: provisions, water: provisions }, 'rest')
  applyEffects([{ treatment: 'rest' }, { treatment: 'town' }], ctx)
  return null
}

/** The kinds of place that offer a day's paid work: a quay, a market or a workshop. */
const WORK_PLACES = ['harbour', 'market', 'workshop']

/**
 * A day's labour. The fallback that keeps a broke traveller from being stranded: three
 * shekels, one day, one reserve. A quay, a market and a workshop all hire; every
 * destination has at least one, so no settlement is a dead end for an empty purse.
 *
 * The work never takes the last reserve. A traveller at one health can still earn a
 * meal, and a long day cannot kill the way a bad road can.
 */
const work: Handler = (ctx, command) => {
  if (command.type !== 'work') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 1 || command.days > 7) {
    return 'You can work between one and seven days.'
  }
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination?.places.some((place) => WORK_PLACES.includes(place.kind))) {
    return 'There is no work here.'
  }
  if (ctx.state.player.health < command.days) {
    return 'You do not have the strength for that many days of work.'
  }

  advanceDaysLearning(ctx, command.days)
  ctx.events.push({ type: 'TimeAdvanced', days: command.days, day: ctx.state.calendar.day })
  settleBooking(ctx)
  expirePromises(ctx)
  expireObligations(ctx)
  for (const contract of expireContracts(ctx)) {
    applyEffects(ctx.content.contract(contract)?.onFail ?? [], ctx)
  }
  advanceGenerations(ctx)
  runDirector(ctx)
  const spent = Math.min(command.days, Math.max(0, ctx.state.player.health - 1))
  applyEffects([{ money: command.days * 3 }, { health: -spent }], ctx)
  applyEffects([{ treatment: 'town' }], ctx)
  return null
}

const survivalAction: Handler = (ctx, command) => {
  if (command.type !== 'survivalAction') return 'Wrong command.'
  return performSurvivalAction(ctx, command.action)
}

const travel: Handler = (ctx, command) => {
  if (command.type !== 'travel') return 'Wrong command.'
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  if (ctx.state.narrative.pending) return 'Finish what is in front of you first.'

  const route = ctx.index.routes.get(command.route)
  if (!route) return 'There is no such crossing.'

  const booking = ctx.state.narrative.booking
  if (booking && booking.route !== route.id) {
    return 'You have taken a place aboard another crossing.'
  }

  let delayDays = 0
  if (booking) {
    if (booking.mode !== command.mode) return 'That is not the passage you booked.'
    const service = route.services?.find((candidate) => candidate.id === booking.service)
    if (!service) {
      // A service removed from the route is a stale booking. Refund it through an
      // accepted command, or `reduce` discards the clear and leaves the place held.
      ctx.state.narrative.booking = null
      applyEffects([{ money: booking.farePaid }], ctx)
      ctx.events.push({
        type: 'PassageCancelled',
        route: route.id,
        service: booking.service,
        refund: booking.farePaid,
      })
      return null
    }
    const view = deriveService(ctx.state, route, service, ctx.index)
    const hereSize = ctx.index.destinations.get(ctx.state.player.location)?.size
    if (!serviceOffered(view, ctx.state.player.location, hereSize)) {
      ctx.state.narrative.booking = null
      applyEffects([{ money: booking.farePaid }], ctx)
      ctx.events.push({
        type: 'PassageCancelled',
        route: route.id,
        service: service.id,
        refund: booking.farePaid,
      })
      // The command is accepted so the refund and the cleared booking survive `reduce`;
      // the event is what tells the player why no journey started.
      return null
    }
    if (view.cancelled) {
      ctx.state.narrative.booking = null
      applyEffects([{ money: booking.farePaid }], ctx)
      ctx.events.push({
        type: 'PassageCancelled',
        route: route.id,
        service: service.id,
        refund: booking.farePaid,
      })
      return null
    }
    if (ctx.state.calendar.day < booking.departureDay) return 'Your passage has not left yet.'
    if (ctx.state.calendar.day > booking.departureDay) {
      ctx.state.narrative.booking = null
      ctx.events.push({
        type: 'PassageMissed',
        route: route.id,
        service: service.id,
        day: booking.departureDay,
        farePaid: booking.farePaid,
      })
      return null
    }
    if (cargoWeight(ctx.state, ctx.index) > service.capacity) {
      return 'Your cargo is too heavy for this passage.'
    }
    delayDays = view.delayDays
  } else if ((route.services ?? []).some((service) => service.mode === command.mode)) {
    // Only a scheduled service needs a booking. A route that also runs a caravan or
    // packet does not force a walker to buy a place on it.
    return 'Take a place aboard before you travel.'
  }

  // A booked fare was paid at the desk. The quote checks the rest of the passage without
  // asking for it again, and only the toll at the gate is still owed.
  const bookedMode = booking ? route.modes.find((mode) => mode.id === booking.mode) : undefined
  const paidFare = booking && bookedMode ? journeyFare(ctx.state, bookedMode) : 0
  const quote = quoteTravel(ctx.state, command.route, command.mode, ctx.index, paidFare)
  if (!quote.ok || !quote.mode) return quote.reason ?? 'You cannot travel that way.'

  // The corridor runs both ways: from its authored end you sail to the other end,
  // and from the other end you sail home.
  const destination = ctx.state.player.location === route.to ? route.from : route.to

  // The fare is quoted and the toll is taken at the gate. Each open toll gate is paid
  // once, at departure, so a crossing with three gates is not paid three times over.
  const tolls = routeTolls(ctx.state, route, ctx.index)
  const tollTotal = tolls.reduce((sum, toll) => sum + toll.amount, 0)
  for (const toll of tolls) {
    ctx.events.push({ type: 'TollPaid', route: route.id, gate: toll.gate, amount: toll.amount })
  }

  const exertion = exertionOf(quote.mode)
  const remainingFare = booking ? 0 : journeyFare(ctx.state, quote.mode)
  // Grain stays cargo until a leg or a rest is short of Food; `spendSupplies` owns
  // that rule once the crossing begins. Boarding itself never eats a measure.
  applyEffects([{ money: -(remainingFare + tollTotal) }, { health: -exertion }], ctx)
  if (delayDays > 0 && booking) {
    ctx.events.push({
      type: 'PassageDelayed',
      route: route.id,
      service: booking.service,
      days: delayDays,
    })
  }
  ctx.state.narrative.booking = null
  // Spending the last of one's strength to get aboard is not a collapse at sea; the
  // return only becomes a scene when a choice spends it on the road itself.
  delete ctx.state.player.flags['road.exhausted']
  startJourney(
    ctx,
    route,
    quote.mode.id,
    plannedDays(ctx.state, route, quote.mode) + delayDays,
    destination,
  )
  continueJourney(ctx)
  return null
}

/**
 * A shut market gate refuses the trade itself, not only the button that reaches it.
 *
 * The Market screen is one caller; a scenario or a script may dispatch `buy` directly, and
 * a market the palace has closed must refuse there too, with the gate's own sentence.
 */
function marketRefusal(ctx: KernelContext): string | null {
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  for (const place of destination?.places ?? []) {
    if (!(place.actions ?? []).includes('trade')) continue
    const gate = blockingGate(ctx.state, ctx.index, place.gates, 'trade')
    if (gate) return gate.note ?? 'The market is closed to you.'
  }
  return null
}

const provision: Handler = (ctx, command) => {
  if (command.type !== 'provision') return 'Wrong command.'
  if (!Number.isInteger(command.quantity) || command.quantity < 1) {
    return 'You can take on at least one day at a time.'
  }

  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  const market = deriveMarket(ctx.state, ctx.state.player.location, ctx.index)
  if (!market) return 'There is no market here.'
  const shut = marketRefusal(ctx)
  if (shut) return shut
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return 'You are not in a market.'

  const current = command.supply === 'food' ? ctx.state.player.food : ctx.state.player.water
  const capacity = supplyCapacity(ctx.state)
  if (current + command.quantity > capacity) {
    return `You cannot carry more than ${capacity} days.`
  }
  // A stop with public water fills one skin a day for nothing. A dry stop has only a
  // seller, so every skin costs 1 shekel there; extra skins at a watered stop cost too.
  const free =
    command.supply === 'water' &&
    destination.waterAccess.kind !== 'dry' &&
    freeWaterReady(ctx.state)
      ? Math.min(1, command.quantity)
      : 0
  const unit = command.supply === 'food' ? 2 : 1
  const cost = unit * (command.quantity - free)
  if (ctx.state.player.money < cost) {
    return command.supply === 'food'
      ? 'You cannot pay for that much food.'
      : 'You cannot pay for that much water.'
  }

  applyEffects(
    [
      { money: -cost },
      command.supply === 'food' ? { food: command.quantity } : { water: command.quantity },
      ...(free > 0 ? [{ flag: { name: FREE_WATER_FLAG, value: ctx.state.calendar.day } }] : []),
    ],
    ctx,
  )
  return null
}

const buy: Handler = (ctx, command) => {
  if (command.type !== 'buy') return 'Wrong command.'
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return 'You are not in a market.'
  const shut = marketRefusal(ctx)
  if (shut) return shut

  const quote = quoteBuy(ctx.state, destination, ctx.index, command.item, command.quantity)
  if (!quote.ok) return quote.reason ?? 'That trade is not possible.'

  applyEffects(
    [
      { money: -(quote.total ?? 0) },
      {
        items: {
          item: command.item,
          quantity: command.quantity,
          cost: quote.total ?? 0,
        },
      },
    ],
    ctx,
  )
  return null
}

const sell: Handler = (ctx, command) => {
  if (command.type !== 'sell') return 'Wrong command.'
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return 'You are not in a market.'

  const shut = marketRefusal(ctx)
  if (shut) return shut

  const quote = quoteSell(ctx.state, destination, ctx.index, command.item, command.quantity)
  if (!quote.ok) return quote.reason ?? 'That trade is not possible.'

  applyEffects(
    [{ items: { item: command.item, quantity: -command.quantity } }, { money: quote.total ?? 0 }],
    ctx,
  )
  return null
}

/** Who the open scene belongs to, if it has a speaker. */
function pendingSpeakerName(ctx: KernelContext): string | null {
  const pending = ctx.state.narrative.pending
  if (!pending) return null
  const speaker = ctx.index.dialogues.get(pending.dialogue)?.speaker
  if (!speaker) return null
  return characterName(ctx.index, speaker)
}

const talkTo: Handler = (ctx, command) => {
  if (command.type !== 'talkTo') return 'Wrong command.'
  if (ctx.state.narrative.pending) {
    const speaker = pendingSpeakerName(ctx)
    return speaker
      ? `${speaker} is still speaking. Answer the scene first.`
      : 'The scene in front of you is not finished.'
  }

  const character = ctx.index.characters.get(command.character)
  if (!character) return 'There is no one of that name here.'

  const runtime = ctx.state.narrative.characterStates[character.id]
  const presentAt = runtime?.location ?? character.home
  const alive = runtime ? runtime.status === 'alive' : true
  if (!alive) return `${character.name} is not here.`
  if (presentAt !== ctx.state.player.location) return `${character.name} is not here.`

  const dialogueId =
    character.dialogueByDestination?.[ctx.state.player.location] ?? character.dialogue
  if (!dialogueId) return `${character.name} has nothing to say just now.`

  return startDialogue(ctx, dialogueId)
}

const resolvePending = (ctx: KernelContext, choice: number): string | null => {
  if (!Number.isInteger(choice)) return 'Choose one of the answers offered.'
  return resolveChoice(ctx, choice)
}

const conflictMove: Handler = (ctx, command) => {
  if (command.type !== 'conflictMove') return 'Wrong command.'
  const conflict = ctx.state.narrative.conflict
  if (!conflict) return 'There is nothing in front of you.'
  const def = ctx.content.conflict(conflict.encounter)
  if (!def) return 'That encounter is not in the content.'
  if (conflict.ended) return 'The scene is over; step back.'
  const wild = ctx.state.narrative.wild?.place ?? null
  const refusal = refusalOf(
    conflict,
    def,
    command.move as never,
    standingBand(ctx.state),
    bodyOf(ctx.state),
    wild,
  )
  if (refusal) return `That is not offered: ${refusal}.`
  if (command.move === 'bribe' && def.bribe && ctx.state.player.money < def.bribe.silver) {
    return `A bribe costs ${def.bribe.silver} silver.`
  }
  if (!resolveConflictMove({ state: ctx.state, rng: ctx.rng, wild }, def, command.move as never)) {
    return 'That move is not offered.'
  }
  const ended = ctx.state.narrative.conflict?.ended
  if (ended) {
    lootConflict(ctx, def)
    ctx.events.push({
      type: 'ConflictEnded',
      encounter: def.id,
      victory: ended.kind,
      peace: ended.peace,
      loot: ended.loot,
    })
  }
  return null
}

const leaveConflict: Handler = (ctx, command) => {
  if (command.type !== 'leaveConflict') return 'Wrong command.'
  const conflict = ctx.state.narrative.conflict
  if (!conflict) return 'There is nothing in front of you.'
  if (!conflict.ended) return 'The scene has not finished.'
  ctx.events.push({ type: 'ConflictLeft', encounter: conflict.encounter })
  ctx.state.narrative.conflict = null
  // The crossing said it pauses for a scene and then goes on. A conflict is one of
  // those scenes: clearing it must move the road, or the journey has no control left.
  continueJourney(ctx)
  return null
}

const wildAction: Handler = (ctx, command) => {
  if (command.type !== 'wildAction') return 'Wrong command.'
  const wild = ctx.state.narrative.wild
  if (!wild) return 'You are not out in the wild.'
  const def = ctx.content.wild(wild.place)
  if (!def) return 'That place is not in the content.'
  if (!def.actions.includes(command.action as never)) return 'That is not gathered here.'
  /*
   * A place gives one day's worth. The tomb paid 3 shekels, three foods and a measure of
   * cloth on every press: three presses in a row filled the hold (M9r-T02). The yield is
   * still seeded and still replayable; it is simply a day's gather, not a faucet. The day
   * lives in the flag record, so no save field changes.
   */
  const gatherKey = `wild.day:${def.id}`
  if (ctx.state.player.flags[gatherKey] === ctx.state.calendar.day) {
    return 'You have taken what this place gives today. Come back when the light changes.'
  }
  ctx.state.player.flags[gatherKey] = ctx.state.calendar.day
  const gathered = resolveWildAction(def, command.action as never, ctx.rng)
  applyWildYield(ctx.state, def, wild, gathered)
  wild.taken += 1
  // The yield travels with the event so the screen can say what the gather gave, rather
  // than leaving the player to compare two numbers.
  ctx.events.push({
    type: 'WildGathered',
    place: def.id,
    action: command.action,
    ...(gathered.food !== undefined ? { food: gathered.food } : {}),
    ...(gathered.water !== undefined ? { water: gathered.water } : {}),
    ...(gathered.silver !== undefined ? { silver: gathered.silver } : {}),
    ...(gathered.goods !== undefined ? { goods: gathered.goods } : {}),
  })
  return null
}

/**
 * Walking into a place that stands on a town's own ground (ADR-0090). The engine owns the
 * rule: the place must be authored at the town the traveller is standing in, and nothing
 * else may be open in front of them.
 */
const enterWild: Handler = (ctx, command) => {
  if (command.type !== 'enterWild') return 'Wrong command.'
  if (ctx.state.narrative.wild) return 'You are already out in the wild.'
  if (ctx.state.narrative.pending) return 'Answer what is in front of you first.'
  const def = ctx.content.wild(command.place)
  if (!def) return 'That place is not in the content.'
  if (!def.at || def.at !== ctx.state.player.location) return 'That place is not here.'
  const variant = enterWildPlace(ctx.state, ctx.rng, def, (condition) =>
    evaluateCondition(condition as never, ctx),
  )
  ctx.events.push({ type: 'WildEntered', place: def.id, variant })
  return null
}

/**
 * Walk into one place of the town the traveller is standing in (M9o).
 *
 * A place owns the scenes staged there, and until now only the day and night draws could
 * open them, so a scene tied to one place (the market's count, the citadel's officer)
 * could be reached by the interface but not by a scenario. This command opens the place's
 * own scene, chosen by the same authored priority, eligibility and cooldown every other
 * draw uses. The traveller does not move: `player.location` stays the destination.
 */
const visitPlace: Handler = (ctx, command) => {
  if (command.type !== 'visitPlace') return 'Wrong command.'
  if (ctx.state.narrative.journey) return 'You are on the road; there is no place to walk into.'
  if (ctx.state.narrative.pending) return 'Finish what is in front of you first.'

  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination) return 'You are not in a town.'
  const place = destination.places.find((candidate) => candidate.id === command.place)
  if (!place) return 'That place is not in this town.'

  const waiting = [...ctx.index.events.values()]
    .filter((event) => event.place === place.id && event.scene !== undefined)
    .filter((event) => !event.major)
    .filter((event) => stageableNow(ctx.state, event, ctx.index))
    .filter((event) => isEligible(ctx.state, event, ctx.content, ctx.rng, ctx.index))
    .sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))

  const event = waiting[0]
  if (!event) return 'Nothing is waiting for you there just now.'

  const { presented } = applyEvent(ctx, event)
  return presented ? null : 'Nothing is waiting for you there just now.'
}

const leaveWild: Handler = (ctx, command) => {
  if (command.type !== 'leaveWild') return 'Wrong command.'
  const wild = ctx.state.narrative.wild
  if (!wild) return 'You are not out in the wild.'
  ctx.events.push({ type: 'WildLeft', place: wild.place })
  ctx.state.narrative.wild = null
  return null
}

const honorDeed: Handler = (ctx, command) => {
  if (command.type !== 'honorDeed') return 'Wrong command.'
  const entry = ctx.content.honor(command.entry)
  if (!entry || entry.kind !== 'deed') return 'That deed is not in the content.'
  if (honorDeedRecorded(ctx.state, entry.id)) return 'That deed has already been done.'
  const applied = applyHonorDeed(ctx.state, entry, command.caught)
  recordHonorDeed(ctx.state, entry.id)
  ctx.events.push({ type: 'HonorDeed', entry: entry.id, honor: applied.honor })
  if (applied.witness) {
    ctx.events.push({ type: 'HonorWitnessed', entry: entry.id, faction: applied.witness.faction })
  }
  return null
}

const honorGate: Handler = (ctx, command) => {
  if (command.type !== 'honorGate') return 'Wrong command.'
  const gate = ctx.content.honor(command.gate)
  if (!gate || gate.kind !== 'gate') return 'That gate is not in the content.'
  const outcome = resolveHonorGate(ctx.state, gate, command.escape)
  if (!outcome.opened) {
    if (outcome.reason === 'that gate is already open') return 'That gate is already open.'
    if (outcome.reason === 'honor is not enough here')
      return 'You are not held in honor enough here.'
    if (outcome.reason.startsWith('no escape ')) return 'That is not an authored way around.'
    return outcome.reason
  }
  if (outcome.days > 0) passDays(ctx, outcome.days)
  ctx.events.push({ type: 'HonorGatePassed', gate: gate.id, via: outcome.via })
  return null
}

/** The one crime command: why it was refused, or what the act did (ADR-0065). */
const crime: Handler = (ctx, command) => {
  if (command.type !== 'crime') return 'Wrong command.'
  const result = commitCrime(ctx, command.entry)
  return 'reason' in result ? result.reason : null
}

const resolveEncounter: Handler = (ctx, command) =>
  command.type === 'resolveEncounter' ? resolvePending(ctx, command.choice) : 'Wrong command.'

const chooseDialogue: Handler = (ctx, command) =>
  command.type === 'chooseDialogue' ? resolvePending(ctx, command.choice) : 'Wrong command.'

/**
 * Address an answer by its stable id instead of its position. A prose edit may reorder
 * answers; a scenario that names the answer it means must not silently start testing a
 * different one.
 */
const chooseChoice: Handler = (ctx, command) => {
  if (command.type !== 'chooseChoice') return 'Wrong command.'
  const pending = ctx.state.narrative.pending
  if (!pending) return 'There is nothing to answer.'
  if (command.dialogue && command.dialogue !== pending.dialogue) {
    return `The scene in front of you is ${pending.dialogue}, not ${command.dialogue}.`
  }
  if (command.node && command.node !== pending.node) {
    return `The scene is at ${pending.node}, not ${command.node}.`
  }

  const dialogue = ctx.index.dialogues.get(pending.dialogue)
  const node = dialogue?.nodes[pending.node]
  if (!node) return 'That part of the conversation has gone missing.'

  const index = node.choices.findIndex((choice) => choice.id === command.choiceId)
  if (index < 0) {
    const available = node.choices.flatMap((choice) => (choice.id ? [choice.id] : []))
    return `No answer "${command.choiceId}" at ${pending.dialogue}:${pending.node}. Available: ${
      available.length > 0 ? available.join(', ') : '(none have ids)'
    }`
  }
  return resolveChoice(ctx, index)
}

/**
 * The command registry. Adding a command is one union member, one schema, one entry here
 * — never a new branch in `reduce`.
 */
export const COMMAND_REGISTRY: Record<CommandType, CommandDefinition> = {
  advanceTime: { schema: COMMAND_SCHEMAS.advanceTime, run: advanceTime },
  rest: { schema: COMMAND_SCHEMAS.rest, run: rest },
  work: { schema: COMMAND_SCHEMAS.work, run: work },
  survivalAction: { schema: COMMAND_SCHEMAS.survivalAction, run: survivalAction },
  travel: { schema: COMMAND_SCHEMAS.travel, run: travel },
  explore: { schema: COMMAND_SCHEMAS.explore, run: explore },
  book: { schema: COMMAND_SCHEMAS.book, run: book },
  giveUpBooking: { schema: COMMAND_SCHEMAS.giveUpBooking, run: giveUpBooking },
  abandonContract: { schema: COMMAND_SCHEMAS.abandonContract, run: abandonContractCommand },
  buy: { schema: COMMAND_SCHEMAS.buy, run: buy },
  sell: { schema: COMMAND_SCHEMAS.sell, run: sell },
  provision: { schema: COMMAND_SCHEMAS.provision, run: provision },
  talkTo: { schema: COMMAND_SCHEMAS.talkTo, run: talkTo },
  conflictMove: { schema: COMMAND_SCHEMAS.conflictMove, run: conflictMove },
  leaveConflict: { schema: COMMAND_SCHEMAS.leaveConflict, run: leaveConflict },
  wildAction: { schema: COMMAND_SCHEMAS.wildAction, run: wildAction },
  enterWild: { schema: COMMAND_SCHEMAS.enterWild, run: enterWild },
  leaveWild: { schema: COMMAND_SCHEMAS.leaveWild, run: leaveWild },
  visitPlace: { schema: COMMAND_SCHEMAS.visitPlace, run: visitPlace },
  honorDeed: { schema: COMMAND_SCHEMAS.honorDeed, run: honorDeed },
  honorGate: { schema: COMMAND_SCHEMAS.honorGate, run: honorGate },
  resolveEncounter: { schema: COMMAND_SCHEMAS.resolveEncounter, run: resolveEncounter },
  chooseDialogue: { schema: COMMAND_SCHEMAS.chooseDialogue, run: chooseDialogue },
  chooseChoice: { schema: COMMAND_SCHEMAS.chooseChoice, run: chooseChoice },
  crime: { schema: COMMAND_SCHEMAS.crime, run: crime },
}

function rejection(state: GameState, reason: string): CommandResult {
  return { state, events: [], rejected: { reason } }
}

export function reduce(state: GameState, command: Command, index: ContentIndex): CommandResult {
  if (runOver(state)) return rejection(state, 'The run is over.')

  const type = commandTypeOf(command)
  if (!type) return rejection(state, 'That is not something you can do.')

  const definition = COMMAND_REGISTRY[type]
  const parsed = definition.schema.safeParse(command)
  if (!parsed.success) return rejection(state, 'That is not something you can do.')

  const draft = cloneState(state)
  const dayBefore = draft.calendar.day
  const ctx: KernelContext = {
    state: draft,
    index,
    content: createDslContent(index),
    rng: new RngCursor(draft.rng),
    events: [],
  }

  const reason = definition.run(ctx, parsed.data)
  if (reason) return rejection(state, reason)

  fireDue(ctx)
  // A scene that just closed may have made its own ending due. Present that authored
  // consequence in the room, not on a later day pass (B21).
  if (ctx.events.some((event) => event.type === 'DialogueEnded')) {
    presentChainedEnding(ctx)
  }

  /*
   * A single day spent at a destination ends in a night, which may bring one authored
   * encounter. A longer skip is a montage and does not stage a scene; a scene already open
   * (a due event, a conversation) owns the evening instead; a journey's nights belong to
   * the crossing.
   */
  if (
    (type === 'advanceTime' || type === 'rest' || type === 'work') &&
    ctx.state.calendar.day === dayBefore + 1 &&
    !ctx.state.narrative.pending
  ) {
    fireDay(ctx)
    fireNight(ctx)
  }

  ctx.state.rng = ctx.rng.snapshot()
  const base = ctx.state.meta.eventSequence
  const events: SequencedEvent[] = ctx.events.map((event, offset) => ({
    sequence: base + offset + 1,
    event,
  }))
  ctx.state.meta.eventSequence = base + events.length

  return { state: ctx.state, events }
}

/** Convenience for scenarios and tests: the events as a compact list of types. */
export function eventTypes(result: CommandResult): string[] {
  return result.events.map((entry) => entry.event.type)
}
