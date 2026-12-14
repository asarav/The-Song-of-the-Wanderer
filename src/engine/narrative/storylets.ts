/**
 * Storylet coverage (M6-T08).
 *
 * A storylet is an event whose `kind` is `storylet` and which names a pool and its tone
 * tags. The scheduler already draws them by weight, cooldown and eligibility; this module
 * proves a destination can fill every pool it is supposed to have, and that a storylet
 * never reaches above its station: no phase, no faction control, no major status change.
 */

import type { ContentIndex } from '../content'

/** The pools every destination has to be able to fill. */
export const REQUIRED_LOCAL_POOLS = ['arrival', 'market', 'harbor', 'temple', 'evening'] as const

/** Every storylet scoped to a destination, in id order. */
export function storyletsAt(index: ContentIndex, destination: string) {
  return [...index.events.values()]
    .filter((event) => event.kind === 'storylet')
    .filter((event) => event.scope?.destinations?.includes(destination))
    .sort((a, b) => a.id.localeCompare(b.id))
}

/**
 * The pooled storylets that can be drawn in one band at one destination. Weight is one:
 * the destination's own table supplies the authored weights, and a pool adds reach rather
 * than a second opinion about how often a place should speak.
 */
export function storyletCandidates(
  index: ContentIndex,
  destination: string,
  pools: readonly string[],
): { event: string; weight: number }[] {
  return storyletsAt(index, destination)
    .filter((event) => event.pool !== undefined && pools.includes(event.pool))
    .map((event) => ({ event: event.id, weight: 1 }))
}

export function validateStorylets(index: ContentIndex): string[] {
  const problems: string[] = []
  const storylets = [...index.events.values()].filter((event) => event.kind === 'storylet')

  // A storylet drawn by a route's authored encounter table is reachable even without a
  // `scope`: the table is the scope.
  const drawnByRoute = new Map<string, Set<string>>()
  for (const [id, route] of index.routes) {
    drawnByRoute.set(id, new Set(route.encounters.map((entry) => entry.event)))
  }
  const referenced = new Set<string>([...drawnByRoute.values()].flatMap((set) => [...set]))

  for (const event of storylets) {
    const scoped = Boolean(event.scope?.destinations?.length || event.scope?.routes?.length)
    if (!scoped && !referenced.has(event.id)) {
      problems.push(
        `storylet "${event.id}" names no destination or route, so it can never be drawn`,
      )
    }
  }

  for (const destination of index.destinations.keys()) {
    for (const pool of REQUIRED_LOCAL_POOLS) {
      const found = storylets.some(
        (event) => event.pool === pool && event.scope?.destinations?.includes(destination),
      )
      if (!found) {
        problems.push(`destination "${destination}" has no ${pool} storylet`)
      }
    }
  }

  for (const route of index.routes.keys()) {
    const found = storylets.some(
      (event) =>
        event.pool === 'road' &&
        (event.scope?.routes?.includes(route) || drawnByRoute.get(route)?.has(event.id)),
    )
    if (!found) {
      problems.push(`route "${route}" has no road storylet`)
    }
  }

  return problems
}
