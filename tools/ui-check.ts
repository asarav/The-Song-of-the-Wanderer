/**
 * Interface consistency.
 *
 * The screen cannot grow a second way to draw a picture, a second way to navigate a
 * port, or a list that goes past its budget as new places and roads are authored.
 *
 * The measure is structural: a single picture component, no screen-sized picture rules,
 * the sticky port heading, the collapsed roads fold, the content budgets in
 * `content/ui-budgets.json`, and one map renderer. Viewport heights are measured live in
 * this run by `ui-measure.ts`; this gate refuses a screen that grew past its ceiling.
 *
 * Usage: `pnpm ui:check`
 */

import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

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

export const SCREENS = [
  'destination',
  'market',
  'cargo',
  'map',
  'routes',
  'journey',
  'characters',
  'status',
  'factions',
  'languages',
  'journal',
  'codex',
  'settings',
  'place',
  'scene',
]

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
    width: 'auto',
    'max-width': '100%',
    'max-height': '14rem',
  },
  '.art-plate-place': { 'max-height': '9.5rem' },
  '.art-plate-portrait': { 'max-height': '14rem' },
  '.art-plate-good': { 'max-height': '12rem' },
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
      if (/\b(?:width|height)\s*=/.test(source) || /style=\{\{[^}]*(?:width|height|aspectRatio)/.test(source)) {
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
      if (/\b(?:width|height)\s*=/.test(tag) || /style=\{\{[^}]*(?:width|height|aspectRatio)/.test(tag)) {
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
        errors.push(
          `screen ${screen} measured ${measured} viewport heights at ${width}; the budget is ${max}`,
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
 * The card under the map, read for a port the traveller has not stood in and for the
 * one they stand in. A port nobody told them about must say prices are learned by
 * standing in it, and must never name a price it never earned; the port under their
 * feet says so plainly. The card is the "plan a run" surface, so this is the check
 * that a told figure is a tip and not the market's truth.
 */
export function cardProblems(cards: Record<string, string>): string[] {
  const errors: string[] = []
  const unvisited = cards['dest.cyprus']
  if (!unvisited) {
    errors.push('the map card did not render for a chosen place (dest.cyprus)')
  } else {
    if (!unvisited.includes('Cyprus')) {
      errors.push('the map card for dest.cyprus does not name Cyprus')
    }
    if (!unvisited.includes('learned by standing in it')) {
      errors.push("the map card no longer says a market's prices are learned by standing in it")
    }
    if (unvisited.includes('shekels there')) {
      errors.push('the map card names a price at a port the traveller has not stood in')
    }
  }
  const current = cards['dest.ugarit']
  if (!current) {
    errors.push('the map card did not render for the port the traveller stands in (dest.ugarit)')
  } else if (!current.includes('You are standing here')) {
    errors.push('the map card does not say the traveller is standing in dest.ugarit')
  }
  return errors
}

export function layoutProblems(app: string, css: string): string[] {
  const errors: string[] = []
  const flat = css.replace(/\s+/g, ' ')
  for (const rule of [
    '.destination-head { position: sticky;',
    '.destination-place-list { display: grid;',
    '.place-tabs {',
    '.roads-out {',
  ]) {
    if (!flat.includes(rule)) errors.push(`missing layout contract: ${rule}`)
  }
  if (!app.includes('<header className="destination-head">')) {
    errors.push('the port has no sticky heading')
  }
  if (!app.includes('<details className="roads-out">')) {
    errors.push('the roads out are not a deliberate fold')
  }
  if (!(app.match(/<Sketch\b/g) ?? []).length) errors.push('the map has no shared Sketch renderer')
  if (app.includes('<RegionalSketch')) errors.push('a second map renderer exists')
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
  const app = await readFile('src/ui/App.tsx', 'utf8')
  const css = await readFile('src/ui/theme.css', 'utf8')
  const budgets = JSON.parse(await readFile('content/ui-budgets.json', 'utf8')) as Budgets
  const index = await loadContent()
  const { measureScreens, mapCardTexts } = await import('./ui-measure')
  const live = await measureScreens()
  // The chosen place comes from the address, so the card check never needs a pointer.
  const cards = await mapCardTexts(['dest.cyprus', 'dest.ugarit'])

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
    `ui:check - ${index.destinations.size} ports, ${index.routes.size} roads, ${errors.length} problems\n`,
  )
  if (errors.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-check.ts')) {
  await main()
}
