/**
 * Art ownership audit.
 *
 * The shipped plates set the palette. This gate derives a band for each scene type
 * from the plates currently in `public/art`, pins the image and mapping digests, and
 * then fails any plate or candidate that falls outside the accepted hue, chroma,
 * value and warm/cool structure. It also quarantines the four repaint candidates and
 * their documented content defects outside the shipped art path.
 *
 * Usage:
 *   pnpm art:ownership
 *   pnpm art:ownership --verbose
 *   pnpm art:ownership --derive
 *   pnpm art:ownership --json
 */

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'

import { decode } from 'jpeg-js'

const ROOT = process.cwd()
const ART_SOURCE = 'src/ui/art.ts'
const SCENE_TYPES = 'content/art-scene-types.json'
const OWNERSHIP = 'content/art-ownership.json'
const FIXTURES = 'tools/fixtures/art-ownership/fixtures.json'
const PUBLIC_ART = 'public/art'

const SAMPLE_WIDTH = 256
const SAMPLE_HEIGHT = 144
const DIRECTION_ORDER = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'] as const
const CANONICAL_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const
const TYPES = ['day', 'water', 'interior', 'night', 'portrait', 'good'] as const
const BAND_KEYS = [
  'meanS',
  'paintedS',
  'paintedS10',
  'paintedS90',
  'meanV',
  'vStd',
  'paper',
  'dark',
  'highlight',
  'warm',
  'cool',
  'balance',
  'paperWarm',
  'edge',
] as const
const REQUIRED_REJECT_RULES = [
  'signature',
  'metal-hinges',
  'chimney',
  'lateen-sail',
  'gull-on-water',
] as const

type SceneType = (typeof TYPES)[number]
type BandKey = (typeof BAND_KEYS)[number]
type Direction = (typeof DIRECTION_ORDER)[number]
type RegionMeasure = 'inkFraction' | 'edgeFraction' | 'brightFraction' | 'whiteFraction'

interface ArtEntry {
  id: string
  kind: string
  file: string
}

interface Range {
  min: number
  max: number
}

interface Metrics {
  meanS: number
  paintedS: number
  paintedS10: number
  paintedS90: number
  meanV: number
  vStd: number
  paper: number
  dark: number
  highlight: number
  warm: number
  cool: number
  balance: number
  paperWarm: number
  edge: number
  hueDist: number[]
  hueMean: number
  hueConcentration: number
  direction: Direction
  angle: number
  lx: number
  ly: number
}

interface Sample {
  width: number
  height: number
  v: Float32Array
  s: Float32Array
  r: Float32Array
  g: Float32Array
  b: Float32Array
}

interface Measured {
  metrics: Metrics
  sample: Sample
}

interface TypeBand {
  label: string
  count: number
  light: {
    direction: Direction
    name: string
    acceptedDirections: Direction[]
    brightEdge: Range
    deepShadow: Range
    highlight: Range
  }
  bands: Record<BandKey, Range>
  hue: {
    mean: number[]
    maxJSD: number
  }
}

interface OwnershipFile {
  version: number
  generatedFrom: {
    catalog: string
    sceneTypes: string
    plateCount: number
    sourceDigest: string
    mappingDigest: string
    catalogDigest: string
    derivedAt: string
  }
  types: Record<string, TypeBand>
  rejectRules: Record<string, string>
}

interface SceneTypeFile {
  version: number
  types: Record<string, string>
  plates: Record<string, SceneType>
}

interface Defect {
  code: string
  bbox: [number, number, number, number]
  regionMeasure: RegionMeasure
  minimum: number
  evidence: string
}

interface Fixture {
  id: string
  file: string
  sceneType: SceneType
  expectedFailures: string[]
  defects: Defect[]
}

interface FixturesFile {
  version: number
  quarantineDirectory: string
  repaints: Fixture[]
  supplemental: Fixture[]
}

interface Failure {
  measure: string
  value: number | string
  range: string
}

interface ShippedResult {
  id: string
  sceneType: SceneType
  metrics: Metrics
  failures: Failure[]
}

interface RepaintResult {
  id: string
  sceneType: SceneType
  file: string
  metrics: Metrics
  failures: Failure[]
  defects: { code: string; evidence: string; measured: number; minimum: number }[]
  expectedFailures: string[]
  rejected: boolean
  problems: string[]
}

export interface AuditReport {
  ok: boolean
  shipped: number
  shippedFailures: ShippedResult[]
  repaints: RepaintResult[]
  repaintProblems: string[]
  inventoryProblems: string[]
  stale: string[]
  contentProblems: string[]
}

const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8')
const readJson = <T>(path: string): T => JSON.parse(read(path)) as T

function fail(message: string): never {
  throw new Error(message)
}

export function parseCatalog(): ArtEntry[] {
  const source = read(ART_SOURCE)
  const entries: ArtEntry[] = []
  let current: Partial<ArtEntry> | null = null
  for (const line of source.split(/\r?\n/)) {
    const start = /^ {2}'(art\.[^']+)': \{$/.exec(line)
    if (start?.[1]) {
      current = { id: start[1] }
      continue
    }
    if (!current) continue
    const kind = /^\s{4}kind: '(place|portrait|scene|good)',$/.exec(line)
    if (kind?.[1]) {
      current.kind = kind[1]
      continue
    }
    const src = /^\s{4}src: file\('([^']+)'\),$/.exec(line)
    if (src?.[1]) {
      current.file = src[1]
      continue
    }
    if (/^ {2}\},$/.test(line)) {
      if (current.id && current.kind && current.file) {
        entries.push(current as ArtEntry)
      }
      current = null
    }
  }
  if (entries.length === 0) fail('art:ownership could not parse the art catalog')
  const ids = new Set(entries.map((entry) => entry.id))
  if (ids.size !== entries.length) fail('art:ownership found duplicate plate ids')
  return entries
}

export function loadSceneTypes(): SceneTypeFile {
  const file = readJson<SceneTypeFile>(SCENE_TYPES)
  if (file.version !== 1) fail(`${SCENE_TYPES} has an unknown version`)
  for (const [id, type] of Object.entries(file.plates)) {
    if (!TYPES.includes(type)) fail(`${SCENE_TYPES}: ${id} has unknown type ${type}`)
  }
  for (const type of TYPES) {
    if (!(type in file.types)) fail(`${SCENE_TYPES}: missing description for ${type}`)
  }
  return file
}

function hashString(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 32)
}

const fileHashCache = new Map<string, string>()
function fileHash(path: string): string {
  const cached = fileHashCache.get(path)
  if (cached) return cached
  const hash = createHash('sha256').update(readFileSync(path)).digest('hex')
  fileHashCache.set(path, hash)
  return hash
}

function sourceDigest(entries: ArtEntry[]): string {
  const hash = createHash('sha256')
  for (const entry of [...entries].sort((a, b) => a.id.localeCompare(b.id))) {
    hash.update(entry.id)
    hash.update('\0')
    hash.update(entry.file)
    hash.update('\0')
    const path = join(ROOT, PUBLIC_ART, entry.file)
    if (!existsSync(path)) fail(`art:ownership missing shipped plate ${entry.file}`)
    hash.update(readFileSync(path))
    hash.update('\0')
  }
  return hash.digest('hex').slice(0, 32)
}

function mappingDigest(file: SceneTypeFile): string {
  const sorted = Object.entries(file.plates)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([id, type]) => `${id}:${type}`)
    .join('\n')
  return hashString(sorted)
}

function catalogDigest(entries: ArtEntry[]): string {
  return hashString(
    [...entries]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((entry) => `${entry.id}:${entry.kind}:${entry.file}`)
      .join('\n'),
  )
}

const decodedCache = new Map<string, Measured>()

function sampleImage(path: string): Sample {
  const raw = decode(readFileSync(path), { useTArray: true, formatAsRGBA: true })
  const { width, height, data } = raw
  if (width <= 0 || height <= 0) fail(`art:ownership cannot decode ${path}`)
  const v = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT)
  const s = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT)
  const r = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT)
  const g = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT)
  const b = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT)
  for (let y = 0; y < SAMPLE_HEIGHT; y += 1) {
    const y0 = Math.floor((y * height) / SAMPLE_HEIGHT)
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * height) / SAMPLE_HEIGHT))
    for (let x = 0; x < SAMPLE_WIDTH; x += 1) {
      const x0 = Math.floor((x * width) / SAMPLE_WIDTH)
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * width) / SAMPLE_WIDTH))
      let rr = 0
      let gg = 0
      let bb = 0
      let count = 0
      for (let sy = y0; sy < Math.min(y1, height); sy += 1) {
        for (let sx = x0; sx < Math.min(x1, width); sx += 1) {
          const index = (sy * width + sx) * 4
          rr += data[index] ?? 0
          gg += data[index + 1] ?? 0
          bb += data[index + 2] ?? 0
          count += 1
        }
      }
      if (count === 0) continue
      const index = y * SAMPLE_WIDTH + x
      const red = rr / count / 255
      const green = gg / count / 255
      const blue = bb / count / 255
      const max = Math.max(red, green, blue)
      const min = Math.min(red, green, blue)
      r[index] = red
      g[index] = green
      b[index] = blue
      v[index] = max
      s[index] = max > 0 ? (max - min) / max : 0
    }
  }
  return { width: SAMPLE_WIDTH, height: SAMPLE_HEIGHT, v, s, r, g, b }
}

function percentile(values: number[], fraction: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round(fraction * (sorted.length - 1))))
  return sorted[index] ?? 0
}

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function std(values: number[]): number {
  if (values.length === 0) return 0
  const average = mean(values)
  return Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / values.length)
}

function directionFor(angle: number): Direction {
  const index = Math.floor(((((angle + 22.5) % 360) + 360) % 360) / 45)
  return DIRECTION_ORDER[index] ?? 'E'
}

function measure(path: string): Measured {
  const cached = decodedCache.get(path)
  if (cached) return cached
  const sample = sampleImage(path)
  const { width, height, v, s, r, g, b } = sample
  const total = width * height
  const paper: boolean[] = []
  const paintedS: number[] = []
  const warmPixels: boolean[] = []
  const coolPixels: boolean[] = []
  const hueValues: number[] = []
  const hueBins = new Array<number>(12).fill(0)
  let paperWarmSum = 0
  let paperCount = 0
  let darkCount = 0
  let highlightCount = 0
  for (let index = 0; index < total; index += 1) {
    const value = v[index] ?? 0
    const sat = s[index] ?? 0
    const isPaper = value > 0.9 && sat < 0.1
    paper.push(isPaper)
    if (isPaper) {
      paperCount += 1
      paperWarmSum += (r[index] ?? 0) - (b[index] ?? 0)
    } else {
      paintedS.push(sat)
      if (value < 0.28) darkCount += 1
      if (value > 0.72) highlightCount += 1
    }
    const warm = !isPaper && (r[index] ?? 0) > (b[index] ?? 0) + 0.03 && sat > 0.08
    const cool = !isPaper && (b[index] ?? 0) > (r[index] ?? 0) + 0.03 && sat > 0.06
    warmPixels.push(warm)
    coolPixels.push(cool)
    if (!isPaper && sat > 0.1 && value < 0.96) {
      const red = r[index] ?? 0
      const green = g[index] ?? 0
      const blue = b[index] ?? 0
      const delta = Math.max(red, green, blue) - Math.min(red, green, blue)
      let hue = 0
      if (delta > 0) {
        if (value === red) hue = ((green - blue) / delta) % 6
        else if (value === green) hue = (blue - red) / delta + 2
        else hue = (red - green) / delta + 4
        hue = (hue * 60 + 360) % 360
      }
      hueValues.push(hue)
      const bin = Math.min(11, Math.max(0, Math.floor(hue / 30)))
      hueBins[bin] = (hueBins[bin] ?? 0) + 1
    }
  }
  const warmCount = warmPixels.filter(Boolean).length
  const coolCount = coolPixels.filter(Boolean).length
  const hueTotal = hueValues.length
  const hueDist = hueBins.map((count) => (hueTotal > 0 ? count / hueTotal : 0))
  const sin = hueValues.reduce((sum, hue) => sum + Math.sin((hue * Math.PI) / 180), 0)
  const cos = hueValues.reduce((sum, hue) => sum + Math.cos((hue * Math.PI) / 180), 0)
  const hueConcentration =
    hueTotal > 0 ? Math.sqrt((sin / hueTotal) ** 2 + (cos / hueTotal) ** 2) : 0
  const hueMean =
    hueTotal > 0 ? ((Math.atan2(sin / hueTotal, cos / hueTotal) * 180) / Math.PI + 360) % 360 : 0

  const lum = new Float32Array(total)
  for (let index = 0; index < total; index += 1) {
    lum[index] = 0.2126 * (r[index] ?? 0) + 0.7152 * (g[index] ?? 0) + 0.0722 * (b[index] ?? 0)
  }
  let edgeCount = 0
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const index = y * width + x
      const dx = (lum[index + 1] ?? 0) - (lum[index - 1] ?? 0)
      const dy = (lum[index + width] ?? 0) - (lum[index - width] ?? 0)
      if (Math.hypot(dx, dy) > 0.1) edgeCount += 1
    }
  }

  let brightSumX = 0
  let brightSumY = 0
  let brightCount = 0
  let darkSumX = 0
  let darkSumY = 0
  let darkCentroidCount = 0
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      if (paper[index]) continue
      const value = v[index] ?? 0
      if (value > 0.78) {
        brightSumX += (x / (width - 1)) * 2 - 1
        brightSumY += (y / (height - 1)) * 2 - 1
        brightCount += 1
      }
      if (value < 0.28) {
        darkSumX += (x / (width - 1)) * 2 - 1
        darkSumY += (y / (height - 1)) * 2 - 1
        darkCentroidCount += 1
      }
    }
  }
  const brightX = brightCount > 0 ? brightSumX / brightCount : 0
  const brightY = brightCount > 0 ? brightSumY / brightCount : 0
  const darkX = darkCentroidCount > 0 ? darkSumX / darkCentroidCount : 0
  const darkY = darkCentroidCount > 0 ? darkSumY / darkCentroidCount : 0
  const lx = brightX - darkX
  const ly = brightY - darkY
  const angle = ((Math.atan2(-ly, lx) * 180) / Math.PI + 360) % 360

  const metrics: Metrics = {
    meanS: mean(Array.from(s)),
    paintedS: mean(paintedS),
    paintedS10: percentile(paintedS, 0.1),
    paintedS90: percentile(paintedS, 0.9),
    meanV: mean(Array.from(v)),
    vStd: std(Array.from(v)),
    paper: paper.filter(Boolean).length / total,
    dark: darkCount / total,
    highlight: highlightCount / total,
    warm: warmCount / total,
    cool: coolCount / total,
    balance: warmCount + coolCount > 0 ? (warmCount - coolCount) / (warmCount + coolCount) : 0,
    paperWarm: paperCount > 0 ? paperWarmSum / paperCount : 0,
    edge: edgeCount / total,
    hueDist,
    hueMean,
    hueConcentration,
    direction: directionFor(angle),
    angle,
    lx,
    ly,
  }
  const measured = { metrics, sample }
  decodedCache.set(path, measured)
  return measured
}

function jsd(a: number[], b: number[]): number {
  const kl = (left: number[], right: number[]): number => {
    let sum = 0
    for (let index = 0; index < left.length; index += 1) {
      const x = Math.max(1e-12, left[index] ?? 0)
      const y = Math.max(1e-12, right[index] ?? 0)
      sum += x * Math.log(x / y)
    }
    return sum
  }
  return 0.5 * kl(a, b) + 0.5 * kl(b, a)
}

function out(value: number): number {
  return Math.floor(value * 10000) / 10000
}

function up(value: number): number {
  return Math.ceil(value * 10000) / 10000
}

function rangeFor(values: number[]): Range {
  return { min: out(Math.min(...values)), max: up(Math.max(...values)) }
}

function readDirectionCount(metrics: Metrics[]): Map<Direction, number> {
  const counts = new Map<Direction, number>()
  for (const metric of metrics) {
    counts.set(metric.direction, (counts.get(metric.direction) ?? 0) + 1)
  }
  return counts
}

const DIRECTION_READ: Record<Direction, string> = {
  N: 'light from above',
  NE: 'light from the upper right',
  E: 'light from the right',
  SE: 'light from the lower right',
  S: 'light from below',
  SW: 'light from the lower left',
  W: 'light from the left',
  NW: 'light from the upper left',
}

function derive(entries: ArtEntry[], sceneTypes: SceneTypeFile): OwnershipFile {
  const byType = new Map<SceneType, Metrics[]>()
  for (const type of TYPES) byType.set(type, [])
  for (const entry of entries) {
    const type = sceneTypes.plates[entry.id]
    if (!type) fail(`${entry.id} has no scene type; add it to ${SCENE_TYPES}`)
    byType.get(type)?.push(measure(join(ROOT, PUBLIC_ART, entry.file)).metrics)
  }
  const types: Record<string, TypeBand> = {}
  for (const type of TYPES) {
    const group = byType.get(type) ?? []
    if (group.length < 3)
      fail(`${type} has only ${group.length} shipped plates; refusing to derive a band`)
    const bands = Object.fromEntries(
      BAND_KEYS.map((key) => [key, rangeFor(group.map((metric) => metric[key]))]),
    ) as Record<BandKey, Range>
    const hueMean = Array.from({ length: 12 }, (_, bin) =>
      mean(group.map((metric) => metric.hueDist[bin] ?? 0)),
    )
    const maxJSD = Math.max(...group.map((metric) => jsd(metric.hueDist, hueMean)))
    const counts = readDirectionCount(group)
    const accepted = CANONICAL_DIRECTIONS.filter((direction) => counts.has(direction))
    const dominant =
      [...accepted].sort(
        (a, b) =>
          (counts.get(b) ?? 0) - (counts.get(a) ?? 0) ||
          CANONICAL_DIRECTIONS.indexOf(a) - CANONICAL_DIRECTIONS.indexOf(b),
      )[0] ?? 'N'
    types[type] = {
      label: sceneTypes.types[type] ?? type,
      count: group.length,
      light: {
        direction: dominant,
        name: DIRECTION_READ[dominant],
        acceptedDirections: accepted,
        brightEdge: bands.edge,
        deepShadow: bands.dark,
        highlight: bands.highlight,
      },
      bands,
      hue: { mean: hueMean, maxJSD: up(maxJSD) },
    }
  }
  return {
    version: 1,
    generatedFrom: {
      catalog: ART_SOURCE,
      sceneTypes: SCENE_TYPES,
      plateCount: entries.length,
      sourceDigest: sourceDigest(entries),
      mappingDigest: mappingDigest(sceneTypes),
      catalogDigest: catalogDigest(entries),
      derivedAt: new Date().toISOString().slice(0, 10),
    },
    types,
    rejectRules: REJECT_RULES,
  }
}

const REJECT_RULES: Record<string, string> = {
  signature:
    'No signature, initials, lettering or maker’s mark anywhere in the frame, including the paper margin. A painted margin is part of the picture.',
  'metal-hinges':
    'No metal strap hinges, latches, nails or screws on doors or chests. Use wooden pivots, bindings or rope.',
  chimney: 'No chimney stack, flue or stovepipe above a thatched, reed or flat roof.',
  'lateen-sail':
    'No triangular lateen sail or fore-and-aft rig. A Bronze Age boat carries one square sail on a horizontal yard and one mast.',
  'gull-on-water':
    'No bird, person or object standing on the water surface. A bird must perch on a stone, shore, spar or be airborne.',
  'teapot-lamp':
    'No handled or spouted metal vessel that reads as a teapot or kettle. A lamp is a pinched-spout clay bowl.',
  'misdirected-pour':
    'A poured stream must enter the receiving vessel, not the sea or the space between vessels.',
  'disembodied-limb':
    'Every visible hand, arm, foot or leg must connect to a body inside the frame.',
}

function compare(metrics: Metrics, type: TypeBand): Failure[] {
  const failures: Failure[] = []
  for (const key of BAND_KEYS) {
    const band = type.bands[key]
    const value = metrics[key]
    if (value < band.min || value > band.max) {
      failures.push({
        measure: key,
        value: Number(value.toFixed(4)),
        range: `${band.min.toFixed(4)}–${band.max.toFixed(4)}`,
      })
    }
  }
  const hueJSD = jsd(metrics.hueDist, type.hue.mean)
  if (hueJSD > type.hue.maxJSD) {
    failures.push({
      measure: 'hueJSD',
      value: Number(hueJSD.toFixed(4)),
      range: `0.0000–${type.hue.maxJSD.toFixed(4)}`,
    })
  }
  if (!type.light.acceptedDirections.includes(metrics.direction)) {
    failures.push({
      measure: 'lightDirection',
      value: metrics.direction,
      range: type.light.acceptedDirections.join(','),
    })
  }
  return failures
}

export interface CandidateCheck {
  path: string
  sceneType: SceneType
  metrics: Metrics
  failures: Failure[]
  ok: boolean
}

/** Measure a candidate against the current band without installing or re-deriving it. */
export function checkCandidate(path: string, sceneType: SceneType): CandidateCheck {
  if (!TYPES.includes(sceneType)) fail(`unknown scene type ${sceneType}`)
  const ownership = readJson<OwnershipFile>(OWNERSHIP)
  const type = ownership.types[sceneType]
  if (!type) fail(`${OWNERSHIP} has no band for ${sceneType}`)
  const absolute = resolve(ROOT, path)
  if (!existsSync(absolute)) fail(`candidate is missing: ${path}`)
  const metrics = measure(absolute).metrics
  const failures = compare(metrics, type)
  return { path, sceneType, metrics, failures, ok: failures.length === 0 }
}

function imageFiles(): string[] {
  return readdirSync(join(ROOT, PUBLIC_ART)).filter((file) => /\.(jpe?g|png)$/i.test(file))
}

function inventoryProblems(entries: ArtEntry[]): string[] {
  const problems: string[] = []
  const referenced = new Set(entries.map((entry) => entry.file))
  for (const file of imageFiles()) {
    if (!referenced.has(file)) problems.push(`${PUBLIC_ART}/${file} is not in the catalog`)
  }
  for (const entry of entries) {
    if (!existsSync(join(ROOT, PUBLIC_ART, entry.file))) {
      problems.push(`${PUBLIC_ART}/${entry.file} is missing`)
    }
  }
  return problems
}

function regionMeasure(
  path: string,
  bbox: [number, number, number, number],
  measureName: RegionMeasure,
): number {
  const raw = decode(readFileSync(path), { useTArray: true, formatAsRGBA: true })
  const { width, height, data } = raw
  const x0 = Math.max(0, Math.floor(bbox[0] * width))
  const y0 = Math.max(0, Math.floor(bbox[1] * height))
  const x1 = Math.min(width, Math.ceil((bbox[0] + bbox[2]) * width))
  const y1 = Math.min(height, Math.ceil((bbox[1] + bbox[3]) * height))
  const at = (x: number, y: number): number[] => {
    const index = (y * width + x) * 4
    return [(data[index] ?? 0) / 255, (data[index + 1] ?? 0) / 255, (data[index + 2] ?? 0) / 255]
  }
  let count = 0
  let ink = 0
  let edge = 0
  let bright = 0
  let white = 0
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const [r, g, b] = at(x, y)
      if (r === undefined || g === undefined || b === undefined) continue
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const sat = max > 0 ? (max - min) / max : 0
      count += 1
      if (max < 0.55 && sat > 0.08) ink += 1
      if (max > 0.72) bright += 1
      if (max > 0.8 && sat < 0.15) white += 1
      if (x > 0 && y > 0 && x < width - 1 && y < height - 1) {
        const lum = (rr: number, gg: number, bb: number): number =>
          0.2126 * rr + 0.7152 * gg + 0.0722 * bb
        const [leftR, leftG, leftB] = at(x - 1, y)
        const [rightR, rightG, rightB] = at(x + 1, y)
        const [upR, upG, upB] = at(x, y - 1)
        const [downR, downG, downB] = at(x, y + 1)
        if (
          leftR !== undefined &&
          leftG !== undefined &&
          leftB !== undefined &&
          rightR !== undefined &&
          rightG !== undefined &&
          rightB !== undefined &&
          upR !== undefined &&
          upG !== undefined &&
          upB !== undefined &&
          downR !== undefined &&
          downG !== undefined &&
          downB !== undefined
        ) {
          const dx = lum(rightR, rightG, rightB) - lum(leftR, leftG, leftB)
          const dy = lum(downR, downG, downB) - lum(upR, upG, upB)
          if (Math.hypot(dx, dy) > 0.1) edge += 1
        }
      }
    }
  }
  if (count === 0) return 0
  if (measureName === 'inkFraction') return ink / count
  if (measureName === 'brightFraction') return bright / count
  if (measureName === 'whiteFraction') return white / count
  return edge / count
}

function validateDefect(defect: Defect): string | null {
  if (
    !REQUIRED_REJECT_RULES.includes(defect.code as (typeof REQUIRED_REJECT_RULES)[number]) &&
    !(defect.code in REJECT_RULES)
  ) {
    return `unknown reject rule ${defect.code}`
  }
  const [x, y, width, height] = defect.bbox
  if (![x, y, width, height].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) {
    return `${defect.code} has an invalid bbox`
  }
  if (x + width > 1.0001 || y + height > 1.0001) {
    return `${defect.code} bbox leaves the frame`
  }
  if (
    !['inkFraction', 'edgeFraction', 'brightFraction', 'whiteFraction'].includes(
      defect.regionMeasure,
    )
  ) {
    return `${defect.code} has an unknown region measure`
  }
  if (!Number.isFinite(defect.minimum) || defect.minimum < 0) {
    return `${defect.code} has an invalid minimum`
  }
  return null
}

function loadFixtures(): FixturesFile {
  return readJson<FixturesFile>(FIXTURES)
}

export function audit(): AuditReport {
  const entries = parseCatalog()
  const sceneTypes = loadSceneTypes()
  const stale: string[] = []
  if (!existsSync(join(ROOT, OWNERSHIP))) {
    stale.push(`${OWNERSHIP} is missing; run art:ownership --derive after reviewing the plates`)
  }
  const ownership = existsSync(join(ROOT, OWNERSHIP)) ? readJson<OwnershipFile>(OWNERSHIP) : null
  if (ownership) {
    if (ownership.version !== 1) stale.push(`${OWNERSHIP} has an unknown version`)
    if (ownership.generatedFrom.plateCount !== entries.length) {
      stale.push(
        `band file names ${ownership.generatedFrom.plateCount} plates, catalog has ${entries.length}`,
      )
    }
    if (ownership.generatedFrom.sourceDigest !== sourceDigest(entries)) {
      stale.push(
        'shipped image digest changed; re-derive the bands after reviewing the replacement',
      )
    }
    if (ownership.generatedFrom.mappingDigest !== mappingDigest(sceneTypes)) {
      stale.push('scene-type mapping changed; re-derive the bands')
    }
    if (ownership.generatedFrom.catalogDigest !== catalogDigest(entries)) {
      stale.push('art catalog changed; re-derive the bands')
    }
    if (Object.keys(ownership.types).sort().join(',') !== [...TYPES].sort().join(',')) {
      stale.push(`band file must name exactly ${TYPES.join(', ')}`)
    }
    if (!ownership.rejectRules || Object.keys(ownership.rejectRules).length === 0) {
      stale.push('band file has no reject rules')
    }
  }
  const mappingProblems: string[] = []
  for (const entry of entries) {
    if (!sceneTypes.plates[entry.id]) mappingProblems.push(`${entry.id} has no scene type`)
  }
  for (const id of Object.keys(sceneTypes.plates)) {
    if (!entries.some((entry) => entry.id === id))
      mappingProblems.push(`${id} is not in the catalog`)
  }
  const inventory = inventoryProblems(entries)
  const shippedFailures: ShippedResult[] = []
  if (ownership && stale.length === 0 && mappingProblems.length === 0) {
    for (const entry of entries) {
      const sceneType = sceneTypes.plates[entry.id]
      if (!sceneType) continue
      const type = ownership.types[sceneType]
      if (!type) {
        shippedFailures.push({
          id: entry.id,
          sceneType,
          metrics: measure(join(ROOT, PUBLIC_ART, entry.file)).metrics,
          failures: [
            { measure: 'sceneType', value: sceneType, range: 'a type present in the band file' },
          ],
        })
        continue
      }
      const metrics = measure(join(ROOT, PUBLIC_ART, entry.file)).metrics
      const failures = compare(metrics, type)
      if (failures.length > 0) shippedFailures.push({ id: entry.id, sceneType, metrics, failures })
    }
  }

  const fixtures = loadFixtures()
  const contentProblems: string[] = []
  if (fixtures.version !== 1) contentProblems.push(`${FIXTURES} has an unknown version`)
  if (fixtures.repaints.length !== 4) {
    contentProblems.push(`expected four quarantined repaints, found ${fixtures.repaints.length}`)
  }
  const allFixtures = [...fixtures.repaints, ...fixtures.supplemental]
  const codes = new Set<string>()
  for (const fixture of allFixtures) {
    if (!TYPES.includes(fixture.sceneType))
      contentProblems.push(`${fixture.id} has an invalid scene type`)
    for (const defect of fixture.defects) {
      const problem = validateDefect(defect)
      if (problem) contentProblems.push(`${fixture.id}: ${problem}`)
      codes.add(defect.code)
    }
    if (fixture.defects.length === 0) contentProblems.push(`${fixture.id} has no documented defect`)
    const path = join(ROOT, fixtures.quarantineDirectory, fixture.file)
    if (!existsSync(path)) contentProblems.push(`${fixture.id} is missing ${path}`)
    if (resolve(path).startsWith(resolve(join(ROOT, PUBLIC_ART)) + sep)) {
      contentProblems.push(
        `${fixture.id} is inside ${PUBLIC_ART}; quarantine images must live outside the shipped path`,
      )
    }
    if (entries.some((entry) => entry.id === fixture.id)) {
      contentProblems.push(`${fixture.id} collides with a shipped plate id`)
    }
  }
  for (const rule of REQUIRED_REJECT_RULES) {
    if (!codes.has(rule)) contentProblems.push(`no fixture covers reject rule ${rule}`)
  }
  for (const [code, text] of Object.entries(ownership?.rejectRules ?? {})) {
    if (!text || text.length < 20)
      contentProblems.push(`reject rule ${code} has no usable description`)
  }
  const publicHashes = new Set(imageFiles().map((file) => fileHash(join(ROOT, PUBLIC_ART, file))))
  for (const fixture of allFixtures) {
    const path = join(ROOT, fixtures.quarantineDirectory, fixture.file)
    if (existsSync(path) && publicHashes.has(fileHash(path))) {
      contentProblems.push(`${fixture.id} is installed in ${PUBLIC_ART} under another name`)
    }
  }

  const repaints: RepaintResult[] = []
  const repaintProblems: string[] = []
  for (const fixture of fixtures.repaints) {
    const path = join(ROOT, fixtures.quarantineDirectory, fixture.file)
    if (!existsSync(path)) {
      repaintProblems.push(`${fixture.id}: missing ${path}`)
      continue
    }
    const { metrics } = measure(path)
    const type = ownership?.types[fixture.sceneType]
    const failures = type
      ? compare(metrics, type)
      : [{ measure: 'band', value: fixture.sceneType, range: 'a derived band' }]
    const defects: RepaintResult['defects'] = []
    for (const defect of fixture.defects) {
      const measured = regionMeasure(path, defect.bbox, defect.regionMeasure)
      defects.push({
        code: defect.code,
        evidence: defect.evidence,
        measured,
        minimum: defect.minimum,
      })
      if (measured < defect.minimum) {
        repaintProblems.push(
          `${fixture.id}: ${defect.code} evidence ${defect.regionMeasure} ${measured.toFixed(4)} is below ${defect.minimum}`,
        )
      }
    }
    if (failures.length === 0) {
      repaintProblems.push(`${fixture.id}: unexpectedly passes its scene-type band`)
    }
    for (const expected of fixture.expectedFailures) {
      if (!failures.some((failure) => failure.measure === expected)) {
        repaintProblems.push(`${fixture.id}: expected failure ${expected} did not fire`)
      }
    }
    repaints.push({
      id: fixture.id,
      sceneType: fixture.sceneType,
      file: fixture.file,
      metrics,
      failures,
      defects,
      expectedFailures: fixture.expectedFailures,
      rejected: failures.length > 0,
      problems: [],
    })
  }
  for (const fixture of fixtures.supplemental) {
    const path = join(ROOT, fixtures.quarantineDirectory, fixture.file)
    if (!existsSync(path)) {
      repaintProblems.push(`${fixture.id}: missing ${path}`)
      continue
    }
    const { metrics } = measure(path)
    const type = ownership?.types[fixture.sceneType]
    const failures = type ? compare(metrics, type) : []
    const defects: RepaintResult['defects'] = []
    for (const defect of fixture.defects) {
      const measured = regionMeasure(path, defect.bbox, defect.regionMeasure)
      defects.push({
        code: defect.code,
        evidence: defect.evidence,
        measured,
        minimum: defect.minimum,
      })
      if (measured < defect.minimum) {
        repaintProblems.push(
          `${fixture.id}: ${defect.code} evidence ${defect.regionMeasure} ${measured.toFixed(4)} is below ${defect.minimum}`,
        )
      }
    }
    if (failures.length === 0 && defects.length === 0) {
      repaintProblems.push(`${fixture.id}: has neither a palette failure nor a documented defect`)
    }
    repaints.push({
      id: fixture.id,
      sceneType: fixture.sceneType,
      file: fixture.file,
      metrics,
      failures,
      defects,
      expectedFailures: fixture.expectedFailures,
      rejected: failures.length > 0 || defects.length > 0,
      problems: [],
    })
  }
  const ok =
    stale.length === 0 &&
    inventory.length === 0 &&
    mappingProblems.length === 0 &&
    shippedFailures.length === 0 &&
    contentProblems.length === 0 &&
    repaintProblems.length === 0 &&
    repaints.length === 5
  return {
    ok,
    shipped: entries.length,
    shippedFailures,
    repaints,
    repaintProblems,
    inventoryProblems: inventory,
    stale: [...stale, ...mappingProblems],
    contentProblems,
  }
}

function formatMetrics(metrics: Metrics): string {
  return (
    BAND_KEYS.map((key) => `${key}=${metrics[key].toFixed(3)}`).join(' ') +
    ` light=${metrics.direction}`
  )
}

function report(result: AuditReport, options: { verbose: boolean; json: boolean }): void {
  if (options.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
    return
  }
  for (const problem of result.stale) process.stdout.write(`art:ownership STALE ${problem}\n`)
  for (const problem of result.inventoryProblems)
    process.stdout.write(`art:ownership INVENTORY ${problem}\n`)
  for (const problem of result.contentProblems)
    process.stdout.write(`art:ownership CONTENT ${problem}\n`)
  for (const problem of result.repaintProblems)
    process.stdout.write(`art:ownership FIXTURE ${problem}\n`)
  for (const failure of result.shippedFailures) {
    const details = failure.failures
      .map((item) => `${item.measure} ${item.value} outside ${item.range}`)
      .join('; ')
    process.stdout.write(`art:ownership FAIL ${failure.id} (${failure.sceneType}) ${details}\n`)
    if (options.verbose) process.stdout.write(`  ${formatMetrics(failure.metrics)}\n`)
  }
  if (options.verbose) {
    // The full per-plate line is useful when a band changes; the default report stays summary-sized.
    const entries = parseCatalog()
    const sceneTypes = loadSceneTypes()
    for (const entry of entries) {
      const path = join(ROOT, PUBLIC_ART, entry.file)
      const metrics = measure(path).metrics
      process.stdout.write(
        `art:ownership PASS ${entry.id} (${sceneTypes.plates[entry.id]}) ${formatMetrics(metrics)}\n`,
      )
    }
  }
  for (const repaint of result.repaints) {
    if (repaint.problems.length > 0) {
      for (const problem of repaint.problems) {
        process.stdout.write(`art:ownership FIXTURE ${repaint.id} ${problem}\n`)
      }
    }
    if (repaint.failures.length > 0 || repaint.defects.length > 0) {
      const measures = repaint.failures
        .map((failure) => `${failure.measure} ${failure.value} outside ${failure.range}`)
        .join('; ')
      const defects = repaint.defects
        .map((defect) => `${defect.code}(${defect.measured.toFixed(3)})`)
        .join(', ')
      process.stdout.write(
        `art:ownership REJECT ${repaint.id} (${repaint.sceneType}) ${measures || 'palette within band'}${
          defects ? `; defects: ${defects}` : ''
        }\n`,
      )
    }
  }
  const repaints = result.repaints.filter((repaint) => !repaint.id.startsWith('defect.'))
  const supplemental = result.repaints.filter((repaint) => repaint.id.startsWith('defect.'))
  process.stdout.write(
    `art:ownership - ${result.shipped - result.shippedFailures.length}/${result.shipped} shipped plates pass; ` +
      `${repaints.filter((repaint) => repaint.rejected).length}/${repaints.length} repaint fixtures rejected; ` +
      `${supplemental.filter((repaint) => repaint.rejected).length}/${supplemental.length} supplemental defect fixtures rejected; ` +
      `${result.contentProblems.length} content problems\n`,
  )
}

const args = process.argv.slice(2)
if (args.includes('--candidate')) {
  const at = args.indexOf('--candidate')
  const path = args[at + 1]
  const typeAt = args.indexOf('--type')
  const type = typeAt >= 0 ? args[typeAt + 1] : undefined
  if (!path || !type || !TYPES.includes(type as SceneType)) {
    process.stderr.write(`usage: pnpm art:ownership --candidate <file> --type ${TYPES.join('|')}\n`)
    process.exitCode = 1
  } else {
    try {
      const result = checkCandidate(path, type as SceneType)
      process.stdout.write(
        `art:ownership CANDIDATE ${result.path} (${result.sceneType}) ${formatMetrics(result.metrics)}\n`,
      )
      for (const failure of result.failures) {
        process.stdout.write(
          `art:ownership CANDIDATE FAIL ${failure.measure} ${failure.value} outside ${failure.range}\n`,
        )
      }
      process.stdout.write(
        `art:ownership - candidate ${result.ok ? 'passes' : 'fails'} the ${result.sceneType} band; it is not installed\n`,
      )
      if (!result.ok) process.exitCode = 1
    } catch (error) {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
      process.exitCode = 1
    }
  }
} else if (args.includes('--derive')) {
  const entries = parseCatalog()
  const sceneTypes = loadSceneTypes()
  const derived = derive(entries, sceneTypes)
  writeFileSync(join(ROOT, OWNERSHIP), `${JSON.stringify(derived, null, 2)}\n`, 'utf8')
  process.stdout.write(
    `art:ownership - derived ${Object.values(derived.types).reduce((sum, type) => sum + type.count, 0)} plates ` +
      `across ${Object.keys(derived.types).length} types; wrote ${OWNERSHIP}\n`,
  )
} else {
  const result = audit()
  report(result, { verbose: args.includes('--verbose'), json: args.includes('--json') })
  if (!result.ok) process.exitCode = 1
}
