import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The UI is split by surface, so a structural check must read the surface that owns the
 * rule, not one shell file. Tests and audits use this one list instead of guessing which
 * module a heading, a class or a contract moved to.
 */
const SOURCE_FILES = [
  'App.tsx',
  'TitleScreens.tsx',
  'ComfortControls.tsx',
  'Shell.tsx',
  'SceneScreen.tsx',
  'MapSketch.tsx',
  'PlaceCard.tsx',
  'MapScreen.tsx',
  'MarketScreen.tsx',
  'RoadsScreen.tsx',
  'PeopleScreen.tsx',
  'CargoScreen.tsx',
  'SettingsScreen.tsx',
  'JournalScreen.tsx',
] as const

const STYLE_FILES = [
  'theme.css',
  'shell.css',
  'title.css',
  'map.css',
  'scene.css',
  'market.css',
  'roads.css',
  'people.css',
  'cargo.css',
  'settings.css',
  'comfort.css',
  'ground.css',
  'journal.css',
] as const

const ui = (name: string): string => join(process.cwd(), 'src', 'ui', name)

export function readUiSource(): string {
  return SOURCE_FILES.map((name) => readFileSync(ui(name), 'utf8')).join('\n')
}

export function readUiCss(): string {
  return STYLE_FILES.map((name) => readFileSync(ui(name), 'utf8')).join('\n')
}
