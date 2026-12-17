/**
 * The crimes a place or a wild scene actually offers (ADR-0065).
 *
 * This is the surface's own view: it reads the authored crimes and keeps only those
 * whose place and requirement hold right now. The sentence for the requirement, the
 * risk and the payoff is authored data, never generated here. The witness state is
 * deterministic — the same authored condition the engine checks — and is named in
 * plain words beside them, never as a chance percentage.
 */

import { createDslContent, factionName, goodName, type ContentIndex } from '../content'
import type { CrimeEntity } from '../crime'
import { evaluateCondition } from '../dsl'
import type { Condition } from '../dsl'
import type { SequencedEvent } from '../kernel'
import { RngCursor } from '../rng'
import type { GameState } from '../state'

export interface CrimeOfferView {
  id: string
  title: string
  text: string
  requirement: string | null
  risk: string
  payoff: string
  /** Whether the authored witness condition holds at this moment. */
  witnessed: boolean
  /** The watch that answers when witnessed, in plain words. */
  watchName: string
  /** The current deterministic witness state in plain words. */
  witnessNow: string
}

/** Who answers this crime when it is witnessed. */
function watchFor(
  crime: CrimeEntity,
  index: ContentIndex,
): { encounter: string; name: string } | null {
  const def = index.conflicts.get(crime.response.encounter)
  if (!def) return null
  const variant =
    (crime.response.variant
      ? def.variants.find((entry) => entry.id === crime.response.variant)
      : undefined) ??
    def.variants.find((entry) => {
      if (!entry.when) return true
      return true
    })
  return {
    encounter: def.id,
    name: variant?.title ?? def.enemy.name,
  }
}

function whenHolds(
  state: GameState,
  condition: Condition | undefined,
  index: ContentIndex,
): boolean {
  if (!condition) return true
  return evaluateCondition(condition, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

function offer(crime: CrimeEntity, state: GameState, index: ContentIndex): CrimeOfferView {
  const witnessed = whenHolds(state, crime.witnessed as Condition, index)
  const watchName = watchFor(crime, index)?.name ?? 'the watch'
  return {
    id: crime.id,
    title: crime.title,
    text: crime.text,
    requirement: crime.offer.requirement ?? null,
    risk: crime.offer.risk,
    payoff: crime.offer.payoff,
    witnessed,
    watchName,
    witnessNow: witnessed
      ? `Witnessed now: ${watchName} will be called.`
      : 'No witness now: you get away clean.',
  }
}

/** The authored crimes offered at one place, in authored order. */
export function placeCrimeOffers(
  state: GameState,
  placeId: string,
  index: ContentIndex,
): CrimeOfferView[] {
  return [...index.crimes.values()]
    .filter((crime) => crime.places?.includes(placeId) ?? false)
    .filter((crime) => whenHolds(state, crime.when as Condition | undefined, index))
    .map((crime) => offer(crime, state, index))
}

/** The authored crimes offered at one destination, in authored order. */
export function destinationCrimeOffers(
  state: GameState,
  destinationId: string,
  index: ContentIndex,
): CrimeOfferView[] {
  return [...index.crimes.values()]
    .filter((crime) => crime.destinations?.includes(destinationId) ?? false)
    .filter((crime) => whenHolds(state, crime.when as Condition | undefined, index))
    .map((crime) => offer(crime, state, index))
}

/** The authored crimes offered in the wild scene the traveller is standing in. */
export function wildCrimeOffers(state: GameState, index: ContentIndex): CrimeOfferView[] {
  const wild = state.narrative.wild
  if (!wild) return []
  const place = index.wilds.get(wild.place)
  if (!place) return []
  return [...index.crimes.values()]
    .filter((crime) => crime.wilds?.includes(place.kind) ?? false)
    .filter((crime) => whenHolds(state, crime.when as Condition | undefined, index))
    .map((crime) => offer(crime, state, index))
}

/** What the acknowledgement card shows after one crime is committed. */
export interface CrimeResultView {
  crimeId: string
  title: string
  text: string
  gains: string[]
  witnessed: boolean
  witnessLine: string
  factionName: string | null
  standingLine: string | null
  rivalName: string | null
  rivalLine: string | null
  watchEncounter: string | null
  watchName: string | null
}

function firstCommitted(events: readonly SequencedEvent[]) {
  for (const entry of events) {
    if (entry.event.type === 'CrimeCommitted') return entry.event
  }
  return null
}

/**
 * The card's own facts: what was taken, whether a witness saw it, how standing
 * and the rival moved, and which watch answered. Null when this command was not
 * a crime.
 */
export function crimeResultView(
  events: readonly SequencedEvent[],
  index: ContentIndex,
  after: GameState,
): CrimeResultView | null {
  const committed = firstCommitted(events)
  if (!committed) return null
  const crime = index.crimes.get(committed.crime)
  const title = crime?.title ?? 'The act'
  const gains: string[] = []
  const payoff = crime?.payoff
  if (payoff?.silver !== undefined) {
    gains.push(`${payoff.silver} ${payoff.silver === 1 ? 'shekel' : 'shekels'}`)
  }
  for (const good of payoff?.goods ?? []) {
    gains.push(`${good.quantity} ${goodName(index, good.item).toLowerCase()}`)
  }

  const witnessed = committed.witnessed
  const faction = crime?.faction ?? committed.faction ?? null
  const standing = faction ? (after.player.reputation[faction] ?? null) : null
  const standingLine =
    witnessed && faction
      ? standing
        ? `${factionName(index, faction)} now counts you as ${standing}.`
        : `Witnessed by ${factionName(index, faction)}.`
      : null

  const rival = crime?.response.rival ?? null
  const rivalName = rival ? factionName(index, rival) : null
  const rivalLine =
    rival && rivalName && after.player.flags[`crime.rival-favour:${rival}`]
      ? `${rivalName} will remember the favour.`
      : null

  const watchDef = after.narrative.conflict
    ? index.conflicts.get(after.narrative.conflict.encounter)
    : crime
      ? index.conflicts.get(crime.response.encounter)
      : undefined
  const variant = after.narrative.conflict
    ? watchDef?.variants.find((entry) => entry.id === after.narrative.conflict?.variant)
    : undefined
  const watchName = witnessed && watchDef ? (variant?.title ?? watchDef.title) : null

  return {
    crimeId: committed.crime,
    title,
    text: crime?.text ?? '',
    gains,
    witnessed,
    witnessLine: witnessed
      ? `Witnessed: ${factionName(index, faction ?? '') || 'someone'} saw the act.`
      : 'No witness: you got away clean.',
    factionName: faction ? factionName(index, faction) : null,
    standingLine,
    rivalName,
    rivalLine,
    watchEncounter: witnessed && watchDef ? watchDef.id : null,
    watchName,
  }
}
