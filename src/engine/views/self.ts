/**
 * The traveller's own status: identity, purse, load, languages, standing, obligations and
 * deeds, read from the persisted player state and existing read models.
 *
 * Nothing here is a new mechanic and nothing is persisted. It is the one place the player
 * can see the whole of their situation without visiting four separate screens.
 */

import { goodName, placeName, subjectName, type ContentIndex } from '../content'
import { KNACK_NAMES } from '../culture'
import { itemWeight } from '../economy'
import { deriveFactions, deriveLanguages } from '../journal'
import type { FactionView, LanguageView } from '../journal'
import { deriveContractView, type ContractView } from './contracts'
import { formatDisplayDate } from '../time'
import {
  difficultyConfig,
  regardBand,
  HONOR_BAND_LABELS,
  honorBand,
  HEALTH_MAX,
  type Difficulty,
  type GameState,
  type HonorBand,
  type RegardBand,
} from '../state'
import { supplyCapacity } from '../world'

export interface SelfGoodView {
  id: string
  name: string
  quantity: number
  weight: number
  protected: boolean
}

export interface SelfObligationView {
  id: string
  name: string
  amount: number
  kind: 'person' | 'faction'
  /** Who carries the obligation, written for the Status screen. */
  direction: 'owes-you' | 'you-owe' | 'faction' | 'faction-owes-you'
}

/** A promise reads as the regard band, never as a raw dimension score. */
export interface SelfPromiseView {
  id: string
  text: string
  name: string
  band: RegardBand
  kind: 'promise' | 'debt'
  owedBy: 'player' | 'character'
  status: string
  opened: string
  due?: string | undefined
}

/** An arc beat reads the same way: the owner's band, and the beat's own title. */
export interface SelfArcView {
  id: string
  title: string
  ownerName: string
  /** The beat id; not player-facing. */
  beat: string
  /** The beat's authored title, or the arc's own when the beat has none. */
  beatTitle: string
  band: RegardBand
  visibility: string
  stranded: boolean
}

export interface SelfDeedView {
  id: string
  kind: string
  day: number
  date: string
  placeName: string
  subjectName: string
  consequence?: string | undefined
}

export interface SelfReputationView {
  id: string
  name: string
  band: string
}

/** One authored edge the road has taught. A band of the traveller, never a score. */
export interface SelfKnackView {
  id: string
  name: string
  text: string
  reason: string
  since: string
}

export interface SelfAfflictionView {
  id: string
  name: string
  severity: 'light' | 'grave'
  description: string
  remedy?: string | undefined
  sinceDay: number
}

export interface SelfDifficultyView {
  id: Difficulty
  name: string
  note: string
  hazardShift: number
}

export interface SelfUnderstandingView {
  stance: 'embraced' | 'rejected' | 'investigating' | 'undecided'
  label: string
  text: string
  reason: string
  since: string
}

export interface SelfView {
  name: string
  understanding: SelfUnderstandingView
  presentation: string
  locationName: string
  travelling: boolean
  date: string
  money: number
  /** Honor, one axis, read as a band of words and never as a number (ADR-0055). */
  honor: { band: HonorBand; label: string }
  carried: number
  capacity: number
  health: number
  healthMax: number
  food: number
  water: number
  supplyMax: number
  difficulty: SelfDifficultyView
  afflictions: SelfAfflictionView[]
  transport: string
  goods: SelfGoodView[]
  languages: LanguageView[]
  factions: FactionView[]
  reputation: SelfReputationView[]
  knacks: SelfKnackView[]
  obligations: SelfObligationView[]
  promises: SelfPromiseView[]
  contracts: ContractView[]
  arcs: SelfArcView[]
  deeds: SelfDeedView[]
}

const TRANSPORT_LABELS: Record<string, string> = {
  'transport.on-foot': 'on foot',
}

function transportLabel(id: string): string {
  return TRANSPORT_LABELS[id] ?? id.replace(/^transport\./, '').replace(/-/g, ' ')
}

const STANCES: Record<
  'embraced' | 'rejected' | 'investigating' | 'undecided',
  { label: string; text: string }
> = {
  embraced: {
    label: 'Embraced',
    text: 'You have chosen to live as the name says you are.',
  },
  rejected: {
    label: 'Rejected',
    text: 'You have chosen to live as a person, whatever the name says.',
  },
  investigating: {
    label: 'Investigating',
    text: 'You are still testing what the name might mean.',
  },
  undecided: {
    label: 'Undecided',
    text: 'You have not put it into words. That is allowed.',
  },
}

export function deriveSelf(state: GameState, index: ContentIndex): SelfView {
  const understanding = state.player.identity.selfUnderstanding
  const stance = STANCES[understanding.stance]
  const goods = state.player.inventory.map((entry) => ({
    id: entry.item,
    name: goodName(index, entry.item),
    quantity: entry.quantity,
    weight: itemWeight(index, entry.item) * entry.quantity,
    protected: entry.protected ?? false,
  }))

  const obligations: SelfObligationView[] = [
    ...Object.entries(state.narrative.relationships)
      .filter(([, relationship]) => relationship.obligation !== 0)
      .map(([id, relationship]) => ({
        id,
        name: subjectName(index, id),
        amount: relationship.obligation,
        kind: 'person' as const,
        direction: relationship.obligation > 0 ? ('owes-you' as const) : ('you-owe' as const),
      })),
    ...Object.entries(state.narrative.factions)
      .filter(([, faction]) => faction.obligation !== 0)
      .map(([id, faction]) => ({
        id,
        name: subjectName(index, id),
        amount: faction.obligation,
        kind: 'faction' as const,
        direction: faction.obligation > 0 ? ('faction-owes-you' as const) : ('faction' as const),
      })),
  ]

  const bandOf = (id: string): RegardBand =>
    regardBand(
      state.narrative.relationships[id] ?? {
        trust: 0,
        affection: 0,
        obligation: 0,
        respect: 0,
        fear: 0,
      },
    )

  const promises: SelfPromiseView[] = state.narrative.promises.map((promise) => ({
    id: promise.id,
    text: promise.text,
    name: subjectName(index, promise.character),
    band: bandOf(promise.character),
    kind: promise.kind,
    owedBy: promise.owedBy,
    status: promise.status,
    opened: formatDisplayDate(promise.openedDay),
    due: promise.dueDay === undefined ? undefined : formatDisplayDate(promise.dueDay),
  }))

  const arcs: SelfArcView[] = []
  for (const arc of index.arcs.values()) {
    const runtime = state.narrative.arcStates[arc.id]
    if (!runtime) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    arcs.push({
      id: arc.id,
      title: arc.title,
      ownerName: subjectName(index, arc.owner),
      beat: runtime.current,
      beatTitle: beat?.title ?? arc.title,
      band: bandOf(arc.owner),
      visibility: runtime.visibility,
      stranded: runtime.stranded,
    })
  }

  const destination = index.destinations.get(state.player.location)

  const afflictions: SelfAfflictionView[] = state.player.afflictions.map((entry) => {
    const definition = index.afflictions.get(entry.id)
    return {
      id: entry.id,
      name: definition?.name ?? entry.id,
      severity: definition?.severity ?? 'light',
      description: definition?.description ?? '',
      remedy: definition?.remedyNote,
      sinceDay: entry.sinceDay,
    }
  })

  const mode = difficultyConfig(state.meta.difficulty)

  return {
    name: state.player.identity.selfName,
    understanding: {
      stance: understanding.stance,
      label: stance.label,
      text: stance.text,
      reason: understanding.reason,
      since: formatDisplayDate(understanding.sinceDay),
    },
    presentation: state.player.identity.presentation,
    locationName: destination?.name ?? placeName(index, state.player.location),
    travelling: !destination,
    date: formatDisplayDate(state.calendar.day),
    honor: {
      band: honorBand(state.player.honor),
      label: HONOR_BAND_LABELS[honorBand(state.player.honor)],
    },
    money: state.player.money,
    carried: goods.reduce((total, good) => total + good.weight, 0),
    capacity: state.player.capacity,
    health: state.player.health,
    healthMax: HEALTH_MAX,
    food: state.player.food,
    water: state.player.water,
    supplyMax: supplyCapacity(state),
    difficulty: {
      id: mode.id,
      name: mode.name,
      note: mode.note,
      hazardShift: mode.hazardShift,
    },
    afflictions,
    transport: transportLabel(state.player.transport),
    goods,
    languages: deriveLanguages(state, index),
    factions: deriveFactions(state, index),
    reputation: Object.entries(state.player.reputation).map(([id, band]) => ({
      id,
      name: subjectName(index, id),
      band,
    })),
    knacks: state.player.knacks.map((knack) => ({
      id: knack.id,
      name: KNACK_NAMES[knack.id].name,
      text: KNACK_NAMES[knack.id].text,
      reason: knack.reason,
      since: formatDisplayDate(knack.day),
    })),
    obligations,
    promises,
    contracts: deriveContractView(state, index),
    arcs,
    deeds: [...state.player.deeds].reverse().map((deed) => ({
      id: deed.id,
      kind: deed.kind,
      day: deed.day,
      date: formatDisplayDate(deed.day),
      placeName: placeName(index, deed.place),
      subjectName: subjectName(index, deed.subject),
      consequence: deed.consequence,
    })),
  }
}
