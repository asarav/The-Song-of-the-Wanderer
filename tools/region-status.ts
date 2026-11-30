/**
 * Region readiness.
 *
 * The sixteen common region deliverables live in prose in
 * `docs/milestones/M9-M19-production-waves.md`. This reads the content index and answers,
 * per region, what is present and what is still missing. It is read-only: it invents no
 * canon and writes nothing. A deliverable this tool cannot see is reported as missing
 * rather than assumed.
 *
 * Usage: `pnpm region:status [--json]`
 */

import { access, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

import type { ContentIndex, RegionDef } from '../src/engine/content'
import { loadContent } from './simulate'

interface Deliverable {
  name: string
  ok: boolean
  note: string
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(join(process.cwd(), path))
    return true
  } catch {
    return false
  }
}

function slug(id: string): string {
  return id.replace(/^[a-z]+\./, '')
}

async function scenarioDestinations(): Promise<Set<string>> {
  const root = join(process.cwd(), 'src', 'engine', 'scenarios')
  const found = new Set<string>()
  for (const file of await readdir(root)) {
    if (!file.endsWith('.json')) continue
    const text = await readFile(join(root, file), 'utf8')
    for (const match of text.matchAll(/dest\.[a-z0-9.-]+/g)) found.add(match[0])
  }
  return found
}

async function readiness(index: ContentIndex, region: RegionDef, inScenario: Set<string>): Promise<Deliverable[]> {
  const destinations = (region.destinations ?? []).filter((id) => index.destinations.has(id))
  const destinationSet = new Set(destinations)
  const phases = [...index.phases.values()].filter((phase) => phase.region === region.id)
  const characters = [...index.characters.values()]
  const local = characters.filter((character) =>
    [...(character.presence ?? []), character.home].some((place) => destinationSet.has(place)),
  )
  const major = local.filter((character) => character.tier === 'major')
  const recurring = local.filter((character) => character.tier === 'recurring')
  const arcs = [...index.arcs.values()]
  const events = [...index.events.values()]
  const scopedEvents = events.filter((event) => {
    const text = JSON.stringify(event.scope ?? {})
    return destinations.some((id) => text.includes(id))
  })
  const institutions = new Set(
    destinations.flatMap((id) => index.destinations.get(id)?.institutions ?? []),
  )
  const resolvedInstitutions = [...institutions].filter((id) => index.factions.has(id))
  const routes = (region.routes ?? []).filter((id) => index.routes.has(id))
  const dossiers = await Promise.all(
    destinations.map((id) => exists(`docs/design/dossiers/${slug(id)}.md`)),
  )
  const provincePhase = phases.some(
    (phase) =>
      !phase.destinations ||
      destinations.every((id) => phase.destinations?.includes(id)),
  )

  return [
    {
      name: 'Pack',
      ok: Boolean(region.pack) && destinations.length > 0,
      note: `${region.pack ?? 'no pack'}, ${destinations.length} destination(s)`,
    },
    {
      name: 'Dossiers',
      ok: destinations.length > 0 && dossiers.every(Boolean),
      note: dossiers.every(Boolean) ? 'every destination has one' : 'missing for a destination',
    },
    {
      name: 'Phase table',
      ok: phases.length > 0 && provincePhase,
      note: phases.length > 0 ? `${phases.length} phases` : 'no authored phases',
    },
    {
      name: 'World-event hooks',
      ok: scopedEvents.length > 0,
      note: `${scopedEvents.length} event(s) scoped to the region's destinations`,
    },
    {
      name: 'Destinations',
      ok: destinations.length >= 4 && destinations.length <= 6,
      note: `${destinations.length} of the 4–6 budget`,
    },
    {
      name: 'Cast',
      ok: major.length >= 4 && major.length <= 6 && recurring.length >= 10 && recurring.length <= 15,
      note: `${major.length} major (4–6), ${recurring.length} recurring (10–15), ${local.length} local`,
    },
    {
      name: 'Arcs',
      ok: major.length > 0 && major.every((character) => arcs.some((arc) => arc.owner === character.id)),
      note: `${arcs.filter((arc) => local.some((character) => character.id === arc.owner)).length} arc(s) for local cast`,
    },
    {
      name: 'Languages',
      ok: (region.languages ?? []).length > 0,
      note: (region.languages ?? []).join(', ') || 'none',
    },
    {
      name: 'Factions',
      ok: resolvedInstitutions.length >= 2,
      note: `${resolvedInstitutions.length} authored institution(s)`,
    },
    {
      name: 'Economy',
      ok: Boolean(region.economy) && index.economies.has(region.economy ?? ''),
      note: region.economy ?? 'none',
    },
    {
      name: 'Routes',
      ok: routes.length > 0,
      note: `${routes.length} authored route(s)`,
    },
    {
      name: 'Storylets',
      ok: events.some((event) => event.kind === 'storylet' && destinations.some((id) => JSON.stringify(event.scope ?? {}).includes(id))),
      note: 'arrival, market, road/harbor, temple and evening pools',
    },
    {
      name: 'Knowledge plan',
      ok: await exists(`docs/design/knowledge/${slug(region.id)}.md`),
      note: 'what can be learned, from whom, and how it distorts',
    },
    {
      name: 'Scenarios and coverage',
      ok: destinations.some((id) => inScenario.has(id)),
      note: 'at least one checked-in scenario visits the region',
    },
    {
      name: 'Historical review',
      ok: Boolean(region.provenance) && (region.provenance?.sources?.length ?? 0) > 0,
      note: region.provenance?.confidence ?? 'no provenance',
    },
    {
      name: 'Situations',
      ok: false,
      note: 'no situation model yet; lands with M8b',
    },
  ]
}

async function main(): Promise<void> {
  const index = await loadContent()
  const inScenario = await scenarioDestinations()
  const json = process.argv.includes('--json')
  const rows: { region: string; name: string; ready: boolean; deliverables: Deliverable[] }[] = []

  for (const region of index.regions.values()) {
    const deliverables = await readiness(index, region, inScenario)
    rows.push({
      region: region.id,
      name: region.name,
      ready: deliverables.every((entry) => entry.ok),
      deliverables,
    })
  }

  if (json) {
    process.stdout.write(`${JSON.stringify({ regions: rows }, null, 2)}\n`)
    return
  }

  for (const row of rows) {
    const ready = row.deliverables.filter((entry) => entry.ok).length
    process.stdout.write(`\n${row.name} (${row.region}) — ${ready}/${row.deliverables.length} deliverables\n`)
    for (const entry of row.deliverables) {
      process.stdout.write(
        `  ${entry.ok ? 'ok  ' : 'MISS'} ${entry.name}: ${entry.note}\n`,
      )
    }
  }
  process.stdout.write(
    `\nregion:status - ${rows.length} regions; a readiness report, not a gate\n`,
  )
}

void main()
