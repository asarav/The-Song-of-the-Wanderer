/**
 * The game store.
 *
 * The only place the interface talks to the engine: it holds the current `GameState`,
 * dispatches commands through `reduce`, and derives everything else on read. No rule
 * lives here — a screen that needs a number asks the engine for it.
 */

import { create } from 'zustand'

import {
  characterName,
  factionName,
  goodName,
  languageName,
  type ContentIndex,
} from '@engine/content'
import { eventsOfType, type Command, type SequencedEvent } from '@engine/kernel'
import { newGame } from '@engine/kernel'
import { reduce } from '@engine/kernel'
import { deserialize, SaveError, serialize } from '@engine/save'
import { DEFAULT_DIFFICULTY, runOver, type Difficulty, type GameState } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import {
  crimeResultView,
  deriveDayReport,
  type CrimeResultView,
  type DayReport,
} from '@engine/views'
import { project } from '@engine/geo'
import { wildsAlong } from '@engine/wild'
import { loadContentIndex } from './content'
import { appendDialogueLog, type DialogueLogEntry } from './dialogueLog'
import { STARTING_PLACES } from './startingPlaces'

/**
 * Every screen the interface can route to. One list, so a declared screen that nothing
 * can reach fails `guardrail-audit` instead of rendering as an orphan.
 */
export const GAME_SCREENS = [
  'title',
  'world',
  'credits',
  'prologue',
  'new',
  'map',
  'scene',
  'journal',
  'characters',
  'cargo',
  'settings',
] as const

export type GameScreen = (typeof GAME_SCREENS)[number]

export const SAVE_KEY = 'song-of-the-wanderer.save.v1'
export const AUTOSAVE_KEY = 'song-of-the-wanderer.autosave.v1'

export { STARTING_PLACES } from './startingPlaces'

export interface StartOptions {
  seed: string
  difficulty?: Difficulty
}

/**
 * A calendar move the interface can show: the day before, the day now, and an id that
 * grows so two passings in a row are two events. Presentation only — never saved.
 */
export interface StoryletNote {
  id: string
  title: string
  description: string
}

export interface TimePassed {
  id: number
  from: number
  to: number
  /** What the player's conditions did over those days; null when there were none. */
  report: DayReport | null
  /** A plain line for a work day: pay, health spent and the day/night change. */
  note?: string
  /** Scene-less storylets that fired during the pass, in the order they fired. */
  storylets?: StoryletNote[]
  /** Work reports and storylet prose wait until the player dismisses them. */
  sticky?: boolean
}

/** The in-scene closing step of a terminal choice; never a separate result card. */
export interface SceneClosure {
  id: number
  dialogue: string
  speaker: string | null
  text: string
  leaveLabel: string
  /** True when the talk began from a place sheet; it returns there. */
  local: boolean
}

/** Presentation only: the breath between one authored scene and whatever comes next. */
export interface SceneExit {
  id: number
  speaker: string | null
  /** What the answer changed, when the choice authored one. */
  outcome?: string
  destination: string | null
  /** The destination's id, so the card can open its quarter; null when none is known. */
  destinationId: string | null
  /** True when the scene spent a day and the night is waiting behind the card. */
  night: boolean
}

/**
 * A one-shot cue for the audio layer. Presentation only: rejected commands leave it
 * untouched, and it never enters a save.
 */
interface SoundCue {
  id: number
  command: Command['type']
}

interface GameStore {
  index: ContentIndex
  state: GameState | null
  screen: GameScreen
  feedback: string | null
  /** The acknowledgement card for a crime just committed; never saved. */
  crimeResult: CrimeResultView | null
  /** The last time a command moved the calendar forward; never part of a save. */
  timePassed: TimePassed | null
  /** The last accepted command, so the UI can play its one-shot sound. */
  sfx: SoundCue | null
  /** Kept for older callers; scenes now close inside themselves with `sceneClosure`. */
  sceneExit: SceneExit | null
  /** The closing step of the conversation the player is finishing. */
  sceneClosure: SceneClosure | null
  /** Help hints the player put away this run; never saved. */
  dismissedHints: string[]
  /**
   * The line the last answer printed while its scene stayed open. An answer that returns
   * to the same node used to leave no trace on screen but the counters; now the line it
   * carries is read under the prose until a new node or scene takes the screen.
   */
  answerOutcome: { node: string; text: string } | null
  /** A passing was swallowed by a scene; show the night when that scene closes. */
  nightPending: boolean
  /** What has been said this session; cleared by a new run or a load. */
  dialogueLog: DialogueLogEntry[]
  /** Paced passages already read this session, so they are not paced twice. */
  readPassages: string[]
  /**
   * The building chosen on the quarter sketch. Presentation only: not saved. The place
   * sketch mark sets it, and it is the one reading the chart lays over itself.
   */
  placeId: string | null
  /**
   * The one road chosen on the map. Presentation only: the Roads screen narrows to it;
   * navigation and a new run clear it so the full list is never hidden by stale state.
   */
  travelRoute: string | null
  /**
   * The one place chosen on the map. Presentation only: not saved, and the seam the
   * card under the sketch is read through, so a card check can choose a place
   * without a pointer landing on a mark.
   */
  mapPlace: string | null
  /** The chart depth the traveller was last reading. Presentation only: not saved. */
  mapDepth: MapDepth
  /** The Act I card was read and put away; a new run or a load shows it again. */
  actCardDismissed: boolean
  start: (options: StartOptions) => void
  noteDialogue: (entry: DialogueLogEntry) => void
  markPassageRead: (passage: string) => void
  dismissSceneExit: () => void
  dismissSceneClosure: () => void
  dismissCrimeResult: () => void
  dismissHint: (key: string) => void
  /**
   * Put the closing card away and open the quarter of the place it names. Refused while a
   * scene must be answered, so no caller can step around a pending choice or a conflict.
   */
  openQuarter: () => boolean
  setScreen: (screen: GameScreen) => void
  focusTravelRoute: (routeId: string | null) => void
  setMapPlace: (placeId: string | null) => void
  setMapDepth: (depth: MapDepth) => void
  dismissActCard: () => void
  visitPlace: (placeId: string | null) => boolean
  dispatch: (command: Command) => void
  save: () => void
  load: () => void
  reset: () => void
}

/**
 * A conflict needs the scene surface as much as a pending dialogue does. A crime
 * opens `narrative.conflict` straight from the map, and with only `pending` checked
 * the fight could never be shown or answered (C21, guard response).
 */
function storyletNotes(events: readonly SequencedEvent[], index: ContentIndex): StoryletNote[] {
  const seen = new Set<string>()
  const notes: StoryletNote[] = []
  for (const event of eventsOfType(events, 'EventFired')) {
    if (seen.has(event.event)) continue
    const def = index.events.get(event.event)
    if (!def || def.kind !== 'storylet' || def.scene) continue
    seen.add(event.event)
    notes.push({
      id: def.id,
      title: def.title,
      description: def.description?.trim() ?? '',
    })
  }
  return notes
}

function screenFor(state: GameState): GameScreen {
  return state.narrative.pending || state.narrative.conflict ? 'scene' : 'map'
}

/** A choice or a conflict owns the scene until it is answered. */
function mustStay(state: GameState): boolean {
  return Boolean(state.narrative.pending || state.narrative.conflict)
}

/**
 * The map is the base. A scene takes the stage while it is pending, and then returns
 * to the map; every other command keeps the sheet it was issued from open.
 */
export function screenAfter(state: GameState, current: GameScreen): GameScreen {
  if (state.narrative.pending || state.narrative.conflict) return 'scene'
  // A wild place is a scene too: walking into the tomb from the quarter opens the place
  // where the traveller stands, and leaving it returns to the map (ADR-0090).
  if (state.narrative.wild) return 'scene'
  if (current === 'scene') return 'map'
  return current
}

/**
 * Whether the title can honestly offer Continue. A key alone is not enough: the slot
 * must deserialize, so a corrupt envelope does not present as a working run.
 */
export function hasSavedJourney(storage?: Pick<Storage, 'getItem'>): boolean {
  let disk = storage
  if (!disk) {
    try {
      disk = window.localStorage
    } catch {
      return false
    }
  }
  try {
    return 'state' in readNewest(disk)
  } catch {
    return false
  }
}

/**
 * A save written before a content rename can point at a dialogue or node this build no
 * longer has. The scene surface has nothing to render and no way to answer, so the run
 * soft-locks. On load, set the stale scene down and say so once.
 */
function clearStalePending(state: GameState, index: ContentIndex): boolean {
  const pending = state.narrative.pending
  if (!pending) return false
  const dialogue = index.dialogues.get(pending.dialogue)
  if (dialogue?.nodes[pending.node]) return false
  state.narrative.pending = null
  return true
}

function readNewest(disk: Pick<Storage, 'getItem'>): { state: GameState } | { error: SaveError } {
  // Continue takes the most recent save. Preferring the manual slot stranded a run whose
  // autosave had moved on, because the manual save was older but looked more official.
  const candidates = [SAVE_KEY, AUTOSAVE_KEY]
    .map((key) => disk.getItem(key))
    .filter((raw): raw is string => raw !== null)

  if (candidates.length === 0) {
    return { error: new SaveError('not-a-save', 'There is no save yet.') }
  }

  const ordered = candidates
    .map((raw) => {
      try {
        const envelope = JSON.parse(raw) as { savedAt?: unknown }
        return { raw, savedAt: typeof envelope.savedAt === 'string' ? envelope.savedAt : '' }
      } catch {
        return { raw, savedAt: '' }
      }
    })
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))

  for (const candidate of ordered) {
    let parsed: unknown
    try {
      parsed = JSON.parse(candidate.raw)
    } catch {
      return { error: new SaveError('not-a-save', 'The save could not be read.') }
    }
    const loaded = deserialize(parsed)
    if (!loaded.ok) return { error: loaded.error }
    // A save of a dead perilous run is a record of an ending, not a run to continue.
    if (runOver(loaded.state)) continue
    return { state: loaded.state }
  }
  return { error: new SaveError('not-a-save', 'That journey is over. Begin a new one.') }
}

function readSave(): { state: GameState } | { error: SaveError } {
  return readNewest(window.localStorage)
}

/**
 * Say what a completed trade did, using the events the reducer already emitted. The
 * store does not re-price anything; it only names the silver and goods that moved.
 */
function tradeConfirmation(
  command: Command,
  events: SequencedEvent[],
  index: ContentIndex,
): string | null {
  if (command.type !== 'buy' && command.type !== 'sell') return null

  const money = eventsOfType(events, 'MoneyChanged').at(-1)
  const changed = eventsOfType(events, 'ItemChanged').at(-1)
  if (!changed || !money || money.delta === 0) return null
  const item = { id: changed.item, delta: changed.delta }
  const silver = Math.abs(money.delta)
  const name = goodName(index, item.id)
  return `${command.type === 'buy' ? 'Bought' : 'Sold'} ${Math.abs(item.delta)} ${name.toLowerCase()} for ${silver} shekels.`
}

/**
 * Say what a conversation taught the traveller. Language growth used to happen in the
 * Languages screen and nowhere else, so a lesson read as no change at all.
 */
function languageConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const parts: string[] = []
  for (const event of eventsOfType(events, 'LanguageXpGained')) {
    if (event.amount <= 0) continue
    const name = languageName(index, event.language)
    parts.push(
      event.tierChanged
        ? `Your ${name} is now ${event.tier}.`
        : `Your ${name} improves (+${event.amount} xp).`,
    )
  }
  return parts.length > 0 ? parts.join(' ') : null
}

/**
 * Say when someone's regard has crossed into a readable band. The dimensions changed
 * silently before this: the number moved, the player had no way to notice.
 *
 * Below-band moves stay internal by design. Announcing every +1 would turn a character's
 * regard into a score popup, and the scene itself carries the smaller reaction. The
 * playtest review records that policy as an accepted observation rather than a gap.
 */
function regardConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const phrases: Record<string, string> = {
    hostile: 'has turned against you',
    cold: 'is cold with you now',
    wary: 'is wary of you',
    neutral: 'is neutral toward you again',
    warm: 'is warmer with you',
    close: 'is close to you now',
  }
  const changed = eventsOfType(events, 'RegardChanged')[0]
  if (!changed) return null
  const name = characterName(index, changed.character)
  return `${name} ${phrases[changed.to] ?? 'has noticed you'}.`
}

/**
 * Say when an institution has noticed the traveller. Faction standing had no confirmation
 * at all: it moved in the save while the player saw it only if they opened Factions.
 */
function factionConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const phrases: Record<string, [string, string]> = {
    trust: ['trusts you a little more', 'trusts you a little less'],
    favour: ['will remember the favour', 'will remember the refusal'],
    obligation: ['will expect more of you', 'will expect less of you'],
    standing: ['counts you a little higher', 'counts you a little lower'],
    suspicion: ['watches you more closely', 'watches you less closely'],
  }
  const lines: string[] = []
  for (const event of eventsOfType(events, 'FactionChanged')) {
    if (event.delta === 0) continue
    const name = factionName(index, event.faction)
    const phrase = phrases[event.dimension]?.[event.delta > 0 ? 0 : 1]
    lines.push(`${name} ${phrase ?? 'has noticed you'}.`)
  }
  return lines.length > 0 ? lines.join(' ') : null
}

/** The road work's authored outcome is the whole point of the choice; say it. */
function survivalConfirmation(events: SequencedEvent[]): string | null {
  const action = eventsOfType(events, 'SurvivalAction').at(-1)
  return action?.outcome ?? null
}

/**
 * A gather is the whole point of a wild place, so say what it gave rather than leaving the
 * player to compare two numbers. The yield travels on the event (ADR-0090).
 */
function wildConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const gather = eventsOfType(events, 'WildGathered').at(-1)
  if (!gather) return null
  const parts: string[] = []
  if (gather.food) parts.push(`${gather.food} Food`)
  if (gather.water) parts.push(`${gather.water} Water`)
  if (gather.silver) parts.push(`${gather.silver} ${gather.silver === 1 ? 'shekel' : 'shekels'}`)
  for (const entry of gather.goods ?? []) {
    const name = index.goods.get(entry.item)?.name ?? entry.item
    parts.push(`${entry.quantity} ${entry.quantity === 1 ? 'measure' : 'measures'} of ${name}`)
  }
  return parts.length > 0 ? `You take ${parts.join(', ')}.` : null
}

/**
 * Grain is food only when Food has run out. Say when the reserve was opened, and how
 * much is left, so the change is never a silent inventory edit.
 */
function grainConfirmation(events: SequencedEvent[]): string | null {
  const opened = eventsOfType(events, 'GrainOpened').at(-1)
  if (!opened) return null
  const lead =
    opened.reason === 'rest' ? 'Your Food ran out for the rest.' : 'Your Food ran out on the road.'
  const measures = opened.measures === 1 ? 'measure' : 'measures'
  const total = opened.measures === 1 ? 'the last measure' : `the last ${opened.measures} measures`
  const left =
    opened.grain === 0
      ? `that was ${total} of grain.`
      : `${opened.grain} ${opened.grain === 1 ? 'measure remains' : 'measures remain'}.`
  return `${lead} You opened ${opened.measures} ${measures} of grain; ${left}`
}

/**
 * A dry landfall is a state, not a chip the player has to notice. Say it in the same
 * breath as the arrival; the affliction itself is applied by the engine at the quay.
 */
function arrivalThirstConfirmation(events: SequencedEvent[], water: number): string | null {
  if (water > 0) return null
  return eventsOfType(events, 'JourneyArrived').length > 0
    ? 'You come in with dry skins. Your tongue is thick; find water before the day gets away.'
    : null
}

/** A promise or debt is a standing record, so it is announced when it is opened. */
function promiseConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const opened = eventsOfType(events, 'PromiseOpened')[0]
  if (!opened) return null
  const name = characterName(index, opened.character)
  return opened.owedBy === 'player'
    ? `${opened.kind === 'debt' ? 'Debt opened — you owe' : 'Promise opened — you promised'} ${name}: ${opened.text}. It is in your journal.`
    : `${name} owes you: ${opened.text}. It is in your journal.`
}

/** A road someone has just told you about is a discovery; name it where it happens. */
function routeConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const learned = eventsOfType(events, 'RouteLearned')[0]
  if (!learned) return null
  const route = index.routes.get(learned.route)
  return `Road learned — ${route?.name ?? learned.route} is open. It is on the Roads sheet.`
}

/**
 * A crime always answers. Before this, an unwitnessed theft moved silver and honor with
 * no sentence at all, and a witnessed murder could open no scene and print nothing. The
 * sentence names the act, what it yielded, and — when there was a witness — the standing,
 * the witness and the rival whose favour the answer opened.
 */
export function crimeConfirmation(
  events: SequencedEvent[],
  index: ContentIndex,
  after: GameState,
): string | null {
  const committed = eventsOfType(events, 'CrimeCommitted')[0]
  if (!committed) return null
  const crime = index.crimes.get(committed.crime)
  const lines: string[] = []
  const title = crime?.title ?? 'The act'
  const payoff = crime?.payoff
  const parts: string[] = []
  if (payoff?.silver !== undefined) parts.push(`${payoff.silver} shekels`)
  for (const good of payoff?.goods ?? []) {
    parts.push(`${good.quantity} ${goodName(index, good.item).toLowerCase()}`)
  }
  lines.push(parts.length > 0 ? `${title}: ${parts.join(' and ')}.` : `${title}.`)

  if (!committed.witnessed) {
    lines.push('No one raised a hand.')
    return lines.join(' ')
  }

  const faction = crime?.faction ?? committed.faction
  if (faction) {
    const band = after.player.reputation[faction]
    lines.push(
      band
        ? `Witnessed: ${factionName(index, faction)} now counts you as ${band}.`
        : `Witnessed by ${factionName(index, faction)}.`,
    )
  }
  const rival = crime?.response.rival
  if (rival && after.player.flags[`crime.rival-favour:${rival}`]) {
    lines.push(`${factionName(index, rival)} will remember the favour.`)
  }
  if (after.narrative.conflict) {
    lines.push('The guards are on you.')
  } else {
    lines.push('No guard answered, but the act is on your record.')
  }
  return lines.join(' ')
}

/** The one epilogue power a curtain ending grants; say which one, once. */
export function powerConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const taken = eventsOfType(events, 'PowerTaken')[0]
  if (!taken) return null
  const title = index.epiloguePowers.get(taken.id)?.title ?? taken.id
  return `Power taken — ${title}. It is in your record.`
}

/**
 * A contract that closes or lapses is a change the player must be able to read. The
 * completion or failure already happened in the scene; this says which contract and what
 * it cost, so a fee or a lost deadline is never a silent edit to the purse.
 */
export function contractConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const lines: string[] = []
  for (const event of eventsOfType(events, 'ContractCompleted')) {
    const name = index.contracts.get(event.contract)?.name ?? event.contract
    lines.push(`${name} is complete: ${event.reward} shekels.`)
  }
  for (const event of eventsOfType(events, 'ContractFailed')) {
    const name = index.contracts.get(event.contract)?.name ?? event.contract
    const reason =
      event.reason === 'deadline'
        ? 'the deadline passed'
        : event.reason === 'abandoned'
          ? 'you set it down'
          : event.reason === 'point-of-no-return'
            ? 'its point of no return passed'
            : 'the collapse took it'
    lines.push(`${name} failed: ${reason}.`)
  }
  for (const event of eventsOfType(events, 'ContractFailedAtPoint')) {
    const name = index.contracts.get(event.contract)?.name ?? event.contract
    lines.push(
      `${name} failed at its point of no return, on ${formatDisplayDate(event.pointOfNoReturnDay)}.`,
    )
  }
  return lines.length > 0 ? lines.join(' ') : null
}

/**
 * A missed sailing takes the fare. The engine already records the loss; say it before the
 * booking card disappears, or the player only sees silver gone and no reason.
 */
function passageConfirmation(events: SequencedEvent[], index: ContentIndex): string | null {
  const missed = eventsOfType(events, 'PassageMissed')[0]
  if (missed) {
    const route = index.routes.get(missed.route)
    const fare =
      missed.farePaid > 0 ? `The ${missed.farePaid}-shekel fare is lost.` : 'The fare is lost.'
    return `${route?.name ?? 'The passage'} left without you on ${formatDisplayDate(missed.day)}. ${fare}`
  }
  const cancelled = eventsOfType(events, 'PassageCancelled')[0]
  if (cancelled) {
    const route = index.routes.get(cancelled.route)
    return `${route?.name ?? 'The passage'} was cancelled. ${cancelled.refund} shekels returned.`
  }
  return null
}

let passages = 0
let soundCues = 0
let closures = 0

export type MapDepth = 'local' | 'world'

export const useGameStore = create<GameStore>((set, get) => ({
  index: loadContentIndex(),
  state: null,
  screen: 'title',
  feedback: null,
  crimeResult: null,
  timePassed: null,
  sfx: null,
  sceneExit: null,
  sceneClosure: null,
  dismissedHints: [],
  answerOutcome: null,
  nightPending: false,
  dialogueLog: [],
  readPassages: [],
  placeId: null,
  travelRoute: null,
  mapPlace: null,
  mapDepth: 'local',
  actCardDismissed: false,

  start: ({ seed, difficulty = DEFAULT_DIFFICULTY }) => {
    const index = get().index
    const started = newGame(
      {
        seed,
        difficulty,
        location: STARTING_PLACES.location,
        capacity: STARTING_PLACES.capacity,
        languages: STARTING_PLACES.languages,
        inventory: STARTING_PLACES.inventory.map((entry) => ({ ...entry })),
        knownDestinations: [...STARTING_PLACES.knownDestinations],
        knownRoutes: [...STARTING_PLACES.knownRoutes],
        contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
      },
      index,
    )

    set({
      state: started.state,
      screen: screenFor(started.state),
      feedback: null,
      crimeResult: null,
      timePassed: null,
      sfx: null,
      sceneExit: null,
      sceneClosure: null,
      dismissedHints: [],
      answerOutcome: null,
      nightPending: false,
      dialogueLog: [],
      readPassages: [],
      placeId: null,
      travelRoute: null,
      mapPlace: null,
      actCardDismissed: false,
      mapDepth: 'local',
    })
  },

  noteDialogue: (entry) =>
    set((store) => ({ dialogueLog: appendDialogueLog(store.dialogueLog, entry) })),

  markPassageRead: (passage) =>
    set((store) =>
      store.readPassages.includes(passage)
        ? store
        : { readPassages: [...store.readPassages, passage] },
    ),

  dismissSceneExit: () => set({ sceneExit: null, sceneClosure: null }),

  dismissSceneClosure: () => {
    const state = get().state
    if (!state || !get().sceneClosure) return
    set({
      sceneClosure: null,
      answerOutcome: null,
      screen: screenAfter(state, 'scene'),
    })
  },

  dismissCrimeResult: () => {
    const card = get().crimeResult
    if (!card) return
    const state = get().state
    set({
      crimeResult: null,
      screen: card.watchEncounter && state?.narrative.conflict ? 'scene' : 'map',
      ...(card.watchEncounter ? {} : { placeId: null, feedback: null }),
    })
  },

  dismissHint: (key) =>
    set((store) =>
      store.dismissedHints.includes(key)
        ? store
        : { dismissedHints: [...store.dismissedHints, key] },
    ),

  openQuarter: () => {
    const state = get().state
    if (!state || mustStay(state) || get().sceneClosure) return false
    const destination = state.narrative.journey?.destination ?? state.player.location
    set({
      screen: 'map',
      placeId: null,
      mapPlace: get().index.destinations.has(destination) ? destination : null,
      mapDepth: 'local',
      travelRoute: null,
      feedback: null,
      sceneExit: null,
      sceneClosure: null,
    })
    return true
  },

  setScreen: (screen) => {
    // A scene stays in front of you until it is answered: walking away from it used to
    // strand the run, with no control left that could resolve it. A closing step holds
    // the screen the same way until its one button is pressed.
    const state = get().state
    if ((state && mustStay(state)) || get().sceneClosure) {
      if (screen !== 'scene') set({ screen: 'scene' })
      return
    }
    // The map is the base; leaving it for another sheet forgets the selected place.
    // Trade confirmation belongs to the screen it happened on, not every screen after it.
    // Going somewhere is answering the breath after the last scene: the recap is read or
    // set aside, never a thing that follows the player between screens.
    set({
      screen,
      feedback: null,
      sceneExit: null,
      sceneClosure: null,
      travelRoute: null,
      ...(screen === 'map' || screen === 'title' ? { placeId: null } : {}),
    })
  },

  focusTravelRoute: (routeId) => {
    // A scene stays in front of you until it is answered, map or no map.
    const state = get().state
    if ((state && mustStay(state)) || get().sceneClosure) {
      set({ screen: 'scene' })
      return
    }
    set({
      travelRoute: routeId,
      screen: 'map',
      feedback: null,
      sceneExit: null,
      sceneClosure: null,
    })
  },

  setMapPlace: (mapPlace) => set({ mapPlace }),
  setMapDepth: (mapDepth) => set({ mapDepth }),

  dismissActCard: () => set({ actCardDismissed: true }),

  visitPlace: (placeId) => {
    const state = get().state
    if (!state) return false
    if (mustStay(state) || get().sceneClosure) {
      set({ screen: 'scene' })
      return false
    }
    // One card for one building: choosing it keeps the map, and clearing it closes the
    // card without leaving the cockpit.
    set({
      screen: 'map',
      placeId,
      travelRoute: null,
      feedback: null,
      sceneExit: null,
      sceneClosure: null,
    })
    return true
  },

  dispatch: (command) => {
    const { state, index } = get()
    if (!state) return
    const previousScreen = get().screen

    const result = reduce(state, command, index)
    if (result.rejected) {
      set({ feedback: result.rejected.reason })
      return
    }

    // Autosave every accepted command; the manual slot is a separate key.
    try {
      window.localStorage.setItem(
        AUTOSAVE_KEY,
        JSON.stringify(serialize(result.state, { savedAt: new Date().toISOString() })),
      )
    } catch {
      // A full or blocked store must not break play.
    }

    const from = state.calendar.day
    const to = result.state.calendar.day

    /*
     * A day spent at a place ends after dark. A scene that the evening opened (a night
     * encounter) stays in front; otherwise the night itself is the screen, and morning is
     * one button away. Presentation only: nothing about the night is saved.
     */
    const pending = Boolean(result.state.narrative.pending)
    const journey = Boolean(result.state.narrative.journey)
    const nightPending = !journey && (to > from || get().nightPending) && pending

    // A visit belongs to the place; changing where the player is ends it.
    const placeId = result.state.player.location === state.player.location ? get().placeId : null
    const before = state.narrative.pending
    const beforeDialogue = before ? index.dialogues.get(before.dialogue) : undefined
    const openNode = before ? beforeDialogue?.nodes[before.node] : undefined
    const pickedChoice = !openNode
      ? undefined
      : command.type === 'chooseDialogue' || command.type === 'resolveEncounter'
        ? openNode.choices[command.choice]
        : command.type === 'chooseChoice'
          ? openNode.choices.find((choice) => choice.id === command.choiceId)
          : undefined
    const skipped = result.events.some((entry) => entry.event.type === 'EffectSkipped')
    const terminal = Boolean(
      previousScreen === 'scene' &&
      before &&
      beforeDialogue &&
      openNode &&
      pickedChoice &&
      !pickedChoice.next &&
      !pickedChoice.nextDialogue &&
      !openNode.nextDialogue,
    )
    const speakerName = beforeDialogue?.speaker
      ? characterName(index, beforeDialogue.speaker)
      : null
    const sceneClosure: SceneClosure | null = terminal
      ? {
          id: (closures += 1),
          dialogue: before?.dialogue ?? '',
          speaker: speakerName,
          text:
            !skipped && pickedChoice?.outcome ? pickedChoice.outcome : 'You end the conversation.',
          leaveLabel: speakerName ? `Leave ${speakerName}` : 'End talk',
          local: placeId !== null,
        }
      : null
    // A terminal choice closes inside the scene. Its closing line is never printed into a
    // place sheet or a separate result card.
    const sceneExit = null
    const screen = sceneClosure ? 'scene' : screenAfter(result.state, get().screen)
    /*
     * An answer whose scene stays open still says what it did. The line it carries is the
     * one the reader gets; without it a job on the work list changed a counter and left the
     * prose saying the press still leaks.
     */
    const answerLine = !terminal ? pickedChoice?.outcome : undefined
    const answerOutcome =
      answerLine && result.state.narrative.pending
        ? {
            node: result.state.narrative.pending.node,
            text: answerLine,
          }
        : answerLine && before
          ? { node: before.node, text: answerLine }
          : null
    const storylets = storyletNotes(result.events, index)
    const workPay = eventsOfType(result.events, 'MoneyChanged').at(-1)?.delta ?? 0
    const workHealth = eventsOfType(result.events, 'HealthChanged').at(-1)?.delta ?? 0
    const workNote =
      command.type === 'work'
        ? `You worked ${command.days} ${command.days === 1 ? 'day' : 'days'}. Pay: ${workPay} ${
            workPay === 1 ? 'shekel' : 'shekels'
          }. Health: ${workHealth}. Day ${to} begins; night falls.`
        : undefined
    const confirmation = [
      survivalConfirmation(result.events),
      wildConfirmation(result.events, index),
      grainConfirmation(result.events),
      arrivalThirstConfirmation(result.events, result.state.player.water),
      tradeConfirmation(command, result.events, index),
      languageConfirmation(result.events, index),
      regardConfirmation(result.events, index),
      factionConfirmation(result.events, index),
      promiseConfirmation(result.events, index),
      contractConfirmation(result.events, index),
      powerConfirmation(result.events, index),
      routeConfirmation(result.events, index),
      passageConfirmation(result.events, index),
    ].filter((line): line is string => Boolean(line))

    const crimeCard = crimeResultView(result.events, index, result.state)
    set({
      state: result.state,
      screen,
      placeId,
      sceneExit,
      sceneClosure,
      answerOutcome,
      nightPending,
      crimeResult: crimeCard,
      feedback: confirmation.length > 0 ? confirmation.join(' ') : null,
      sfx: { id: (soundCues += 1), command: command.type },
      // Only a command that actually moved the clock reports a passing; a load does not.
      timePassed:
        to > from
          ? {
              id: (passages += 1),
              from,
              to,
              report: command.type === 'work' ? null : deriveDayReport(state, result.state, index),
              ...(workNote ? { note: workNote, sticky: true } : {}),
              ...(storylets.length > 0 ? { storylets, sticky: true } : {}),
            }
          : null,
    })
  },

  save: () => {
    const { state } = get()
    if (!state) return
    const envelope = serialize(state, { savedAt: new Date().toISOString() })
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(envelope))
    set({ feedback: 'Saved.' })
  },

  load: () => {
    const loaded = readSave()
    if ('error' in loaded) {
      set({ feedback: loaded.error.message })
      return
    }
    const stale = clearStalePending(loaded.state, get().index)
    set({
      state: loaded.state,
      screen: screenFor(loaded.state),
      feedback: stale
        ? 'The scene this journey was waiting on is no longer in the story. The road goes on.'
        : null,
      crimeResult: null,
      timePassed: null,
      sfx: null,
      sceneExit: null,
      sceneClosure: null,
      dismissedHints: [],
      answerOutcome: null,
      nightPending: false,
      dialogueLog: [],
      readPassages: [],
      placeId: null,
      travelRoute: null,
      mapPlace: null,
      actCardDismissed: false,
      mapDepth: 'local',
    })
  },

  reset: () =>
    set({
      state: null,
      screen: 'title',
      feedback: null,
      crimeResult: null,
      timePassed: null,
      sfx: null,
      sceneExit: null,
      sceneClosure: null,
      answerOutcome: null,
      nightPending: false,
      dialogueLog: [],
      readPassages: [],
      placeId: null,
      travelRoute: null,
      mapPlace: null,
      actCardDismissed: false,
      mapDepth: 'local',
    }),
}))

/**
 * Dev-only chart staging, read from the query string: `?devmap=1`.
 *
 * A chart mark for a wild place is hard to reach by hand — a ruin needs a road that
 * passes it, and a port counted as visited needs days of travel — so a reviewer stages
 * what the chart must show and then looks at it. The stage writes only what play writes:
 * `knownDestinations` (through the corridor test `startJourney` runs, and through the same
 * push the `wild` effect makes) and a `travelled` deed. It is off in a build, and inert
 * without the parameter, so a normal session cannot see it.
 *
 *   ?devmap=1&route=dest.ugarit>dest.emar   wild places the corridor reveals
 *   &wild=wild.ruin                          a wild place granted the way a scene grants it
 *   &visit=dest.cyprus                       a port stood in (a `travelled` deed)
 *   &know=dest.hattusa                       a port only heard of
 *   &food=0&water=0                          a load too small for the plan it quotes
 */
/**
 * Dev-only resume, read from the query string: `?resume=1`.
 *
 * The checkpoint page (`playtest.html`) writes a normal save and opens the game. Without
 * this the game opened on the title, so a reviewer had to press Continue and the checkpoint
 * did not land on the moment it promised. Off in a build, inert without the parameter, and
 * it loads only a save that `hasSavedJourney` accepts.
 */
export function resumeFromQuery(params?: URLSearchParams): boolean {
  if (!import.meta.env.DEV) return false
  const search = params ?? new URLSearchParams(globalThis.location?.search ?? '')
  if (!search.has('resume')) return false
  if (!hasSavedJourney()) return false
  useGameStore.getState().load()
  // Drop the parameter, so a later reload does not resume over a run that has moved on.
  try {
    globalThis.history?.replaceState?.(null, '', globalThis.location?.pathname ?? '/')
  } catch {
    // A history that refuses the rewrite leaves the parameter in place; the worst case is
    // that a reload resumes the same save the reviewer just loaded.
  }
  return true
}

function devMapStage(): URLSearchParams | null {
  if (!import.meta.env.DEV) return null
  const search = globalThis.location?.search ?? ''
  const params = new URLSearchParams(search)
  return params.has('devmap') ? params : null
}

let staging = false
/** The stage lands on the world chart once; after that the reader navigates as they like. */
let stagedWorld = false

function stageDevMap(params: URLSearchParams): void {
  if (staging) return
  staging = true
  try {
    const store = useGameStore
    // The stage runs again on every store change, so it must answer only the opening
    // scene, and only when it has just made the state. Answering whatever is pending
    // answered every road scene the player opened, and a crossing that should pause on a
    // beat ran to its destination in one step.
    const opening = !store.getState().state
    if (opening) store.getState().start({ seed: 'dev-map-0001' })
    if (opening) {
      // The opening scene owns the stage until it is answered. Answer it as a player would,
      // so the chart is the screen and every command below runs on a settled state.
      for (let step = 0; step < 12; step += 1) {
        const state = store.getState().state
        if (!state || !state.narrative.pending) break
        store.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
      }
    }
    const state = store.getState().state
    if (!state) return
    const index = store.getState().index

    const granted: string[] = []
    const route = params.get('route')
    const ends = route ? route.split('>') : []
    const origin = ends[0] ? index.destinations.get(ends[0])?.geo : undefined
    const destination = ends[1] ? index.destinations.get(ends[1])?.geo : undefined
    if (origin && destination) {
      const points = []
      for (let step = 0; step <= 12; step += 1) {
        const t = step / 12
        points.push(
          project({
            lon: origin.lon + (destination.lon - origin.lon) * t,
            lat: origin.lat + (destination.lat - origin.lat) * t,
          }),
        )
      }
      granted.push(...wildsAlong(index, points))
    }
    granted.push(...params.getAll('wild').filter((id) => index.wilds.has(id)))
    const visited = params.getAll('visit').filter((id) => index.destinations.has(id))
    const heard = params.getAll('know').filter((id) => index.destinations.has(id))
    // `here` starts the traveller in a named town, so a reviewer can look at its quarter
    // without walking there first. It is the one thing the stage writes that a day of
    // road would write, and it is off in a build like the rest.
    const here = params.get('here')
    const stands = here && index.destinations.has(here) ? here : null
    // A shortfall is a reading of the jar, and no command writes a jar this small, so a
    // reviewer sets the load directly. Only the first staging applies it, so a passage
    // taken from the staged chart spends as play does.
    const load = (name: string): number | null => {
      const raw = params.get(name)
      if (raw === null) return null
      const value = Number(raw)
      return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null
    }
    const food = load('food')
    const water = load('water')

    const addKnown = [...granted, ...visited, ...heard].filter(
      (id) => !state.knowledge.knownDestinations.includes(id),
    )
    const addDeeds = visited
      .filter(
        (place) =>
          !state.player.deeds.some((deed) => deed.kind === 'travelled' && deed.place === place),
      )
      .map((place) => ({
        id: `deed.travelled.dev.${place}`,
        kind: 'travelled' as const,
        day: state.calendar.day,
        place,
        subject: 'route.dev',
        witnesses: [],
        knowledge: [],
      }))
    const first = !stagedWorld
    if (addKnown.length === 0 && addDeeds.length === 0 && !first) return
    stagedWorld = true
    // The stage lands on the world chart, which is the screen the review reads.
    store.setState({
      state: {
        ...state,
        knowledge: {
          ...state.knowledge,
          knownDestinations: [...state.knowledge.knownDestinations, ...addKnown],
        },
        player: {
          ...state.player,
          ...(stands ? { location: stands } : {}),
          ...(food !== null ? { food } : {}),
          ...(water !== null ? { water } : {}),
          deeds: [...state.player.deeds, ...addDeeds],
        },
      },
      // Only the first landing forces the screen: a reader who opens the quarter, or the
      // journal, must not be pulled back to the chart by the next store change.
      ...(first
        ? {
            screen: 'map' as const,
            sceneExit: null,
            sceneClosure: null,
            mapDepth: 'world' as const,
          }
        : {}),
    })
  } finally {
    staging = false
  }
}

resumeFromQuery()

const staged = devMapStage()
if (staged) {
  // A reload or a hot replacement builds a fresh store; staging it again is what keeps a
  // staged chart on screen instead of dropping the reviewer back on the title.
  stageDevMap(staged)
  useGameStore.subscribe(() => stageDevMap(staged))
}
