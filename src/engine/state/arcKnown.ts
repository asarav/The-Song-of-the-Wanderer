/**
 * One writer for the Thread ledger's knowledge flag.
 *
 * An arc exists in state from world start, but the Journal may not show it until a beat
 * has reached the screen. Every presentation path calls this instead of spelling the
 * visibility and flag separately, so a new path cannot forget the ledger.
 */

import type { ArcState } from './schema'

export const ARC_KNOWN_FLAG = 'thread.known'

export function markArcPresented(runtime: ArcState): void {
  runtime.visibility = 'player-present'
  // A scene on screen is waiting for the player, not stranded: an earlier pass may have
  // marked the beat played and its exits temporarily blocked before this scene opened.
  runtime.stranded = false
  runtime.flags[ARC_KNOWN_FLAG] = true
}
