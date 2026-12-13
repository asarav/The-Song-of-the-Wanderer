/**
 * How fast is this machine right now?
 *
 * The tier budget in `content/check-budgets.json` is a statement about the project, not the
 * host: "the handoff gate must fit in 340 s". Wall clock alone does not measure that statement,
 * because the same 53 gates and the same commit were read at 332.7s, 352.5s, 403.9s, 446.7s and
 * 478.0s on this one host in a day, with every gate inflated together and none of them changed
 * (the table is in `docs/WORKLOG.md`, 2026-12-13).
 *
 * This module measures the three costs a gate pays — a Node process start, some CPU work and
 * some file reads — so the check can divide the tier's work by the host's current speed and
 * read the result at the reference speed recorded in `tools/machine-reference.json` (the idle
 * host, `node tools/machine-speed.mjs --record`).
 *
 * The check samples this three times per run — before the gates, after the solo phase and at
 * the end — and takes the median, so one stall does not set the factor and a fast instant does
 * not either.
 */

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const REFERENCE_URL = new URL('./machine-reference.json', import.meta.url)
const SAMPLE_URL = new URL('./check.mjs', import.meta.url)

/** One round of the three probes, in milliseconds. */
function round() {
  const started = process.hrtime.bigint()
  spawnSync(process.execPath, ['-e', '0'], { windowsHide: true, stdio: 'ignore' })
  const spawn = Number(process.hrtime.bigint() - started) / 1e6

  const buffer = Buffer.alloc(1024 * 1024, 7)
  const cpuStarted = process.hrtime.bigint()
  for (let index = 0; index < 25; index += 1) createHash('sha256').update(buffer).digest()
  const cpu = Number(process.hrtime.bigint() - cpuStarted) / 1e6

  const ioStarted = process.hrtime.bigint()
  for (let index = 0; index < 150; index += 1) readFileSync(SAMPLE_URL)
  const io = Number(process.hrtime.bigint() - ioStarted) / 1e6

  return { spawn, cpu, io, score: spawn + cpu + io }
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

/**
 * The host's current speed, `{ spawn, cpu, io, score }` in milliseconds. Three rounds, median
 * per probe: a single round can catch a garbage collection or a disk wake-up.
 */
export function measureMachine(rounds = 3) {
  const samples = Array.from({ length: rounds }, round)
  const pick = (key) => Number(median(samples.map((sample) => sample[key])).toFixed(1))
  const measured = { spawn: pick('spawn'), cpu: pick('cpu'), io: pick('io') }
  return { ...measured, score: Number((measured.spawn + measured.cpu + measured.io).toFixed(1)) }
}

/** The recorded idle-host reference, with a conservative default if the file is missing. */
export function referenceSpeed() {
  try {
    return JSON.parse(readFileSync(REFERENCE_URL, 'utf8'))
  } catch {
    return { spawn: 57, cpu: 12, io: 7, score: 76, measured: 'default' }
  }
}

if (process.argv[1]?.endsWith('machine-speed.mjs')) {
  const measured = measureMachine()
  if (process.argv.includes('--record')) {
    // The lowest of three passes: a reference caught behind an antivirus scan or a background
    // build would make every later run look fast. The recording is the host's best, not its
    // average.
    const passes = [measured, measureMachine(), measureMachine()]
    const low = (key) => Number(Math.min(...passes.map((pass) => pass[key])).toFixed(1))
    const best = {
      spawn: low('spawn'),
      cpu: low('cpu'),
      io: low('io'),
      measured: new Date().toISOString().slice(0, 10),
    }
    const record = { ...best, score: Number((best.spawn + best.cpu + best.io).toFixed(1)) }
    writeFileSync(REFERENCE_URL, `${JSON.stringify(record, null, 2)}\n`)
    process.stdout.write(`machine-speed - reference recorded: score ${record.score} ms\n`)
  } else {
    const reference = referenceSpeed()
    process.stdout.write(
      `machine-speed - spawn ${measured.spawn} ms, cpu ${measured.cpu} ms, io ${measured.io} ms, ` +
        `score ${measured.score} ms against a reference of ${reference.score} ms ` +
        `(${(measured.score / reference.score).toFixed(2)}x)\n`,
    )
  }
}
