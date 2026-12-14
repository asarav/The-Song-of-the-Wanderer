/**
 * Authored decorative ground for the quarter sketch.
 *
 * Kept apart from the React surface so the map audit can read the data without pulling
 * the UI. Every field is a closed cubic path: ground that no one surveyed should not
 * regress to a hard-edged quadrilateral.
 *
 * The bank below is the palette a town's ground is drawn from; `localGround` picks from
 * it with the destination's own name, so every town has its own fields, sheds and tower
 * ring instead of one shared backdrop with a different waterline.
 */

export interface LocalFieldView {
  d: string
  tone: 'a' | 'b' | 'c'
}

/*
 * Cultivated ground outside a wall is strips, not patches: a field beside a Bronze Age town
 * is a long plot turned by an ox and bounded by a low bank, drawn as a narrow band along the
 * slope. Rounded blobs read as parks or bogs, which is what the earlier bank looked like.
 */
export const LOCAL_FIELDS: readonly LocalFieldView[] = [
  { d: 'M -10 8 C 8 5 24 7 30 11 C 31 13 24 15 8 16 C -6 17 -14 12 -10 8 Z', tone: 'a' },
  { d: 'M 126 4 C 140 2 152 5 156 10 C 157 13 148 15 136 13 C 124 12 120 7 126 4 Z', tone: 'b' },
  { d: 'M -12 30 C 6 27 20 30 24 35 C 25 38 16 40 2 38 C -10 37 -16 34 -12 30 Z', tone: 'b' },
  {
    d: 'M 128 26 C 142 24 154 27 157 32 C 158 35 149 37 138 35 C 127 33 123 29 128 26 Z',
    tone: 'a',
  },
  { d: 'M -8 52 C 8 49 22 52 26 57 C 27 60 18 62 4 60 C -8 58 -13 56 -8 52 Z', tone: 'c' },
  {
    d: 'M 130 48 C 143 46 154 49 157 54 C 158 57 149 59 138 57 C 128 55 125 51 130 48 Z',
    tone: 'c',
  },
  /* Ground inland of the core: a terrace above the town, and an orchard on the slope. */
  { d: 'M 34 -8 C 50 -11 64 -8 68 -3 C 69 0 58 2 44 1 C 32 0 28 -5 34 -8 Z', tone: 'b' },
  {
    d: 'M 80 104 C 94 101 108 103 112 108 C 113 111 102 113 90 111 C 80 110 76 106 80 104 Z',
    tone: 'a',
  },
  { d: 'M 10 88 C 24 85 36 87 39 92 C 40 95 30 97 18 95 C 8 94 5 90 10 88 Z', tone: 'c' },
]

/** Unnamed town blocks. Architecture, so these stay rectilinear; they are rounded and
 * rotated only to avoid a grid of identical sheds. */
export const LOCAL_BLOCKS: readonly (readonly [number, number, number, number, number])[] = [
  [8, 12, 8, 4, 0],
  [18, 18, 5, 8, 0],
  [132, 13, 7, 6, 0],
  [140, 27, 8, 4, 0],
  [6, 48, 6, 9, 0],
  [13, 58, 5, 5, 0],
  [134, 58, 7, 5, 0],
  [141, 69, 6, 8, 0],
  [16, 78, 8, 5, 0],
  [24, 84, 5, 6, 0],
  [124, 89, 9, 5, 0],
  [114, 94, 6, 4, 0],
  [4, 22, 5, 5, 0],
  [146, 44, 5, 7, 0],
  [58, 92, 8, 4, 0],
  [77, 95, 6, 4, 0],
  /* A larger bank: a town outside the wall keeps sheds, kilns and yards of its own. */
  [2, 33, 7, 5, 0],
  [11, 40, 4, 6, 0],
  [26, 6, 6, 5, 0],
  [33, 8, 4, 4, 0],
  [120, 6, 5, 6, 0],
  [128, 22, 6, 4, 0],
  [147, 12, 4, 6, 0],
  [3, 72, 5, 7, 0],
  [12, 86, 6, 4, 0],
  [27, 88, 4, 5, 0],
  [120, 84, 5, 6, 0],
  [136, 78, 4, 4, 0],
  [147, 62, 4, 5, 0],
  [66, 94, 5, 3, 0],
  [84, 92, 4, 5, 0],
  [48, 96, 6, 3, 0],
  [90, 4, 5, 4, 0],
  [104, 8, 4, 5, 0],
]

export const LOCAL_TREES: readonly (readonly [number, number])[] = [
  [14, 27],
  [21, 32],
  [27, 11],
  [129, 20],
  [137, 18],
  [145, 36],
  [10, 63],
  [15, 73],
  [133, 78],
  [142, 82],
  [120, 94],
  [31, 89],
  [8, 8],
  [23, 24],
  [122, 30],
  [148, 52],
  [4, 90],
  [38, 94],
  [112, 88],
  [96, 10],
  [58, 6],
  [70, 98],
]

export const LOCAL_WALL_TOWERS: readonly (readonly [number, number])[] = [
  [15, 55],
  [19, 29],
  [35, 11],
  [63, 6],
  [87, 14],
  [99, 34],
  [97, 60],
  [84, 82],
  [57, 91],
  [31, 83],
]

/** A closed line through plan points, the shape a wall is drawn as. */
export function closedPath(points: readonly { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  const [first, ...rest] = points
  if (!first) return ''
  return `M ${first.x} ${first.y} ${rest.map((point) => `L ${point.x} ${point.y}`).join(' ')} Z`
}

/** An open line through plan points: a street, a mole, a quay. */
export function openPath(points: readonly { x: number; y: number }[]): string {
  const [first, ...rest] = points
  if (!first) return ''
  return `M ${first.x} ${first.y} ${rest.map((point) => `L ${point.x} ${point.y}`).join(' ')}`
}

/**
 * Towers spaced evenly along an authored wall, at its own corners and midpoints.
 * A wall with six points gets its towers on those six, not on a circle chosen by a hash.
 */
export function wallTowers(
  points: readonly { x: number; y: number }[],
  count: number,
): (readonly [number, number])[] {
  if (points.length < 2) return []
  const segments: {
    from: { x: number; y: number }
    to: { x: number; y: number }
    length: number
  }[] = []
  let total = 0
  for (let index = 0; index < points.length; index += 1) {
    const from = points[index]
    const to = points[(index + 1) % points.length]
    if (!from || !to) continue
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    segments.push({ from, to, length })
    total += length
  }
  if (total === 0) return []
  const towers: (readonly [number, number])[] = []
  const wanted = Math.max(4, Math.min(20, count))
  for (let step = 0; step < wanted; step += 1) {
    let left = (step / wanted) * total
    for (const segment of segments) {
      if (left <= segment.length) {
        const share = segment.length === 0 ? 0 : left / segment.length
        towers.push([
          Math.round((segment.from.x + (segment.to.x - segment.from.x) * share) * 10) / 10,
          Math.round((segment.from.y + (segment.to.y - segment.from.y) * share) * 10) / 10,
        ])
        break
      }
      left -= segment.length
    }
  }
  return towers
}

/**
 * A gate in the town wall, with the bearing of the wall it is cut through.
 *
 * A Bronze Age wall is a rampart of packed earth and stone, not a curtain with an even
 * chain of towers: what a town shows on its outline is its gates, where the roads leave.
 */
export interface LocalGate {
  x: number
  y: number
  /** Degrees, so a gate bastion can be drawn square to the wall it pierces. */
  angle: number
}

/** The point of a segment nearest `at`, and the bearing of that segment. */
function nearestOnWall(
  at: { x: number; y: number },
  wall: readonly { x: number; y: number }[],
): { x: number; y: number; angle: number; distance: number } | null {
  let best: { x: number; y: number; angle: number; distance: number } | null = null
  for (let index = 0; index < wall.length; index += 1) {
    const from = wall[index]
    const to = wall[(index + 1) % wall.length]
    if (!from || !to) continue
    const dx = to.x - from.x
    const dy = to.y - from.y
    const length = Math.hypot(dx, dy)
    if (length === 0) continue
    const t = Math.max(
      0,
      Math.min(1, ((at.x - from.x) * dx + (at.y - from.y) * dy) / (length * length)),
    )
    const x = from.x + dx * t
    const y = from.y + dy * t
    const distance = Math.hypot(at.x - x, at.y - y)
    if (!best || distance < best.distance) {
      best = { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI, distance }
    }
  }
  return best
}

/**
 * Where the town's gates stand: where each authored street leaves the wall, and where a
 * mole or a ford meets the shore. Nothing is spaced along the circuit for decoration; a
 * gate with no road through it would be a shape borrowed from a castle.
 */
export function wallGates(
  wall: readonly { x: number; y: number }[],
  streets: readonly (readonly { x: number; y: number }[])[] = [],
  approaches: readonly { x: number; y: number }[] = [],
): LocalGate[] {
  const gates: LocalGate[] = []
  const near = (point: { x: number; y: number }): void => {
    const hit = nearestOnWall(point, wall)
    if (!hit) return
    if (gates.some((gate) => Math.hypot(gate.x - hit.x, gate.y - hit.y) < 7)) return
    gates.push({
      x: Math.round(hit.x * 10) / 10,
      y: Math.round(hit.y * 10) / 10,
      angle: Math.round(hit.angle * 10) / 10,
    })
  }
  for (const street of streets) {
    const end = street[street.length - 1]
    if (end) near(end)
  }
  for (const point of approaches) near(point)
  // A circuit needs a gate at each road, not a chain of them: four is a town's worth.
  return gates.slice(0, 4)
}

/**
 * Is a point inside the authored wall? The same even-odd rule the sketch fills with.
 * Used to stop a lane at the wall it passes through instead of running it out into the
 * country as if the whole quarter were paved.
 */
export function insideWall(
  wall: readonly { x: number; y: number }[],
  point: { x: number; y: number },
): boolean {
  let inside = false
  for (let index = 0, previous = wall.length - 1; index < wall.length; previous = index++) {
    const a = wall[previous]
    const b = wall[index]
    if (!a || !b) continue
    const crosses = a.y > point.y !== b.y > point.y
    if (crosses && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

export interface LocalGround {
  /** Whole country group turned to face the other way, so two towns never share a view. */
  mirrored: boolean
  fields: readonly LocalFieldView[]
  blocks: readonly (readonly [number, number, number, number, number])[]
  trees: readonly (readonly [number, number])[]
  towers: readonly (readonly [number, number])[]
}

/** A small stable hash of a name, so a town's ground is the same on every visit. */
function seedOf(key: string): number {
  let hash = 2_166_136_261
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16_777_619)
  }
  return hash >>> 0
}

/** The next number in a small, seeded sequence. */
function stepper(seed: number): () => number {
  let value = seed || 1
  return () => {
    value = (Math.imul(value, 48_271) + 1) >>> 0
    return value / 4_294_967_296
  }
}

/** Take `count` entries from a bank, spread across it rather than from its front. */
function sample<T>(bank: readonly T[], count: number, next: () => number): T[] {
  const picked: T[] = []
  const used = new Set<number>()
  const wanted = Math.min(count, bank.length)
  while (picked.length < wanted) {
    const index = Math.floor(next() * bank.length) % bank.length
    if (used.has(index) && used.size < bank.length) continue
    used.add(index)
    const entry = bank[index]
    if (entry) picked.push(entry)
  }
  return picked
}

/**
 * The ground a town is drawn on.
 *
 * The wall ring is the town's own: towers sit on an ellipse whose long side faces the
 * water, its size follows how many quarters the town has, and the jitter comes from the
 * town's name. The country — fields, sheds and trees — is a seeded sample of the authored
 * bank, mirrored for half the towns. Nothing here is random at run time: the same name
 * gives the same town on every visit and in every save.
 */
export function localGround(key: string, quarters = 4, kind = 'town'): LocalGround {
  const seed = seedOf(key)
  const next = stepper(seed)
  const mirrored = (seed & 1) === 1
  const town = Math.max(2, quarters)
  const city = kind === 'city'
  const port = kind === 'port'
  const towers: (readonly [number, number])[] = []

  const ring = (count: number, rx: number, ry: number, spin: number): void => {
    for (let step = 0; step < count; step += 1) {
      const angle = (step / count) * Math.PI * 2 + spin
      const wobble = 0.92 + ((seed >> step) % 9) / 60
      towers.push([
        Math.round((75 + Math.cos(angle) * rx * wobble) * 10) / 10,
        Math.round((50 + Math.sin(angle) * ry * wobble) * 10) / 10,
      ])
    }
  }

  // The outer wall follows the size of the town; a city adds the citadel's own ring inside
  // it, which is what makes a palace town read as one at a glance.
  ring(Math.min(16, 6 + town * 2), 40 + (town % 4) * 2.5, 31 + (town % 3) * 2.4, (seed % 13) / 13)
  if (city) ring(5, 17, 13, (seed % 7) / 7)

  return {
    mirrored,
    fields: sample(LOCAL_FIELDS, 4 + (town % 3), next),
    // A harbor town keeps more sheds than a hill town of the same size, and a palace city
    // more yards; the count is what carries grandeur, the sample is what carries character.
    blocks: sample(LOCAL_BLOCKS, 9 + town * 2 + (port ? 4 : 0) + (city ? 2 : 0), next),
    trees: sample(LOCAL_TREES, 7 + town, next),
    towers,
  }
}
