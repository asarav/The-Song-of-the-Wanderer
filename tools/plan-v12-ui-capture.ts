/**
 * Plan v12 UI evidence.
 *
 * Three real app runs — opening scene, map and journal — each at 1280 and 768.
 * Every run begins a fresh journey through the title, prologue and new-journey
 * form, then screenshots the named surface from the running app.
 *
 * Usage: `pnpm ui:capture`
 */

import { mkdir, writeFile } from 'node:fs/promises'

import { captureAppSessions, type AppCaptureRequest } from './ui-measure'

const root = 'docs/playtests/plan-v12'
const runs: readonly { kind: 'opening' | 'map' | 'journal' }[] = [
  { kind: 'opening' },
  { kind: 'map' },
  { kind: 'journal' },
]

const requests: AppCaptureRequest[] = runs.flatMap((run) =>
  ['1280', '768'].map((width) => ({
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
  const warnings = result.console.filter((entry) => entry.level === 'warning' || entry.level === 'warn').length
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
if (issues.length > 0) {
  process.stderr.write(`ui:capture FAILED - ${issues.length} issue(s)\n`)
  for (const issue of issues) process.stderr.write(`- ${issue}\n`)
  process.exitCode = 1
}
process.stdout.write(`plan-v12 UI capture - ${runs.length} runs x 2 widths; diagnostics in ${root}/ui-diagnostics.json\n`)
