/**
 * A closed outline redrawn as a smooth curve through its authored points.
 *
 * Pure geometry, shared by the map view and the quarter sketch. The map audit reads the
 * view's `outline`, so a regression to the raw polygon fails the gate rather than only
 * changing a screenshot.
 */

export interface SketchPoint {
  x: number
  y: number
}

const round = (value: number): number => Math.round(value * 100) / 100

function controlsAt(
  points: SketchPoint[],
  index: number,
): {
  after: SketchPoint
  controlOne: SketchPoint
  controlTwo: SketchPoint
} {
  const at = (offset: number): SketchPoint =>
    points[(index + offset + points.length) % points.length] ?? points[0]!
  const before = at(-1)
  const point = at(0)
  const after = at(1)
  const beyond = at(2)
  return {
    after,
    controlOne: {
      x: point.x + (after.x - before.x) / 6,
      y: point.y + (after.y - before.y) / 6,
    },
    controlTwo: {
      x: after.x - (beyond.x - point.x) / 6,
      y: after.y - (beyond.y - point.y) / 6,
    },
  }
}

function cubic(
  t: number,
  point: SketchPoint,
  one: SketchPoint,
  two: SketchPoint,
  end: SketchPoint,
): SketchPoint {
  const keep = 1 - t
  return {
    x: keep ** 3 * point.x + 3 * keep ** 2 * t * one.x + 3 * keep * t ** 2 * two.x + t ** 3 * end.x,
    y: keep ** 3 * point.y + 3 * keep ** 2 * t * one.y + 3 * keep * t ** 2 * two.y + t ** 3 * end.y,
  }
}

/**
 * The same smooth outline sampled into a closed polygon. Water membership and quay
 * checks use these points, so the gate reads the shoreline the SVG actually paints.
 */
export function smoothClosedShape(points: SketchPoint[], steps = 10): SketchPoint[] {
  if (points.length < 3) return points.map((point) => ({ x: point.x, y: point.y }))
  const shape: SketchPoint[] = []
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index]
    if (!point) continue
    if (index === 0) shape.push({ x: point.x, y: point.y })
    const { after, controlOne, controlTwo } = controlsAt(points, index)
    for (let step = 1; step <= steps; step += 1) {
      shape.push(cubic(step / steps, point, controlOne, controlTwo, after))
    }
  }
  // The last sample is the first point again; the even-odd fill closes implicitly.
  shape.pop()
  return shape
}

export function smoothClosedPath(points: SketchPoint[]): string {
  if (points.length < 3) {
    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${round(point.x)} ${round(point.y)}`)
      .join(' ')
  }
  const first = points[0]
  const second = points[1]
  const last = points.at(-1)
  if (!first || !second || !last) return ''
  const parts = [`M ${round(first.x)} ${round(first.y)}`]

  for (let index = 0; index < points.length; index += 1) {
    const { after, controlOne, controlTwo } = controlsAt(points, index)
    parts.push(
      `C ${round(controlOne.x)} ${round(controlOne.y)} ${round(controlTwo.x)} ${round(controlTwo.y)} ${round(after.x)} ${round(after.y)}`,
    )
  }

  return `${parts.join(' ')} Z`
}
