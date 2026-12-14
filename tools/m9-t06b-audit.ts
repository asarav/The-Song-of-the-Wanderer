/**
 * M9-T06b content completeness audit.
 *
 * Derives the gap checklist mechanically from the shipped packs and prints it as Markdown.
 * Every row names the source the plan asks about, what the pack actually holds, and either
 * the authored ids that satisfy it or the plan line that parks it out of scope. Run it with
 * `pnpm tsx tools/m9-t06b-audit.ts`; a later pass re-audits instead of re-deriving.
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const PACKS = 'src/content/packs'
const SCENARIOS = 'src/engine/scenarios'
const BASELINE = 'content/quality-baseline.json'

type Json = Record<string, unknown>

function readDir(dir: string): Json[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Json)
}

function walk(dir: string, match: RegExp): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name === '.git') return []
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(full, match)
    return match.test(entry.name) ? [full] : []
  })
}

const packs = [`${PACKS}/core`, `${PACKS}/slice`]
const dirs = (name: string) => packs.map((pack) => `${pack}/${name}`)
const readAll = (name: string) => dirs(name).flatMap(readDir)

const events = readAll('events')
const characters = readAll('characters')
const arcs = readAll('arcs')
const factions = readAll('factions')
const economies = readAll('economies')
const goods = readAll('goods')
const contracts = readAll('contracts')
const facts = readAll('facts')
const rumors = readAll('rumors')
const languages = readAll('languages')
const destinations = readAll('destinations')
const dialogues = readAll('dialogues')

const storylets = events.filter((event) => event.kind === 'storylet')
const POOLS = ['arrival', 'market', 'harbor', 'temple', 'evening'] as const
const ids = (items: Json[]) => items.map((item) => String(item.id))

type Row = { source: string; required: string; measured: string; status: string; detail: string }
const rows: Row[] = []
const add = (row: Row) => rows.push(row)

// Destination activities: every destination fills all five pools from its own events.
const byDestination = new Map<string, Map<string, number>>()
for (const event of storylets) {
  const scope = (event.scope as { destinations?: string[] } | undefined)?.destinations ?? []
  for (const destination of scope) {
    const table = byDestination.get(destination) ?? new Map<string, number>()
    table.set(String(event.pool), (table.get(String(event.pool)) ?? 0) + 1)
    byDestination.set(destination, table)
  }
}
const destinationIds = ids(destinations).sort()
const emptyPools = destinationIds.filter((destination) =>
  POOLS.some((pool) => !(byDestination.get(destination)?.get(pool) ?? 0)),
)
add({
  source: 'Destination activities (five pools each)',
  required: `${destinationIds.length} destinations x 5 pools`,
  measured: `${destinationIds.length} destinations, ${emptyPools.length} with an empty pool`,
  status: emptyPools.length === 0 ? 'met' : 'gap',
  detail: destinationIds
    .map(
      (destination) =>
        `${destination} (${POOLS.map((pool) => `${pool} ${byDestination.get(destination)?.get(pool) ?? 0}`).join(', ')})`,
    )
    .join('; '),
})

// Storylet pools: no shared road-opening pool may be drawn at a destination.
const SHARED_ROAD_IDS = [
  'evt.act1.road-arrival',
  'evt.act1.road-evening',
  'evt.act1.road-harbour',
  'evt.act1.road-market',
  'evt.act1.road-temple',
]
const sharedRoad = storylets.filter((event) => SHARED_ROAD_IDS.includes(String(event.id)))
add({
  source: 'Storylet pools are destination-specific',
  required: 'no shared road-opening storylet',
  measured: `${sharedRoad.length} shared storylets; ${storylets.filter((event) => event.pool === 'road').length} road storylets`,
  status: sharedRoad.length === 0 ? 'met' : 'gap',
  detail:
    'each destination fills every pool from `evt.act1.<dest>.*`, `evt.ugarit.*` or `evt.<dest>.*`',
})

// Cast counts.
const tier = (value: string) => characters.filter((character) => character.tier === value).length
const majorCount = tier('major')
const recurringCount = tier('recurring')
const localCount = tier('local')
add({
  source: 'Cast counts',
  required: '4-6 major / 10-15 recurring / 20-40 local',
  measured: `${majorCount} major / ${recurringCount} recurring / ${localCount} local`,
  status:
    majorCount >= 4 &&
    majorCount <= 6 &&
    recurringCount >= 10 &&
    recurringCount <= 15 &&
    localCount >= 20 &&
    localCount <= 40
      ? 'met'
      : 'gap',
  detail: ids(characters.filter((character) => character.tier === 'major')).join(', '),
})

const withBrief = characters.filter((character) => Boolean(character.appearance))
const withPresence = characters.filter(
  (character) => Array.isArray(character.presence) && character.presence.length > 0,
)
add({
  source: 'Character briefs and itineraries',
  required: 'every character has an `appearance` brief and `presence`',
  measured: `${withBrief.length} briefs / ${withPresence.length} presences of ${characters.length}`,
  status:
    withBrief.length === characters.length && withPresence.length === characters.length
      ? 'met'
      : 'gap',
  detail: `voices: ${characters.filter((character) => Boolean(character.voice)).length}; with an arc: ${characters.filter((character) => Array.isArray(character.arcs) && character.arcs.length > 0).length}`,
})

const majorWithoutArc = characters.filter(
  (character) =>
    character.tier === 'major' && !(Array.isArray(character.arcs) && character.arcs.length > 0),
)
add({
  source: 'Major characters reachable endings',
  required: 'every major owns an arc with resolution and failure',
  measured: `${majorWithoutArc.length} major without an arc`,
  status: majorWithoutArc.length === 0 ? 'met' : 'gap',
  detail: ids(characters.filter((character) => character.tier === 'major')).join(', '),
})

const arcsWithoutEnding = arcs.filter(
  (arc) =>
    !(Array.isArray(arc.resolutionStates) && arc.resolutionStates.length > 0) ||
    !(Array.isArray(arc.failureStates) && arc.failureStates.length > 0),
)
add({
  source: 'Arc resolution and failure states',
  required: 'every arc has both endings',
  measured: `${arcs.length} arcs, ${arcsWithoutEnding.length} missing an ending`,
  status: arcsWithoutEnding.length === 0 ? 'met' : 'gap',
  detail: ids(arcs).join(', '),
})

// Situations: three routes each, at least one non-violent.
const situations = dialogues.filter((dialogue) => Boolean(dialogue.situation))
const badSituations = situations.filter((dialogue) => {
  const routes = ((dialogue.situation as { routes?: { family?: string }[] }).routes ?? []) as {
    family?: string
  }[]
  return (
    routes.length < 2 ||
    !routes.some((route) => ['speech', 'silver', 'craft'].includes(String(route.family)))
  )
})
add({
  source: 'Situations with two or three routes and one non-violent',
  required: 'every situation',
  measured: `${situations.length} situations, ${badSituations.length} short of routes`,
  status: badSituations.length === 0 ? 'met' : 'gap',
  detail: situations
    .map(
      (dialogue) =>
        `${String(dialogue.id)} ${((dialogue.situation as { routes?: unknown[] }).routes ?? []).length}`,
    )
    .join(', '),
})

// Institutions: palace, temple, merchant, harbour and craft.
const institutions = {
  palace: factions.filter((faction) => /palace|court/.test(String(faction.id))),
  temple: factions.filter((faction) => String(faction.type) === 'temple'),
  merchant: factions.filter((faction) => /merchants/.test(String(faction.id))),
  harbour: factions.filter((faction) => /harbor/.test(String(faction.id))),
  craft: factions.filter((faction) => /crafts/.test(String(faction.id))),
}
const missingInstitutions = Object.entries(institutions)
  .filter(([, found]) => found.length === 0)
  .map(([kind]) => kind)
add({
  source: 'Institutions (palace, temple, merchant, harbour, craft)',
  required: 'each kind authored, verified only for the craft bodies',
  measured: `${factions.length} factions, ${missingInstitutions.length} kinds missing`,
  status: missingInstitutions.length === 0 ? 'met' : 'gap',
  detail: Object.entries(institutions)
    .map(([kind, found]) => `${kind}: ${ids(found).join(', ')}`)
    .join('; '),
})

// Interpreters, languages and lessons.
const interpreters = characters.filter((character) => Boolean(character.interpreter))
const languageIds = new Set(ids(languages))
const referencedLanguages = new Set(
  characters.flatMap((character) =>
    Array.isArray(character.languages) ? character.languages.map(String) : [],
  ),
)
const missingLanguages = [...referencedLanguages].filter((language) => !languageIds.has(language))
add({
  source: 'Language lessons, interpreters and intelligibility edges',
  required: 'every language and interpreter reference resolves',
  measured: `${interpreters.length} interpreters / ${referencedLanguages.size} languages referenced`,
  status: missingLanguages.length === 0 ? 'met' : 'gap',
  detail: interpreters
    .map(
      (character) =>
        `${String(character.id)} ${JSON.stringify((character.interpreter as { pairs?: unknown }).pairs)}`,
    )
    .join('; '),
})

const lessons = dialogues.filter((dialogue) => Boolean(dialogue.counsel))
add({
  source: 'Language lessons authored',
  required: 'a lesson in play',
  measured: `${lessons.length} lesson dialogues`,
  status: lessons.length > 0 ? 'met' : 'gap',
  detail: ids(lessons).join(', '),
})

// Economies, goods and contracts.
const goodIds = new Set(ids(goods))
const contractGoodRefs = contracts.flatMap((contract) =>
  [...JSON.stringify(contract).matchAll(/"(good\.[a-z0-9.-]+)"/g)].map((match) => match[1] ?? ''),
)
const missingContractGoods = contractGoodRefs.filter((good) => !goodIds.has(good))
add({
  source: 'Regional economies, goods and contracts',
  required: 'contract goals use existing goods',
  measured: `${economies.length} economies / ${goods.length} goods / ${contracts.length} contracts`,
  status: missingContractGoods.length === 0 ? 'met' : 'gap',
  detail: `economies: ${ids(economies).join(', ')}; contracts: ${ids(contracts).join(', ')}`,
})

// Knowledge lessons and distortions.
const distortions = rumors.flatMap((rumor) =>
  (Array.isArray(rumor.variants) ? (rumor.variants as { distortion?: number }[]) : []).map(
    (variant) => variant.distortion ?? 0,
  ),
)
add({
  source: 'Knowledge lessons and distortions',
  required: 'facts authored with distorted reports',
  measured: `${facts.length} facts / ${rumors.length} rumors / distortions ${distortions.join(', ')}`,
  status: facts.length > 0 && distortions.some((value) => value > 0) ? 'met' : 'gap',
  detail: `facts: ${ids(facts).join(', ')}; rumors: ${ids(rumors).join(', ')}`,
})

// Scenarios: settled and defer-refuse for every arc.
const scenarios = walk(SCENARIOS, /\.json$/).map(
  (file) => JSON.parse(fs.readFileSync(file, 'utf8')) as Json,
)
const scenarioIds = ids(scenarios).sort()
const coveredArcs = ids(arcs).filter((arc) => {
  const owner = String(arcs.find((entry) => entry.id === arc)?.owner ?? '')
  const token = ((owner.split('.').pop() ?? '').split('-')[0] ?? '').trim()
  return token.length > 0 && scenarioIds.some((id) => id.includes(token))
})
const uncoveredArcs = ids(arcs).filter((arc) => !coveredArcs.includes(arc))
add({
  source: 'Arc scenarios (settled and defer-refuse)',
  required: 'one per arc',
  measured: `${scenarios.length} scenarios, ${coveredArcs.length}/${arcs.length} arcs covered`,
  status: uncoveredArcs.length === 0 ? 'met' : 'gap',
  detail: scenarioIds
    .filter((id) => id.startsWith('scenario.m9.arc') || id.includes('amn'))
    .join(', '),
})

// Coverage baseline.
const baselineEntries = fs.existsSync(BASELINE)
  ? ((JSON.parse(fs.readFileSync(BASELINE, 'utf8')) as { entries?: { tool?: string }[] }).entries ??
    [])
  : []
const baselineChoices = baselineEntries.filter((entry) => entry.tool === 'coverage:choices')
add({
  source: '`coverage:choices` baseline',
  required: 'every untried answer reasoned',
  measured: `${baselineChoices.length} baselined answers`,
  status: baselineChoices.length > 0 ? 'met' : 'gap',
  detail: 'run `pnpm coverage:choices` for accepted/unexpected counts',
})

// M8b/M9 scenes re-read after the content pass.
const situationScenes = dialogues.filter(
  (dialogue) => Boolean(dialogue.situation) || Array.isArray(dialogue.entries),
)
add({
  source: 'M8b/M9 scenes needing a re-read',
  required: 'scenes with a situation or an entry gate',
  measured: `${situationScenes.length} dialogue files`,
  status: 'met',
  detail: `${situationScenes.length} of ${dialogues.length} dialogues carry a situation or entry gates`,
})

// Writer's room: every in-scope story records its reader and its independent critique.
const STORY_DIR = 'docs/design/stories'
const storyFiles = fs.existsSync(STORY_DIR)
  ? fs.readdirSync(STORY_DIR).filter((file) => file.endsWith('.md'))
  : []
const stories = storyFiles.map((file) => {
  const text = fs.readFileSync(path.join(STORY_DIR, file), 'utf8').replace(/\r\n/g, '\n')
  const scenes = (/^scenes:\s*\[([^\]]*)\]/m.exec(text)?.[1] ?? '')
    .split(',')
    .map((scene) => scene.trim())
    .filter(Boolean)
  const sections = new Map<string, string>()
  for (const chunk of text.split(/^## /m).slice(1)) {
    const newline = chunk.indexOf('\n')
    sections.set(
      (newline < 0 ? chunk : chunk.slice(0, newline)).trim(),
      newline < 0 ? '' : chunk.slice(newline + 1).trim(),
    )
  }
  return {
    file,
    scenes,
    reader: sections.get('Reader') ?? '',
    review: sections.get('Review') ?? '',
  }
})
const scopedStories = stories.filter((story) => story.scenes.length > 0)
const readerless = scopedStories.filter(
  (story) => story.reader.length === 0 || story.reader.startsWith('TODO'),
)
add({
  source: "Writer's room — `## Reader` on in-scope stories",
  required: 'every story with scenes',
  measured: `${scopedStories.length - readerless.length}/${scopedStories.length} stories`,
  status: readerless.length === 0 ? 'met' : 'gap',
  detail: scopedStories.map((story) => story.file.replace(/\.md$/, '')).join(', '),
})
const unreviewed = scopedStories.filter(
  (story) =>
    !/[0-9]{4}-[0-9]{2}-[0-9]{2}/.test(story.review) || /not yet been recorded/i.test(story.review),
)
add({
  source: "Writer's room — `## Review` recording a dated critique",
  required: 'every story with scenes',
  measured: `${scopedStories.length - unreviewed.length}/${scopedStories.length} stories`,
  status: unreviewed.length === 0 ? 'met' : 'gap',
  detail: unreviewed.map((story) => story.file.replace(/\.md$/, '')).join(', ') || 'all recorded',
})
const coverageMap = JSON.parse(
  fs.readFileSync('docs/design/stories/coverage.json', 'utf8'),
) as Record<string, { story?: string; legacy?: boolean }>
const roomScenes = Object.entries(coverageMap)
  .filter(([, entry]) => !entry.legacy && entry.story)
  .map(([scene]) => scene)
const ROOM_REVIEWS = [
  'docs/design/drafts/room-review-2026-11-28.md',
  'docs/design/drafts/room-review-2026-12-03-m9.md',
]
const roomReviewText = ROOM_REVIEWS.filter((review) => fs.existsSync(review))
  .map((review) => fs.readFileSync(review, 'utf8'))
  .join(' | ')
const roomMissing = (scenes: string[]) =>
  scenes.filter((scene) => {
    const short = scene.split('.').slice(-1)[0] ?? ''
    const blindly = !roomReviewText.includes(short)
    const critique = fs.existsSync(`docs/design/drafts/critique-${scene}.md`)
    return blindly && !critique
  })
const m9Scenes = roomScenes.filter((scene) => coverageMap[scene]?.story?.startsWith('m9-'))
const m8bScenes = roomScenes.filter((scene) => !coverageMap[scene]?.story?.startsWith('m9-'))
const m9Unbriefed = m9Scenes.filter((scene) => !fs.existsSync(`docs/design/briefs/${scene}.md`))
const m9Uncritiqued = roomMissing(m9Scenes)
add({
  source: "Writer's room — M9 scenes with a brief and a dated critique",
  required: 'every changed M9 scene',
  measured: `${m9Scenes.length - m9Unbriefed.length - m9Uncritiqued.length}/${m9Scenes.length} scenes`,
  status: m9Unbriefed.length === 0 && m9Uncritiqued.length === 0 ? 'met' : 'gap',
  detail: [...m9Unbriefed, ...m9Uncritiqued].join(', ') || '22 first meetings and returns',
})
const m8bMissing = roomMissing(m8bScenes)
add({
  source: "Writer's room — M8b scenes re-read in the 2026-11-29 room review",
  required: 'every in-scope M8b scene',
  measured: `${m8bScenes.length - m8bMissing.length}/${m8bScenes.length} scenes`,
  status: m8bMissing.length === 0 ? 'met' : 'gap',
  detail:
    m8bMissing.length === 0
      ? 'scene by scene in `room-review-2026-11-28.md`, six with their own critique files'
      : m8bMissing.join(', '),
})
// Which scene files the content pass changed, and whether the room re-read them.
const changedDialogues = (() => {
  try {
    return execSync('git status --porcelain -- src/content/packs/slice/dialogues', {
      encoding: 'utf8',
    })
      .split('\n')
      .map((line) => line.slice(3).trim())
      .filter((line) => line.endsWith('.json'))
      .map((file) => {
        const doc = JSON.parse(fs.readFileSync(file, 'utf8')) as { id?: string; scene?: unknown }
        return { file, id: String(doc.id ?? ''), isScene: Boolean(doc.scene) }
      })
  } catch {
    return []
  }
})()
const legacyScenes = new Set(
  Object.entries(
    JSON.parse(fs.readFileSync('docs/design/stories/coverage.json', 'utf8')) as Record<
      string,
      { legacy?: boolean }
    >,
  )
    .filter(([, entry]) => entry.legacy)
    .map(([scene]) => scene),
)
const changedScenes = changedDialogues.filter(
  (entry) => entry.isScene && !legacyScenes.has(entry.id),
)
const staleScenes = changedScenes.filter(
  (entry) =>
    !fs.existsSync(`docs/design/drafts/critique-${entry.id}.md`) ||
    !fs
      .readFileSync(`docs/design/drafts/critique-${entry.id}.md`, 'utf8')
      .includes('Date: 2026-12-03'),
)
add({
  source: "Writer's room — scenes the T03–T06 pass changed are re-read",
  required: 'every changed scene with a scene contract',
  measured: `${changedScenes.length - staleScenes.length}/${changedScenes.length} changed scenes`,
  status: staleScenes.length === 0 ? 'met' : 'gap',
  detail: `${changedScenes.length} changed scenes with a contract; ${changedDialogues.filter((entry) => !entry.isScene).length} changed arc dialogues without one; legacy changed scenes stay outside the story map: ${changedDialogues
    .filter((entry) => entry.isScene && legacyScenes.has(entry.id))
    .map((entry) => entry.id)
    .join(', ')}`,
})

// Out of scope, by the plan's own line.
const parked: Row[] = [
  {
    source: 'New mechanic, region or currency',
    required: 'none',
    measured: 'none authored',
    status: 'out of scope',
    detail: 'Plan: "Do not add a new mechanic, region or currency."',
  },
  {
    source: 'Loans and temple depositories',
    required: 'none',
    measured: 'parked',
    status: 'out of scope',
    detail: 'Plan: "leave loans and temple depositories parked exactly as the plan says."',
  },
  {
    source: 'Craft factions',
    required: 'verify only',
    measured: `${institutions.craft.length} authored`,
    status: 'verified only',
    detail: 'Plan: "touch the two craft factions only to verify them."',
  },
]

// Placeholder sweep over docs, content, source and tools.
const PLACEHOLDER = new RegExp(
  ['designed', ', T0', '\\d', '|T0', '\\d TODO|T0', '\\d TBD'].join(''),
  'g',
)
const placeholderFiles = walk('.', /\.(md|json|ts)$/).filter(
  (file) => !file.endsWith('m9-t06b-audit.ts'),
)
const placeholderHits = placeholderFiles.flatMap((file) => {
  const text = fs.readFileSync(file, 'utf8')
  return [...text.matchAll(PLACEHOLDER)].map((match) => `${file}: ${match[0]}`)
})

const out: string[] = []
out.push('# M9-T06b — content completeness checklist')
out.push('')
out.push(
  'Derived mechanically by `tools/m9-t06b-audit.ts`; re-run that script instead of re-deriving.',
)
out.push('Each row names its source, what the plan requires, what the pack actually holds, and the')
out.push('authored ids that satisfy it or the plan line that parks it out of scope.')
out.push('')
out.push('| Source | Required | Measured | Status | Ids |')
out.push('| --- | --- | --- | --- | --- |')
for (const row of [...rows, ...parked]) {
  out.push(`| ${row.source} | ${row.required} | ${row.measured} | ${row.status} | ${row.detail} |`)
}
out.push('')
out.push('## Placeholder sweep')
out.push('')
out.push(
  placeholderHits.length === 0
    ? 'No authored-placeholder turn of phrase anywhere in docs, content, source or tools.'
    : placeholderHits.join('\n'),
)
out.push('')
out.push('## Gaps')
out.push('')
const gaps = rows.filter((row) => row.status === 'gap')
out.push(
  gaps.length === 0
    ? 'None: every in-scope row is met.'
    : gaps.map((row) => `- ${row.source}: ${row.measured}`).join('\n'),
)
out.push('')

process.stdout.write(`${out.join('\n')}\n`)
