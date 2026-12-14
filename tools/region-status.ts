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
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex, RegionDef } from '../src/engine/content'
import { loadContent } from './simulate'

interface Deliverable {
  name: string
  ok: boolean
  note: string
}

/** The data signals a destination's knowledge plan can be read from. */
export interface KnowledgeSignals {
  /** Facts whose subject is one of the region's destinations. */
  facts: number
  /** Rumors whose hops name one of the destinations. */
  rumors: number
  /** Facts a dialogue at the destination can teach. */
  dialogueFacts: number
  /** The dossier has a knowledge-bearing section (the prose fallback). */
  dossier: boolean
}

/**
 * Knowledge is authored in two places: facts/rumors with a dialogue that teaches them, or a
 * dossier section that says what can be learned. A destination passes when either exists;
 * the note names which signals were found so a missing one is actionable.
 */
export function knowledgeDeliverable(signals: KnowledgeSignals): Deliverable {
  const taught = signals.facts + signals.rumors > 0 && signals.dialogueFacts > 0
  return {
    name: 'Knowledge plan',
    ok: taught || signals.dossier,
    note: `${signals.facts} fact(s), ${signals.rumors} rumor(s), ${signals.dialogueFacts} taught in dialogue${signals.dossier ? '; dossier section' : ''}`,
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(join(process.cwd(), path))
    return true
  } catch {
    return false
  }
}

/** Does the dossier carry a section about what can be learned there? */
async function dossierHasKnowledge(id: string): Promise<boolean> {
  try {
    const text = await readFile(
      join(process.cwd(), 'docs', 'design', 'dossiers', `${slug(id)}.md`),
      'utf8',
    )
    return /^## (?:Language and writing|Knowledge)/m.test(text)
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

async function readiness(
  index: ContentIndex,
  region: RegionDef,
  inScenario: Set<string>,
): Promise<Deliverable[]> {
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
    (phase) => !phase.destinations || destinations.every((id) => phase.destinations?.includes(id)),
  )
  const facts = [...index.facts.values()].filter((fact) => destinationSet.has(fact.subject)).length
  const rumors = [...index.rumors.values()].filter((rumor) =>
    (rumor.hops ?? []).some((hop) => destinationSet.has(hop.destination)),
  ).length
  const dialogueFacts = [...index.dialogues.values()].filter((dialogue) =>
    Object.values(dialogue.nodes).some((node) =>
      node.choices.some((choice) =>
        (choice.effects ?? []).some((effect) => {
          const record = effect as unknown as { knowledge?: { fact?: string } }
          const fact = record.knowledge?.fact
          return fact !== undefined && destinationSet.has(index.facts.get(fact)?.subject ?? '')
        }),
      ),
    ),
  ).length
  const dossierKnowledge = await Promise.all(destinations.map((id) => dossierHasKnowledge(id)))
  const localArcs = new Set(
    arcs
      .filter((arc) => local.some((character) => character.id === arc.owner))
      .map((arc) => arc.id),
  )
  const situations = [...index.dialogues.values()].filter((dialogue) => {
    const situation = dialogue.situation
    if (!situation) return false
    if ('arc' in situation.anchor) return localArcs.has(situation.anchor.arc)
    const contract = index.contracts.get(situation.anchor.contract)
    return contract?.issuer.kind === 'character'
      ? destinationSet.has(
          local.find((entry) => entry.id === (contract.issuer as { id: string }).id)?.home ?? '',
        )
      : false
  })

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
      ok:
        major.length >= 4 && major.length <= 6 && recurring.length >= 10 && recurring.length <= 15,
      note: `${major.length} major (4–6), ${recurring.length} recurring (10–15), ${local.length} local`,
    },
    {
      name: 'Arcs',
      ok:
        major.length > 0 &&
        major.every((character) => arcs.some((arc) => arc.owner === character.id)),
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
      ok: events.some(
        (event) =>
          event.kind === 'storylet' &&
          destinations.some((id) => JSON.stringify(event.scope ?? {}).includes(id)),
      ),
      note: 'arrival, market, road/harbor, temple and evening pools',
    },
    knowledgeDeliverable({
      facts,
      rumors,
      dialogueFacts,
      dossier: dossierKnowledge.some(Boolean),
    }),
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
      ok: situations.length > 0,
      note:
        situations.length > 0
          ? `${situations.length} authored situation(s) anchored to a local arc`
          : 'no situation anchored to a local arc yet',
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
    process.stdout.write(
      `\n${row.name} (${row.region}) — ${ready}/${row.deliverables.length} deliverables\n`,
    )
    for (const entry of row.deliverables) {
      process.stdout.write(`  ${entry.ok ? 'ok  ' : 'MISS'} ${entry.name}: ${entry.note}\n`)
    }
  }
  process.stdout.write(`\nregion:status - ${rows.length} regions; a readiness report, not a gate\n`)
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) void main()
