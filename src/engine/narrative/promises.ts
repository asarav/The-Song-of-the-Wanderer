/**
 * Promises and debts fall due on the calendar, not on a mood (M6-T03).
 *
 * A promise that is still open once its due day has passed is `broken`: the world records
 * it, the creditor answers through an authored `promise-broken` reaction, and the fallout
 * is whatever that rule says — trust lost, a door closed, a memory kept. Nothing decays on
 * its own; a relationship only changes when an authored effect says it did.
 */

import type { KernelContext } from '../kernel'
import { runReactions } from './reactions'

/** Break every open promise whose due day is behind us. Returns how many broke. */
export function expirePromises(ctx: KernelContext): number {
  const today = ctx.state.calendar.day
  let broken = 0
  for (const promise of ctx.state.narrative.promises) {
    if (promise.status !== 'open') continue
    // A point of no return closes the story before the due day prices it (ADR-0054).
    if (promise.pointOfNoReturnDay !== undefined && today > promise.pointOfNoReturnDay) {
      promise.status = 'broken'
      promise.closedDay = today
      broken += 1
      ctx.events.push({
        type: 'PromiseFailedAtPoint',
        id: promise.id,
        character: promise.character,
        pointOfNoReturnDay: promise.pointOfNoReturnDay,
      })
      runReactions(ctx, { moment: 'promise-lost-at-point', character: promise.character })
      continue
    }
    if (promise.dueDay === undefined) continue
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
    // The creditor answers through their own authored rules; the band the player reads
    // moves only because those effects moved it.
    runReactions(ctx, { moment: 'promise-broken', character: promise.character })
  }
  return broken
}
