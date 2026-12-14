/**
 * Run-over ending evidence.
 *
 * The measure page opens the perilous run-end card (the measured `run-over` screen): the
 * curtain, the day and purse, the threads that closed and failed, and the one way on. This
 * runner captures it at the standard and narrowest widths through the same Vite + headless
 * Chrome path as the other UI evidence, so the composition is looked at rather than inferred.
 *
 * Usage: `pnpm run-over:capture`
 */

import { recordCaptures } from './capture-index'
import { captureUiScreens, type ScreenshotRequest } from './ui-measure'

const root = 'docs/playtests/plan-v12'
const widths = [1280, 768] as const

const requests: ScreenshotRequest[] = widths.map((width) => ({
  screen: 'run-over',
  width,
  path: `${root}/run-over-${width}.png`,
}))

const written = await captureUiScreens(requests)
for (const path of written) process.stdout.write(`${path}\n`)
const indexPath = await recordCaptures(
  requests.map((request) => ({
    file: request.path,
    claim:
      'The perilous run-over card draws the curtain, the day and purse, the closed and failed ' +
      'threads and its one way on without clipping or scrolling at this width.',
    surface: 'run-over',
    width: request.width,
    run: 'run-over:capture',
  })),
)
process.stdout.write(
  `run-over:capture - ${written.length} captures at ${widths.join('/')}; claims in ${indexPath}\n`,
)
