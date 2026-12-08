#!/usr/bin/env node
/**
 * Build the slice's exploratory audio.
 *
 * The ambient beds are trimmed, filtered and mixed from CC0 field recordings at
 * BigSoundBank. The music and one-shot effects are original procedural synthesis, so the
 * project owns them and can dedicate them to CC0. Nothing here claims to reproduce a
 * surviving Bronze Age melody: the modal sketches are atmosphere, not reconstruction.
 *
 * This is an authoring pipeline, not a runtime dependency. It needs ffmpeg on PATH and
 * network access the first time it runs; the built files and manifest are committed.
 *
 *   pnpm audio:build
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CACHE = join(ROOT, '.cache', 'audio')
const OUT = join(ROOT, 'public', 'audio')
const GENERATED = join(CACHE, 'generated')
const MANIFEST = join(ROOT, 'assets', 'audio', 'manifest.json')
const SR = 44_100

const SOURCES = {
  2573: {
    name: 'Gulls on the Harbor',
    page: 'https://bigsoundbank.com/gulls-on-the-harbor-s2573.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/2573.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  2728: {
    name: 'Outdoor Market #1',
    page: 'https://bigsoundbank.com/outdoor-market-1-s2728.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/2728.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  3589: {
    name: 'Anvil #1',
    page: 'https://bigsoundbank.com/anvil-1-s3589.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/3589.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  30: {
    name: 'Fireplace #1',
    page: 'https://bigsoundbank.com/fireplace-1-s0030.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/0030.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  1020: {
    name: 'Field Cricket',
    page: 'https://bigsoundbank.com/field-cricket-s1020.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/1020.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  997: {
    name: 'Frogs #1',
    page: 'https://bigsoundbank.com/frogs-1-s0997.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/0997.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
  265: {
    name: 'Beach: Small Waves',
    page: 'https://bigsoundbank.com/beach-small-waves-s0265.html',
    url: 'https://bigsoundbank.com/UPLOAD/mp3/0265.mp3',
    author: 'Joseph SARDIN',
    license: 'cc0',
  },
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' })
  if (result.status !== 0) {
    throw new Error(`${command} exited with ${result.status ?? 'no status'}`)
  }
}

async function downloadSource(id) {
  const source = SOURCES[id]
  const path = join(CACHE, 'source', `${id}.mp3`)
  if (existsSync(path)) return path
  mkdirSync(join(CACHE, 'source'), { recursive: true })
  process.stdout.write(`download ${source.name} … `)
  const response = await fetch(source.url)
  if (!response.ok) throw new Error(`${source.url}: HTTP ${response.status}`)
  writeFileSync(path, Buffer.from(await response.arrayBuffer()))
  console.log('ok')
  return path
}

function fieldSource(id, start, duration, volume, filter = '', loop = false) {
  return {
    path: join(CACHE, 'source', `${id}.mp3`),
    name: SOURCES[id].name,
    page: SOURCES[id].page,
    author: SOURCES[id].author,
    performer: SOURCES[id].author,
    recordingDate: 'n.d.',
    license: SOURCES[id].license,
    start,
    duration,
    volume,
    filter,
    loop,
    modification: `trimmed to ${duration}s, filtered${loop ? ', looped' : ''} and mixed`,
  }
}

function generatedSource(name, path, volume, filter = '') {
  return {
    path,
    name,
    page: null,
    author: 'The Song of the Wanderer project',
    performer: 'Synthesized for the project',
    recordingDate: '2026',
    license: 'cc0',
    start: 0,
    duration: null,
    volume,
    filter,
    modification: 'original procedural synthesis, generated for this project',
  }
}

/* --------------------------------------------------------------------------
 * Original synthesis
 * ------------------------------------------------------------------------ */

function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeBuffer(seconds) {
  return new Float32Array(Math.ceil(seconds * SR))
}

function addInto(target, startSeconds, source, gain = 1) {
  const start = Math.max(0, Math.round(startSeconds * SR))
  const length = Math.min(source.length, target.length - start)
  for (let i = 0; i < length; i += 1) target[start + i] += source[i] * gain
}

function pluck(frequency, seconds, gain, random) {
  const length = Math.max(1, Math.round(seconds * SR))
  const delayLength = Math.max(2, Math.round(SR / frequency))
  const delay = new Float32Array(delayLength)
  for (let i = 0; i < delayLength; i += 1) delay[i] = random() * 2 - 1
  const out = new Float32Array(length)
  for (let i = 0; i < length; i += 1) {
    const index = i % delayLength
    const value = delay[index]
    delay[index] = 0.996 * 0.5 * (delay[index] + delay[(index + 1) % delayLength])
    out[i] = value * gain * Math.exp(-i / (SR * 1.9))
  }
  return out
}

function frameDrum(gain, random, low = 1) {
  const length = Math.round(0.65 * SR)
  const out = new Float32Array(length)
  let filtered = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const envelope = Math.exp(-t * 9)
    const body = Math.sin(2 * Math.PI * (72 * low - 18 * t) * t)
    filtered = filtered * 0.92 + (random() * 2 - 1) * 0.08
    out[i] = (body * 0.7 + filtered * 0.6) * envelope * gain
  }
  return out
}

function metalStrike(frequency, gain, seconds = 1.4) {
  const length = Math.round(seconds * SR)
  const out = new Float32Array(length)
  const partials = [1, 2.76, 5.4, 8.93]
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    let value = 0
    for (let p = 0; p < partials.length; p += 1) {
      value += Math.sin(2 * Math.PI * frequency * partials[p] * t) * Math.exp(-t * (5 + p * 2))
    }
    out[i] = value * gain * Math.exp(-t * 2.4)
  }
  return out
}

function woodenThud(gain) {
  const length = Math.round(0.8 * SR)
  const out = new Float32Array(length)
  let filtered = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const envelope = Math.exp(-t * 12)
    filtered = filtered * 0.8 + (Math.sin(2 * Math.PI * 190 * t) * 0.5 + 0.5) * 0.2
    out[i] = (Math.sin(2 * Math.PI * 96 * t) * 0.5 + filtered) * envelope * gain
  }
  return out
}

function waterSplash(gain, random) {
  const length = Math.round(1.5 * SR)
  const out = new Float32Array(length)
  let low = 0
  let band = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const noise = random() * 2 - 1
    low = low * 0.95 + noise * 0.05
    band = band * 0.7 + noise * 0.3
    const envelope = Math.min(1, t * 18) * Math.exp(-t * 3.8)
    out[i] = (low * 0.7 + band * 0.4) * envelope * gain
  }
  return out
}

/**
 * A long wind bed. Slow swells and two decorrelated noise bands keep the texture from
 * sounding like a single short sample on repeat.
 */
function windBed(seconds, seed = 1) {
  const buffer = makeBuffer(seconds)
  const random = seeded(seed)
  let low = 0
  let band = 0
  for (let i = 0; i < buffer.length; i += 1) {
    const t = i / SR
    const noise = random() * 2 - 1
    low = low * 0.997 + noise * 0.003
    band = band * 0.93 + noise * 0.07
    const swell =
      0.55 +
      0.28 * Math.sin(2 * Math.PI * 0.011 * t + 1.7) +
      0.17 * Math.sin(2 * Math.PI * 0.037 * t + 0.4)
    const gust = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.021 * t)
    buffer[i] = (low * 2.4 + band * 0.18) * (0.5 + 0.5 * swell) * (0.55 + 0.45 * gust)
  }
  return normalize(buffer, 0.36)
}

/** A forge and anvil, with irregular strikes instead of a looping hammer sample. */
function smithyBed(seconds, seed = 61) {
  const buffer = windBed(seconds, seed)
  const random = seeded(seed + 1)
  let forge = 0
  for (let i = 0; i < buffer.length; i += 1) {
    const t = i / SR
    forge = forge * 0.995 + (random() * 2 - 1) * 0.005
    buffer[i] += forge * (0.34 + 0.12 * Math.sin(2 * Math.PI * 0.06 * t))
  }
  let at = 2.4
  while (at < seconds - 2) {
    const frequency = 230 + random() * 170
    const gain = 0.05 + random() * 0.07
    addInto(buffer, at, metalStrike(frequency, gain, 1.1 + random() * 0.7), 1)
    if (random() < 0.45) {
      addInto(
        buffer,
        at + 0.14 + random() * 0.12,
        metalStrike(frequency * 1.02, gain * 0.55, 0.9),
        1,
      )
    }
    at += 2.8 + random() * 5.2
  }
  return normalize(buffer, 0.58)
}

/** A cool stone room with a low, slowly moving hush and rare chimes. */
function templeRoom(seconds) {
  const buffer = windBed(seconds, 331)
  const random = seeded(332)
  drone(buffer, seconds, 73.42, 0.06)
  let at = 6 + random() * 5
  while (at < seconds - 4) {
    addInto(buffer, at, metalStrike(360 + random() * 90, 0.012 + random() * 0.012, 1.6), 1)
    at += 8 + random() * 10
  }
  return normalize(buffer, 0.46)
}

/** A warp-weighted loom with an unsteady hand, not a metronomic tick. */
function loomBed(seconds) {
  const buffer = makeBuffer(seconds)
  const random = seeded(44)
  let at = 0.8
  while (at < seconds - 1) {
    addInto(buffer, at, woodenThud(0.06 + random() * 0.035), 1)
    if (random() < 0.7)
      addInto(buffer, at + 0.06, pluck(150 + random() * 60, 0.3, 0.025, random), 1)
    at += 1.05 + random() * 0.85
  }
  return normalize(buffer, 0.44)
}

/** Hull creaks and small water knocks, spaced across the whole crossing. */
function seaCreaks(seconds) {
  const buffer = makeBuffer(seconds)
  const random = seeded(77)
  let at = 5 + random() * 7
  while (at < seconds - 2) {
    addInto(buffer, at, pluck(48 + random() * 18, 1.4 + random(), 0.075, random), 1)
    addInto(buffer, at, waterSplash(0.035 + random() * 0.03, random), 1)
    at += 7 + random() * 13
  }
  return normalize(buffer, 0.3)
}

/** A low, wordless tone for the temple cue; not a reconstructed hymn. */
function voiceTone(frequency, seconds, gain) {
  const length = Math.round(seconds * SR)
  const out = new Float32Array(length)
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const attack = Math.min(1, t / 0.9)
    const release = Math.min(1, (seconds - t) / 1.6)
    const vibrato = 1 + 0.005 * Math.sin(2 * Math.PI * 4.4 * t)
    const value =
      Math.sin(2 * Math.PI * frequency * vibrato * t) * 0.6 +
      Math.sin(2 * Math.PI * frequency * 2 * t) * 0.18 +
      Math.sin(2 * Math.PI * frequency * 3 * t) * 0.06
    out[i] = value * gain * attack * release
  }
  return out
}

/**
 * A just-intonation seven-note Dorian collection: D E F G A B C. The raised sixth and
 * minor seventh give the modal colour without the flat second that can sound exotic to a
 * modern ear. The Hurrian material is not a key signature or a surviving melody; this is
 * an original collection in a period-adjacent idiom.
 */
const MODAL_SCALE = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 5 / 3, 9 / 5, 2]

function modalNote(root, degree, octave = 0) {
  const index = ((degree % MODAL_SCALE.length) + MODAL_SCALE.length) % MODAL_SCALE.length
  const oct = Math.floor(degree / MODAL_SCALE.length) + octave
  return root * MODAL_SCALE[index] * 2 ** oct
}

/** A breathy end-blown pipe, used to sustain and answer the lyre. */
function pipeTone(frequency, seconds, gain) {
  const length = Math.round(seconds * SR)
  const out = new Float32Array(length)
  const random = seeded(Math.round(frequency * 10))
  let breath = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const attack = Math.min(1, t / 0.16)
    const release = Math.min(1, (seconds - t) / 0.42)
    const vibrato = 1 + 0.004 * Math.sin(2 * Math.PI * 4.7 * t + 0.7)
    breath = breath * 0.92 + (random() * 2 - 1) * 0.08
    const value =
      Math.sin(2 * Math.PI * frequency * vibrato * t) * 0.7 +
      Math.sin(2 * Math.PI * frequency * 2 * t) * 0.1 +
      breath * 0.045
    out[i] = value * gain * attack * release
  }
  return out
}

/**
 * Sing a phrase on the lyre, with the pipe doubling selected long notes. Notes are
 * [scale degree or null, beats]; the rhythm is deliberately not a constant pulse.
 */
function sing(buffer, root, start, notes, beat, gain, random, octave = 0, pipe = 0.3) {
  let at = start
  for (const [degree, beats] of notes) {
    if (degree !== null) {
      const note = modalNote(root, degree, octave)
      const duration = beats * beat
      addInto(
        buffer,
        at,
        pluck(note, Math.min(4.8, duration + 1.8), gain * (0.86 + random() * 0.22), random),
        1,
      )
      if (beats >= 2 && pipe > 0) {
        addInto(buffer, at + 0.02, pipeTone(note, duration * 1.06, gain * pipe), 1)
      }
      if (random() < 0.14) {
        addInto(buffer, at + 0.035, pluck(note * 2, 1.5, gain * 0.1, random), 1)
      }
    }
    at += beats * beat
  }
  return at
}

/** A pipe answers a lyre phrase, with only a ghost of plucked pitch for ensemble. */
function pipeLine(buffer, root, start, notes, beat, gain, octave = 0) {
  let at = start
  for (const [degree, beats] of notes) {
    if (degree !== null) {
      const note = modalNote(root, degree, octave)
      const duration = beats * beat
      addInto(buffer, at, pipeTone(note, duration * 1.08, gain), 1)
      addInto(buffer, at + 0.03, pluck(note, 2.4, gain * 0.12, seeded(degree + 20)), 1)
    }
    at += beats * beat
  }
  return at
}

function drone(buffer, seconds, root, gain) {
  for (let i = 0; i < buffer.length; i += 1) {
    const t = i / SR
    const breathe = 0.68 + 0.32 * Math.sin(2 * Math.PI * 0.045 * t + 1.2)
    buffer[i] +=
      (Math.sin(2 * Math.PI * root * t) * 0.55 +
        Math.sin(2 * Math.PI * root * 1.5 * t) * 0.25 +
        Math.sin(2 * Math.PI * root * 2.01 * t) * 0.12) *
      breathe *
      gain
  }
  return buffer
}

function normalize(buffer, peak = 0.86) {
  let high = 0
  for (const sample of buffer) high = Math.max(high, Math.abs(sample))
  if (high === 0) return buffer
  const scale = peak / high
  for (let i = 0; i < buffer.length; i += 1) buffer[i] *= scale
  return buffer
}

function writeWav(path, samples) {
  const data = Buffer.alloc(samples.length * 2)
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i]))
    data.writeInt16LE(Math.round(sample * 32767), i * 2)
  }
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(SR, 24)
  header.writeUInt32LE(SR * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  writeFileSync(path, Buffer.concat([header, data]))
}

/**
 * The title theme: a lyre melody with pipe heterophony and frame drum. The A and B
 * phrases are singable and return with changed register and ornament, rather than
 * cycling one short pattern.
 */
function titleTheme(seconds) {
  const root = 146.83
  const beat = 0.62
  const buffer = makeBuffer(seconds)
  const random = seeded(1206)
  drone(buffer, seconds, root / 2, 0.04)
  drone(buffer, seconds, root * 0.75, 0.012)

  const a = [
    [0, 2],
    [2, 1],
    [3, 1],
    [4, 2],
    [3, 1],
    [2, 1],
    [0, 3],
    [null, 1],
    [2, 1],
    [3, 1],
    [4, 2],
    [5, 1],
    [4, 1],
    [3, 2],
    [2, 3],
    [null, 1],
    [4, 2],
    [5, 1],
    [6, 1],
    [5, 2],
    [4, 1],
    [3, 1],
    [2, 3],
    [null, 1],
    [0, 2],
    [2, 1],
    [1, 1],
    [0, 2],
    [null, 4],
  ]
  const b = [
    [4, 2],
    [5, 1],
    [6, 2],
    [5, 1],
    [4, 2],
    [3, 3],
    [null, 1],
    [2, 1],
    [3, 1],
    [4, 2],
    [5, 2],
    [6, 2],
    [5, 1],
    [4, 3],
    [null, 1],
    [5, 2],
    [6, 1],
    [7, 2],
    [6, 1],
    [5, 2],
    [4, 3],
    [null, 1],
    [4, 1],
    [3, 1],
    [2, 1],
    [1, 1],
    [0, 4],
    [null, 3],
  ]

  sing(buffer, root, 3, a, beat, 0.1, random, 1, 0.22)
  addInto(buffer, 3, pluck(root, 5, 0.09, random), 1)
  sing(buffer, root, 34, b, beat, 0.115, random, 1, 0.3)
  addInto(buffer, 34, pluck(root, 5, 0.09, random), 1)
  sing(buffer, root, 65, a, beat, 0.12, random, 2, 0.25)
  addInto(buffer, 65, pluck(root * 2, 5, 0.06, random), 1)
  pipeLine(buffer, root, 96, b, beat, 0.055, 1)
  sing(buffer, root, 127, a, beat, 0.105, random, 1, 0.4)
  addInto(buffer, 127, pluck(root, 5, 0.09, random), 1)
  sing(
    buffer,
    root,
    156,
    [
      [0, 3],
      [4, 2],
      [2, 2],
      [0, 5],
    ],
    beat,
    0.09,
    random,
    1,
    0.45,
  )

  for (const [at, gain] of [
    [30, 0.07],
    [32, 0.04],
    [61, 0.06],
    [93, 0.075],
    [124, 0.05],
    [154, 0.035],
  ]) {
    if (at < seconds - 1) addInto(buffer, at, frameDrum(gain, random, 0.94), 1)
  }
  return normalize(buffer, 0.62)
}

/**
 * The temple cue: lyre calls answered by a pipe, with a low room and sparse metal.
 * It is a practiced hymn shape, not an invented text or a surviving melody.
 */
function templeTheme(seconds) {
  const root = 146.83
  const beat = 0.58
  const buffer = makeBuffer(seconds)
  const random = seeded(1230)
  drone(buffer, seconds, root / 2, 0.065)
  drone(buffer, seconds, 110, 0.015)

  const call = [
    [0, 3],
    [2, 1],
    [3, 2],
    [4, 3],
    [3, 1],
    [2, 2],
    [0, 5],
    [null, 2],
    [2, 2],
    [3, 1],
    [4, 3],
    [5, 1],
    [4, 2],
    [3, 3],
    [2, 5],
    [null, 2],
  ]
  const answer = [
    [4, 3],
    [5, 1],
    [6, 2],
    [5, 3],
    [4, 1],
    [3, 2],
    [4, 5],
    [null, 2],
    [5, 2],
    [6, 1],
    [7, 3],
    [6, 1],
    [5, 2],
    [4, 3],
    [2, 5],
    [null, 2],
  ]

  sing(buffer, root, 4, call, beat, 0.09, random, 1, 0.2)
  pipeLine(buffer, root, 28, answer, beat, 0.065, 1)
  sing(buffer, root, 52, call, beat, 0.085, random, 1, 0.32)
  pipeLine(buffer, root, 76, answer, beat, 0.06, 2)
  sing(
    buffer,
    root,
    100,
    [
      [0, 3],
      [4, 2],
      [3, 2],
      [2, 3],
      [0, 7],
    ],
    beat,
    0.08,
    random,
    1,
    0.4,
  )
  sing(
    buffer,
    root,
    114,
    [
      [0, 4],
      [2, 2],
      [3, 2],
      [4, 4],
      [2, 6],
      [0, 8],
    ],
    beat,
    0.07,
    random,
    1,
    0.28,
  )
  pipeLine(
    buffer,
    root,
    124,
    [
      [0, 4],
      [2, 2],
      [3, 2],
      [0, 8],
    ],
    beat,
    0.04,
    1,
  )

  for (const at of [2, 26, 50, 74, 98, 122, 142]) {
    if (at < seconds - 3) {
      addInto(buffer, at, metalStrike(392 + random() * 35, 0.01, 2.2), 1)
      addInto(buffer, at + 0.24, metalStrike(293, 0.005, 1.5), 1)
    }
  }
  addInto(buffer, 119, voiceTone(146.83, 9, 0.012), 1)
  return normalize(buffer, 0.44)
}

function buildGenerated() {
  mkdirSync(GENERATED, { recursive: true })
  const files = {
    'wind-bed.wav': windBed(180),
    'temple-drone.wav': templeRoom(180),
    'smithy-bed.wav': smithyBed(160),
    'loom-bed.wav': loomBed(160),
    'sea-creaks.wav': seaCreaks(180),
    'music-title.wav': titleTheme(168),
    'music-temple.wav': templeTheme(150),
  }
  for (const [name, samples] of Object.entries(files)) {
    writeWav(join(GENERATED, name), samples)
  }

  const balance = makeBuffer(1.5)
  addInto(balance, 0.05, metalStrike(880, 0.32), 1)
  addInto(balance, 0.52, metalStrike(660, 0.24), 1)
  addInto(balance, 0.52, woodenThud(0.06), 1)
  const hammer = makeBuffer(1.4)
  addInto(hammer, 0.04, metalStrike(310, 0.44, 1.25), 1)
  addInto(hammer, 0.04, waterSplash(0.05, seeded(9)), 1)
  const oar = makeBuffer(2.4)
  addInto(oar, 0.08, waterSplash(0.24, seeded(10)), 1)
  addInto(oar, 0.55, woodenThud(0.12), 1)
  addInto(oar, 0.88, waterSplash(0.12, seeded(11)), 1)
  const gate = makeBuffer(2.6)
  addInto(gate, 0.08, woodenThud(0.34), 1)
  addInto(gate, 0.2, pluck(48, 1.8, 0.16, seeded(12)), 1)
  addInto(gate, 1.25, woodenThud(0.09), 1)
  for (const [name, samples] of Object.entries({ balance, hammer, oar, gate })) {
    writeWav(join(GENERATED, `sfx-${name}.wav`), normalize(samples, 0.84))
  }
}

/* --------------------------------------------------------------------------
 * Mixing
 * ------------------------------------------------------------------------ */

function mixTrack({ file, duration, sources, fade = 0.16, bitrate = '112k' }) {
  const args = ['-hide_banner', '-loglevel', 'error', '-y']
  for (const source of sources) args.push('-i', source.path)
  const chains = sources.map((source, index) => {
    const start = source.start ?? 0
    const filters = [
      source.loop ? 'aloop=loop=-1:size=2147483647' : null,
      `atrim=start=${start}:duration=${duration}`,
      'asetpts=PTS-STARTPTS',
      source.filter,
      `volume=${source.volume}`,
    ].filter(Boolean)
    return `[${index}:a]${filters.join(',')}[a${index}]`
  })
  const inputs = sources.map((_, index) => `[a${index}]`).join('')
  chains.push(
    `${inputs}amix=inputs=${sources.length}:duration=longest:normalize=0,` +
      `alimiter=limit=0.92,loudnorm=I=-24:TP=-3:LRA=11,` +
      `afade=t=in:st=0:d=${fade},` +
      `afade=t=out:st=${(duration - fade).toFixed(2)}:d=${fade}[mix]`,
  )
  args.push(
    '-filter_complex',
    chains.join(';'),
    '-map',
    '[mix]',
    '-t',
    String(duration),
    '-c:a',
    'libmp3lame',
    '-b:a',
    bitrate,
    '-ar',
    '44100',
    '-ac',
    '2',
    join(OUT, file),
  )
  run('ffmpeg', args)
  console.log(`built ${file}`)
}

function originalMusicTrack({ file, wav, duration, fade = 0.5 }) {
  run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    join(GENERATED, wav),
    '-t',
    String(duration),
    '-af',
    `highpass=f=35,aecho=0.82:0.68:70|160:0.16|0.06,loudnorm=I=-24:TP=-3:LRA=11,` +
      `afade=t=in:st=0:d=${fade},afade=t=out:st=${(duration - fade).toFixed(2)}:d=${fade}`,
    '-c:a',
    'libmp3lame',
    '-b:a',
    '112k',
    '-ar',
    '44100',
    '-ac',
    '2',
    join(OUT, file),
  ])
  console.log(`built ${file}`)
}

function originalSfx({ file, wav }) {
  run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    wav,
    '-af',
    'loudnorm=I=-20:TP=-3:LRA=7',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '128k',
    '-ar',
    '44100',
    '-ac',
    '2',
    join(OUT, file),
  ])
  console.log(`built ${file}`)
}

/* --------------------------------------------------------------------------
 * The slice's catalog
 * ------------------------------------------------------------------------ */

function sourcesFor(track) {
  return track.sources.map((source) => ({
    name: source.name,
    url: source.page,
    author: source.author,
    performer: source.performer,
    recordingDate: source.recordingDate,
    license: source.license,
    modification: source.modification,
  }))
}

function manifestEntry(track) {
  return {
    id: track.id,
    kind: track.kind,
    file: track.file,
    title: track.title,
    duration: track.duration,
    loop: track.loop,
    volume: track.volume,
    environment: track.environment ?? null,
    layers: track.layers ?? [],
    source: track.sources.map((source) => source.name).join(' + '),
    performer: track.sources.map((source) => source.performer).join(' + '),
    recordingDate: [...new Set(track.sources.map((source) => source.recordingDate))].join(' / '),
    sources: sourcesFor(track),
    license: track.sources.every((source) => source.license === 'cc0') ? 'cc0' : 'mixed',
    use: 'shipped',
    reviewStatus: 'licensed',
    note: track.note,
  }
}

const TRACKS = [
  {
    id: 'audio.ambient.sea',
    kind: 'ambience',
    file: 'sea.mp3',
    title: 'Open water',
    loop: true,
    duration: 180,
    volume: 0.27,
    environment: 'sea',
    layers: ['waves', 'wind', 'ship-creak'],
    sources: [
      fieldSource(265, 4, 180, 0.56, 'lowpass=f=6000,highpass=f=70', true),
      fieldSource(2573, 20, 110, 0.05, 'lowpass=f=3200,highpass=f=180'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.3),
      generatedSource('Sea creaks', join(GENERATED, 'sea-creaks.wav'), 0.28),
    ],
    note: 'Open water, not a storm: waves and wind across three minutes, with a wooden hull working now and then.',
  },
  {
    id: 'audio.ambient.ugarit.harbour',
    kind: 'ambience',
    file: 'ugarit-harbour.mp3',
    title: 'Ugarit harbor',
    loop: true,
    duration: 150,
    volume: 0.27,
    environment: 'harbour',
    layers: ['gulls', 'water', 'quay-murmur'],
    sources: [
      fieldSource(2573, 24, 110, 0.23, 'highpass=f=180,lowpass=f=6000'),
      fieldSource(265, 10, 150, 0.35, 'lowpass=f=6500,highpass=f=80', true),
      fieldSource(2728, 40, 150, 0.07, 'lowpass=f=1700,highpass=f=120'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.16),
    ],
    note: 'Gulls kept soft and distant, water at the mole, and a low quay murmur; no port machinery.',
  },
  {
    id: 'audio.ambient.ugarit.market',
    kind: 'ambience',
    file: 'ugarit-market.mp3',
    title: 'Ugarit market',
    loop: true,
    duration: 180,
    volume: 0.24,
    environment: 'market',
    layers: ['crowd-murmur', 'footsteps', 'distant-harbour'],
    sources: [
      fieldSource(2728, 12, 180, 0.8, 'highpass=f=120,lowpass=f=6200'),
      fieldSource(2573, 32, 90, 0.03, 'lowpass=f=3000'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.1, 'lowpass=f=1800'),
    ],
    note: 'A working market murmur with no intelligible modern speech, carried over three minutes.',
  },
  {
    id: 'audio.ambient.ugarit.temple',
    kind: 'ambience',
    file: 'ugarit-temple.mp3',
    title: 'Ugarit temple',
    loop: true,
    duration: 180,
    volume: 0.22,
    environment: 'temple',
    layers: ['stone-room', 'wind', 'oil-lamp-hush'],
    sources: [
      fieldSource(265, 20, 180, 0.14, 'lowpass=f=800,highpass=f=60', true),
      generatedSource('Temple room', join(GENERATED, 'temple-drone.wav'), 0.55),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.08, 'lowpass=f=900'),
    ],
    note: 'A cool stone room, a low breathing hush and rare metal; no bell, choir or modern reverb.',
  },
  {
    id: 'audio.ambient.ugarit.workshops',
    kind: 'ambience',
    file: 'ugarit-workshops.mp3',
    title: 'Ugarit workshop quarter',
    loop: true,
    duration: 160,
    volume: 0.25,
    environment: 'workshop',
    layers: ['loom', 'kiln', 'voices'],
    sources: [
      fieldSource(2728, 30, 160, 0.22, 'lowpass=f=2400,highpass=f=140'),
      fieldSource(30, 6, 160, 0.24, 'lowpass=f=1800', true),
      generatedSource('Loom bed', join(GENERATED, 'loom-bed.wav'), 0.42),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.07, 'lowpass=f=1200'),
    ],
    note: 'A warp-weighted loom beaten by an unsteady hand, a kiln, and a low household murmur.',
  },
  {
    id: 'audio.ambient.ugarit.night',
    kind: 'ambience',
    file: 'ugarit-night.mp3',
    title: 'Ugarit after dark',
    loop: true,
    duration: 150,
    volume: 0.23,
    environment: 'night',
    layers: ['water', 'crickets', 'distant-dogs'],
    sources: [
      fieldSource(265, 25, 150, 0.32, 'lowpass=f=5000', true),
      fieldSource(1020, 0, 150, 0.08, 'highpass=f=1800,lowpass=f=6000', true),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.13, 'lowpass=f=1200'),
    ],
    note: 'Water against hulls and dry-field crickets; the dogs are left to the written night.',
  },
  {
    id: 'audio.ambient.cyprus.yard',
    kind: 'ambience',
    file: 'cyprus-yard.mp3',
    title: 'The copper yard',
    loop: true,
    duration: 140,
    volume: 0.25,
    environment: 'harbour',
    layers: ['gulls', 'water', 'yard-murmur'],
    sources: [
      fieldSource(2573, 28, 110, 0.17, 'highpass=f=180,lowpass=f=6000'),
      fieldSource(265, 9, 140, 0.3, 'lowpass=f=6500,highpass=f=80', true),
      fieldSource(2728, 80, 140, 0.07, 'lowpass=f=1600,highpass=f=120'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.12),
    ],
    note: 'A smaller, drier harbor: gulls, water, and a low yard of voices.',
  },
  {
    id: 'audio.ambient.cyprus.smithy',
    kind: 'ambience',
    file: 'cyprus-smithy.mp3',
    title: 'The smithy',
    loop: true,
    duration: 150,
    volume: 0.24,
    environment: 'workshop',
    layers: ['anvil', 'forge', 'bellows'],
    sources: [
      generatedSource('Smithy bed', join(GENERATED, 'smithy-bed.wav'), 0.55),
      fieldSource(30, 12, 150, 0.22, 'lowpass=f=1400', true),
      fieldSource(3589, 0, 26, 0.09, 'highpass=f=100'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.05, 'lowpass=f=1000'),
    ],
    note: 'Irregular hammered metal and a working forge; the anvil recording is modern material, not a claim about a Bronze Age workshop.',
  },
  {
    id: 'audio.ambient.cyprus.inn',
    kind: 'ambience',
    file: 'cyprus-inn.mp3',
    title: 'The inn',
    loop: true,
    duration: 140,
    volume: 0.22,
    environment: 'inn',
    layers: ['hearth', 'low-voices'],
    sources: [
      fieldSource(30, 18, 140, 0.34, 'lowpass=f=1600', true),
      fieldSource(2728, 110, 140, 0.07, 'lowpass=f=1400,highpass=f=100'),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.06, 'lowpass=f=900'),
    ],
    note: 'A hearth and a low room of voices, deliberately without intelligible speech.',
  },
  {
    id: 'audio.ambient.cyprus.night',
    kind: 'ambience',
    file: 'cyprus-night.mp3',
    title: 'The Cypriot night',
    loop: true,
    duration: 150,
    volume: 0.23,
    environment: 'night',
    layers: ['sea', 'frogs', 'cistern'],
    sources: [
      fieldSource(265, 24, 150, 0.3, 'lowpass=f=4500', true),
      fieldSource(997, 5, 150, 0.07, 'highpass=f=160,lowpass=f=3500', true),
      generatedSource('Wind bed', join(GENERATED, 'wind-bed.wav'), 0.13, 'lowpass=f=1100'),
    ],
    note: 'The sea is louder than it should be, and frogs keep at the cistern.',
  },
  {
    id: 'audio.music.title',
    kind: 'music',
    file: 'music-title.mp3',
    title: 'The traveler’s theme',
    loop: true,
    duration: 168,
    volume: 0.16,
    sources: [generatedSource('The traveler’s theme', join(GENERATED, 'music-title.wav'), 0.62)],
    note: 'An original lyre melody answered by an end-blown pipe, with frame drum and a just-intonation modal drone. Period-informed atmosphere, not a surviving melody or a reconstruction.',
  },
  {
    id: 'audio.music.temple',
    kind: 'music',
    file: 'music-temple.mp3',
    title: 'A hymn practiced',
    loop: true,
    duration: 150,
    volume: 0.14,
    sources: [generatedSource('A hymn practiced', join(GENERATED, 'music-temple.wav'), 0.44)],
    note: 'An original wordless hymn shape: lyre calls, pipe answers, a low room and sparse metal. No reconstructed text, language or surviving melody.',
  },
  {
    id: 'audio.sfx.balance',
    kind: 'sfx',
    file: 'sfx-balance.mp3',
    title: 'Weighed silver',
    loop: false,
    duration: 1.5,
    volume: 0.36,
    sources: [generatedSource('Weighed silver', join(GENERATED, 'sfx-balance.wav'), 0.84)],
    note: 'Two small metal strikes for a completed trade. It is a game cue, not a coin.',
  },
  {
    id: 'audio.sfx.hammer',
    kind: 'sfx',
    file: 'sfx-hammer.mp3',
    title: 'Hammer on bronze',
    loop: false,
    duration: 1.4,
    volume: 0.34,
    sources: [generatedSource('Hammer on bronze', join(GENERATED, 'sfx-hammer.wav'), 0.84)],
    note: 'A single hammered-metal strike for entering the smithy.',
  },
  {
    id: 'audio.sfx.oar',
    kind: 'sfx',
    file: 'sfx-oar.mp3',
    title: 'Oar and water',
    loop: false,
    duration: 2.4,
    volume: 0.37,
    sources: [generatedSource('Oar and water', join(GENERATED, 'sfx-oar.wav'), 0.84)],
    note: 'Water and a wooden knock for taking passage.',
  },
  {
    id: 'audio.sfx.gate',
    kind: 'sfx',
    file: 'sfx-gate.mp3',
    title: 'The gate',
    loop: false,
    duration: 2.6,
    volume: 0.38,
    sources: [generatedSource('The gate', join(GENERATED, 'sfx-gate.wav'), 0.84)],
    note: 'A wooden gate and its bar for stepping ashore into a new journey.',
  },
]

async function main() {
  mkdirSync(OUT, { recursive: true })
  mkdirSync(join(ROOT, 'assets', 'audio'), { recursive: true })
  for (const id of Object.keys(SOURCES)) await downloadSource(id)
  buildGenerated()

  const mixed = TRACKS.filter((track) => track.kind === 'ambience')
  for (const track of mixed) mixTrack(track)
  for (const track of TRACKS.filter((track) => track.kind === 'music')) {
    const isTemple = track.file.includes('temple')
    originalMusicTrack({
      file: track.file,
      wav: isTemple ? 'music-temple.wav' : 'music-title.wav',
      duration: track.duration,
    })
  }
  for (const track of TRACKS.filter((track) => track.kind === 'sfx')) {
    originalSfx({ file: track.file, wav: track.sources[0].path })
  }

  writeFileSync(
    MANIFEST,
    `${JSON.stringify(
      {
        version: 1,
        updated: '2026-12-07',
        note: 'Shipped exploratory audio. Field recordings are CC0; music and effects are original synthesis dedicated to CC0. The music is period-informed atmosphere, not a reconstruction of a surviving melody.',
        assets: TRACKS.map(manifestEntry),
      },
      null,
      2,
    )}\n`,
  )
  console.log(`wrote ${MANIFEST}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
