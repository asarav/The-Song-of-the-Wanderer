/**
 * Every destination the pack ships is reachable from the start.
 *
 * The question is answered on the authored routes, not on a hand-kept list: a destination
 * with no road into the network, or a network split in two, fails here. Fifteen is the Act I
 * count; a future act that adds a destination updates this number with its own roads.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const START = 'dest.ugarit'

describe('destination reachability', () => {
  it('connects every destination to Ugarit through authored roads', () => {
    const neighbours = new Map<string, Set<string>>()
    for (const id of index.destinations.keys()) neighbours.set(id, new Set())
    for (const route of index.routes.values()) {
      neighbours.get(route.from)?.add(route.to)
      neighbours.get(route.to)?.add(route.from)
    }

    const seen = new Set([START])
    const queue = [START]
    while (queue.length > 0) {
      const here = queue.shift()!
      for (const next of neighbours.get(here) ?? []) {
        if (seen.has(next)) continue
        seen.add(next)
        queue.push(next)
      }
    }

    const unreached = [...index.destinations.keys()].filter((id) => !seen.has(id))
    expect(unreached).toEqual([])
    expect(index.destinations.size).toBe(15)
  })

  it('gives every destination at least one road, and every road two known ends', () => {
    const ends = new Set<string>()
    const broken: string[] = []
    for (const route of index.routes.values()) {
      if (!index.destinations.has(route.from) || !index.destinations.has(route.to)) {
        broken.push(route.id)
        continue
      }
      ends.add(route.from)
      ends.add(route.to)
    }
    expect(broken).toEqual([])
    expect([...index.destinations.keys()].filter((id) => !ends.has(id))).toEqual([])
  })
})
