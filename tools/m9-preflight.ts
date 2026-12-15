/**
 * M9-T07b — the agent preflight for the Act I slate.
 *
 * Mechanical checks only for the parts that can be counted or resolved from the
 * authored packs. The gates that already own a rule (`content:lint`, `model:check`,
 * `card:check`, `story:check`, `coverage:choices`) are named in the preflight
 * document rather than duplicated here.
 *
 * Usage: tsx tools/m9-preflight.ts
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { labelProblems } from '../src/ui/mapLabels'
import { budgetProblems, type Budgets } from './ui-check'
import { MEASURE_VIEWPORTS, measureScreens } from './ui-measure'

type Json = Record<string, unknown>

interface Entity extends Json {
  id: string
}

const CONTENT_ROOT = 'src/content/packs'
const SLATE = [
  'dest.ugarit',
  'dest.cyprus',
  'dest.byblos',
  'dest.kadesh',
  'dest.hattusa',
  'dest.rhodes',
  'dest.knossos',
  'dest.pylos',
  'dest.mycena',
] as const
const MAJOR_MINIMUM = 6
const RECURRING_MINIMUM = 11
const LOCAL_MINIMUM = 21
const NEW_INSTITUTIONS = [
  'faction.byblos.temple',
  'faction.kadesh.chariots',
  'faction.hattusa.court',
  'faction.rhodes.harbor',
  'faction.aegean.palaces',
]
const NEW_INTERPRETERS = ['char.byblos.nebet', 'char.kadesh.ahat-milku', 'char.hattusa.kupanta']
const KNOWLEDGE_LESSONS = [
  'byblos.temple-keeps-a-second-tally',
  'kadesh.ford-keeps-a-watch-list',
  'hattusa.akkadian-is-the-road-tongue',
  'rhodes.two-harbors-one-dues-list',
  'knossos.wool-is-counted-in-the-old-storerooms',
  'pylos.the-bay-record-is-read-monthly',
  'mycena.the-gate-needs-a-house-name',
]
const PLACEHOLDER = /\b(designed|planned),?\s*T0[3-6]\b|\bTBD\b|\bTODO\b/

function walk(directory: string, extensions = ['.json']): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    return statSync(path).isDirectory()
      ? walk(path, extensions)
      : extensions.some((extension) => path.endsWith(extension))
        ? [path]
        : []
  })
}

function kindOf(path: string): string {
  return path.split(/[\\/]/).at(-2) ?? ''
}

const files = walk(CONTENT_ROOT)
const entities = new Map<string, Entity>()
const kinds = new Map<string, string>()
const raw: { path: string; text: string }[] = []

for (const path of files) {
  const text = readFileSync(path, 'utf8')
  raw.push({ path, text })
  const parsed = JSON.parse(text) as Json
  if (typeof parsed['id'] === 'string') {
    entities.set(parsed['id'], parsed as Entity)
    kinds.set(parsed['id'], kindOf(path))
  }
}

function entitiesIn(kind: string): Entity[] {
  return [...entities.values()].filter((entity) => kinds.get(entity.id) === kind)
}

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

const referenced = new Set<string>()
for (const entity of entities.values()) {
  for (const id of strings(entity)) {
    if (id.includes('.')) referenced.add(id)
  }
}

const destinations = SLATE.map((id) => entities.get(id)).filter((entry): entry is Entity =>
  Boolean(entry),
)
const characters = entitiesIn('characters')
const arcs = entitiesIn('arcs')
const dialogues = entitiesIn('dialogues')
const factions = entitiesIn('factions')
const facts = entitiesIn('facts')
const contracts = entitiesIn('contracts')

interface Row {
  id: string
  label: string
  ok: boolean
  evidence: string
}
const rows: Row[] = []
function check(id: string, label: string, ok: boolean, evidence: string): void {
  rows.push({ id, label, ok, evidence })
}

// 0. The layout budgets are measured values, not targets, and every screen has one.
const budgetFile = JSON.parse(readFileSync('content/ui-budgets.json', 'utf8')) as Budgets
const liveBudgets = await measureScreens()
const budgetIssues = budgetProblems(budgetFile, liveBudgets)
check(
  'ui-budgets',
  'every screen is rendered and measured live at 1280/768',
  budgetIssues.length === 0,
  budgetIssues.length === 0
    ? `${Object.keys(liveBudgets).length} screens measured in this run at ${MEASURE_VIEWPORTS.join('/')}`
    : budgetIssues.join('; '),
)

// 1. The nine-destination slate.
const missingSlate = SLATE.filter((id) => !entities.has(id))
check(
  'slate',
  'the nine-destination slate exists',
  missingSlate.length === 0,
  missingSlate.length === 0 ? '9/9 destination entities' : `missing: ${missingSlate.join(', ')}`,
)

// 2. Every slate destination has at least four place activities.
const thinPlaces = destinations.filter((entry) => {
  const places = Array.isArray(entry['places']) ? (entry['places'] as unknown[]) : []
  return places.length < 4
})
check(
  'places',
  'every slate destination has at least four place activities',
  thinPlaces.length === 0,
  destinations.map((entry) => `${entry.id}:${(entry['places'] as unknown[]).length}`).join(' '),
)

// 3. Every place is registered and its cast comes from its destination cast.
const placeProblems: string[] = []
for (const destination of destinations) {
  const cast = new Set(strings(destination['cast']))
  const places = Array.isArray(destination['places']) ? (destination['places'] as Json[]) : []
  for (const place of places) {
    for (const member of strings(place['cast'])) {
      if (!entities.has(member))
        placeProblems.push(`${String(place['id'])}: cast ${member} unregistered`)
      else if (!cast.has(member)) {
        placeProblems.push(`${String(place['id'])}: ${member} outside ${destination.id} cast`)
      }
    }
  }
}
check(
  'place-cast',
  'every place cast resolves inside the destination',
  placeProblems.length === 0,
  placeProblems.length === 0 ? 'all places' : placeProblems.slice(0, 5).join('; '),
)

// 4. Destination-specific storylet pools, not the shared road-opening pools.
const poolProblems: string[] = []
for (const destination of destinations) {
  const day = destination['day'] as Json | undefined
  const night = destination['night'] as Json | undefined
  const dayEvents = day ? ((day['events'] as Json[] | undefined) ?? []) : []
  const nightEvents = night ? ((night['events'] as Json[] | undefined) ?? []) : []
  const ids = [...dayEvents, ...nightEvents].map((entry) => String(entry['event']))
  if (ids.length < 4) poolProblems.push(`${destination.id}: ${ids.length} storylets`)
  if (!nightEvents.length) poolProblems.push(`${destination.id}: no evening pool`)
  for (const id of ids) {
    if (!entities.has(id)) poolProblems.push(`${destination.id}: ${id} unregistered`)
    if (id.startsWith('evt.act1.road-')) poolProblems.push(`${destination.id}: shared pool ${id}`)
  }
  const arrival = destination['onArrival']
  if (typeof arrival === 'string' && !entities.has(arrival)) {
    poolProblems.push(`${destination.id}: arrival ${arrival} unregistered`)
  }
}
check(
  'storylets',
  'every destination has destination-specific day and evening pools',
  poolProblems.length === 0,
  poolProblems.length === 0
    ? `${destinations.length} destinations`
    : poolProblems.slice(0, 6).join('; '),
)

// 5. Cast counts by tier.
const tiers = new Map<string, number>()
for (const character of characters) {
  const tier = character['tier']
  if (typeof tier === 'string') tiers.set(tier, (tiers.get(tier) ?? 0) + 1)
}
check(
  'cast-counts',
  `cast reaches ${MAJOR_MINIMUM} major / ${RECURRING_MINIMUM} recurring / ${LOCAL_MINIMUM} local`,
  (tiers.get('major') ?? 0) >= MAJOR_MINIMUM &&
    (tiers.get('recurring') ?? 0) >= RECURRING_MINIMUM &&
    (tiers.get('local') ?? 0) >= LOCAL_MINIMUM,
  [...tiers.entries()].map(([tier, count]) => `${tier} ${count}`).join(', '),
)

// 6. Every major has an arc; every arc has an owner, a resolution and a failure.
const arcOwners = new Set(arcs.map((arc) => String(arc['owner'])))
const majors = characters.filter((character) => character['tier'] === 'major')
const majorsWithoutArc = majors
  .filter((entity) => !arcOwners.has(entity.id))
  .map((entity) => entity.id)
const arcProblems = arcs.flatMap((arc) => {
  const problems: string[] = []
  if (!entities.has(String(arc['owner']))) problems.push(`${arc.id}: owner unregistered`)
  if (
    !Array.isArray(arc['resolutionStates']) ||
    (arc['resolutionStates'] as unknown[]).length === 0
  ) {
    problems.push(`${arc.id}: no resolution`)
  }
  if (!Array.isArray(arc['failureStates']) || (arc['failureStates'] as unknown[]).length === 0) {
    problems.push(`${arc.id}: no failure`)
  }
  for (const beat of Array.isArray(arc['beats']) ? (arc['beats'] as Json[]) : []) {
    if (!entities.has(String(beat['scene']))) {
      problems.push(`${arc.id}: scene ${String(beat['scene'])} unregistered`)
    }
  }
  return problems
})
check(
  'arcs',
  'every major has an arc; every arc has a resolution and a failure',
  majorsWithoutArc.length === 0 && arcProblems.length === 0,
  [...majorsWithoutArc.map((id) => `${id}: no arc`), ...arcProblems].slice(0, 6).join('; ') ||
    `${arcs.length} arcs, ${majors.length} majors`,
)

// 7. Every arc has a situation with two or three routes, at least one non-violent,
// and an exit. A deferral names its return; a time-critical situation names its deadline.
const situations = dialogues.filter((dialogue) => dialogue['situation'] !== undefined)
const situationProblems: string[] = []
for (const arc of arcs) {
  const owned = situations.filter((dialogue) => {
    const situation = dialogue['situation'] as Json
    return (situation['anchor'] as Json | undefined)?.['arc'] === arc.id
  })
  if (owned.length === 0) {
    situationProblems.push(`${arc.id}: no situation`)
    continue
  }
  for (const dialogue of owned) {
    const situation = dialogue['situation'] as Json
    const routes = Array.isArray(situation['routes']) ? (situation['routes'] as Json[]) : []
    const calm = routes.filter((route) => route['family'] !== 'force')
    if (routes.length < 2 || routes.length > 3) {
      situationProblems.push(`${dialogue.id}: ${routes.length} routes`)
    }
    if (calm.length < 1) situationProblems.push(`${dialogue.id}: no non-violent route`)
    if (situation['kind'] === 'time-critical' && !situation['deadline']) {
      situationProblems.push(`${dialogue.id}: time-critical without deadline`)
    }
    const exit = situation['exit'] as Json | undefined
    if (!exit || typeof exit['returnTo'] !== 'string' || !exit['returnTo']) {
      situationProblems.push(`${dialogue.id}: no plain return`)
    }
    const beatId = (situation['anchor'] as Json | undefined)?.['beat']
    const beats = Array.isArray(arc['beats']) ? (arc['beats'] as Json[]) : []
    if (!beats.some((beat) => beat['id'] === beatId)) {
      situationProblems.push(`${dialogue.id}: anchor beat ${String(beatId)} not in ${arc.id}`)
    }
  }
}
check(
  'situations',
  'every arc has a two-or-three-route situation with an exit and a non-violent route',
  situationProblems.length === 0,
  situationProblems.length === 0
    ? `${situations.length} situations`
    : situationProblems.slice(0, 6).join('; '),
)

// 8. Every dialogue node points at a real node or nowhere.
const nodeProblems: string[] = []
for (const dialogue of dialogues) {
  const nodes = dialogue['nodes'] as Json
  for (const [nodeId, node] of Object.entries(nodes)) {
    const choices = Array.isArray((node as Json)['choices'])
      ? ((node as Json)['choices'] as Json[])
      : []
    for (const choice of choices) {
      const next = choice['next']
      if (typeof next === 'string' && !(next in nodes)) {
        nodeProblems.push(`${dialogue.id}.${nodeId}: next ${next}`)
      }
    }
  }
}
check(
  'dialogue-graph',
  'every dialogue node resolves',
  nodeProblems.length === 0,
  nodeProblems.length === 0 ? `${dialogues.length} dialogues` : nodeProblems.slice(0, 5).join('; '),
)

// 9. The five new institutions exist and are referenced.
const institutionProblems: string[] = []
for (const id of NEW_INSTITUTIONS) {
  if (!entities.has(id)) institutionProblems.push(`${id}: missing`)
  else if (!referenced.has(id)) institutionProblems.push(`${id}: unreferenced`)
}
check(
  'institutions',
  'the five new institutions exist and are referenced',
  institutionProblems.length === 0,
  `${factions.length} factions; ${institutionProblems.join('; ') || 'all five referenced'}`,
)

// 10. Languages resolve and the three new interpreters carry their edge.
const languageProblems: string[] = []
for (const destination of destinations) {
  for (const id of strings(destination['languages'])) {
    if (!entities.has(id)) languageProblems.push(`${destination.id}: ${id} unregistered`)
  }
}
const interpreters = characters.filter((character) => character['interpreter'] !== undefined)
const missingInterpreters = NEW_INTERPRETERS.filter(
  (id) => !interpreters.some((character) => character.id === id),
)
check(
  'languages',
  'every destination language resolves and three interpreters exist',
  languageProblems.length === 0 && missingInterpreters.length === 0,
  `${[...entities.keys()].filter((id) => id.startsWith('lang.')).length} languages, ${
    interpreters.length
  } interpreters${missingInterpreters.length ? `; missing ${missingInterpreters.join(', ')}` : ''}`,
)

// 11. One silver ledger: two currencies, priced markets and ten contracts.
const currencies = [...entities.keys()].filter((id) => id.startsWith('currency.'))
const economyProblems: string[] = []
for (const destination of destinations) {
  const currency = destination['currency']
  if (typeof currency !== 'string' || !currencies.includes(currency)) {
    economyProblems.push(`${destination.id}: currency ${String(currency)}`)
  }
  const market = destination['market'] as Json | undefined
  for (const good of market ? ((market['goods'] as Json[] | undefined) ?? []) : []) {
    if (!entities.has(String(good['item']))) {
      economyProblems.push(`${destination.id}: good ${String(good['item'])}`)
    }
  }
}
check(
  'economy',
  'one silver ledger: two currencies, priced markets and ten contracts',
  economyProblems.length === 0 && currencies.length === 2 && contracts.length >= 10,
  `${currencies.length} currencies, ${contracts.length} contracts${
    economyProblems.length ? `; ${economyProblems.slice(0, 4).join('; ')}` : ''
  }`,
)

// 12. The seven M9 knowledge lessons exist.
const missingLessons = KNOWLEDGE_LESSONS.filter((id) => !entities.has(id))
check(
  'knowledge',
  'the seven M9 knowledge lessons exist',
  missingLessons.length === 0,
  `${facts.length} facts${missingLessons.length ? `; missing ${missingLessons.join(', ')}` : ''}`,
)

// 13. No milestone placeholder survived in the content or its design notes.
const placeholderHits: string[] = []
for (const { path, text } of raw) {
  if (PLACEHOLDER.test(text)) placeholderHits.push(path)
}
for (const path of walk('docs/design')) {
  if (PLACEHOLDER.test(readFileSync(path, 'utf8'))) placeholderHits.push(path)
}
check(
  'placeholders',
  'no authored-placeholder turn of phrase survives',
  placeholderHits.length === 0,
  placeholderHits.length === 0 ? 'none' : placeholderHits.slice(0, 4).join(', '),
)

// 14. No rule converts silver to minas: the disputed ratio stays inert. Presentation
// (`src/ui/units.ts`) names the units; no engine or store file mixes money and minas.
const ruleFiles = [
  ...walk('src/engine', ['.ts', '.tsx']),
  ...walk('src/store', ['.ts', '.tsx']),
].filter((path) => !path.includes('.test.'))
const cargoOnly = ruleFiles.filter((path) => /\bminas?\b/i.test(readFileSync(path, 'utf8')))
const moneyReads: string[] = []
for (const path of ruleFiles) {
  const lines = readFileSync(path, 'utf8').split('\n')
  for (let line = 0; line < lines.length; line += 1) {
    const window = lines.slice(Math.max(0, line - 2), line + 3).join('\n')
    if (/\bmoney\b/i.test(window) && /\bminas?\b/i.test(window)) {
      moneyReads.push(`${path}:${line + 1}`)
      break
    }
  }
}
check(
  'mina-inert',
  'no engine or store rule converts silver into minas',
  moneyReads.length === 0,
  moneyReads.length === 0
    ? `${ruleFiles.length} rule files; minas read as cargo in ${cargoOnly.length}`
    : moneyReads.join(', '),
)

// 15. The map sketch has a readable, unique position for every destination.
const mapPositions = new Map<string, string>()
const mapProblems: string[] = []
for (const destination of [...entities.values()].filter(
  (entity) => kinds.get(entity.id) === 'destinations',
)) {
  const position = destination['mapPosition'] as { x?: number; y?: number } | undefined
  if (
    !position ||
    typeof position.x !== 'number' ||
    typeof position.y !== 'number' ||
    position.x < 0 ||
    position.x > 100 ||
    position.y < 0 ||
    position.y > 100
  ) {
    mapProblems.push(`${destination.id}: no position`)
    continue
  }
  const key = `${position.x},${position.y}`
  const held = mapPositions.get(key)
  if (held) mapProblems.push(`${destination.id} shares ${key} with ${held}`)
  else mapPositions.set(key, destination.id)
}
check(
  'map-positions',
  'every destination has its own position on the map sketch',
  mapProblems.length === 0,
  mapProblems.length === 0
    ? `${mapPositions.size} destinations`
    : mapProblems.slice(0, 5).join('; '),
)

// 16. A place name on the sketch keeps its own room: it stays inside the frame and
// no two destinations write one label over the other. The renderer uses the same
// layout, so a later destination with a crowded neighbour fails here first.
const sketchPlaces = [...entities.values()]
  .filter((entity) => kinds.get(entity.id) === 'destinations')
  .map((destination) => {
    const position = destination['mapPosition'] as { x: number; y: number }
    return {
      id: destination.id as string,
      name: destination['name'] as string,
      x: position.x,
      y: position.y,
    }
  })
const labelProblemList = labelProblems(sketchPlaces)
check(
  'map-label-fit',
  'every place name stays on the sketch and clear of its neighbours',
  labelProblemList.length === 0,
  labelProblemList.length === 0
    ? `${sketchPlaces.length} labels fit`
    : labelProblemList.slice(0, 5).join('; '),
)

// 17. Generated travel: the deck breadth, the per-leg draw bounds and the
// patrol/scripted placement rules are measured by the gate that owns them.
const road = spawnSync('pnpm', ['road:audit'], {
  encoding: 'utf8',
  shell: process.platform === 'win32',
})
const roadOk = road.status === 0
check(
  'road-deck',
  'generated decks, per-leg draws and patrol/scripted placement pass road:audit',
  roadOk,
  roadOk
    ? (road.stdout.trim().split('\n').pop() ?? 'road:audit passed')
    : `${road.stderr || road.stdout}`.trim().split('\n').slice(-3).join('; '),
)

// 18. Act I is authored around stakes, and its content is reachable. The gate that
// owns filler, duplicates, dead ends, surfacing and budget is run here.
const story = spawnSync('pnpm', ['story:audit'], {
  encoding: 'utf8',
  shell: process.platform === 'win32',
})
const storyOk = story.status === 0
check(
  'story-audit',
  'Act I stakes, reachability, surfacing and prose budgets pass story:audit',
  storyOk,
  storyOk
    ? (story.stdout.trim().split('\n').pop() ?? 'story:audit passed')
    : `${story.stderr || story.stdout}`.trim().split('\n').slice(-3).join('; '),
)

const failed = rows.filter((row) => !row.ok)
for (const row of rows) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'} ${row.id} — ${row.label} [${row.evidence}]`)
}
console.log(`\n${rows.length - failed.length}/${rows.length} mechanical checks passed`)
process.exit(failed.length === 0 ? 0 : 1)
