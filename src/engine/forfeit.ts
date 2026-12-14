/**
 * What declining a contract costs, in the one sentence every surface prints (C38, ADR-0092).
 *
 * A forfeit clause is legible only at conversational comprehension of the destination's
 * speech. The Record and the answer that offers the contract read the same rule and the same
 * sentence from here, so the price shown before the choice and the price shown after it can
 * never disagree.
 */

import type { ContentIndex } from './content'
import { tierRank } from './culture'
import { hagglingTier } from './economy'
import type { GameState } from './state'

/** Whether the forfeit clause is legible at the destination's speech. */
export function clauseReadable(
  state: GameState,
  index: ContentIndex,
  destinationId: string,
): boolean {
  const destination = index.destinations.get(destinationId)
  if (!destination) return false
  return tierRank(hagglingTier(state, destination, index)) >= tierRank('conversational')
}

/**
 * The forfeit in shekels when the clause is legible, the plain statement that it cannot be
 * read when it cannot, and nothing at all when declining costs nothing.
 */
export function forfeitLine(penalty: number | undefined, readable: boolean): string | undefined {
  if (penalty === undefined || penalty <= 0) return undefined
  return readable
    ? `Decline it and forfeit ${penalty} shekels.`
    : 'The forfeit is written in a hand you cannot read.'
}
