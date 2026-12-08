/**
 * Destination × phase activity matrix (M9-T03).
 *
 * The plan asks for 4–6 authored activities for every destination in every phase it
 * exists in. This derives the matrix from the packs rather than from a document, so the
 * count cannot drift away from what is registered in the manifest:
 *
 * - the pair comes from `phase.destinations` (one phase per destination in Act I);
 * - an activity is a destination-owned storylet in one of the four activity pools
 *   (`market`, `harbor`, `temple`, `evening`), plus the destination's own `arrival`;
 * - a storylet scoped to several destinations is a shared road-opening pool, not one
 *   destination's activity, and is counted separately.
 *
 * Usage: `pnpm destination:matrix` prints the table; `matrixProblems` is what the gate
 * and the test call.
 */

import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { loadContent } from './simulate'

/** Pools that every destination-phase pair has to be able to fill from its own content. */
export const ACTIVITY_POOLS = ['market', 'harbor', 'temple', 'evening'] as const
export const ARRIVAL_POOL = 'arrival'
const REQUIRED_POOLS = [...ACTIVITY_POOLS, ARRIVAL_POOL] as const

export interface DestinationRow {
  destination: string
  phase: string | null
  /** Destination-owned storylets in the four activity pools. */
  activities: number
  /** Destination-owned arrival storylets. */
  arrivals: number
  /** Storylets this destination owns, by pool. */
  byPool: Record<string, number>
  /** Storylets scoped to several destinations that can also be drawn here. */
  shared: number
}

function ownedBy(index: ContentIndex, destination: string) {
  return [...index.events.values()].filter(
    (event) =>
      event.kind === 'storylet' &&
      event.scope?.destinations?.length === 1 &&
      event.scope.destinations[0] === destination,
  )
}

export function destinationMatrix(index: ContentIndex): DestinationRow[] {
  const phaseOf = new Map<string, string>()
  for (const phase of index.phases.values()) {
    for (const destination of phase.destinations ?? []) phaseOf.set(destination, phase.id)
  }

  const rows: DestinationRow[] = []
  for (const destination of index.destinations.keys()) {
    const owned = ownedBy(index, destination)
    const byPool: Record<string, number> = {}
    for (const event of owned) {
      if (!event.pool) continue
      byPool[event.pool] = (byPool[event.pool] ?? 0) + 1
    }
    const shared = [...index.events.values()].filter(
      (event) =>
        event.kind === 'storylet' &&
        (event.scope?.destinations?.length ?? 0) > 1 &&
        event.scope!.destinations!.includes(destination),
    ).length
    rows.push({
      destination,
      phase: phaseOf.get(destination) ?? null,
      activities: ACTIVITY_POOLS.reduce((sum, pool) => sum + (byPool[pool] ?? 0), 0),
      arrivals: byPool[ARRIVAL_POOL] ?? 0,
      byPool,
      shared,
    })
  }
  return rows.sort((a, b) => a.destination.localeCompare(b.destination))
}

export function textureProblems(index: ContentIndex): string[] {
  const problems: string[] = []
  for (const [id, destination] of index.destinations) {
    if (destination.intro.trim().length < 200) {
      problems.push(
        `${id}: intro is ${destination.intro.trim().length} characters, so it is a stub`,
      )
    }
    if (!destination.night?.text.trim()) {
      problems.push(`${id}: no night text`)
    }
    if (!destination.night?.art) {
      problems.push(`${id}: no night art`)
    }
    if (!destination.art) problems.push(`${id}: no hero art`)
    if (
      !destination.provenance?.sources?.length &&
      destination.provenance?.confidence !== 'fictional'
    ) {
      problems.push(`${id}: no provenance source; a new destination must say where it comes from`)
    }
    if (!destination.geo) {
      problems.push(`${id}: no real lon/lat; the map cannot place it`)
    }
    if (!destination.mapPosition) {
      problems.push(`${id}: no schematic mapPosition; the sketch cannot place its mark`)
    }
    const beats = destination.intro.split(/\n\s*\n/).length
    if ((destination.beatArt?.length ?? 0) !== beats) {
      problems.push(`${id}: ${destination.beatArt?.length ?? 0} intro plates for ${beats} beats`)
    }
    const slug = id.startsWith('dest.') ? id.slice('dest.'.length) : id
    if (!existsSync(`docs/design/dossiers/${slug}.md`)) {
      problems.push(`${id}: no dossier at docs/design/dossiers/${slug}.md`)
    }
    if (destination.cast.length < 2) {
      problems.push(
        `${id}: ${destination.cast.length} named cast; the destination needs at least 2`,
      )
    }
    for (const characterId of destination.cast) {
      const character = index.characters.get(characterId)
      if (!character) {
        problems.push(`${id}: cast names missing character ${characterId}`)
        continue
      }
      if (!character.art) problems.push(`${id}/${characterId}: no portrait`)
      if (!(character.presence ?? []).includes(id)) {
        problems.push(`${id}/${characterId}: does not declare presence here`)
      }
      if (!destination.places.some((place) => (place.cast ?? []).includes(characterId))) {
        problems.push(`${id}/${characterId}: is not placed in any quarter`)
      }
    }
    const roads = [...index.routes.values()].filter((route) => route.from === id || route.to === id)
    for (const road of roads) {
      // A road is a generated deck, not a fixed waypoint stop: it must author the
      // encounter variants its day draw can show.
      if (road.encounters.length === 0) {
        problems.push(`${id}/${road.id}: no encounter deck on this road`)
      }
    }
    if (destination.market.goods.length < 3) {
      problems.push(
        `${id}: ${destination.market.goods.length} market rows, so the market is a stub`,
      )
    }
    for (const place of destination.places) {
      if (place.description.trim().length < 40) {
        problems.push(
          `${id}/${place.id}: place description is ${place.description.trim().length} characters`,
        )
      }
    }
    const entries = [...(destination.day?.events ?? []), ...(destination.night?.events ?? [])]
    for (const entry of entries) {
      if (!index.events.has(entry.event)) problems.push(`${id}: unknown event ${entry.event}`)
    }
  }

  // A recurring or major character is not content until they can be seen, spoken
  // with, and found somewhere. This is the same definition of done as a destination.
  for (const character of index.characters.values()) {
    if (character.tier !== 'major' && character.tier !== 'recurring') continue
    if (!character.art) problems.push(`${character.id}: no portrait`)
    if (!character.dialogue && !Object.keys(character.dialogueByDestination ?? {}).length) {
      problems.push(`${character.id}: no scene`)
    }
    if (!(character.presence ?? []).length) {
      problems.push(`${character.id}: no place; the character cannot be met`)
    }
  }
  return problems
}

export function matrixProblems(index: ContentIndex): string[] {
  const problems: string[] = []
  for (const row of destinationMatrix(index)) {
    if (!row.phase) {
      problems.push(
        `destination "${row.destination}" belongs to no phase, so its activities have no pair`,
      )
      continue
    }
    if (row.activities < 4) {
      problems.push(
        `destination "${row.destination}" has ${row.activities} own activities in ${row.phase}; the matrix asks for at least 4`,
      )
    }
    for (const pool of REQUIRED_POOLS) {
      if (!(row.byPool[pool] ?? 0)) {
        problems.push(
          `destination "${row.destination}" has no own ${pool} storylet in ${row.phase}`,
        )
      }
    }
  }
  return problems
}

async function main(): Promise<void> {
  const index = await loadContent()
  console.log(formatMatrix(index))
  const matrix = matrixProblems(index)
  const texture = textureProblems(index)
  for (const problem of [...matrix, ...texture]) console.log(`destination:matrix ${problem}`)
  console.log(
    `destination:matrix - ${destinationMatrix(index).length} destination-phase pairs, ${matrix.length} matrix problems, ${texture.length} texture problems`,
  )
  if (matrix.length + texture.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}

/** The table the docs quote, one line per destination-phase pair. */
export function formatMatrix(index: ContentIndex): string {
  return destinationMatrix(index)
    .map(
      (row) =>
        `${row.destination.padEnd(14)} ${(row.phase ?? '—').padEnd(24)} activities ${String(
          row.activities,
        ).padEnd(2)} arrival ${row.arrivals} shared ${row.shared}`,
    )
    .join('\n')
}
