/**
 * Screen-space hit resolution for the world chart.
 *
 * SVG marks keep their drawn size while the chart zooms, so a mark can be only 16 px
 * wide on screen. The chart accepts a pointer within a 24 × 24 CSS px box around the
 * nearest selectable mark, and chooses by distance rather than painting order. Past
 * that box the open chart keeps the click.
 */
export const MARK_HIT_PX = 24

export interface ScreenMark {
  x: number
  y: number
}

export function nearestMarkHit<T extends ScreenMark>(
  pointer: ScreenMark,
  marks: readonly T[],
  hitSizePx = MARK_HIT_PX,
): T | null {
  const half = hitSizePx / 2
  let best: T | null = null
  let bestDistance = Number.POSITIVE_INFINITY

  for (const mark of marks) {
    const dx = mark.x - pointer.x
    const dy = mark.y - pointer.y
    if (Math.abs(dx) > half || Math.abs(dy) > half) continue
    const distance = dx * dx + dy * dy
    if (distance < bestDistance) {
      best = mark
      bestDistance = distance
    }
  }

  return best
}
