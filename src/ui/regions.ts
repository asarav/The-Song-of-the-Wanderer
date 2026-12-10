/**
 * The four region token sets, in one place.
 *
 * The stylesheet, the accessibility sweep, the DOM test and the capture tool all read this
 * list, so a region cannot be added to one of them and forgotten in another. `place` is a
 * destination that stands in the region; it is the place those proofs travel to.
 */

export const REGION_THEMES = [
  { id: 'region.levant', slug: 'levant', place: 'dest.ugarit' },
  { id: 'region.cyprus', slug: 'cyprus', place: 'dest.cyprus' },
  { id: 'region.anatolia', slug: 'anatolia', place: 'dest.hattusa' },
  { id: 'region.aegean', slug: 'aegean', place: 'dest.knossos' },
] as const

export type RegionTheme = (typeof REGION_THEMES)[number]
