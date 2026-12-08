/**
 * Roads passage evidence.
 *
 * The measure page opens the focused Byblos–Kadesh passage in its two-section state:
 * own pace first, and The cedar caravan as the resident scheduled service. This runner
 * captures that sheet at the standard and narrowest widths through the same Vite +
 * headless Chrome path as the other UI evidence.
 *
 * Usage: `pnpm roads:capture`
 */

import { recordCaptures } from './capture-index'
import { captureUiScreens, type ScreenshotRequest } from './ui-measure'

const root = 'docs/playtests/plan-v12'
const widths = [1280, 768] as const

const requests: ScreenshotRequest[] = widths.map((width) => ({
  screen: 'roads',
  width,
  path: `${root}/roads-passage-${width}.png`,
}))

const written = await captureUiScreens(requests)
for (const path of written) process.stdout.write(`${path}\n`)
const indexPath = await recordCaptures(
  requests.map((request) => ({
    file: request.path,
    claim:
      'The Byblos-Kadesh passage sheet renders the own-pace list and the cedar caravan section ' +
      'without clipping or scrolling at this width.',
    surface: 'roads',
    width: request.width,
    run: 'roads:capture',
  })),
)
process.stdout.write(
  `roads:capture - ${written.length} captures at ${widths.join('/')}; claims in ${indexPath}\n`,
)
