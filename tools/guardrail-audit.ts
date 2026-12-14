/**
 * Guardrail audit — the direction the interface and checks must agree on.
 *
 * This does not replace the map, road or story audits. It asserts that the gates
 * that own those rules are still wired, and that the retired page screens are not
 * routed as top-level stages around the map.
 *
 * Usage: `pnpm guardrail-audit`
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readUiSource } from '../src/ui/sourceText'

const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf8')
const packageJson = JSON.parse(read('package.json')) as {
  scripts?: Record<string, string>
}
const scripts = packageJson.scripts ?? {}
const app = readUiSource()
const store = read('src/store/gameStore.ts')
const mapAccuracy = read('tools/map-accuracy.ts')
const uiCheck = read('tools/ui-check.ts')
const measureScreens = read('src/ui/measureScreens.ts')
const budgets = JSON.parse(read('content/ui-budgets.json')) as {
  screens?: Record<string, unknown>
}
const check = read('tools/check.mjs')
const workflow = read('.github/workflows/check.yml')
const artOwnership = read('tools/art-ownership.ts')
const PUBLIC_ART_MARKER = 'public/art'
const artBands = JSON.parse(read('content/art-ownership.json')) as {
  types?: Record<
    string,
    {
      count?: number
      bands?: Record<string, { min?: number; max?: number }>
      hue?: { maxJSD?: number }
      light?: { acceptedDirections?: string[] }
    }
  >
  rejectRules?: Record<string, string>
}
const artSceneTypes = JSON.parse(read('content/art-scene-types.json')) as {
  types?: Record<string, string>
  plates?: Record<string, string>
}
const artFixtures = JSON.parse(read('tools/fixtures/art-ownership/fixtures.json')) as {
  quarantineDirectory?: string
  repaints?: { id?: string; defects?: { code?: string }[] }[]
}

/**
 * A page-era screen. None of these may be declared again without the guardrail failing:
 * the map is the base, the market is a sheet, and knowledge lives in Journal and People.
 */
const RETIRED_SCREENS = [
  'destination',
  'place',
  'night',
  'routes',
  'journey',
  'status',
  'codex',
  'factions',
  'languages',
  'save',
  'market',
]

interface Row {
  id: string
  label: string
  ok: boolean
  evidence: string
}

const rows: Row[] = []
function checkRow(id: string, label: string, ok: boolean, evidence: string): void {
  rows.push({ id, label, ok, evidence })
}

function between(source: string, start: string, end: string): string {
  const from = source.indexOf(start)
  if (from < 0) return ''
  const to = source.indexOf(end, from + start.length)
  return to < 0 ? source.slice(from) : source.slice(from, to)
}

function labels(source: string): string[] {
  return [...source.matchAll(/label: '([^']+)'/g)].map((match) => match[1] ?? '')
}

function groupLabels(source: string): string[] {
  return [...source.matchAll(/id: '[^']+',\r?\n\s*label: '([^']+)',\r?\n\s*screens:/g)].map(
    (match) => match[1] ?? '',
  )
}

function taskList(source: string, start: string, end: string): string[] {
  return [...between(source, start, end).matchAll(/'([^']+)'/g)].map((match) => match[1] ?? '')
}

// 1. The map is the base and the only full-stage post-start screen.
const mapBase =
  // A pending dialogue or an opened conflict both belong to the scene; with neither
  // the map is the base screen.
  /return state\.narrative\.pending[^?]*\? 'scene' : 'map'/.test(store) &&
  /if \(current === 'scene'\) return 'map'/.test(store)
checkRow(
  'map-base',
  'the map is the base screen and a finished scene returns to it',
  mapBase,
  mapBase ? 'screenFor/screenAfter route to map' : 'store still routes away from the map',
)

// 2. Exactly five rail groups, in the approved order.
const nav = between(app, 'const NAV_GROUPS', 'function navGroupFor')
const navLabels = groupLabels(nav)
const expectedNav = ['Map', 'Caravan', 'People', 'Journal', 'Settings']
checkRow(
  'nav-five',
  'the rail carries exactly the five approved groups',
  JSON.stringify(navLabels) === JSON.stringify(expectedNav),
  navLabels.join(' / ') || 'no nav labels found',
)

// 3. No retired page is a top-level render branch.
const routed = RETIRED_SCREENS.filter((screen) =>
  new RegExp(`screen === '${screen}'\\s*\\?\\s*<`).test(app),
)
checkRow(
  'no-page-routes',
  'no retired page — Port, Place, Night, Roads, Journey, Status, Codex, Factions, Languages, Save or Market — is a top-level screen',
  routed.length === 0 && app.includes('<Map active'),
  routed.length === 0
    ? 'only the chart (and scene) take the stage'
    : `still routed: ${routed.join(', ')}`,
)

// 3b. Every declared screen must be reachable. A declared id with no setScreen caller is
// exactly how the four information screens became orphans after the rail was cut to five.
const screenList = between(store, 'export const GAME_SCREENS = [', '] as const')
const declared = [...screenList.matchAll(/'([^']+)'/g)].map((match) => match[1] ?? '')
const callers = new Set([...app.matchAll(/setScreen\('([^']+)'\)/g)].map((match) => match[1] ?? ''))
// The rail opens its group's first screen through `setScreen(firstOpen.id)`, so a screen
// named in NAV_GROUPS is reachable even without a literal call.
const navScreens = new Set(
  [...nav.matchAll(/screens: \[\{ id: '([^']+)'/g)].map((match) => match[1] ?? ''),
)
// `scene` is entered by the engine (`screenFor` when a scene is pending), never by a click.
const unreachable = declared.filter(
  (id) => id !== 'scene' && !callers.has(id) && !navScreens.has(id),
)
const retiredDeclared = declared.filter((id) => RETIRED_SCREENS.includes(id))
checkRow(
  'screen-reachability',
  'every declared screen has a caller and no retired screen id is declared',
  declared.length > 0 && unreachable.length === 0 && retiredDeclared.length === 0,
  unreachable.length > 0 || retiredDeclared.length > 0
    ? `unreachable ${unreachable.join(', ') || 'none'}; retired ${retiredDeclared.join(', ') || 'none'}`
    : `${declared.length} screens, all reachable`,
)

// 4. One chart, one reading. A mark is the control; there is no second list beside it,
// and the market is a sheet over the chart rather than a screen.
const tabs = between(app, 'const scaleTabs', 'const features')
const tabLabels = labels(tabs)
const localTabNamesTheGround = tabs.includes('label: here') && !tabs.includes('This place')
const oneReading =
  app.includes('onVisit={(entry) => {') &&
  app.includes('onHover={setHoveredMark}') &&
  app.includes('onHover={setHoveredPlace}') &&
  app.includes('className="place place-link"') &&
  app.includes('className="map-inspector-figure"') &&
  app.includes('<ArtPlate art={inspectionImage} />') &&
  !app.includes('map-place-list') &&
  !app.includes('travel-direct') &&
  !app.includes('function Place()') &&
  !app.includes('<Place />')
const marketSheet = app.includes('<Market onClose=') && !/screen === 'market'\s*\?/.test(app)
checkRow(
  'one-mark-one-reading',
  'the local depth is named for the ground, one mark opens one reading, and the market is a sheet',
  localTabNamesTheGround && tabLabels.includes('World Map') && oneReading && marketSheet,
  `${[...(localTabNamesTheGround ? ['the place name'] : []), ...tabLabels].join(' / ') || 'no tabs'}; ${oneReading ? 'mark and reading' : 'a second reading'}; ${marketSheet ? 'market sheet' : 'market page'}`,
)
const roadSheet = app.includes('roadsOpen || travelRoute')
checkRow(
  'road-sheet',
  'a chosen crossing is read as a sheet inside the map',
  roadSheet,
  roadSheet ? 'roads sheet inside the cockpit' : 'the roads sheet is not rendered by the map',
)

// 5. Map accuracy remains a counted check of authored positions, ground and fog.
const accuracyWired = Boolean(scripts['map:accuracy']) && check.includes("'map:accuracy'")
const accuracyRules =
  mapAccuracy.includes('project(destination.geo)') &&
  mapAccuracy.includes('terrainKind') &&
  mapAccuracy.includes('waterKind') &&
  mapAccuracy.includes('deriveFogGrid')
checkRow(
  'map-accuracy',
  'the map accuracy audit is wired and checks projection, ground and the fog grid',
  accuracyWired && accuracyRules,
  accuracyWired
    ? accuracyRules
      ? 'wired with projection, terrain, water and fog rules'
      : 'the map accuracy audit lost its rules'
    : 'not wired',
)

// 6. Travel is generated from distance and pace, not fixed waypoint stops.
const journey = read('src/engine/narrative/journey.ts')
const routeFiles = [
  'ugarit-cyprus.json',
  'ugarit-emar.json',
  'byblos-kadesh.json',
  'cyprus-byblos.json',
  'hattusa-rhodes.json',
  'kadesh-hattusa.json',
  'knossos-pylos.json',
  'pylos-mycenae.json',
  'rhodes-knossos.json',
]
const fixedWaypoints = routeFiles.filter((file) => {
  const route = JSON.parse(read(`src/content/packs/slice/routes/${file}`)) as {
    waypoints?: { event?: unknown }[]
  }
  return (route.waypoints ?? []).some((waypoint) => waypoint.event !== undefined)
})
const generated = journey.includes('plannedDays') && !journey.includes('waypoint.event')
checkRow(
  'generated-travel',
  'travel days come from distance and pace, and no waypoint carries a fixed scene',
  generated && fixedWaypoints.length === 0,
  fixedWaypoints.length === 0
    ? 'no fixed waypoint events'
    : `fixed waypoint event in ${fixedWaypoints.join(', ')}`,
)

// 7. The road and explore audits are still counted, not retired page gates.
const tasks = taskList(check, 'const TASKS = [', 'const TASKS_FAST')
const requiredGates = [
  'map:accuracy',
  'art:ownership',
  'road:audit',
  'story:audit',
  'explore:audit',
  'guardrail-audit',
  'content:lint',
]
const missingGates = requiredGates.filter((gate) => !tasks.includes(gate))
const obsoleteGates = ['routes', 'destination', 'night', 'journey', 'checkpoint'].filter((gate) =>
  tasks.includes(gate),
)
checkRow(
  'current-audits',
  'the map, road, story and explore checks are wired and no page-screen gate remains',
  missingGates.length === 0 && obsoleteGates.length === 0,
  missingGates.length === 0 && obsoleteGates.length === 0
    ? `${requiredGates.length} current audits wired`
    : `missing ${missingGates.join(', ')}; obsolete ${obsoleteGates.join(', ')}`,
)

// 7b. Art ownership is a counted gate with derived bands, four quarantined repaints
// and a documented reject-rule catalog. It is not a one-off review note.
const artWired =
  Boolean(scripts['art:ownership']) &&
  tasks.includes('art:ownership') &&
  scripts['preflight:m9']?.includes('art:ownership') === true &&
  workflow.includes('art:ownership') &&
  artOwnership.includes('REQUIRED_REJECT_RULES') &&
  artOwnership.includes(PUBLIC_ART_MARKER)
checkRow(
  'art-ownership-wired',
  'art:ownership is counted in check, preflight and CI',
  artWired,
  artWired ? 'wired in all three entry points' : 'missing from a current entry point',
)

const bandTypes = Object.entries(artBands.types ?? {})
const bandKeys = ['meanS', 'paintedS90', 'meanV', 'paper', 'warm', 'cool', 'edge']
// Each plate names one scene type, so the classified plates and the counts in the bands file
// have to agree. This was a literal total (331) and it went stale the day the dying man got a
// plate of his own; the two authored files now check each other instead of a number in code.
const plateTypes = Object.values(artSceneTypes.plates ?? {})
const classified = new Map<string, number>()
for (const type of plateTypes) classified.set(type, (classified.get(type) ?? 0) + 1)
const artBandsOk =
  bandTypes.length === 6 &&
  plateTypes.length > 0 &&
  Object.keys(artSceneTypes.types ?? {}).length === bandTypes.length &&
  bandTypes.every(
    ([name, type]) =>
      (type.count ?? 0) > 0 &&
      classified.get(name) === type.count &&
      (type.light?.acceptedDirections?.length ?? 0) > 0 &&
      Number.isFinite(type.hue?.maxJSD) &&
      bandKeys.every((key) => {
        const band = type.bands?.[key]
        return band && Number.isFinite(band.min) && Number.isFinite(band.max)
      }),
  )
checkRow(
  'art-ownership-bands',
  'the six scene-type bands, light directions and hue distributions cover the shipped catalog',
  artBandsOk,
  artBandsOk
    ? `${bandTypes.length} types, ${Object.keys(artSceneTypes.plates ?? {}).length} classified plates`
    : 'a scene-type band or classification is missing',
)

const requiredArtRules = ['signature', 'metal-hinges', 'chimney', 'lateen-sail', 'gull-on-water']
const fixtureCodes = new Set(
  (artFixtures.repaints ?? []).flatMap((repaint) =>
    (repaint.defects ?? [])
      .map((defect) => defect.code)
      .filter((code): code is string => Boolean(code)),
  ),
)
const artFixturesOk =
  (artFixtures.repaints ?? []).length === 4 &&
  !artFixtures.quarantineDirectory?.startsWith('public/art') &&
  requiredArtRules.every((rule) => Boolean(artBands.rejectRules?.[rule])) &&
  requiredArtRules.every((rule) => fixtureCodes.has(rule))
checkRow(
  'art-ownership-fixtures',
  'four repaints are quarantined outside public/art and cover every documented reject rule',
  artFixturesOk,
  artFixturesOk
    ? `${artFixtures.repaints?.length ?? 0} repaints, ${fixtureCodes.size} reject-rule fixture codes`
    : 'a repaint, rule or quarantine boundary is missing',
)

const artDocs =
  read('docs/GUARDRAILS.md').includes('art:ownership') &&
  read('docs/CONTENT.md').includes('art:ownership') &&
  read('docs/DECISIONS/ADR-0077-art-ownership-bands.md').includes('art:ownership')
checkRow(
  'art-ownership-docs',
  'the guardrail, content and ADR documents name the art ownership contract',
  artDocs,
  artDocs ? 'documented in all three places' : 'the art ownership contract is undocumented',
)

// 8. The retired page contracts are gone from the UI audit, and the chart contracts are
// the current ones.
const uiContracts =
  !uiCheck.includes('destination-head') &&
  !uiCheck.includes('place-tabs') &&
  !uiCheck.includes('roads-out') &&
  uiCheck.includes('missing chart-world contract') &&
  uiCheck.includes('map-place-list') &&
  uiCheck.includes('stage-ledger') &&
  uiCheck.includes('ledger-screen') &&
  !uiCheck.includes('rail-sheet') &&
  uiCheck.includes('retired ${page} page')
checkRow(
  'old-ui-gates-retired',
  'the UI audit no longer promises the Port/Place page contracts',
  uiContracts,
  uiContracts
    ? 'chart-world and dedicated-ledger contracts only'
    : 'an old page contract survives in ui-check',
)

// 8b. The measured surfaces are the current ones: the cockpit, a crossing, the four
// ledger screens, a scene, the Roads passage sheet and the perilous run-end card.
const budgetKeys = Object.keys(budgets.screens ?? {})
const expectedScreens = [
  'map',
  'crossing',
  'journal',
  'characters',
  'cargo',
  'settings',
  'scene',
  'roads',
  'run-over',
]
const cleanList = RETIRED_SCREENS.every(
  (id) => !measureScreens.includes(`'${id}'`) && !budgetKeys.includes(id),
)
const exactList =
  budgetKeys.length === expectedScreens.length &&
  expectedScreens.every((id) => budgetKeys.includes(id))
checkRow(
  'ui-surfaces',
  'the UI budgets measure only the cockpit, the crossing, the four ledger screens, a scene, the Roads sheet and the run-end card',
  cleanList && exactList,
  !cleanList
    ? `a retired screen is still budgeted: ${budgetKeys.filter((id) => RETIRED_SCREENS.includes(id)).join(', ')}`
    : exactList
      ? budgetKeys.join(', ')
      : `budgets name ${budgetKeys.join(', ') || 'nothing'}`,
)

// 9. The story audit is counted and runs in check, preflight and CI.
const storyWired =
  Boolean(scripts['story:audit']) &&
  tasks.includes('story:audit') &&
  scripts['preflight:m9']?.includes('story:audit') === true &&
  workflow.includes('story:audit')
checkRow(
  'story-wired',
  'story:audit is counted in check, preflight and CI',
  storyWired,
  storyWired ? 'wired in all three entry points' : 'missing from a current entry point',
)

// 10. The new audit is counted and runs in check, preflight and CI.
const wired =
  Boolean(scripts['guardrail-audit']) &&
  tasks.includes('guardrail-audit') &&
  scripts['preflight:m9']?.includes('guardrail-audit') === true &&
  (workflow.includes('guardrail-audit') || workflow.includes('check:full'))
checkRow(
  'guardrail-wired',
  'guardrail-audit is counted in check, preflight and CI',
  wired,
  wired ? 'wired in all three entry points' : 'missing from a current entry point',
)

const failed = rows.filter((row) => !row.ok)
for (const row of rows) {
  process.stdout.write(`${row.ok ? 'PASS' : 'FAIL'} ${row.id} — ${row.label} [${row.evidence}]\n`)
}
process.stdout.write(`\n${rows.length - failed.length}/${rows.length} guardrail checks passed\n`)
if (failed.length > 0) process.exitCode = 1
