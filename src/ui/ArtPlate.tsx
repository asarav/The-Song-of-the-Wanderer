/**
 * One component for every exploratory picture shown at reading size.
 *
 * The frame and the measure live in `theme.css` under `.art-plate`, keyed by the
 * picture's kind, so no screen, passage or future location can set an ad hoc picture
 * size. Thumbnails (portraits, goods, map marks) keep their own compact rules.
 *
 * The plate is loaded eagerly. A lazy plate has no height until its file arrives, and
 * an image of no height is out of view, so the browser never fetches it and the screen
 * shows nothing (G34, 2026-12-13). One plate is on screen at a time; there is nothing
 * to defer.
 */

import type { ArtAsset } from './art'

export function ArtPlate({ art }: { art: ArtAsset }) {
  return (
    <img
      className={`art-plate art-plate-${art.kind}`}
      src={art.src}
      alt={art.alt}
      loading="eager"
      decoding="async"
    />
  )
}
