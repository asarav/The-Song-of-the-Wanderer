/**
 * Map sketch label layout.
 *
 * The sketch is a 100×100 drawing with labels written in SVG units, so a long
 * name set at the middle of a place near the frame edge runs off the drawing and
 * two places close together write over each other. This module owns the rule for
 * where a label sits and how far a region label may stretch, so the renderer and
 * the preflight check agree on it.
 */

export interface MapLabelPlace {
  id: string
  name: string
  x: number
  y: number
}

export interface LocalLabelMark {
  id: string
  x: number
  y: number
}

const LOCAL_LABEL_NORTH = 45
const LOCAL_LABEL_NEAR_CENTRE = 18
const LOCAL_LABEL_CLOSE_ABOVE_Y = 20
const LOCAL_LABEL_CLOSE_ABOVE_X = 10
const LOCAL_LABEL_HIGHER_Y = 14
const LOCAL_LABEL_HIGHER_X = 16

/**
 * Which local place names must sit above their building rather than below it.
 *
 * A label below a building is the default, but a dense quarter writes one name over
 * the next. The rule is deterministic: a mark north of the middle takes the upper row
 * unless another mark is already there; a mark near the player is moved above the ring
 * unless a close northern neighbour needs the room; marks on the waterfront stay below.
 * Keeping the thresholds here lets the renderer and its test agree on the layout.
 */
export function localLabelsAbove(marks: LocalLabelMark[]): Set<string> {
  const above = new Set<string>()
  for (const mark of marks) {
    const closeAbove = marks.some(
      (other) =>
        other.id !== mark.id &&
        other.y < mark.y &&
        other.y > mark.y - LOCAL_LABEL_CLOSE_ABOVE_Y &&
        Math.abs(other.x - mark.x) < LOCAL_LABEL_CLOSE_ABOVE_X,
    )
    if (closeAbove) continue
    const nearCentre = Math.hypot(mark.x - 50, mark.y - 50) < LOCAL_LABEL_NEAR_CENTRE
    const higherNeighbour = marks.some(
      (other) =>
        other.id !== mark.id &&
        other.y < mark.y &&
        other.y > mark.y - LOCAL_LABEL_HIGHER_Y &&
        Math.abs(other.x - mark.x) < LOCAL_LABEL_HIGHER_X,
    )
    if (nearCentre || (mark.y < LOCAL_LABEL_NORTH && !higherNeighbour)) above.add(mark.id)
  }
  return above
}

export interface MapLabelBox {
  id: string
  /** Which edge of the label the place stands on. */
  anchor: 'start' | 'middle' | 'end'
  nameY: number
  kindY: number
  left: number
  right: number
  top: number
  bottom: number
}

/** One character at the name type size, plus a little air. */
const NAME_CHAR = 1.5
const NAME_SIZE = 2.6
const KIND_SIZE = 2.2
const LEADING = 3.6
/** Label rows tried in order: at the mark, then stepped down, then one row up. */
const LABEL_OFFSETS = [0, 5.4, 10.8, 16.2, 21.6, -6.4, -12, 27, 32.4, -17.4]
/** Sideways nudges keep two coastal labels off each other without moving the place. */
const LABEL_SHIFTS = [0, -10, 10, -20, 20, -30, 30]

function anchorFor(x: number): MapLabelBox['anchor'] {
  if (x >= 78) return 'end'
  if (x <= 22) return 'start'
  return 'middle'
}

function boxFor(
  place: MapLabelPlace,
  anchor: MapLabelBox['anchor'],
  nameY: number,
  dx = 0,
  scale = 1,
): Omit<MapLabelBox, 'kindY'> & { kindY: number } {
  const width = Math.max(place.name.length * NAME_CHAR * scale, 4 * scale)
  const x = place.x + dx
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  return {
    id: place.id,
    anchor,
    nameY,
    kindY: nameY + LEADING * scale,
    left,
    right: left + width,
    top: nameY - NAME_SIZE * scale,
    bottom: nameY + (LEADING + KIND_SIZE) * scale,
  }
}

/** The part of the sketch the reader can see: the crop the chart is drawn through. */
export interface MapLabelFrame {
  left: number
  top: number
  right: number
  bottom: number
}

const WHOLE_SKETCH: MapLabelFrame = { left: 0, top: 0, right: 100, bottom: 100 }

function insideFrame(
  box: { left: number; right: number; top: number; bottom: number },
  frame: MapLabelFrame,
): boolean {
  return (
    box.left >= frame.left &&
    box.right <= frame.right &&
    box.top >= frame.top &&
    box.bottom <= frame.bottom
  )
}

/**
 * Where every place name goes.
 *
 * `strict` drops a name that cannot be placed clear of the names already set, instead of
 * writing it over them. The world chart asks for that when it is zoomed out: a cluster of
 * ports at one size on screen is unreadable, and a name that is not there reads better
 * than two names on top of each other. The quarter map never asks for it.
 *
 * `frame` is the crop the reader is looking through. A name that cannot be set whole
 * inside it is left out rather than drawn half past the edge of the chart: the mark keeps
 * the name as its hover text, and panning to it brings the name back.
 */
export function placeLabelLayout(
  places: MapLabelPlace[],
  options: {
    strict?: boolean
    frame?: MapLabelFrame
    /** Boxes already written on the chart, such as the name of the place you stand in. */
    taken?: { left: number; right: number; top: number; bottom: number }[]
    /**
     * The type size in chart units. The chart writes names at one size on screen, so at
     * 1000% a line of type is a tenth of a chart unit tall: the box, the leading and the
     * gap between the mark and its name must shrink by the same factor, or the name drifts
     * off its own mark as the reader zooms in.
     */
    scale?: number
  } = {},
): Map<string, MapLabelBox> {
  const scale = options.scale ?? 1
  const frame = options.frame ?? WHOLE_SKETCH
  const layout = new Map<string, MapLabelBox>()
  const occupied: { left: number; right: number; top: number; bottom: number }[] = [
    ...(options.taken ?? []),
  ]
  for (const place of places) {
    let chosen: MapLabelBox | null = null
    let inFrame: MapLabelBox | null = null
    scan: for (const offset of LABEL_OFFSETS) {
      for (const shift of LABEL_SHIFTS) {
        const dx = shift * scale
        const x = place.x + dx
        const candidate = boxFor(
          place,
          anchorFor(x),
          place.y + 7 * scale + offset * scale,
          dx,
          scale,
        )
        if (!insideFrame(candidate, frame)) continue
        inFrame ??= candidate
        const clear = occupied.every(
          (box) =>
            !(
              candidate.left < box.right &&
              box.left < candidate.right &&
              candidate.top < box.bottom &&
              box.top < candidate.bottom
            ),
        )
        if (clear) {
          chosen = candidate
          break scan
        }
      }
    }
    // No row and no nudge sets this name whole inside the crop. In the coarse reading a
    // name may not overlap another either, and a name half past the edge is no name at
    // all, so both cases leave it out.
    if (!chosen && (!inFrame || options.strict)) continue
    const placed =
      chosen ??
      inFrame ??
      boxFor(place, anchorFor(place.x), place.y + (7 + LABEL_OFFSETS.at(-1)!) * scale, 0, scale)
    layout.set(place.id, placed)
    occupied.push(placed)
  }
  return layout
}

export interface LandmarkLabelPlace {
  id: string
  name: string
  x: number
  y: number
  /** How far the mark itself reaches, in sketch units. */
  radius: number
}

/** One name at the chart's landmark type size, in sketch units. */
const LANDMARK_CHAR = 0.62
const LANDMARK_SIZE = 1.3
/** Rows a landmark name may take, in its own type sizes: below the mark, then above. */
const LANDMARK_ROWS = [0, 2.6, -2.6, 5.2, -5.2, 7.8, -7.8, 10.4, -10.4]

/**
 * Where a landmark's name goes, if it can go anywhere.
 *
 * The chart draws every mark at one size on screen, so a cluster of wild places around
 * one port writes several names over each other. Each name is placed against the boxes
 * the place names already hold and the landmark names placed before it; a name with no
 * room is left out, and the mark keeps it as its hover text. Deterministic: same marks,
 * same layout.
 */
export function landmarkLabelLayout(
  places: MapLabelPlace[],
  landmarks: LandmarkLabelPlace[],
  labelScale = 1,
  frame: MapLabelFrame = WHOLE_SKETCH,
): Map<string, { x: number; y: number }> {
  const taken = [...placeLabelLayout(places, { frame }).values()].map((box) => ({
    left: box.left,
    right: box.right,
    top: box.top,
    bottom: box.bottom,
  }))
  const size = LANDMARK_SIZE * labelScale
  const layout = new Map<string, { x: number; y: number }>()
  for (const mark of landmarks) {
    const width = Math.max(mark.name.length * LANDMARK_CHAR * size, size * 3)
    for (const row of LANDMARK_ROWS) {
      const y = mark.y + mark.radius + size + row * size
      const box = {
        left: mark.x - width / 2,
        right: mark.x + width / 2,
        top: y - size,
        bottom: y + size * 0.25,
      }
      if (!insideFrame(box, frame)) continue
      const clear = taken.every(
        (other) =>
          !(
            box.left < other.right &&
            other.left < box.right &&
            box.top < other.bottom &&
            other.top < box.bottom
          ),
      )
      if (!clear) continue
      taken.push(box)
      layout.set(mark.id, { x: mark.x, y })
      break
    }
  }
  return layout
}

/**
 * Region names are written across the shape they name; a long name over a small
 * region would spill past its coast. Shorten the type until it fits.
 */
export function regionLabelSize(text: string, radius: number): number {
  const base = 3.4
  const fit = Math.max(1.5, radius * 1.9)
  const width = text.length * base * 0.56
  if (width <= fit) return base
  return Math.max(1.6, base * (fit / width))
}

/** Every label box stays on the drawing and no two boxes overlap. */
export function labelProblems(places: MapLabelPlace[]): string[] {
  const layout = placeLabelLayout(places)
  const problems: string[] = []
  for (const box of layout.values()) {
    if (box.left < 0 || box.right > 100 || box.top < 0 || box.bottom > 100) {
      problems.push(`${box.id}: label runs off the sketch`)
    }
  }
  const boxes = [...layout.values()]
  for (const [first, a] of boxes.entries()) {
    for (const b of boxes.slice(first + 1)) {
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
        problems.push(`${a.id}: label under ${b.id}`)
      }
    }
  }
  return problems
}
