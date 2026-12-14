/**
 * The score. Eight named pieces, written as phrases over leitmotifs rather than as one
 * looping pattern.
 *
 * Why it is shaped this way:
 *
 * - **Period-adjacent, not a reconstruction.** The instruments are those the eastern
 *   Mediterranean had in the Late Bronze Age or just before it: the seven-string lyre, the
 *   long-necked lute, single and double reed pipes, frame and hand drums, a bronze sistrum and
 *   cymbal, a conch-like horn and the wordless voice. The modes are the ones the surviving
 *   Hurrian and Aegean material is read in (Dorian, Phrygian, Mixolydian), played in just
 *   intonation, so the colour is old without a flat second pasted on top.
 * - **Leitmotifs carry the story.** `wanderer`, `road`, `water`, `name`, `hearth` and `seal` are
 *   short cells. Every piece states some of them, develops them (transposed, inverted,
 *   augmented, ornamented, sequenced) and returns to them, so a cue says who and where it is
 *   rather than only what mood it is.
 * - **Structure, not repetition.** Each piece has an intro, A, A', B, a development, A'' and a
 *   coda, with a changed register or instrument at each section, rests at the seams, and a
 *   cadence that means something (open fifth for a promise, minor third for a loss).
 * - **Nothing grating by construction.** No note above the lyre's top string except the quiet
 *   cymbal, gains kept low and unequal, phrases spaced, no metronomic loop, and every peak
 *   normalised well under full scale before the loudness pass.
 *
 * This is an authoring module: `pnpm audio:build` renders it to WAV, then to MP3.
 */

export const SR = 44_100

/* --------------------------------------------------------------------------
 * Buffers and randomness
 * ------------------------------------------------------------------------ */

export function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeBuffer(seconds) {
  return new Float32Array(Math.ceil(seconds * SR))
}

export function addInto(target, startSeconds, source, gain = 1) {
  const start = Math.max(0, Math.round(startSeconds * SR))
  if (start >= target.length) return
  const length = Math.min(source.length, target.length - start)
  for (let i = 0; i < length; i += 1) target[start + i] += source[i] * gain
}

export function normalize(buffer, peak = 0.72) {
  let high = 0
  for (const sample of buffer) {
    const value = Math.abs(sample)
    if (value > high) high = value
  }
  if (high === 0) return buffer
  const scale = peak / high
  for (let i = 0; i < buffer.length; i += 1) buffer[i] *= scale
  return buffer
}

function wavBytes(samples) {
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
  return Buffer.concat([header, data])
}

export function wavBuffer(samples) {
  return wavBytes(samples)
}

/* --------------------------------------------------------------------------
 * The modes
 * ------------------------------------------------------------------------ */

/** Just-intonation degrees as ratios of the root, two octaves deep. */
export const MODES = {
  /** D E F G A B C — the plain, open colour; used for the road and the gate. */
  dorian: [
    1,
    9 / 8,
    6 / 5,
    4 / 3,
    3 / 2,
    5 / 3,
    9 / 5,
    2,
    9 / 4,
    12 / 5,
    8 / 3,
    3,
    10 / 3,
    18 / 5,
    4,
  ],
  /** D E♭ F G A B♭ C — one flat second for grief and night; used sparingly. */
  phrygian: [
    1,
    16 / 15,
    6 / 5,
    4 / 3,
    3 / 2,
    8 / 5,
    9 / 5,
    2,
    32 / 15,
    12 / 5,
    8 / 3,
    3,
    16 / 5,
    18 / 5,
    4,
  ],
  /** D E F♯ G A B C — a raised third for daylight and craft. */
  mixolydian: [
    1,
    9 / 8,
    5 / 4,
    4 / 3,
    3 / 2,
    5 / 3,
    9 / 5,
    2,
    9 / 4,
    5 / 2,
    8 / 3,
    3,
    10 / 3,
    18 / 5,
    4,
  ],
}

/** The frequency of a scale degree, where degree 0 is the root and 7 is its octave. */
export function degreeFreq(root, mode, degree) {
  const scale = MODES[mode] ?? MODES.dorian
  const index = ((degree % 7) + 7) % 7
  const octave = Math.floor(degree / 7)
  return root * scale[index] * 2 ** octave
}

/* --------------------------------------------------------------------------
 * Motifs — the cells the whole score is built from
 * ------------------------------------------------------------------------ */

/** [degree, beats] pairs; `null` is a rest. Degrees are modal, 0 = the root. */
export const MOTIFS = {
  /** The traveller: a rising fourth, then a stepwise settling. His name in music. */
  wanderer: [
    [0, 2],
    [3, 1],
    [4, 1],
    [3, 2],
    [2, 1],
    [1, 1],
    [0, 3],
    [null, 1],
  ],
  /** The road: the same cell set in motion, never quite landing. */
  road: [
    [2, 1],
    [4, 1],
    [5, 1],
    [4, 1],
    [3, 1],
    [2, 1],
    [4, 2],
    [null, 1],
    [3, 1],
    [2, 1],
    [1, 1],
    [0, 3],
  ],
  /** Water: a falling fifth held open, the sound of the crossing. */
  water: [
    [4, 3],
    [null, 1],
    [2, 2],
    [null, 2],
    [0, 4],
    [null, 2],
  ],
  /** The name written in a register: a three-note cell that keeps changing its third. */
  name: [
    [0, 1],
    [1, 1],
    [2, 2],
    [1, 1],
    [0, 3],
    [null, 1],
  ],
  /** The hearth: a warm turn that ends where it began, for rooms and markets. */
  hearth: [
    [2, 2],
    [3, 1],
    [4, 1],
    [3, 2],
    [2, 1],
    [0, 3],
    [null, 1],
  ],
  /** The seal: a descent that stops on the fifth. A promise, not a close. */
  seal: [
    [6, 2],
    [5, 1],
    [4, 1],
    [3, 2],
    [4, 4],
  ],
}

/* --------------------------------------------------------------------------
 * Transformations — how a motif is developed instead of repeated
 * ------------------------------------------------------------------------ */

/** Shift every degree by `steps`, keeping rests. */
export function transpose(notes, steps) {
  return notes.map(([degree, beats]) => [degree === null ? null : degree + steps, beats])
}

/** Mirror a cell about `pivot`, so it answers itself. */
export function invert(notes, pivot = 2) {
  return notes.map(([degree, beats]) => [degree === null ? null : pivot * 2 - degree, beats])
}

/** Stretch (factor > 1) or compress a cell in time. */
export function augment(notes, factor) {
  return notes.map(([degree, beats]) => [degree, beats * factor])
}

/** Add a soft upper neighbour before each long note; the lyre's way of ornamenting. */
export function ornament(notes) {
  const out = []
  for (const [degree, beats] of notes) {
    if (degree === null) {
      out.push([null, beats])
      continue
    }
    if (beats >= 2) {
      out.push([degree + 1, 0.5])
      out.push([degree, beats - 0.5])
    } else {
      out.push([degree, beats])
    }
  }
  return out
}

/** Repeat a cell one step higher, answered by its original: sequence, not loop. */
export function sequence(notes, steps = 1) {
  return [...transpose(notes, steps), ...notes]
}

/** The length of a phrase in beats. */
export function span(notes) {
  return notes.reduce((total, [, beats]) => total + beats, 0)
}

/* --------------------------------------------------------------------------
 * Instruments
 * ------------------------------------------------------------------------ */

/**
 * The seven-string lyre. A plucked string with a second course an octave above at low gain,
 * a soft damping tail and no harsh upper partials; the low-pass on the way out is what keeps
 * a long piece from tiring the ear.
 */
export function lyre(freq, seconds, gain, seed, { bright = 0.1, damping = 1.9 } = {}) {
  const length = Math.max(1, Math.round(seconds * SR))
  const delayLength = Math.max(2, Math.round(SR / freq))
  const random = seeded(Math.round(freq * 7) + seed)
  const delay = new Float32Array(delayLength)
  for (let i = 0; i < delayLength; i += 1) delay[i] = random() * 2 - 1
  const out = new Float32Array(length)
  let smooth = 0
  for (let i = 0; i < length; i += 1) {
    const index = i % delayLength
    const value = delay[index]
    const next = delay[(index + 1) % delayLength]
    delay[index] = 0.997 * 0.5 * (delay[index] + next)
    const envelope = Math.exp(-i / (SR * damping)) * (1 - Math.exp(-i / (SR * 0.004)))
    smooth = smooth * 0.82 + value * 0.18
    out[i] = (value * (1 - bright) + smooth * bright) * gain * envelope
  }
  return out
}

/**
 * The long-necked lute: rounder and shorter than the lyre, with a little body resonance. It
 * answers the lyre rather than doubling it, so two plucked voices never sound like one
 * thickened one.
 */
export function lute(freq, seconds, gain, seed) {
  const length = Math.max(1, Math.round(seconds * SR))
  const out = new Float32Array(length)
  const random = seeded(Math.round(freq * 11) + seed)
  const body = lyre(freq, seconds, 1, seed + 3, { bright: 0.35, damping: 1.2 })
  let resonance = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    resonance =
      resonance * 0.996 + Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.12 + (random() - 0.5) * 0.006
    out[i] = (body[i] * 0.78 + resonance * Math.exp(-t * 2.6)) * gain
  }
  return out
}

/** A single end-blown reed pipe: breathy, narrow, with a light vibrato. */
export function pipe(freq, seconds, gain, seed = 1, { breath = 0.045 } = {}) {
  const length = Math.max(1, Math.round(seconds * SR))
  const random = seeded(Math.round(freq * 13) + seed)
  const out = new Float32Array(length)
  let noise = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const attack = Math.min(1, t / 0.18)
    const release = Math.min(1, (seconds - t) / 0.45)
    const vibrato = 1 + 0.004 * Math.sin(2 * Math.PI * 4.6 * t + 0.7)
    noise = noise * 0.92 + (random() * 2 - 1) * 0.08
    const value =
      Math.sin(2 * Math.PI * freq * vibrato * t) * 0.68 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.09 +
      noise * breath
    out[i] = value * gain * attack * release
  }
  return out
}

/**
 * The double pipe: two reeds a fourth apart, one of them a hair flat so the pair beats
 * slowly. It is the sound of a pair of players and the reason the temple cue breathes.
 */
export function doublePipe(freq, seconds, gain, seed = 1) {
  const length = Math.round(seconds * SR)
  const a = pipe(freq, seconds, gain * 0.55, seed)
  const b = pipe(freq * (4 / 3) * 0.996, seconds, gain * 0.34, seed + 5, { breath: 0.03 })
  const out = new Float32Array(length)
  for (let i = 0; i < length; i += 1) out[i] = (a[i] ?? 0) + (b[i] ?? 0)
  return out
}

/** A frame drum: skin and air, not a kick and not a metronome tick. */
export function frameDrum(gain, seed, { pitch = 1, decay = 8 } = {}) {
  const length = Math.round(0.8 * SR)
  const out = new Float32Array(length)
  const random = seeded(seed)
  let skin = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const envelope = Math.exp(-t * decay)
    const body = Math.sin(2 * Math.PI * (68 * pitch - 16 * t) * t)
    skin = skin * 0.9 + (random() * 2 - 1) * 0.1
    out[i] = (body * 0.72 + skin * 0.5) * envelope * gain
  }
  return out
}

/** A hand drum held under the arm: higher, drier, played with the fingers. */
export function handDrum(gain, seed) {
  const length = Math.round(0.4 * SR)
  const out = new Float32Array(length)
  const random = seeded(seed)
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const envelope = Math.exp(-t * 16)
    const tone = Math.sin(2 * Math.PI * (196 - 40 * t) * t)
    out[i] = (tone * 0.6 + (random() * 2 - 1) * 0.25 * Math.exp(-t * 30)) * envelope * gain
  }
  return out
}

/** A bronze sistrum: several tiny jingles, never loud enough to prickle. */
export function sistrum(gain, seed) {
  const length = Math.round(0.9 * SR)
  const out = new Float32Array(length)
  const random = seeded(seed)
  const partials = [1, 2.4, 3.9]
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    let value = 0
    for (const partial of partials) {
      value += Math.sin(2 * Math.PI * 1180 * partial * t) * Math.exp(-t * (11 + partial))
    }
    out[i] = (value * 0.06 + (random() * 2 - 1) * 0.02) * gain * Math.exp(-t * 6)
  }
  return out
}

/** A small bronze cymbal, struck off the beat and allowed to die away. */
export function cymbal(gain, seed = 1) {
  const length = Math.round(2.4 * SR)
  const out = new Float32Array(length)
  const random = seeded(seed)
  const partials = [1, 2.76, 5.4, 8.93]
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    let value = 0
    for (let p = 0; p < partials.length; p += 1) {
      value += Math.sin(2 * Math.PI * 294 * partials[p] * t) * Math.exp(-t * (4.6 + p * 1.8))
    }
    value += (random() * 2 - 1) * 0.35
    out[i] = value * gain * Math.exp(-t * 1.9)
  }
  return out
}

/** A conch or a long bronze horn: one low call, mostly breath. */
export function horn(freq, seconds, gain) {
  const length = Math.round(seconds * SR)
  const out = new Float32Array(length)
  const random = seeded(Math.round(freq))
  let noise = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const attack = Math.min(1, t / 0.5)
    const release = Math.min(1, (seconds - t) / 0.9)
    noise = noise * 0.985 + (random() * 2 - 1) * 0.015
    const value =
      Math.sin(2 * Math.PI * freq * t) * 0.5 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.16 +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.07 +
      noise * 0.12
    out[i] = value * gain * attack * release
  }
  return out
}

/** A wordless voice, never a text: one syllable held, with the choir at low gain. */
export function voice(freq, seconds, gain, seed = 1) {
  const length = Math.round(seconds * SR)
  const out = new Float32Array(length)
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const attack = Math.min(1, t / 1.1)
    const release = Math.min(1, (seconds - t) / 1.8)
    const vibrato = 1 + 0.005 * Math.sin(2 * Math.PI * 4.2 * t + seed)
    const value =
      Math.sin(2 * Math.PI * freq * vibrato * t) * 0.52 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.14 +
      Math.sin(2 * Math.PI * freq * 3.01 * t) * 0.05
    out[i] = value * gain * attack * release
  }
  return out
}

/** A struck wooden box: the loom's beam, a door frame, a barrel lid. */
export function struckBox(gain, seed, freq = 150) {
  const length = Math.round(0.7 * SR)
  const out = new Float32Array(length)
  const random = seeded(seed)
  let filtered = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SR
    const envelope = Math.exp(-t * 13)
    filtered = filtered * 0.82 + (random() * 2 - 1) * 0.18
    out[i] = (Math.sin(2 * Math.PI * freq * t) * 0.55 + filtered * 0.2) * envelope * gain
  }
  return out
}

/** A low open fifth that breathes; the floor under every piece. */
export function drone(buffer, seconds, root, gain, { fifth = 0.28, octave = 0.1 } = {}) {
  const rate = 0.043
  for (let i = 0; i < buffer.length; i += 1) {
    const t = i / SR
    const breathe = 0.66 + 0.34 * Math.sin(2 * Math.PI * rate * t + 1.2)
    buffer[i] +=
      (Math.sin(2 * Math.PI * root * t) * 0.6 +
        Math.sin(2 * Math.PI * root * 1.5 * t) * fifth +
        Math.sin(2 * Math.PI * root * 2.005 * t) * octave) *
      breathe *
      gain
  }
  return buffer
}

/* --------------------------------------------------------------------------
 * Playing a phrase
 * ------------------------------------------------------------------------ */

/**
 * Play one phrase with one instrument. `notes` are [degree, beats]; a null degree is a rest,
 * which is what keeps a long piece from feeling relentless.
 */
export function playPhrase(
  buffer,
  {
    notes,
    start,
    beat,
    root,
    mode = 'dorian',
    instrument = 'lyre',
    gain = 0.1,
    seed = 1,
    octave = 0,
    droneDegree = null,
    droneGain = 0.02,
  },
) {
  let at = start
  let index = 0
  for (const [degree, beats] of notes) {
    if (degree !== null) {
      const freq = degreeFreq(root, mode, degree + octave * 7)
      const duration = beats * beat
      if (instrument === 'lyre') {
        addInto(buffer, at, lyre(freq, Math.min(6, duration + 2.2), gain, seed + index), 1)
        addInto(
          buffer,
          at,
          lyre(freq * 2, Math.min(4, duration + 1.2), gain * 0.12, seed + index),
          1,
        )
      } else if (instrument === 'lute') {
        addInto(buffer, at, lute(freq, Math.min(4, duration + 1.4), gain, seed + index), 1)
      } else if (instrument === 'pipe') {
        addInto(buffer, at, pipe(freq, duration * 1.08, gain, seed + index), 1)
        addInto(buffer, at + 0.03, lyre(freq, 2.2, gain * 0.1, seed + index), 1)
      } else if (instrument === 'doublePipe') {
        addInto(buffer, at, doublePipe(freq, duration * 1.06, gain, seed + index), 1)
      } else if (instrument === 'voice') {
        addInto(buffer, at, voice(freq, duration * 1.15, gain, seed + index), 1)
      } else if (instrument === 'horn') {
        addInto(buffer, at, horn(freq, duration * 1.1, gain), 1)
      }
      if (droneDegree !== null) {
        addInto(
          buffer,
          at,
          pipe(degreeFreq(root, mode, droneDegree), duration * 1.1, droneGain, seed + 9),
          1,
        )
      }
    }
    at += beats * beat
    index += 1
  }
  return at
}

/* --------------------------------------------------------------------------
 * The pieces
 * ------------------------------------------------------------------------ */

/**
 * Every song returns { seconds, build(buffer) }. The pieces are written in sections that are
 * named in their note, so a reader can hear (or check) the plan.
 */

const D3 = 146.83
const A2 = 110
const G3 = 196

/**
 * 1. The Wanderer's Road — the main theme. Pregame screens, and the sound of a run starting.
 * Plan: intro (drone and a bare lyre statement) · A (lyre sings the wanderer) · A' (the lute
 * answers a fourth below) · B (the road, in mixolydian, moving) · development (the wanderer
 * inverted, over a walking bass) · A'' (full ensemble, choir and sistrum) · coda (the cell
 * alone, ending on the fifth: the road is not finished).
 */
export function theWanderersRoad(seconds = 184) {
  const beat = 0.86
  return {
    seconds,
    build(buffer) {
      const random = seeded(4101)
      drone(buffer, seconds, D3 / 2, 0.05)
      drone(buffer, seconds, A2, 0.016, { fifth: 0.2 })

      // Intro: the cell twice, quiet, with the room still settling.
      playPhrase(buffer, {
        notes: augment(MOTIFS.wanderer, 1.5),
        start: 2,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.085,
        seed: 11,
        octave: 1,
      })
      addInto(buffer, 2, cymbal(0.03, 2), 1)

      // A: the theme proper, with the pipe doubling only the long notes.
      let at = 14
      at = playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.1,
        seed: 21,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: ornament(MOTIFS.wanderer),
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.095,
        seed: 22,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: transpose(MOTIFS.wanderer, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.05,
        seed: 23,
        octave: 1,
      })
      for (const [offset, gain] of [
        [14, 0.05],
        [27, 0.03],
        [39, 0.045],
      ]) {
        addInto(buffer, offset, frameDrum(gain, 31 + offset, { pitch: 0.94 }), 1)
      }

      // A': the lute answers from below; the lyre keeps only the cadence.
      at = 52
      playPhrase(buffer, {
        notes: transpose(MOTIFS.wanderer, -2),
        start: at,
        beat,
        root: D3,
        instrument: 'lute',
        gain: 0.075,
        seed: 31,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.09,
        seed: 32,
        octave: 1,
      })
      addInto(buffer, 52, sistrum(0.02, 33), 1)
      addInto(buffer, 74, handDrum(0.045, 34), 1)

      // B: the road, in mixolydian, so the middle of the piece has its own light.
      at = 84
      at = playPhrase(buffer, {
        notes: MOTIFS.road,
        start: at,
        beat,
        root: D3,
        mode: 'mixolydian',
        instrument: 'lyre',
        gain: 0.095,
        seed: 41,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: sequence(MOTIFS.road, 1),
        start: at,
        beat,
        root: D3,
        mode: 'mixolydian',
        instrument: 'pipe',
        gain: 0.05,
        seed: 42,
        octave: 1,
      })
      for (const [offset, pitch] of [
        [84, 0.96],
        [92, 1],
        [100, 1.02],
      ]) {
        addInto(buffer, offset, frameDrum(0.05, 43 + offset, { pitch }), 1)
      }

      // Development: the wanderer inverted over a low lyre pulse, so the return is earned.
      playPhrase(buffer, {
        notes: invert(MOTIFS.wanderer, 2),
        start: 120,
        beat,
        root: D3,
        mode: 'mixolydian',
        instrument: 'lyre',
        gain: 0.08,
        seed: 51,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: [
          [0, 1],
          [null, 1],
          [0, 1],
          [null, 1],
          [4, 1],
          [null, 1],
          [2, 1],
          [null, 1],
          [0, 1],
          [null, 1],
          [0, 1],
          [null, 1],
          [3, 1],
          [null, 1],
          [2, 1],
          [null, 1],
        ],
        start: 120,
        beat,
        root: D3 / 2,
        instrument: 'lute',
        gain: 0.05,
        seed: 52,
      })
      playPhrase(buffer, {
        notes: augment(MOTIFS.road, 2),
        start: 120,
        beat,
        root: D3,
        mode: 'mixolydian',
        instrument: 'pipe',
        gain: 0.032,
        seed: 53,
        octave: 1,
      })

      // A'': everyone, once, with the choir under the theme and the sistrum on the seam.
      at = 150
      at = playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.1,
        seed: 61,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: augment(MOTIFS.wanderer, 2),
        start: 150,
        beat,
        root: D3,
        instrument: 'voice',
        gain: 0.035,
        seed: 62,
        octave: 0,
      })
      playPhrase(buffer, {
        notes: transpose(MOTIFS.wanderer, 3),
        start: at,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.05,
        seed: 63,
        octave: 1,
      })
      addInto(buffer, 150, sistrum(0.025, 64), 1)
      addInto(buffer, 150, frameDrum(0.055, 65, { pitch: 0.92 }), 1)
      addInto(buffer, 168, handDrum(0.04, 66), 1)

      // Coda: the cell alone, stopping on the fifth. Not a full close: the road goes on.
      playPhrase(buffer, {
        notes: [
          [0, 3],
          [3, 2],
          [4, 6],
        ],
        start: 172,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.075,
        seed: 71,
        octave: 1,
      })
      void random
    },
  }
}

/**
 * 2. Salt and Cedar — the market. Hepht: a warm turn, a haggling pair of phrases, and a
 * cadence that lands. Lute and hand drum, with the lyre only for accents.
 */
export function saltAndCedar(seconds = 168) {
  const beat = 0.68
  return {
    seconds,
    build(buffer) {
      let at = 1.5
      buffer.fill(0)
      // A: the hearth cell on the lute, twice, the second time ornamented.
      at = playPhrase(buffer, {
        notes: MOTIFS.hearth,
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.085,
        seed: 101,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: ornament(MOTIFS.hearth),
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.08,
        seed: 102,
        octave: 1,
      })
      // A': the pipe takes the same answer an octave up while the lute keeps the ground.
      playPhrase(buffer, {
        notes: MOTIFS.hearth,
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'pipe',
        gain: 0.045,
        seed: 103,
        octave: 2,
      })
      playPhrase(buffer, {
        notes: MOTIFS.hearth,
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.06,
        seed: 104,
        octave: 0,
      })
      at += span(MOTIFS.hearth) * beat

      // B: a haggling pair — a step up, then the answer a step down, unresolved until the end.
      at = playPhrase(buffer, {
        notes: sequence(MOTIFS.road, 2),
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lyre',
        gain: 0.075,
        seed: 111,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: invert(MOTIFS.road, 3),
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.07,
        seed: 112,
        octave: 1,
      })

      // A'': back to the hearth, now with the drum and a soft sistrum on the seam.
      at = playPhrase(buffer, {
        notes: MOTIFS.hearth,
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.085,
        seed: 121,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: augment(MOTIFS.hearth, 2),
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'voice',
        gain: 0.02,
        seed: 122,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: ornament(MOTIFS.hearth),
        start: at,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.08,
        seed: 123,
        octave: 1,
      })

      // Coda: the hearth, closed on the root. The one piece in the set that lands.
      playPhrase(buffer, {
        notes: [
          [2, 2],
          [1, 1],
          [0, 5],
        ],
        start: at + 2,
        beat,
        root: G3,
        mode: 'mixolydian',
        instrument: 'lute',
        gain: 0.07,
        seed: 131,
        octave: 1,
      })

      // The market never stops moving: a hand drum on the pulse of speech, uneven.
      let drum = 6
      const random = seeded(140)
      while (drum < seconds - 6) {
        addInto(buffer, drum, handDrum(0.03 + random() * 0.02, Math.round(drum * 10)), 1)
        drum += 1.9 + random() * 1.6
      }
      for (const offset of [8, 46, 84, 122]) {
        addInto(buffer, offset, systrumQuiet(0.014, offset), 1)
      }
    },
  }
}

/** A quieter sistrum for the market: one hand, one shake. */
function systrumQuiet(gain, seed) {
  return sistrum(gain, seed)
}

/**
 * 3. The Copper Yard — the smithy and the workshops. A seven-beat cycle (not four, so it
 * never marches), hammered bronze as the pulse, a Phrygian pipe for the heat.
 */
export function theCopperYard(seconds = 160) {
  const beat = 0.72
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, D3 / 2, 0.028, { fifth: 0.18, octave: 0.06 })
      let at = 2
      at = playPhrase(buffer, {
        notes: [
          [0, 1],
          [2, 1],
          [1, 1],
          [0, 2],
          [null, 2],
        ],
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'pipe',
        gain: 0.045,
        seed: 201,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: [
          [4, 1],
          [3, 1],
          [2, 1],
          [1, 1],
          [0, 3],
          [null, 2],
        ],
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.075,
        seed: 202,
        octave: 1,
      })
      // A: the work song, seven beats to the phrase.
      at = playPhrase(buffer, {
        notes: [
          [0, 1],
          [null, 1],
          [2, 1],
          [null, 1],
          [1, 1],
          [null, 2],
        ],
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lute',
        gain: 0.07,
        seed: 211,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.road,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'pipe',
        gain: 0.042,
        seed: 212,
        octave: 1,
      })
      // Development: the name cell, struck, as if the yard were counting what it made.
      at = playPhrase(buffer, {
        notes: sequence(MOTIFS.name, 2),
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.065,
        seed: 221,
        octave: 1,
      })
      // A'': the pipe and lyre together, one call apart, and a horn under the last phrase.
      at = playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.08,
        seed: 231,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: transpose(MOTIFS.wanderer, 2),
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'pipe',
        gain: 0.038,
        seed: 232,
        octave: 2,
      })
      playPhrase(buffer, {
        notes: [[0, 8]],
        start: at + 4,
        beat,
        root: D3 / 2,
        instrument: 'horn',
        gain: 0.03,
        seed: 233,
      })
      // Coda: the hammer, alone, three times, slowing.
      const random = seeded(240)
      let hammer = seconds - 26
      for (let index = 0; index < 3; index += 1) {
        addInto(buffer, hammer, struckBox(0.05 - index * 0.01, 241 + index, 320), 1)
        addInto(buffer, hammer + 0.02, cymbal(0.012, 242 + index), 1)
        hammer += 4.2 + random() * 1.8
      }
      // The pulse: hammered bronze on a seven-beat wheel, with the odd late strike.
      let hit = 6
      while (hit < seconds - 8) {
        addInto(buffer, hit, struckBox(0.035 + random() * 0.02, Math.round(hit * 7), 380), 1)
        if (random() < 0.3)
          addInto(buffer, hit + 0.55, struckBox(0.018, Math.round(hit * 7) + 1, 300), 1)
        hit += 7 * beat
      }
    },
  }
}

/**
 * 4. The River Gate — travel and the crossing. Water's falling fifth over the road's walk,
 * with the horn at the far bank. It is the road's own cue, not an ambience bed.
 */
export function theRiverGate(seconds = 176) {
  const beat = 0.8
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, A2, 0.035, { fifth: 0.24 })
      let at = 2
      // Intro: water, alone, on the lyre's low course.
      at = playPhrase(buffer, {
        notes: MOTIFS.water,
        start: at,
        beat,
        root: A2 / 2,
        instrument: 'lyre',
        gain: 0.07,
        seed: 301,
        octave: 1,
      })
      // A: the road's cell over the water figure.
      at = playPhrase(buffer, {
        notes: MOTIFS.road,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.085,
        seed: 302,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.water,
        start: at,
        beat,
        root: D3,
        instrument: 'doublePipe',
        gain: 0.04,
        seed: 303,
        octave: 1,
      })
      // B: the far bank — a horn call and the wanderer answered by the lute.
      at = playPhrase(buffer, {
        notes: [
          [4, 6],
          [null, 2],
        ],
        start: at,
        beat,
        root: D3 / 2,
        instrument: 'horn',
        gain: 0.045,
        seed: 311,
      })
      at = playPhrase(buffer, {
        notes: transpose(MOTIFS.wanderer, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'lute',
        gain: 0.07,
        seed: 312,
        octave: 1,
      })
      // Development: water inverted, so the figure rises once instead of always falling.
      at = playPhrase(buffer, {
        notes: invert(MOTIFS.water, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.045,
        seed: 321,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.road,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.085,
        seed: 322,
        octave: 1,
      })
      // A'': everyone but the drum; the crossing has no march in it.
      at = playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.09,
        seed: 331,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: augment(MOTIFS.water, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'voice',
        gain: 0.03,
        seed: 332,
        octave: 0,
      })
      playPhrase(buffer, {
        notes: transpose(MOTIFS.road, 3),
        start: at + 2,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.04,
        seed: 333,
        octave: 1,
      })
      // Coda: the fifth, held, and one oar.
      playPhrase(buffer, {
        notes: [
          [4, 10],
          [null, 4],
        ],
        start: at + span(MOTIFS.wanderer) * beat + 2,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.06,
        seed: 341,
        octave: 1,
      })
      addInto(buffer, seconds - 14, struckBox(0.04, 342, 180), 1)
    },
  }
}

/**
 * 5. A Hymn Practiced — the temple. A call and answer between lyre and double pipe, with the
 * choir entering only at the last third and a cymbal at each seam. Phrygian, because the room
 * is old and the god is not asked for anything.
 */
export function aHymnPracticed(seconds = 174) {
  const beat = 0.74
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, D3, 0.06, { fifth: 0.3 })
      drone(buffer, seconds, A2, 0.02, { fifth: 0.14 })
      const call = [
        [0, 3],
        [2, 1],
        [3, 2],
        [4, 3],
        [3, 1],
        [2, 2],
        [0, 5],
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
      ]
      let at = 3
      at = playPhrase(buffer, {
        notes: call,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.085,
        seed: 401,
        octave: 1,
      })
      addInto(buffer, 3, cymbal(0.02, 402), 1)
      at = playPhrase(buffer, {
        notes: answer,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'doublePipe',
        gain: 0.042,
        seed: 403,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: kraftOrnament(call),
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.08,
        seed: 404,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: answer,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'doublePipe',
        gain: 0.04,
        seed: 405,
        octave: 2,
      })
      // The choir: one syllable per phrase, never a text.
      at = playPhrase(buffer, {
        notes: [
          [0, 8],
          [null, 4],
        ],
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'voice',
        gain: 0.032,
        seed: 411,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: transpose(call, 2),
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.075,
        seed: 412,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: answer,
        start: at,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'horn',
        gain: 0.022,
        seed: 413,
        octave: 0,
      })
      // Coda: the call's first three notes, unanswered.
      playPhrase(buffer, {
        notes: [
          [0, 4],
          [2, 2],
          [0, 10],
        ],
        start: at + 1,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'lyre',
        gain: 0.07,
        seed: 421,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: [[0, 12]],
        start: at + 3,
        beat,
        root: D3,
        mode: 'phrygian',
        instrument: 'voice',
        gain: 0.026,
        seed: 422,
        octave: 0,
      })
      for (const offset of [3, 40, 78, 116, 150]) {
        if (offset < seconds - 4) addInto(buffer, offset, cymbal(0.014, offset), 1)
      }
    },
  }
}

/** The hymn's ornament: a grace note on the long notes only, so the call stays speakable. */
function kraftOrnament(notes) {
  const out = []
  for (const [degree, beats] of notes) {
    if (degree !== null && beats >= 3) {
      out.push([degree + 2, 0.5])
      out.push([degree, beats - 0.5])
    } else {
      out.push([degree, beats])
    }
  }
  return out
}

/**
 * 6. Night Water — every night, everywhere. No drum at all, no cadence that closes: the
 * wanderer's second half, water's fifth, and the name cell twice, very quiet.
 */
export function nightWater(seconds = 158) {
  const beat = 0.98
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, D3 / 2, 0.032, { fifth: 0.16, octave: 0.04 })
      let at = 3
      at = playPhrase(buffer, {
        notes: MOTIFS.water,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.055,
        seed: 501,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: [
          [4, 3],
          [3, 1],
          [2, 3],
          [null, 3],
        ],
        start: at,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.032,
        seed: 502,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.name,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.05,
        seed: 503,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: invert(MOTIFS.water, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'lute',
        gain: 0.045,
        seed: 504,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: augment(MOTIFS.wanderer, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'voice',
        gain: 0.022,
        seed: 505,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.water,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.05,
        seed: 506,
        octave: 2,
      })
      playPhrase(buffer, {
        notes: [[0, 12]],
        start: at,
        beat,
        root: D3 / 2,
        instrument: 'voice',
        gain: 0.02,
        seed: 507,
        octave: 0,
      })
      // Two cymbals, a whole section apart; nothing else marks time.
      addInto(buffer, 20, cymbal(0.008, 508), 1)
      if (seconds > 120) addInto(buffer, 96, cymbal(0.007, 509), 1)
    },
  }
}

/**
 * 7. The Name in the Clay — the register at Carchemish and every scribe's room. The name cell
 * is played, then written: a lyre states it, a lute repeats it a step down, and the piece
 * never closes on the root. A promise is not a settlement.
 */
export function theNameInTheClay(seconds = 170) {
  const beat = 0.82
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, D3 / 2, 0.03, { fifth: 0.2 })
      let at = 2.5
      at = playPhrase(buffer, {
        notes: MOTIFS.name,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.07,
        seed: 601,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: ornament(MOTIFS.name),
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.065,
        seed: 602,
        octave: 1,
      })
      // The writing: the same cell, a step down, on the lute, while the pipe holds a thread.
      at = playPhrase(buffer, {
        notes: transpose(MOTIFS.name, -2),
        start: at,
        beat,
        root: D3,
        instrument: 'lute',
        gain: 0.06,
        seed: 603,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: sequence(MOTIFS.name, 1),
        start: at,
        beat,
        root: D3,
        instrument: 'pipe',
        gain: 0.035,
        seed: 604,
        octave: 1,
      })
      // B: the seal descent, played on the horn, which is the court's own voice.
      at = playPhrase(buffer, {
        notes: MOTIFS.seal,
        start: at,
        beat,
        root: D3,
        instrument: 'horn',
        gain: 0.035,
        seed: 611,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.name,
        start: at,
        beat,
        root: D3,
        instrument: 'doublePipe',
        gain: 0.036,
        seed: 612,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: invert(MOTIFS.name, 1),
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.07,
        seed: 613,
        octave: 1,
      })
      // A'': the traveller's cell appears under the name cell. He is the one being written.
      at = playPhrase(buffer, {
        notes: MOTIFS.name,
        start: at,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.075,
        seed: 621,
        octave: 1,
      })
      playPhrase(buffer, {
        notes: augment(MOTIFS.wanderer, 2),
        start: at,
        beat,
        root: D3,
        instrument: 'voice',
        gain: 0.024,
        seed: 622,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: sequence(MOTIFS.seal, -1),
        start: at,
        beat,
        root: D3,
        instrument: 'lute',
        gain: 0.055,
        seed: 623,
        octave: 1,
      })
      // Coda: stops on the fifth, not the root, and holds it.
      playPhrase(buffer, {
        notes: [
          [0, 2],
          [1, 2],
          [4, 10],
        ],
        start: at + 1,
        beat,
        root: D3,
        instrument: 'lyre',
        gain: 0.06,
        seed: 631,
        octave: 1,
      })
      addInto(buffer, 6, sistrum(0.012, 632), 1)
      addInto(buffer, 96, sistrum(0.01, 633), 1)
    },
  }
}

/**
 * 8. The Loom and the Lamp — the inn, the weaving room, any warm interior. The hearth cell
 * with a plucked loom rhythm; the smallest piece in the set, on purpose.
 */
export function theLoomAndTheLamp(seconds = 156) {
  const beat = 0.88
  return {
    seconds,
    build(buffer) {
      drone(buffer, seconds, G3 / 2, 0.028, { fifth: 0.2 })
      let at = 2
      at = playPhrase(buffer, {
        notes: MOTIFS.hearth,
        start: at,
        beat,
        root: G3,
        instrument: 'lute',
        gain: 0.06,
        seed: 701,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: [
          [2, 2],
          [null, 2],
          [1, 2],
          [null, 2],
        ],
        start: at,
        beat,
        root: G3,
        instrument: 'lyre',
        gain: 0.045,
        seed: 702,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: ornament(MOTIFS.hearth),
        start: at,
        beat,
        root: G3,
        instrument: 'lute',
        gain: 0.058,
        seed: 703,
        octave: 1,
      })
      at = playPhrase(buffer, {
        notes: augment(MOTIFS.hearth, 2),
        start: at,
        beat,
        root: G3,
        instrument: 'voice',
        gain: 0.02,
        seed: 704,
        octave: 0,
      })
      at = playPhrase(buffer, {
        notes: MOTIFS.wanderer,
        start: at,
        beat,
        root: G3,
        instrument: 'pipe',
        gain: 0.03,
        seed: 705,
        octave: 1,
      })
      // The loom: an uneven beam knock, never the same gap twice.
      const random = seeded(710)
      let knock = 4
      while (knock < seconds - 6) {
        addInto(buffer, knock, struckBox(0.022 + random() * 0.012, Math.round(knock * 13), 190), 1)
        knock += 3.1 + random() * 2.4
      }
      // Coda: the hearth, once more, slower.
      playPhrase(buffer, {
        notes: augment(
          [
            [2, 2],
            [3, 1],
            [4, 3],
          ],
          2,
        ),
        start: at + 2,
        beat,
        root: G3,
        instrument: 'lute',
        gain: 0.05,
        seed: 711,
        octave: 1,
      })
    },
  }
}

/**
 * The shipped set, in the order the catalog lists them. `intent` is what each piece is for;
 * `motifs` names the cells it states and develops, so the leitmotif plan can be checked.
 */
export const PIECES = [
  {
    id: 'audio.music.title',
    title: 'The Wanderer’s Road',
    file: 'music-title.mp3',
    wav: 'music-wanderers-road.wav',
    duration: 184,
    volume: 0.17,
    intent:
      'The main theme and the sound of a run starting: the traveller motif stated, developed and left on the fifth because the road is not finished.',
    motifs: ['wanderer', 'road'],
    instruments: [
      'lyre',
      'lute',
      'reed pipe',
      'frame drum',
      'hand drum',
      'sistrum',
      'cymbal',
      'wordless voice',
    ],
    form: 'intro · A · A′ · B (mixolydian) · development (inversion over a walking bass) · A″ · coda on the fifth',
    build: theWanderersRoad,
  },
  {
    id: 'audio.music.market',
    title: 'Salt and Cedar',
    file: 'music-market.mp3',
    wav: 'music-salt-and-cedar.wav',
    duration: 168,
    volume: 0.14,
    intent:
      'A market at work: a haggling pair of phrases that resolves on the root, because a bargain is the one thing here that closes.',
    motifs: ['hearth', 'road'],
    instruments: ['long-necked lute', 'reed pipe', 'lyre', 'hand drum', 'sistrum'],
    form: 'A · A′ (pipe an octave up) · B (a step up, answered a step down) · A″ · cadence on the root',
    build: saltAndCedar,
  },
  {
    id: 'audio.music.smithy',
    title: 'The Copper Yard',
    file: 'music-smithy.mp3',
    wav: 'music-copper-yard.wav',
    duration: 160,
    volume: 0.13,
    intent:
      'Work in bronze: a seven-beat wheel instead of a march, hammered box as the pulse, and a horn under the last line for the furnace.',
    motifs: ['name', 'road', 'wanderer'],
    instruments: ['struck box', 'bronze cymbal', 'reed pipe', 'lyre', 'lute', 'horn'],
    form: 'call · A (work phrase) · B (the name cell struck) · A″ with horn · coda: three hammers, slowing',
    build: theCopperYard,
  },
  {
    id: 'audio.music.road',
    title: 'The River Gate',
    file: 'music-road.mp3',
    wav: 'music-river-gate.wav',
    duration: 176,
    volume: 0.15,
    intent:
      'Travel and the crossing: water’s falling fifth under the road’s walk, a horn at the far bank, no drum, because a crossing is not a march.',
    motifs: ['water', 'road', 'wanderer'],
    instruments: [
      'lyre',
      'double pipe',
      'lute',
      'reed pipe',
      'horn',
      'struck box',
      'wordless voice',
    ],
    form: 'intro (water alone) · A · B (far bank: horn, then lute) · development (water inverted) · A″ · coda on the fifth',
    build: theRiverGate,
  },
  {
    id: 'audio.music.temple',
    title: 'A Hymn Practiced',
    file: 'music-temple.mp3',
    wav: 'music-hymn-practiced.wav',
    duration: 174,
    volume: 0.13,
    intent:
      'A temple in use, not a fantasy choir: lyre calls answered by a double pipe, the wordless voice entering only in the last third, Phrygian, and no request made of anyone.',
    motifs: ['name', 'wanderer'],
    instruments: ['lyre', 'double pipe', 'horn', 'bronze cymbal', 'wordless voice'],
    form: 'call and answer ×2 · choir · call a step up · horn · coda: the call unanswered',
    build: aHymnPracticed,
  },
  {
    id: 'audio.music.night',
    title: 'Night Water',
    file: 'music-night.mp3',
    wav: 'music-night-water.wav',
    duration: 158,
    volume: 0.11,
    intent:
      'Every night, anywhere: no percussion, no cadence that closes, the name cell twice and the traveller’s second half sung very quietly.',
    motifs: ['water', 'name', 'wanderer'],
    instruments: ['lyre', 'reed pipe', 'lute', 'bronze cymbal', 'wordless voice'],
    form: 'water · pipe · the name · water inverted · voice · water an octave up · two cymbals, a section apart',
    build: nightWater,
  },
  {
    id: 'audio.music.register',
    title: 'The Name in the Clay',
    file: 'music-register.mp3',
    wav: 'music-name-in-clay.wav',
    duration: 170,
    volume: 0.13,
    intent:
      'The register at Carchemish and every scribe’s room: the name cell written and rewritten, the court’s horn for the seal, and the traveller’s own cell under it — he is the one being written.',
    motifs: ['name', 'seal', 'wanderer'],
    instruments: ['lyre', 'lute', 'reed pipe', 'double pipe', 'horn', 'sistrum', 'wordless voice'],
    form: 'statement · the writing (a step down) · B (seal on the horn) · A″ (the traveller under the name) · coda stops on the fifth',
    build: theNameInTheClay,
  },
  {
    id: 'audio.music.hearth',
    title: 'The Loom and the Lamp',
    file: 'music-hearth.mp3',
    wav: 'music-loom-and-lamp.wav',
    duration: 156,
    volume: 0.11,
    intent:
      'A warm interior — inn, weaving room, household at dusk: the smallest piece in the set, with a loom’s uneven knock and no percussion on the beat.',
    motifs: ['hearth', 'wanderer'],
    instruments: ['long-necked lute', 'lyre', 'reed pipe', 'struck box', 'wordless voice'],
    form: 'A · a held answer · A′ ornamented · voice · the traveller on the pipe · coda, slower',
    build: theLoomAndTheLamp,
  },
]
