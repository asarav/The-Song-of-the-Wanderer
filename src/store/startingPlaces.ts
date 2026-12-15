/**
 * What every new game starts with, in one pure place.
 *
 * The store builds a new game from these values, and the reachability test starts from
 * the same values, so the guarantee is measured on the app's real starting state.
 */
export const STARTING_PLACES = {
  location: 'dest.ugarit',
  capacity: 20,
  languages: { 'lang.akkadian': { xp: 25, tier: 'basic' as const } },
  inventory: [{ item: 'good.olive-oil', quantity: 2 }],
  knownDestinations: ['dest.ugarit'],
  knownRoutes: [] as string[],
}
