/**
 * Contract read model. The Status screen may name what the traveller accepted, where it
 * goes and what it pays; a penalty clause is only legible at conversational comprehension
 * of the destination's speech. Nothing here reads a hidden obligation or recomputes terms.
 */

import { goodName, placeName, subjectName, type ContentIndex } from '../content'
import { clauseReadable, forfeitLine } from '../forfeit'
import { formatDisplayDate } from '../time'
import type { ContractState, GameState } from '../state'

export interface ContractView {
  id: string
  name: string
  issuerName: string
  kind: string
  summary: string
  destinationName: string
  status: ContractState['status']
  /** Open and past its due day; the next time advance will fail it. */
  overdue: boolean
  accepted: string
  due: string
  closed?: string
  reward: number
  /** Present only when the clause is legible at the destination's speech. */
  penalty?: number
  /** A penalty exists but the traveller cannot read the clause. */
  penaltyUnreadable: boolean
  /** The shared forfeit sentence, or absent when declining costs nothing. */
  forfeit?: string
}

const KIND_LABELS: Record<string, string> = {
  delivery: 'delivery',
  procurement: 'procurement',
  escort: 'escort',
  letter: 'letter',
  'find-buyer': 'find a buyer',
}

function goalSummary(
  def: NonNullable<ReturnType<ContentIndex['contracts']['get']>>,
  index: ContentIndex,
): string {
  const goal = def.goal
  if ('goods' in goal) {
    const goods = goal.goods
      .map((good) => `${good.quantity} × ${goodName(index, good.item)}`)
      .join(', ')
    return `${goods} to ${placeName(index, goal.destination)}${
      'recipient' in goal ? ` for ${subjectName(index, goal.recipient)}` : ''
    }${'buyer' in goal ? ` to ${subjectName(index, goal.buyer)}` : ''}`
  }
  if ('character' in goal) {
    return `${subjectName(index, goal.character)} to ${placeName(index, goal.destination)}`
  }
  return `A letter to ${subjectName(index, goal.recipient)} at ${placeName(
    index,
    goal.destination,
  )}`
}

/** One row per accepted contract, open first; closed rows keep their last day in order. */
export function deriveContractView(state: GameState, index: ContentIndex): ContractView[] {
  const rows: (ContractView & { order: number })[] = []
  for (const record of state.narrative.contracts) {
    const def = index.contracts.get(record.contract)
    if (!def) continue
    const destination = index.destinations.get(def.goal.destination)
    const readable = clauseReadable(state, index, def.goal.destination)
    const forfeit = forfeitLine(record.penalty, readable)
    rows.push({
      id: record.contract,
      name: def.name,
      issuerName: subjectName(index, def.issuer.id),
      kind: KIND_LABELS[def.kind] ?? def.kind,
      summary: goalSummary(def, index),
      destinationName: destination?.name ?? placeName(index, def.goal.destination),
      status: record.status,
      overdue: record.status === 'open' && record.dueDay < state.calendar.day,
      accepted: formatDisplayDate(record.acceptedDay),
      due: formatDisplayDate(record.dueDay),
      ...(record.closedDay === undefined ? {} : { closed: formatDisplayDate(record.closedDay) }),
      reward: record.reward,
      ...(record.penalty !== undefined && record.penalty > 0 && readable
        ? { penalty: record.penalty }
        : {}),
      penaltyUnreadable: record.penalty !== undefined && record.penalty > 0 && !readable,
      ...(forfeit === undefined ? {} : { forfeit }),
      order: record.status === 'open' ? 0 : 1,
    })
  }
  rows.sort(
    (a, b) =>
      a.order - b.order ||
      (a.order === 0 ? a.due.localeCompare(b.due) : b.due.localeCompare(a.due)) ||
      a.id.localeCompare(b.id),
  )
  return rows.map(({ order: _order, ...row }) => row)
}
