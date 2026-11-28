/**
 * Promises and debts fall due on the calendar, not on a mood (M6-T03).
 *
 * A promise that is still open once its due day has passed is `broken`: the world records
 * it, the creditor remembers it, and the interface can say so. Nothing decays on its own;
 * a relationship only changes when an authored effect says it did.
 */

import type { DomainEvent } from '../kernel'
import type { GameState } from '../state'

export interface PromiseClock {
  state: GameState
  events: DomainEvent[]
}

/** Break every open promise whose due day is behind us. Returns how many broke. */
export function expirePromises(ctx: PromiseClock): number {
  const today = ctx.state.calendar.day
  let broken = 0
  for (const promise of ctx.state.narrative.promises) {
    if (promise.status !== 'open' || promise.dueDay === undefined) continue
    if (today <= promise.dueDay) continue
    promise.status = 'broken'
    promise.closedDay = today
    broken += 1
    ctx.events.push({
      type: 'PromiseExpired',
      id: promise.id,
      character: promise.character,
      dueDay: promise.dueDay,
    })
  }
  return broken
}
