/**
 * Interface consistency.
 *
 * The screen cannot grow a second way to draw a picture, a second way to navigate a
 * place, or a list that goes past its budget as new places and roads are authored.
 *
 * The measure is structural: a single picture component, no screen-sized picture rules,
 * the chart world, its rail sheets and reading layer, the content budgets in
 * `content/ui-budgets.json`, and one map renderer. Viewport heights are measured live in
 * this run by `ui-measure.ts`; this gate refuses a screen that grew past its ceiling.
 *
 * Usage: `pnpm ui:check`
 */

import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { MEASURE_SCREENS } from '../src/ui/measureScreens'
import { readUiCss, readUiSource } from '../src/ui/sourceText'
import { loadContent } from './simulate'

export interface Budgets {
  version: number
  viewportHeight: number
  destinationMaxPlaces: number
  destinationMaxRoutes: number
  marketMaxGoods: number
  viewports: string[]
  screens: Record<
    string,
    {
      maxViewportHeights: Record<string, number>
    }
  >
}

/** The heights measured by `ui-measure.ts` in this run. */
export type LiveMeasurements = Record<string, Record<string, number>>

/** One list for what is rendered, measured and budgeted. */
export const SCREENS: readonly string[] = MEASURE_SCREENS

/**
 * The compact pictures that are allowed to keep their own small measure. Every other
 * picture at reading size belongs to `<ArtPlate>`.
 */
export const THUMBNAIL_CLASSES = ['portrait', 'speaker-portrait', 'good-thumb', 'map-place-thumb']

/**
 * The complete picture-size vocabulary. A selector that sizes a picture must match this
 * table exactly; a new class, a new height, or a changed value is a new picture measure
 * and fails the gate.
 */
export const PICTURE_DECLARATIONS: Record<string, Record<string, string>> = {
  '.art-plate': {
    width: '100%',
    height: 'auto',
    'max-height': 'min(44svh, 28rem)',
    'object-fit': 'cover',
  },
  '.art-plate-place': { width: '100%' },
  '.art-plate-portrait': {
    width: 'auto',
    'max-width': 'min(100%, 26rem)',
    'max-height': 'min(44svh, 28rem)',
    'object-fit': 'contain',
  },
  '.art-plate-good': { width: '100%' },
  '.portrait': { width: '2.9rem', height: '2.9rem', 'object-fit': 'cover' },
  '.speaker-portrait': { width: '4.2rem', height: '4.2rem' },
  '.good-thumb': { width: '44px', height: '44px', 'object-fit': 'cover' },
  '.map-place-thumb': { width: '100%', height: '100%', 'object-fit': 'cover' },
}

const PICTURE_PROPERTY = /^(?:max-)?(?:width|height)|^aspect-ratio$|^object-fit$/

function classNames(tag: string): string[] {
  const literal = /className="([^"]*)"/.exec(tag)?.[1]
  return literal ? literal.split(/\s+/).filter(Boolean) : []
}

/**
 * One picture component, and one closed vocabulary of picture sizes.
 *
 * Thumbnails are the only direct `<img>` allowed outside `ArtPlate.tsx`, because a
 * 44-pixel market row is not a reading picture. Nothing may pass a size class to
 * `<ArtPlate>`, and nothing may size a picture inline.
 */
export function pictureProblems(files: Record<string, string>, css: string): string[] {
  const errors: string[] = []

  for (const [path, source] of Object.entries(files)) {
    if (path.endsWith('ArtPlate.tsx')) {
      if (!/<img[\s\S]*className=\{`art-plate art-plate-\$\{art\.kind\}`\}/.test(source)) {
        errors.push('ArtPlate.tsx no longer draws the one .art-plate frame')
      }
      if (
        /\b(?:width|height)\s*=/.test(source) ||
        /style=\{\{[^}]*(?:width|height|aspectRatio)/.test(source)
      ) {
        errors.push('ArtPlate.tsx sets its own size; the measure belongs in .art-plate')
      }
      continue
    }

    const directImages = [...source.matchAll(/<img\b[^>]*>/g)].map((match) => match[0])
    for (const tag of directImages) {
      const classes = classNames(tag)
      const isThumbnail = THUMBNAIL_CLASSES.some((name) => classes.includes(name))
      if (!isThumbnail) {
        errors.push(`${path}: a reading picture bypasses ArtPlate: ${tag.slice(0, 90)}`)
      }
      if (
        /\b(?:width|height)\s*=/.test(tag) ||
        /style=\{\{[^}]*(?:width|height|aspectRatio)/.test(tag)
      ) {
        errors.push(`${path}: a picture sets its own size inline: ${tag.slice(0, 90)}`)
      }
    }

    if (/<ArtPlate[^>]*className=/.test(source)) {
      errors.push(`${path}: ArtPlate takes no size class; it owns the frame and the measure`)
    }
    if (/<ArtPlate[^>]*style=/.test(source)) {
      errors.push(`${path}: ArtPlate takes no inline style; it owns the frame and the measure`)
    }
  }

  // A comment is prose for a person. It may sit right above a rule, and its braces or
  // words must not become part of the selector: `.art-plate` preceded by a comment was
  // read as one selector starting with `/*`, so its height escaped the table below.
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')

  for (const match of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = (match[1] ?? '').trim().replace(/\s+/g, ' ')
    const body = match[2] ?? ''
    for (const part of selector.split(',').map((entry) => entry.trim())) {
      const touchesPicture =
        part.includes('img') ||
        part.startsWith('.art-plate') ||
        THUMBNAIL_CLASSES.some((name) => part === `.${name}`)
      if (!touchesPicture) continue

      const declarations = body
        .split(';')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map((entry) => {
          const colon = entry.indexOf(':')
          return [entry.slice(0, colon).trim(), entry.slice(colon + 1).trim()] as const
        })
        .filter(([property]) => PICTURE_PROPERTY.test(property))
      if (declarations.length === 0) continue

      const allowed = PICTURE_DECLARATIONS[part]
      if (!allowed) {
        errors.push(`a new picture size bypasses ArtPlate: ${part} { ... }`)
        continue
      }
      for (const [property, value] of declarations) {
        const expected = allowed[property]
        if (expected === undefined) {
          errors.push(`picture rule ${part} sets ${property}, which is not in the size contract`)
        } else if (expected !== value) {
          errors.push(
            `picture rule ${part} sets ${property}: ${value}; the contract is ${expected}`,
          )
        }
      }
    }
  }

  return errors
}

/** Every screen has a live height at every viewport, and none is over its ceiling. */
export function budgetProblems(budgets: Budgets, live: LiveMeasurements): string[] {
  const errors: string[] = []
  if (!Array.isArray(budgets.viewports) || budgets.viewports.length === 0) {
    errors.push('ui budgets name no measured viewports')
  }
  for (const screen of SCREENS) {
    const entry = budgets.screens?.[screen]
    if (!entry) {
      errors.push(`screen ${screen} has no measured viewport budget`)
      continue
    }
    for (const width of budgets.viewports) {
      const measured = live[screen]?.[width]
      const max = entry.maxViewportHeights?.[width]
      if (typeof measured !== 'number' || measured <= 0) {
        errors.push(`screen ${screen} has no live measurement at ${width}`)
      }
      if (typeof max !== 'number' || max <= 0) {
        errors.push(`screen ${screen} has no height budget at ${width}`)
      }
      if (typeof measured === 'number' && typeof max === 'number' && measured > max + 0.001) {
        const unit = screen === 'roads' ? 'panel fit ratio' : 'viewport heights'
        errors.push(
          `screen ${screen} measured ${measured} ${unit} at ${width}; the budget is ${max}`,
        )
      }
    }
  }
  for (const screen of Object.keys(budgets.screens ?? {})) {
    if (!SCREENS.includes(screen)) errors.push(`ui budgets name unknown screen ${screen}`)
  }
  for (const screen of Object.keys(live)) {
    if (!SCREENS.includes(screen)) errors.push(`live measurement names unknown screen ${screen}`)
  }
  return errors
}

/**
 * The chart reading, read for a port the traveller has not stood in and for the one
 * they stand in. A port nobody told them about must say prices are learned by standing
 * in it, and must never name a price it never earned; the port under their feet says so
 * plainly. The reading is the "plan a run" surface, so this is the check that a told
 * figure is a tip and not the market's truth.
 */
export function cardProblems(cards: Record<string, string>): string[] {
  const errors: string[] = []
  const unvisited = cards['dest.cyprus']
  if (!unvisited) {
    errors.push('the chart reading did not render for a chosen place (dest.cyprus)')
  } else {
    if (!unvisited.includes('Cyprus')) {
      errors.push('the chart reading for dest.cyprus does not name Cyprus')
    }
    if (!unvisited.includes('learned by standing in it')) {
      errors.push(
        "the chart reading no longer says a market's prices are learned by standing in it",
      )
    }
    if (unvisited.includes('shekels there')) {
      errors.push('the chart reading names a price at a port the traveller has not stood in')
    }
  }
  const current = cards['dest.ugarit']
  if (!current) {
    errors.push(
      'the chart reading did not render for the port the traveller stands in (dest.ugarit)',
    )
  } else if (!current.includes('You are standing here')) {
    errors.push('the chart reading does not say the traveller is standing in dest.ugarit')
  }
  return errors
}

export function layoutProblems(app: string, css: string): string[] {
  const errors: string[] = []
  const flat = css.replace(/\s+/g, ' ')
  // The chart is the world. There is no page under it: the map fills the window,
  // readings open on top of it, and the four ledgers are full screens of their own.
  for (const rule of [
    '.map-world {',
    '.map-canvas {',
    '.map-hud {',
    '.map-inspector {',
    '.stage-ledger {',
    '.ledger-screen {',
    '.game-scene {',
    '.dialog-panel {',
  ]) {
    if (!flat.includes(rule)) errors.push(`missing chart-world contract: ${rule}`)
  }
  if (!app.includes('<h1 className="sr-only">Map of {here}</h1>')) {
    errors.push('the chart has no accessible place heading')
  }
  if (!app.includes("' has-reading'")) {
    errors.push('the map has no reading-margin state')
  }
  if (!app.includes('aria-label="World zoom"')) {
    errors.push('the world chart has no zoom controls')
  }
  if (!app.includes('<DedicatedScreen label="Journal">')) {
    errors.push('the Journal is not a dedicated screen')
  }
  if (app.includes('RailSheet')) {
    errors.push('the traveller ledgers are still rail sheets over the chart')
  }
  if (app.includes('The coast')) {
    errors.push('the retired coast depth is still in the chart')
  }
  const retired = [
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
  for (const page of retired) {
    if (new RegExp(`screen === '${page}'\\s*\\?\\s*<`).test(app)) {
      errors.push(`the retired ${page} page is still routed as a top-level screen`)
    }
  }
  // One building, one control: the sketch mark itself opens the reading. A second
  // list of the same places beside the chart is exactly what the world view retired.
  if (!app.includes('onVisit={(entry) => {')) {
    errors.push('the sketch mark does not open the place reading')
  }
  if (!app.includes('onHover={setHoveredMark}')) {
    errors.push('the quarter marks do not feed the chart reading on hover')
  }
  if (!app.includes('onHover={setHoveredPlace}')) {
    errors.push('the world marks do not feed the chart reading on hover')
  }
  if (app.includes('map-place-list') || app.includes('travel-direct')) {
    errors.push('places are still listed beside the chart instead of inside it')
  }
  if (app.includes('function Place()') || app.includes('<Place />')) {
    errors.push('the retired Place page is still rendered')
  }
  if (!app.includes('<Market onClose=')) {
    errors.push('the market is not a sheet inside the cockpit')
  }
  if (!app.includes('roadsOpen || travelRoute')) {
    errors.push('the chosen crossing is not read as a sheet over the chart')
  }
  if (!(app.match(/<Sketch\b/g) ?? []).length) errors.push('the map has no shared Sketch renderer')
  if (app.includes('<RegionalSketch')) errors.push('a second map renderer exists')
  if (!/\.map-journey\s*\{[^}]*inset:\s*0 0 0 var\(--rail-w\)/.test(flat)) {
    errors.push('the crossing is not offset past the traveller rail')
  }
  const navRules = [...css.matchAll(/\.game-atlas \.sidebar \.nav\s*\{([^}]*)\}/g)]
  if (!navRules.some((rule) => /flex-direction:\s*row/.test(rule[1] ?? ''))) {
    errors.push('the tablet rail navigation is still a column')
  }
  return errors
}

/**
 * The palette is one owner per surface. A surface token must be painted once and
 * only once, no artwork or UI may be filtered or blended, and the title must own a
 * solid warm band rather than a wash over the picture. This catches the shortcut the
 * old palette used: a second layer that tints a surface instead of fixing it.
 */
export function surfaceProblems(css: string): string[] {
  const errors: string[] = []
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const retired of ['.backdrop-wash', '.backdrop-grain']) {
    if (flat.includes(retired)) errors.push(`the retired overlay ${retired} is still present`)
  }
  for (const effect of ['mix-blend-mode', 'background-blend-mode']) {
    if (flat.includes(effect)) errors.push(`a ${effect} shortcut is still present`)
  }
  if (/(?:^|[;{]\s*)(?:-webkit-)?(?:backdrop-)?filter\s*:/.test(flat)) {
    errors.push('a CSS filter or backdrop-filter is still present')
  }
  if (/\b(title-menu|title-shell)::before\b/.test(flat)) {
    errors.push('the title still uses a pseudo-element as a scrim')
  }
  if (/\/\* --- (?:deep Mediterranean palette|middle ground)/.test(css)) {
    errors.push('a superseded palette block is still present')
  }
  if ((css.match(/\/\* --- palette:/g) ?? []).length !== 1) {
    errors.push('the palette must have one authoritative block')
  }

  const surfaces = [
    'title',
    'title-panel',
    'cockpit',
    'chart',
    'chart-frame',
    'stone',
    'ledger-back',
    'local-map',
    'art-frame',
  ]
  for (const surface of surfaces) {
    const pattern = new RegExp(`background(?:-color)?\\s*:\\s*var\\(--surface-${surface}\\)`, 'g')
    const owners = flat.match(pattern)?.length ?? 0
    if (owners !== 1) {
      errors.push(`surface --surface-${surface} has ${owners} owners; expected one`)
    }
  }

  const titleRule = [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
    (rule) =>
      /(?:^|,\s*)\.title-shell\s*(?:,|$)/.test((rule[1] ?? '').trim()) &&
      /background(?:-color)?\s*:\s*var\(--surface-title\)/.test(rule[2] ?? ''),
  )
  if (!titleRule) errors.push('the title has no solid --surface-title owner')

  // The local frame is inside .map-canvas; a chart-frame rule that still matches it
  // would paint the local map a second time, even though the chart token itself has one
  // declaration. The local surface must win by selector, not by a later override.
  const chartFrameMatchesLocal = [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(
    (rule) =>
      (rule[1] ?? '').includes('.map-canvas .map-frame') &&
      !(rule[1] ?? '').includes(':not(.map-frame-local)') &&
      /background(?:-color)?\s*:\s*var\(--surface-chart-frame\)/.test(rule[2] ?? ''),
  )
  if (chartFrameMatchesLocal) {
    errors.push('the chart-frame surface also paints the local map')
  }

  // A token count alone cannot see a literal second owner or a pseudo-element scrim.
  // Walk the surface selectors and require their backgrounds to be the named tokens.
  const ownedSelectors = new Set([
    '.panel',
    '.scene',
    '.art-plate',
    '.portrait',
    '.good-thumb',
    '.map-place-thumb-wrap',
    '.map-frame',
    '.sidebar',
    '.game-atlas .sidebar',
    '.game-scene .sidebar',
    '.ledger-screen',
    '.dialog-panel',
    '.title-shell',
  ])
  const splitSelector = (selector: string): string[] => {
    const parts: string[] = []
    let depth = 0
    let start = 0
    for (let index = 0; index < selector.length; index += 1) {
      const char = selector[index]
      if (char === '(') depth += 1
      else if (char === ')') depth = Math.max(0, depth - 1)
      else if (char === ',' && depth === 0) {
        parts.push(selector.slice(start, index).trim())
        start = index + 1
      }
    }
    parts.push(selector.slice(start).trim())
    return parts.filter(Boolean)
  }
  for (const rule of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = (rule[1] ?? '').trim()
    const body = rule[2] ?? ''
    for (const part of splitSelector(selector)) {
      const isMapFrame =
        /(^|[\s>])\.map-frame(?:\s|:|\.|$)/.test(part) && !part.includes('.map-frame-label')
      if (!ownedSelectors.has(part) && !isMapFrame) continue
      if (/background(?:-color|-image)?\s*:/.test(body) && !/var\(--surface-/.test(body)) {
        errors.push(`surface ${part} still has a non-token background`)
      }
      if (/::(?:before|after)\b/.test(part)) {
        errors.push(`surface ${part} uses a pseudo-element overlay`)
      }
      if (/box-shadow\s*:[^;]*\binset\b/.test(body)) {
        errors.push(`surface ${part} still has an inset shadow`)
      }
    }
  }
  return errors
}

async function uiFiles(root = 'src/ui'): Promise<Record<string, string>> {
  const files: Record<string, string> = {}
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    if (entry.isDirectory()) {
      Object.assign(files, await uiFiles(path))
      continue
    }
    if (entry.name.endsWith('.tsx')) files[path.replace(/\\/g, '/')] = await readFile(path, 'utf8')
  }
  return files
}

async function main(): Promise<void> {
  const app = readUiSource()
  const css = readUiCss()
  const budgets = JSON.parse(await readFile('content/ui-budgets.json', 'utf8')) as Budgets
  const index = await loadContent()
  const { measureUi } = await import('./ui-measure')
  // One browser and one page load cover the screens and the cards; the place is chosen
  // through the store seam, so the card check never needs a pointer.
  const { live, cards } = await measureUi(['dest.cyprus', 'dest.ugarit'])

  for (const [screen, row] of Object.entries(live)) {
    process.stdout.write(
      `ui:check live ${screen} ${budgets.viewports.map((width) => `${width} ${row[width]}`).join(' ')}` +
        '\n',
    )
  }

  const errors = [
    ...budgetProblems(budgets, live),
    ...cardProblems(cards),
    ...pictureProblems(await uiFiles(), css),
    ...surfaceProblems(css),
    ...layoutProblems(app, css),
  ]

  for (const destination of index.destinations.values()) {
    if (destination.places.length > budgets.destinationMaxPlaces) {
      errors.push(
        `${destination.id} has ${destination.places.length} places; the screen budget is ${budgets.destinationMaxPlaces}`,
      )
    }
    const routes = [...index.routes.values()].filter(
      (route) => route.from === destination.id || route.to === destination.id,
    )
    if (routes.length > budgets.destinationMaxRoutes) {
      errors.push(
        `${destination.id} has ${routes.length} roads; the screen budget is ${budgets.destinationMaxRoutes}`,
      )
    }
    if (destination.market.goods.length > budgets.marketMaxGoods) {
      errors.push(
        `${destination.id} has ${destination.market.goods.length} market rows; the measured budget is ${budgets.marketMaxGoods}`,
      )
    }
  }

  for (const error of errors) process.stdout.write(`ui:check ${error}\n`)
  process.stdout.write(
    `ui:check - ${index.destinations.size} places, ${index.routes.size} roads, ${errors.length} problems\n`,
  )
  if (errors.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-check.ts')) {
  await main()
}
