/**
 * Local-map evidence: all ten quarters at 1280 and 768.
 *
 * The page is `measure.html`, the same evidence page the layout checks use, put into one
 * destination by its `dest` query. The capture hides only the first-run hint that covers
 * the chart. Every shot is the settled shipped render; no map geometry is drawn here.
 *
 * Usage: `pnpm local:capture`
 */

import { recordCaptures } from './capture-index'
import { captureLocalMaps, type LocalMapCaptureRequest } from './ui-measure'

const destinations = [
  ['ugarit', 'dest.ugarit'],
  ['byblos', 'dest.byblos'],
  ['cyprus', 'dest.cyprus'],
  ['emar', 'dest.emar'],
  ['kadesh', 'dest.kadesh'],
  ['hattusa', 'dest.hattusa'],
  ['knossos', 'dest.knossos'],
  ['mycena', 'dest.mycena'],
  ['pylos', 'dest.pylos'],
  ['rhodes', 'dest.rhodes'],
] as const

const widths = [1280, 768] as const
const root = 'docs/playtests/plan-v12'

const requests: LocalMapCaptureRequest[] = destinations.flatMap(([slug, destination]) =>
  widths.map((width) => ({
    destination,
    width,
    path: `${root}/local-${slug}-${width}.png`,
  })),
)

const written = await captureLocalMaps(requests)
for (const path of written) process.stdout.write(`${path}\n`)
const indexPath = await recordCaptures(
  requests.map((request) => ({
    file: request.path,
    claim:
      'The quarter chart, its numbered marks, labels and legend render from the shipped map ' +
      'data at this width.',
    surface: `local map (${request.path.slice(request.path.lastIndexOf('/local-') + 7, request.path.lastIndexOf('-'))})`,
    width: request.width,
    run: 'local:capture',
  })),
)
process.stdout.write(
  `local:capture - ${destinations.length} quarters x ${widths.length} widths, ` +
    `${written.length} captures; claims in ${indexPath}\n`,
)
