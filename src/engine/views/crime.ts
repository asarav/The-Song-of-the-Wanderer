/**
 * The crimes a place or a wild scene actually offers (ADR-0065).
 *
 * This is the surface's own view: it reads the authored crimes and keeps only those
 * whose place and requirement hold right now. The sentence for the requirement, the
 * risk and the payoff is authored data, never generated here.
 */

import { createDslContent, type ContentIndex } from '../content'
import type { CrimeEntity } from '../crime'
import { evaluateCondition } from '../dsl'
import type { Condition } from '../dsl'
import { RngCursor } from '../rng'
import type { GameState } from '../state'

export interface CrimeOfferView {
  id: string
  title: string
  text: string
  requirement: string | null
  risk: string
  payoff: string
}

function whenHolds(state: GameState, crime: CrimeEntity, index: ContentIndex): boolean {
  if (!crime.when) return true
  return evaluateCondition(crime.when as Condition, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

function offer(crime: CrimeEntity): CrimeOfferView {
  return {
    id: crime.id,
    title: crime.title,
    text: crime.text,
    requirement: crime.offer.requirement ?? null,
    risk: crime.offer.risk,
    payoff: crime.offer.payoff,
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
    .filter((crime) => whenHolds(state, crime, index))
    .map(offer)
}

/** The authored crimes offered at one destination, in authored order. */
export function destinationCrimeOffers(
  state: GameState,
  destinationId: string,
  index: ContentIndex,
): CrimeOfferView[] {
  return [...index.crimes.values()]
    .filter((crime) => crime.destinations?.includes(destinationId) ?? false)
    .filter((crime) => whenHolds(state, crime, index))
    .map(offer)
}

/** The authored crimes offered in the wild scene the traveller is standing in. */
export function wildCrimeOffers(state: GameState, index: ContentIndex): CrimeOfferView[] {
  const wild = state.narrative.wild
  if (!wild) return []
  const place = index.wilds.get(wild.place)
  if (!place) return []
  return [...index.crimes.values()]
    .filter((crime) => crime.wilds?.includes(place.kind) ?? false)
    .filter((crime) => whenHolds(state, crime, index))
    .map(offer)
}
