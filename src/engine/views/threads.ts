/**
 * The derived Thread map.
 *
 * One view over records the traveller already has — contracts, promises and arc
 * beats — answering what is open, for whom and where to return. Nothing is saved
 * here and a thread has no record of its own (ADR-0005, ADR-0046). A thread whose
 * source has no return address is left out rather than guessed.
 */

import { placeName, subjectName, type ContentIndex } from '../content'
import { findContract } from '../contracts'
import { formatDisplayDate } from '../time'
import type { GameState, PostCollapseFate } from '../state'
import { deriveContractView } from './contracts'

export type ThreadState = 'open' | 'waiting' | 'closed' | 'failed' | 'lost'
export type ThreadSource = 'contract' | 'promise' | 'arc'

export interface ThreadView {
  id: string
  /** The title in the player's words. */
  title: string
  /** One line of what next. */
  next: string
  /** What the situation costs the person waiting, where the record authors it. */
  stakes?: string
  /** Who gave it. */
  giverName: string
  /** Where the traveller answers, and that place's name. */
  returnPlace: string
  returnName: string
  /** What changed last, in one line. */
  lastChange: string
  state: ThreadState
  /** The record this row reads; there is no thread record of its own. */
  source: ThreadSource
  /** The authored point after which an open thread fails, as a date (ADR-0054). */
  pointOfNoReturn?: string
  /** How this thread came out of the collapse, once it has come (ADR-0056). */
  fate?: PostCollapseFate
}

const ORDER: Record<ThreadState, number> = {
  open: 0,
  waiting: 1,
  closed: 2,
  failed: 3,
  lost: 4,
}

/** Where a person or institution can be answered, or nothing if content has no home. */
function homeOf(index: ContentIndex, id: string): string | undefined {
  const character = index.characters.get(id)
  if (character?.home) return character.home
  return index.factions.get(id)?.territory?.[0]
}

export function deriveThreads(state: GameState, index: ContentIndex): ThreadView[] {
  const threads: ThreadView[] = []

  for (const contract of deriveContractView(state, index)) {
    const def = index.contracts.get(contract.id)
    const destination = def?.goal.destination
    if (!destination) continue
    const place = index.destinations.get(destination)
    if (!place) continue
    const record = findContract(state, contract.id)
    const pointPast =
      record?.pointOfNoReturnDay !== undefined && state.calendar.day > record.pointOfNoReturnDay
    threads.push({
      id: contract.id,
      title: contract.name,
      next: contract.summary,
      giverName: contract.issuerName,
      returnPlace: destination,
      returnName: place.name,
      lastChange: contract.closed
        ? `${contract.status === 'completed' ? 'Completed' : 'Closed'} ${contract.closed}.`
        : contract.overdue
          ? `Due ${contract.due} and overdue.`
          : `Accepted ${contract.accepted}. Due ${contract.due}.`,
      state:
        contract.status === 'completed'
          ? 'closed'
          : contract.status === 'failed' || contract.status === 'abandoned' || pointPast
            ? 'failed'
            : contract.overdue
              ? 'waiting'
              : 'open',
      source: 'contract',
      ...(record?.pointOfNoReturnDay === undefined
        ? {}
        : { pointOfNoReturn: formatDisplayDate(record.pointOfNoReturnDay) }),
      ...(record?.fate ? { fate: record.fate } : {}),
    })
  }

  for (const promise of state.narrative.promises) {
    const home = homeOf(index, promise.character)
    if (!home) continue
    const name = subjectName(index, promise.character)
    const settled = promise.status === 'settled'
    const broken = promise.status === 'broken'
    const failedByTime =
      !settled &&
      !broken &&
      promise.pointOfNoReturnDay !== undefined &&
      state.calendar.day > promise.pointOfNoReturnDay
    const closedDay = promise.closedDay ?? promise.openedDay
    threads.push({
      id: promise.id,
      title: promise.text,
      next: settled
        ? 'Kept. Nothing more is owed.'
        : broken
          ? 'Broken. The ledger remembers.'
          : failedByTime
            ? 'The moment for this has passed.'
            : promise.owedBy === 'player'
              ? `Settle it with ${name}.`
              : `Collect it from ${name}.`,
      giverName: name,
      returnPlace: home,
      returnName: placeName(index, home),
      lastChange: settled
        ? `Kept ${formatDisplayDate(closedDay)}.`
        : broken
          ? `Broken ${formatDisplayDate(closedDay)}.`
          : failedByTime && promise.pointOfNoReturnDay !== undefined
            ? `Passed ${formatDisplayDate(promise.pointOfNoReturnDay)}.`
            : `Opened ${formatDisplayDate(promise.openedDay)}${
                promise.dueDay === undefined ? '' : `. Due ${formatDisplayDate(promise.dueDay)}`
              }.`,
      state: settled ? 'closed' : broken || failedByTime ? 'failed' : 'open',
      source: 'promise',
      ...(promise.pointOfNoReturnDay === undefined
        ? {}
        : { pointOfNoReturn: formatDisplayDate(promise.pointOfNoReturnDay) }),
      ...(promise.fate ? { fate: promise.fate } : {}),
    })
  }

  for (const arc of index.arcs.values()) {
    const runtime = state.narrative.arcStates[arc.id]
    if (!runtime) continue
    // The director opens every arc when the world starts, but an offscreen beat is not
    // a quest the traveller has been told about. A row appears only after a beat has been
    // presented. Knowing the owner is not enough: a player who said nothing beyond a
    // greeting was shown "GIVEN BY Hannu" (G1, R4). Saves older than v25 are backfilled
    // with the flag by the migration, so nothing is lost.
    if (runtime.flags['thread.known'] !== true) continue
    const home = homeOf(index, arc.owner)
    if (!home) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    const resolution = arc.resolutionStates.find((ending) => ending.beat === beat?.id)
    const failure = arc.failureStates.find((ending) => ending.beat === beat?.id)
    const ending = resolution ?? failure
    threads.push({
      id: arc.id,
      title: arc.title,
      next: ending?.text ?? beat?.title ?? arc.title,
      stakes: arc.stakes,
      giverName: subjectName(index, arc.owner),
      returnPlace: home,
      returnName: placeName(index, home),
      lastChange: ending
        ? `${resolution ? 'Resolved' : 'Failed'} ${formatDisplayDate(runtime.lastAdvanced)}.`
        : `Moved on ${formatDisplayDate(runtime.lastAdvanced)}.`,
      state: runtime.stranded ? 'lost' : resolution ? 'closed' : failure ? 'failed' : 'open',
      source: 'arc',
    })
  }

  return threads.sort((a, b) => ORDER[a.state] - ORDER[b.state] || a.title.localeCompare(b.title))
}

/** The most threads one port board shows before the player has to choose. */
export const TOWN_BOARD_LIMIT = 5

export interface TownBoardView {
  /** The port this board belongs to. */
  place: string
  placeName: string
  /** At most five open or waiting threads that can be answered here. */
  threads: ThreadView[]
  /** How many more can be answered here but wait below the board. */
  hidden: number
}

/**
 * The town board: the same ledger filtered to this port and capped at five.
 *
 * A thread is answerable here when it returns here and still needs an answer.
 * Closed, failed and lost threads are not actions, and no source is guessed.
 */
export function deriveTownBoard(state: GameState, index: ContentIndex): TownBoardView {
  const place = state.player.location
  const local = deriveThreads(state, index).filter(
    (thread) =>
      thread.returnPlace === place && (thread.state === 'open' || thread.state === 'waiting'),
  )
  return {
    place,
    placeName: placeName(index, place),
    threads: local.slice(0, TOWN_BOARD_LIMIT),
    hidden: Math.max(0, local.length - TOWN_BOARD_LIMIT),
  }
}
