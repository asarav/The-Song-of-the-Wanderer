/**
 * Geometry predicates for the quarter map audit.
 *
 * Kept out of the gate script so the broken fixtures can exercise the same predicates the
 * gate runs. A footprint is the rectangle the sketch draws; a shoreline is the authored
 * open edge above the frame; a field is a decorative ground outline.
 */

import { inLocalWater, type LocalWaterView } from '../src/engine/views/map'

export interface SketchPoint {
  x: number
  y: number
}

export interface Footprint {
  x: number
  y: number
  width: number
  height: number
}

/** Corners, edge midpoints and centre: enough to see whether a footprint meets water. */
export function footprintPoints(building: Footprint): SketchPoint[] {
  const left = building.x - building.width / 2
  const right = building.x + building.width / 2
  const top = building.y - building.height / 2
  const bottom = building.y + building.height / 2
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
    { x: building.x, y: top },
    { x: right, y: building.y },
    { x: building.x, y: bottom },
    { x: left, y: building.y },
    { x: building.x, y: building.y },
  ]
}

export function footprintTouchesWater(
  building: Footprint,
  water: LocalWaterView,
  offsetX = 25,
): boolean {
  return footprintPoints(building).some((point) =>
    inLocalWater(water, { x: point.x + offsetX, y: point.y }),
  )
}

/** Interior angle at b, in degrees: 180 is straight, 90 is a square corner. */
export function angleAt(a: SketchPoint, b: SketchPoint, c: SketchPoint): number {
  const ax = a.x - b.x
  const ay = a.y - b.y
  const cx = c.x - b.x
  const cy = c.y - b.y
  const al = Math.hypot(ax, ay)
  const cl = Math.hypot(cx, cy)
  if (al === 0 || cl === 0) return 180
  const cosine = Math.max(-1, Math.min(1, (ax * cx + ay * cy) / (al * cl)))
  return (Math.acos(cosine) * 180) / Math.PI
}

/** The authored shoreline: no bottom edge, which is the map frame rather than ground. */
export function shorelineOf(shape: readonly SketchPoint[]): SketchPoint[] {
  return shape.filter((point) => point.y < 99.999)
}

/** Problems with one quarter's authored shoreline and its rendered smooth path. */
export function shorelineProblems(id: string, water: LocalWaterView): string[] {
  const problems: string[] = []
  const shoreline = shorelineOf(water.shape)
  if (shoreline.length < 4) {
    problems.push(`${id} has a hard-cornered shoreline: only ${shoreline.length} authored points`)
  }
  let sharpest = 0
  let longest = 0
  for (let index = 0; index < shoreline.length - 1; index += 1) {
    const a = shoreline[index]
    const b = shoreline[index + 1]
    if (!a || !b) continue
    longest = Math.max(longest, Math.hypot(b.x - a.x, b.y - a.y))
  }
  for (let index = 1; index < shoreline.length - 1; index += 1) {
    const before = shoreline[index - 1]
    const point = shoreline[index]
    const after = shoreline[index + 1]
    if (!before || !point || !after) continue
    sharpest = Math.max(sharpest, 180 - angleAt(before, point, after))
  }
  if (longest > 30) {
    problems.push(`${id} has a hard-cornered shoreline: a ${longest.toFixed(1)}-unit straight run`)
  }
  if (sharpest > 60) {
    problems.push(`${id} has a hard-cornered shoreline: a ${sharpest.toFixed(0)}-degree turn`)
  }
  if (sharpest < 4) {
    problems.push(`${id} has an unshaped shoreline with no authored bend`)
  }
  if (!water.outline.includes('C') || water.outline.includes('L')) {
    problems.push(`${id} does not render its shoreline as a smooth curve`)
  }
  return problems
}

/** A field is ground, not architecture: it must be a closed cubic path, not a box. */
export function fieldProblems(fields: readonly { d: string }[]): string[] {
  return fields.flatMap((field) => {
    const commands: string[] = field.d.match(/[A-Za-z]/g) ?? []
    if (!commands.includes('C')) return ['a local field has a hard-cornered outline']
    if (!commands.includes('Z')) return ['a local field is not closed']
    if (commands.some((command) => !['M', 'C', 'Z'].includes(command))) {
      return ['a local field has a straight edge']
    }
    return []
  })
}
