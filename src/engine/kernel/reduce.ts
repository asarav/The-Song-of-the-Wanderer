/**
 * `reduce(state, command, content) → { state, events, rejected? }`
 *
 * Pure and deterministic (ADR-0003). The reducer clones the incoming state, runs one
 * handler from a registry, fires any due scheduled events, then commits RNG state and
 * event sequence numbers. Expected failure returns the original state and a reason.
 */

import { applyWildYield, resolveWildAction } from '../wild'
import { commitCrime } from '../crime'
import { applyHonorDeed, escapeRefusal, honorGatePasses, payHonorEscape } from '../honor'
import { lootConflict, refusalOf, resolveConflictMove, standingBand } from '@engine/conflict'
import { characterName, createDslContent, type ContentIndex } from '../content'
import { applyEffects } from '../dsl'
import { cargoWeight, deriveService, quoteBuy, quoteSell } from '../economy'
import { expireContracts } from '../contracts'
import { resolveChoice, startDialogue } from '../narrative'
import { continueJourney, startJourney } from '../narrative'
import {
  advanceGenerations,
  expirePromises,
  fireDay,
  fireDue,
  fireNight,
  runDirector,
} from '../narrative'
import { RngCursor } from '../rng'
import { blockingGate, expireObligations } from '../society'
import { bodyOf, cloneState, runOver, type GameState } from '../state'
import { advanceDaysLearning } from '../culture'
import {
  exertionOf,
  journeyFare,
  performSurvivalAction,
  plannedDays,
  quoteTravel,
  resolveUnknown,
  routeProblem,
  routeTolls,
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
  if (ctx.state.calendar.day < booking.departureDay) return

  const route = ctx.index.routes.get(booking.route)
  const service = route?.services?.find((candidate) => candidate.id === booking.service)
  if (!route || !service) {
    ctx.state.narrative.booking = null
    return
  }

  if (deriveService(ctx.state, route, service, ctx.index).cancelled) {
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

  const resolution = resolveUnknown(ctx.state, ctx.index, command, command.mode)
  if ('reason' in resolution) return resolution.reason

  // A fogged point is not a discount. It is quoted before its route is knowledge, and it
  // pays the same fare, the same open tolls and the same exertion a heard crossing pays.
  // A refusal here leaves the fog exactly as it was.
  const quote = quoteTravel(
    ctx.state,
    resolution.route.id,
    resolution.mode.id,
    ctx.index,
    0,
    false,
  )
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
  const carriedGrain =
    ctx.state.player.inventory.find((entry) => entry.item === 'good.grain')?.quantity ?? 0
  const grain = carriedGrain > 0 ? Math.min(carriedGrain, mode.provisions ?? 0) : 0
  applyEffects(
    [
      { money: -(journeyFare(ctx.state, mode) + tollTotal) },
      { health: -exertionOf(mode) },
      ...(grain > 0 ? [{ items: { item: 'good.grain', quantity: -grain } }] : []),
    ],
    ctx,
  )
  ctx.state.narrative.booking = null
  delete ctx.state.player.flags['road.exhausted']

  // Knowledge is written only after the crossing is paid for: a refused mark teaches
  // nothing, and a point seen along the line clears the fog as saved knowledge.
  for (const id of resolution.revealed) {
    if (!ctx.state.knowledge.knownDestinations.includes(id)) {
      ctx.state.knowledge.knownDestinations.push(id)
    }
  }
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

const advanceTime: Handler = (ctx, command) => {
  if (command.type !== 'advanceTime') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 0 || command.days > MAX_JUMP_DAYS) {
    return 'Time cannot pass that way.'
  }
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  if (command.days === 0) return null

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
  // Time in a settled place is not only the clock: water, shade and a roof are
  // treatments an ordinary day can supply. It never cures a wound or a curse.
  if (ctx.index.destinations.has(ctx.state.player.location)) {
    applyEffects([{ treatment: 'town' }], ctx)
  }
  return null
}

const rest: Handler = (ctx, command) => {
  if (command.type !== 'rest') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 1 || command.days > 30) {
    return 'You can rest for between one and thirty days.'
  }
  const blocked = guardTravel(ctx)
  if (blocked) return blocked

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
  // Rest is the only command that restores the one health track. Spending a day at a
  // port is errands, not recovery.
  applyEffects([{ health: command.days * 2 }], ctx)
  applyEffects([{ treatment: 'rest' }, { treatment: 'town' }], ctx)
  return null
}

/**
 * A day's labour at the harbor. The fallback that keeps a broke traveller from being
 * stranded: three shekels, one day, one reserve. It is not a career, and it cannot be
 * done when there is no harbor or no strength left.
 */
const work: Handler = (ctx, command) => {
  if (command.type !== 'work') return 'Wrong command.'
  if (!Number.isInteger(command.days) || command.days < 1 || command.days > 7) {
    return 'You can work between one and seven days.'
  }
  const blocked = guardTravel(ctx)
  if (blocked) return blocked
  const destination = ctx.index.destinations.get(ctx.state.player.location)
  if (!destination?.places.some((place) => place.kind === 'harbour')) {
    return 'There is no harbor work here.'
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
  applyEffects([{ money: command.days * 3 }, { health: -command.days }], ctx)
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
      ctx.state.narrative.booking = null
      return 'That passage is no longer sailing, and the silver is gone.'
    }
    const view = deriveService(ctx.state, route, service, ctx.index)
    if (view.cancelled) {
      ctx.state.narrative.booking = null
      applyEffects([{ money: booking.farePaid }], ctx)
      ctx.events.push({
        type: 'PassageCancelled',
        route: route.id,
        service: service.id,
        refund: booking.farePaid,
      })
      return view.cancelNote ?? 'That passage is not sailing. Your fare is returned.'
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
      return 'The passage left without you.'
    }
    if (cargoWeight(ctx.state, ctx.index) > service.capacity) {
      return 'Your cargo is too heavy for this passage.'
    }
    delayDays = view.delayDays
  } else if ((route.services ?? []).length > 0) {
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
  // Grain remains a trade good, but it is not required to board. If the hold has it,
  // the crossing eats one measure; if not, Food and Water at the leg boundaries are
  // the only passage supply cost. This keeps old authored routes loading without
  // making the player manage a second, hidden food counter.
  const carriedGrain =
    ctx.state.player.inventory.find((entry) => entry.item === 'good.grain')?.quantity ?? 0
  const grain = carriedGrain > 0 ? Math.min(carriedGrain, quote.mode.provisions ?? 0) : 0
  applyEffects(
    [
      { money: -(remainingFare + tollTotal) },
      { health: -exertion },
      ...(grain > 0 ? [{ items: { item: 'good.grain', quantity: -grain } }] : []),
    ],
    ctx,
  )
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
    [
      { items: { item: command.item, quantity: -command.quantity } },
      { money: quote.total ?? 0 },
    ],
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
  if (
    !resolveConflictMove(
      { state: ctx.state, rng: ctx.rng, wild },
      def,
      command.move as never,
    )
  ) {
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
  return null
}

const wildAction: Handler = (ctx, command) => {
  if (command.type !== 'wildAction') return 'Wrong command.'
  const wild = ctx.state.narrative.wild
  if (!wild) return 'You are not out in the wild.'
  const def = ctx.content.wild(wild.place)
  if (!def) return 'That place is not in the content.'
  if (!def.actions.includes(command.action as never)) return 'That is not gathered here.'
  const gathered = resolveWildAction(def, command.action as never, ctx.rng)
  applyWildYield(ctx.state, def, wild, gathered)
  wild.taken += 1
  ctx.events.push({ type: 'WildGathered', place: def.id, action: command.action })
  return null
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
  const applied = applyHonorDeed(ctx.state, entry, command.caught)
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
  const key = `honor.gate.${gate.id}`
  if (ctx.state.player.flags[key]) return 'That gate is already open.'
  if (honorGatePasses(ctx.state, gate)) {
    ctx.state.player.flags[key] = 'honor'
    ctx.events.push({ type: 'HonorGatePassed', gate: gate.id, via: 'honor' })
    return null
  }
  if (!command.escape) return 'You are not held in honor enough here.'
  const escape = gate.escapes.find((entry) => entry.id === command.escape)
  if (!escape) return 'That is not an authored way around.'
  const refusal = escapeRefusal(ctx.state, escape)
  if (refusal) return refusal
  payHonorEscape(ctx.state, escape)
  ctx.state.player.flags[key] = escape.kind
  ctx.events.push({ type: 'HonorGatePassed', gate: gate.id, via: escape.kind })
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
  buy: { schema: COMMAND_SCHEMAS.buy, run: buy },
  sell: { schema: COMMAND_SCHEMAS.sell, run: sell },
  talkTo: { schema: COMMAND_SCHEMAS.talkTo, run: talkTo },
  conflictMove: { schema: COMMAND_SCHEMAS.conflictMove, run: conflictMove },
  leaveConflict: { schema: COMMAND_SCHEMAS.leaveConflict, run: leaveConflict },
  wildAction: { schema: COMMAND_SCHEMAS.wildAction, run: wildAction },
  leaveWild: { schema: COMMAND_SCHEMAS.leaveWild, run: leaveWild },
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

  /*
   * A single day spent at a destination ends in a night, which may bring one authored
   * encounter. A longer skip is a montage and does not stage a scene; a scene already open
   * (a due event, a conversation) owns the evening instead; a journey's nights belong to
   * the crossing.
   */
  if (
    (type === 'advanceTime' || type === 'rest') &&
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
