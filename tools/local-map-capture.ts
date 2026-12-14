/**
 * Local-map evidence: all ten quarters at 1280 and 768.
 *
 * The page is `measure.html`, the same evidence page the layout checks use, put into one
 * destination by its `dest` query. The capture hides only the first-run hint that covers
 * the chart. Every shot is the settled shipped render; no map geometry is drawn here.
 *
 * `pnpm ui:capture` refreshes the same twenty images with the rest of the evidence set; the
 * targets and the claim live in `local-map-targets.ts` so the two runners agree.
 *
 * Usage: `pnpm local:capture`
 */

import { recordCaptures } from './capture-index'
import {
  LOCAL_MAP_CLAIM,
  LOCAL_MAP_DESTINATIONS,
  localMapSurface,
  localMapTargets,
} from './local-map-targets'
import { captureLocalMaps } from './ui-measure'

const targets = localMapTargets()
const written = await captureLocalMaps(targets.map((target) => target.request))
for (const path of written) process.stdout.write(`${path}\n`)
const indexPath = await recordCaptures(
  targets.map((target) => ({
    file: target.request.path,
    claim: LOCAL_MAP_CLAIM,
    surface: localMapSurface(target.slug),
    width: target.width,
    run: 'local:capture',
  })),
)
process.stdout.write(
  `local:capture - ${LOCAL_MAP_DESTINATIONS} quarters x 2 widths, ` +
    `${written.length} captures; claims in ${indexPath}\n`,
)
