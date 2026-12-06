/**
 * One component for every exploratory picture shown at reading size.
 *
 * The frame and the measure live in `theme.css` under `.art-plate`, keyed by the
 * picture's kind, so no screen, passage or future location can set an ad hoc picture
 * size. Thumbnails (portraits, goods, map marks) keep their own compact rules.
 */

import type { ArtAsset } from './art'

export function ArtPlate({ art }: { art: ArtAsset }) {
  return (
    <img
      className={`art-plate art-plate-${art.kind}`}
      src={art.src}
      alt={art.alt}
      loading="lazy"
      decoding="async"
    />
  )
}
