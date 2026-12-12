/**
 * The ten quarters and the two widths their evidence is taken at.
 *
 * Two runners refresh the same twenty images: `local:capture` for the map pass, and
 * `ui:capture`, which refreshes the whole evidence set. The list, the claim and the surface
 * label live here once, so the two runners cannot drift apart and the index cannot end up
 * with two wordings for one picture.
 */

import type { LocalMapCaptureRequest } from './ui-measure'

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

const root = 'docs/playtests/plan-v12'

/** What every quarter image proves, in one sentence. */
export const LOCAL_MAP_CLAIM =
  'The quarter chart, its numbered marks, labels and legend render from the shipped map ' +
  'data at this width.'

export interface LocalMapTarget {
  slug: string
  width: number
  request: LocalMapCaptureRequest
}

export function localMapTargets(widths: readonly number[] = [1280, 768]): LocalMapTarget[] {
  return destinations.flatMap(([slug, destination]) =>
    widths.map((width) => ({
      slug,
      width,
      request: { destination, width, path: `${root}/local-${slug}-${width}.png` },
    })),
  )
}

export function localMapSurface(slug: string): string {
  return `local map (${slug})`
}

export const LOCAL_MAP_DESTINATIONS = destinations.length
