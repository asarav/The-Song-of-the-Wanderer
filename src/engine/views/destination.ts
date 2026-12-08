/**
 * Derived destination and place views.
 *
 * Read models only: nothing here is persisted, and nothing here may reveal a fact the
 * protagonist has not learned. Cast presence is derived from runtime location (or the
 * character's home) and status, never from a stored "who is here" list.
 *
 * A destination owns the cast and market. A place owns presence and the verbs available
 * there; a character assigned to no place appears under "Elsewhere in the port".
 */

import type { CharacterDef, DestinationDef, PlaceAction, PlaceDef } from '../content'
import type { ContentIndex } from '../content'
import type { GameState } from '../state'
import { gateViews, type GateView } from '../society'
import { deriveMarket, type MarketView } from '../economy'
import { deriveRoute, type RouteView } from '../world'
import { phaseAt } from '../time'
import { whereIs } from '../narrative'
import { placeCrimeOffers, type CrimeOfferView } from './crime'

/**
 * The destination's content in the phase in force: its authored phase state, or the flat
 * fields when the destination has not been given phase variants. One rule, one place.
 */
function phaseStateFor(state: GameState, destination: DestinationDef, index: ContentIndex) {
  if (!destination.phaseStates || destination.phaseStates.length === 0) return null
  const override = state.world.phaseOverrides[destination.region]
  const phase = override ?? phaseAt(index, destination.region, state.calendar.day)?.id
  if (!phase) return null
  return destination.phaseStates.find((entry) => entry.phase === phase) ?? null
}

export interface PresentCharacter {
  id: string
  name: string
  tier: CharacterDef['tier']
  roles: string[]
}

export interface PlaceView {
  id: string
  name: string
  kind: PlaceDef['kind']
  description: string
  art?: string | undefined
  mapPosition?: { x: number; y: number } | undefined
  /** People assigned here who are also present at the destination right now. */
  cast: PresentCharacter[]
  /** Only actions the place actually affords. Empty means the place is a scene, not a menu. */
  actions: PlaceAction[]
  /** The authored gates on this place, open or shut, with the sentence for each. */
  gates: GateView[]
  /** Why nothing here can be done today, when the designer wrote a reason. */
  unavailableNote?: string | undefined
  /** The authored crimes offered at this place, with their requirement, risk and payoff. */
  crimes: CrimeOfferView[]
}

export interface DestinationView {
  id: string
  name: string
  kind: string
  intro: string
  introBeatArt?: string[] | undefined
  states: string[]
  /** Plain-language meaning of each active local state, keyed by state name. */
  stateNotes: Record<string, string>
  places: PlaceView[]
  /** Present at the destination but assigned to no place, so nobody vanishes. */
  elsewhere: PresentCharacter[]
  routes: RouteView[]
  market: MarketView | null
}

export function presentCharacters(
  state: GameState,
  destinationId: string,
  index: ContentIndex,
): PresentCharacter[] {
  const destination = index.destinations.get(destinationId)
  if (!destination) return []

  const phase = phaseStateFor(state, destination, index)
  const presence = new Map(
    (phase?.cast ?? []).map((entry) => [entry.character, entry.presence] as const),
  )

  const present: PresentCharacter[] = []
  for (const characterId of destination.cast) {
    if (presence.get(characterId) === 'absent') continue
    const character = index.characters.get(characterId)
    if (!character) continue

    const runtime = state.narrative.characterStates[characterId]
    // Authored presence in a phase can call someone a visitor who is not resident here;
    // a runtime location still wins, because the world changed after the table was written;
    // otherwise the itinerary decides where the person is on this day (M6-T02).
    const location = runtime?.location ?? whereIs(character, state.calendar.day)
    const status = runtime?.status ?? 'alive'
    const authored = presence.get(characterId)
    const here = authored === 'visitor' ? true : location === destinationId
    if (!here || status !== 'alive') continue

    present.push({
      id: character.id,
      name: character.name,
      tier: character.tier,
      roles: character.roles,
    })
  }

  return present
}

function placeView(
  place: PlaceDef,
  present: PresentCharacter[],
  state: GameState,
  index: ContentIndex,
): PlaceView {
  const byId = new Map(present.map((character) => [character.id, character]))
  const gates = gateViews(state, index, place.gates)
  // A shut gate hides the verb it closes. Its note is still shown, so the place is never
  // silent about why the market or the passage is not on offer.
  const closed = new Set(gates.flatMap((gate) => (!gate.open && gate.action ? [gate.action] : [])))
  return {
    ...place,
    cast: (place.cast ?? [])
      .map((characterId) => byId.get(characterId))
      .filter((character): character is PresentCharacter => character !== undefined),
    actions: (place.actions ?? []).filter((action) => !closed.has(action)),
    crimes: placeCrimeOffers(state, place.id, index),
    gates,
    unavailableNote: place.unavailableNote,
  }
}

export function deriveDestination(
  state: GameState,
  destinationId: string,
  index: ContentIndex,
): DestinationView | null {
  const destination = index.destinations.get(destinationId)
  if (!destination) return null

  // A destination that does not exist in the region's current phase has no places, no
  // market and no roads: it is not there yet, or not there any more.
  const phase = phaseAt(index, destination.region, state.calendar.day)
  if (phase?.destinations && !phase.destinations.includes(destination.id)) return null

  const phaseState = phaseStateFor(state, destination, index)
  const present = presentCharacters(state, destination.id, index)
  const places = phaseState?.places
    ? destination.places.filter((place) => phaseState.places?.includes(place.id))
    : destination.places
  const assigned = new Set(places.flatMap((place) => place.cast ?? []))
  const states = state.world.destinationStates[destination.id] ?? []
  const routeIds = phaseState?.routes ?? destination.routes

  return {
    id: destination.id,
    name: destination.name,
    kind: destination.kind,
    intro: phaseState?.intro ?? destination.intro,
    introBeatArt: phaseState?.beatArt ?? destination.beatArt,
    states,
    stateNotes: Object.fromEntries(
      states.flatMap((name) => {
        const note = destination.stateNotes?.[name]
        return note ? [[name, note] as const] : []
      }),
    ),
    places: places.map((place) => placeView(place, present, state, index)),
    elsewhere: present.filter((character) => !assigned.has(character.id)),
    // A road the traveller has not learned of is not theirs to see yet: naming it on the
    // port screen would leak a destination before any character, rumor or map disclosed it.
    routes: routeIds
      .map((routeId) => deriveRoute(state, routeId, index))
      .filter((view): view is RouteView => view !== null && view.known),
    market: deriveMarket(state, destination.id, index),
  }
}

/**
 * The authored sentence for a shut gate that closes this action at the destination, if any.
 *
 * The place screen gets this from the place's own view. The market screen needs it too: the
 * Trade navigation reaches the market without passing the place menu, so a market the palace
 * has shut would otherwise still sell, and the gate's sentence would be a lie.
 */
export function actionClosedNote(
  state: GameState,
  destinationId: string,
  action: PlaceAction,
  index: ContentIndex,
): string | null {
  const destination = deriveDestination(state, destinationId, index)
  for (const place of destination?.places ?? []) {
    const gate = place.gates.find((entry) => !entry.open && entry.action === action)
    if (gate?.note) return gate.note
  }
  return null
}

/** A single place, for the place screen. Null when either the port or place is unknown. */
export function derivePlace(
  state: GameState,
  destinationId: string,
  placeId: string,
  index: ContentIndex,
): PlaceView | null {
  const destination = deriveDestination(state, destinationId, index)
  return destination?.places.find((place) => place.id === placeId) ?? null
}
