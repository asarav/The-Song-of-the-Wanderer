/**
 * Plan v12 UI evidence.
 *
 * Three real app runs — opening scene, map and journal — each at 1280 and 768.
 * Every run begins a fresh journey through the title, prologue and new-journey
 * form, then screenshots the named surface from the running app.
 *
 * The measure page's remaining screens (the crossing, scene, people, cargo and settings
 * sheets) are captured in the same run, so one command refreshes the whole evidence set
 * and records every claim in `docs/playtests/plan-v12/capture-index.json`.
 *
 * Usage: `pnpm ui:capture`
 */

import { mkdir, writeFile } from 'node:fs/promises'

import { recordCaptures, type CaptureClaim } from './capture-index'
import {
  captureAppSessions,
  captureUiScreens,
  type AppCaptureRequest,
  type ScreenshotRequest,
} from './ui-measure'

const root = 'docs/playtests/plan-v12'
const runs: readonly { kind: 'opening' | 'map' | 'journal' }[] = [
  { kind: 'opening' },
  { kind: 'map' },
  { kind: 'journal' },
]
const widths = ['1280', '768'] as const
const measureScreens = ['crossing', 'scene', 'characters', 'cargo', 'settings'] as const

const claims: Record<string, string> = {
  opening:
    'A fresh journey from the title reaches the opening scene; the scene-exit card is closed and the console, network and page overflow are clean.',
  map: 'The map cockpit renders the quarter chart, HUD and sheet tabs from the shipped map data, with a clean console, network and page overflow.',
  journal:
    'The journal sheet renders its index and reading pane, with a clean console, network and page overflow.',
  crossing: 'The crossing sheet renders its plan, chart and day choice.',
  scene: 'The scene interlude renders its art, story beats and continue control.',
  characters: 'The people sheet renders the roster and the character reading pane.',
  cargo: 'The cargo sheet renders the hold, weights and price hints.',
  settings: 'The settings sheet renders its rows and controls.',
}

const requests: AppCaptureRequest[] = runs.flatMap((run) =>
  widths.map((width) => ({
    kind: run.kind,
    width: Number(width),
    path: `${root}/live-${run.kind}-${width}.png`,
  })),
)

const results = await captureAppSessions(requests)
await mkdir(root, { recursive: true })
await writeFile(
  `${root}/ui-diagnostics.json`,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), runs: results }, null, 2)}\n`,
)
for (const result of results) {
  const errors = result.console.filter((entry) => entry.level === 'error').length
  const warnings = result.console.filter(
    (entry) => entry.level === 'warning' || entry.level === 'warn',
  ).length
  process.stdout.write(
    `${result.path} - console ${result.console.length} (${errors} error, ${warnings} warning), network ${result.network.length}, overflow ${result.layout.horizontalOverflow ? 'x' : 'no'}/${result.layout.verticalOverflow ? 'y' : 'no'}\n`,
  )
}
const issues = results.flatMap((result) => [
  ...result.console
    .filter(
      (entry) =>
        entry.source === 'exception' ||
        entry.level === 'error' ||
        entry.level === 'warning' ||
        entry.level === 'warn',
    )
    .map((entry) => `${result.path}: ${entry.source} ${entry.level}: ${entry.text}`),
  ...result.network.map(
    (entry) => `${result.path}: network ${entry.url} ${entry.status ?? entry.error ?? 'failed'}`,
  ),
  ...(result.layout.horizontalOverflow || result.layout.verticalOverflow
    ? [`${result.path}: page overflow`]
    : []),
  ...(result.layout.sceneExitOpen ? [`${result.path}: scene-exit card still open`] : []),
])

const screenRequests: ScreenshotRequest[] = measureScreens.flatMap((screen) =>
  widths.map((width) => ({
    screen,
    width: Number(width),
    path: `${root}/live-${screen}-${width}.png`,
  })),
)
const screenPaths = await captureUiScreens(screenRequests)

const entries: CaptureClaim[] = [
  ...results.map((result) => {
    const kind = result.path.includes('-opening-')
      ? 'opening'
      : result.path.includes('-journal-')
        ? 'journal'
        : 'map'
    return {
      file: result.path,
      claim: claims[kind] ?? `The ${kind} surface renders.`,
      surface: kind === 'opening' ? 'scene (opening)' : kind,
      width: Number(result.width),
      run: 'ui:capture',
    }
  }),
  ...screenPaths.map((path) => {
    const surface = path.slice(path.lastIndexOf('live-') + 5, path.lastIndexOf('-'))
    return {
      file: path,
      claim: claims[surface] ?? `The ${surface} surface renders.`,
      surface,
      width: Number(path.slice(path.lastIndexOf('-') + 1, path.lastIndexOf('.'))),
      run: 'ui:capture',
    }
  }),
]
const indexPath = await recordCaptures(entries)

if (issues.length > 0) {
  process.stderr.write(`ui:capture FAILED - ${issues.length} issue(s)\n`)
  for (const issue of issues) process.stderr.write(`- ${issue}\n`)
  process.exitCode = 1
}
process.stdout.write(
  `plan-v12 UI capture - ${runs.length} app runs + ${measureScreens.length} measure screens x 2 widths; ` +
    `diagnostics in ${root}/ui-diagnostics.json; claims in ${indexPath}\n`,
)
