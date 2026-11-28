/**
 * FNV-1a over a stable description of a moment.
 *
 * The engine has one seeded RNG for anything that must be replayable as a *draw*. Ambience
 * and weather are not draws: they must not advance a stream, or reading the sky would
 * change which encounter the traveller meets. A hash of the seed and the day gives the
 * same answer every time and touches nothing.
 */
export function hash32(value: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}
