/**
 * The honor gate (ADR-0062). It asserts what the one honor axis promises, over the
 * engine and the shipped content, and fails loudly when one drifts.
 *
 * Usage: `pnpm honor:audit`
 */

import { readFileSync } from 'node:fs'

import {
  HONOR_ESCAPE_KINDS,
  escapeRefusal,
  honorGatePasses,
  type HonorDeedEntry,
  type HonorGateEntry,
} from '../src/engine/honor'
import { DEED_HONOR, honorBand } from '../src/engine/state'
import { reduce } from '../src/engine/kernel/reduce'
import { createInitialState } from '../src/engine/state'
import type { HonorBand } from '../src/engine/state'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const entries = [...index.honors.values()]
const deeds = entries.filter((entry): entry is HonorDeedEntry => entry.kind === 'deed')
const gates = entries.filter((entry): entry is HonorGateEntry => entry.kind === 'gate')

function base(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

// 1. Content: every deed names its movement, every gate a way around, all sourced.
for (const entry of entries) {
  if (entry.provenance.sources.length === 0) bad(`${entry.id} carries no source`)
}
for (const entry of deeds) {
  if (!(entry.deed in DEED_HONOR)) bad(`${entry.id} names an unknown deed ${entry.deed}`)
  if (entry.faction && !index.factions.has(entry.faction)) {
    bad(`${entry.id} names an unknown faction ${entry.faction}`)
  }
}
for (const entry of gates) {
  if (entry.requires < 0 || entry.requires > 100) bad(`${entry.id} gates outside honor`)
  if (entry.escapes.length === 0) bad(`${entry.id} has no authored way around`)
  for (const escape of entry.escapes) {
    if (!HONOR_ESCAPE_KINDS.includes(escape.kind)) bad(`${entry.id} escapes by ${escape.kind}`)
  }
}
const help = deeds.find((entry) => entry.deed === 'helped' && !entry.faction)
const caught = deeds.find((entry) => entry.faction)
if (!help) bad('no help deed is authored')
if (!caught) bad('no caught deed names a faction')
if (gates.length === 0) bad('no honor gate is authored')

// 2. A help raises honor and a caught theft lowers honor, standing and leaves a witness.
if (help) {
  const state = base('honor-audit-help')
  const before = state.player.honor
  const helped = reduce(state, { type: 'honorDeed', entry: help.id, caught: false }, index)
  if (helped.rejected) bad(`help was rejected: ${helped.rejected.reason}`)
  if (helped.state.player.honor <= before) bad('help did not raise honor')
  if (helped.state.narrative.witness !== null) bad('an uncaught help left a witness')
}

if (caught) {
  const state = base('honor-audit-caught')
  state.player.reputation[caught.faction ?? ''] = 'trusted'
  const before = state.player.honor
  const stolen = reduce(state, { type: 'honorDeed', entry: caught.id, caught: true }, index)
  if (stolen.rejected) bad(`caught deed was rejected: ${stolen.rejected.reason}`)
  if (stolen.state.player.honor >= before) bad('a caught deed did not lower honor')
  const band = stolen.state.player.reputation[caught.faction ?? '']
  if (band === 'trusted') bad('a caught deed did not lower faction standing')
  const witness = stolen.state.narrative.witness
  if (!witness || witness.faction !== caught.faction) bad('a caught deed left no witness')
  if (!stolen.events.some((entry) => entry.event.type === 'HonorWitnessed')) {
    bad('a caught deed did not emit HonorWitnessed')
  }
  const replay = reduce(
    (() => {
      const again = base('honor-audit-caught')
      again.player.reputation[caught.faction ?? ''] = 'trusted'
      return again
    })(),
    { type: 'honorDeed', entry: caught.id, caught: true },
    index,
  )
  if (JSON.stringify(replay.state) !== JSON.stringify(stolen.state)) {
    bad('the same seed and deed did not replay identically')
  }
}

// 3. Every authored gate is passable by honor or by one of its authored escapes.
for (const gate of gates) {
  const high = base('honor-audit-high')
  high.player.honor = 100
  if (!honorGatePasses(high, gate)) bad(`${gate.id} refuses a traveler at full honor`)

  const low = base('honor-audit-low')
  low.player.honor = 0
  low.player.money = 100
  const open = gate.escapes.filter((escape) => escapeRefusal(low, escape) === null)
  if (open.length === 0) bad(`${gate.id} has no way around at low honor`)

  const refused = reduce(low, { type: 'honorGate', gate: gate.id }, index)
  if (!refused.rejected) bad(`${gate.id} did not refuse at low honor without an escape`)
  const escape = open[0]
  if (escape) {
    const passed = reduce(low, { type: 'honorGate', gate: gate.id, escape: escape.id }, index)
    if (passed.rejected) bad(`${gate.id} refused its authored escape: ${passed.rejected.reason}`)
    if (!passed.state.player.flags[`honor.gate.${gate.id}`]) {
      bad(`${gate.id} did not record its authored way around`)
    }
  }
}

// 4. The doc pins the band edges, the deed table and the authored thresholds.
const bands: { band: HonorBand; at: number }[] = []
for (let honor = 0; honor <= 100; honor += 1) {
  const band = honorBand(honor)
  if (bands.at(-1)?.band !== band) bands.push({ band, at: honor })
}
const thresholds = Object.fromEntries(
  gates
    .map((gate) => [gate.id, gate.requires])
    .sort(([a], [b]) => String(a).localeCompare(String(b))),
)
const doc = readFileSync('docs/design/honor.md', 'utf8')
const fenced = doc.match(/```json honor-tables\n([\s\S]*?)```/)
if (!fenced) {
  bad('docs/design/honor.md has no honor-tables block')
} else {
  const canon = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(canon)
      : value && typeof value === 'object'
        ? Object.fromEntries(
            Object.entries(value)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([key, entry]) => [key, canon(entry)]),
          )
        : value
  let pinned: unknown = null
  try {
    pinned = JSON.parse(fenced[1] ?? '')
  } catch {
    bad('the honor-tables block is not valid JSON')
  }
  const expected = { bands, deeds: DEED_HONOR, gates: thresholds }
  if (pinned !== null && JSON.stringify(canon(pinned)) !== JSON.stringify(canon(expected))) {
    bad('the pinned honor tables in docs/design/honor.md drifted from the engine')
  }
}

// 5. Restitution pays silver, never a free pass; every escape keeps the gate open.
const restitutionGate = gates.find((gate) =>
  gate.escapes.some((escape) => escape.kind === 'restitution'),
)
if (restitutionGate) {
  const escape = restitutionGate.escapes.find((entry) => entry.kind === 'restitution')
  const state = base('honor-audit-pay')
  state.player.honor = 0
  state.player.money = 0
  if (escape && escapeRefusal(state, escape) === null) bad('restitution passed without silver')

  const refusing = reduce(
    state,
    { type: 'honorGate', gate: restitutionGate.id, ...(escape ? { escape: escape.id } : {}) },
    index,
  )
  if (!refusing.rejected) bad('a gate with no silver was passed anyway')
}

const lines = [...problems]
if (problems.length > 0) {
  process.stderr.write(`${lines.map((line) => `honor:audit - ${line}`).join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `honor:audit - ${deeds.length} deeds, ${gates.length} gates, ${[...index.honors.values()].reduce((sum, entry) => sum + (entry.kind === 'gate' ? entry.escapes.length : 0), 0)} escapes, 0 problems, ok\n`,
)
