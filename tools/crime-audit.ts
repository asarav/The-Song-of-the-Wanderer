/**
 * The crime gate (ADR-0065). A crime is authored, deterministic and part of the pure
 * reducer: the act moves honor, a witness is an authored condition, a witnessed act
 * lowers faction standing, leaves the witness, opens the authored guard conflict and
 * opens a rival's favour; an unwitnessed act leaves no standing consequence; no
 * honor gate becomes a wall; and 0 health on Perilous still ends the run.
 *
 * Usage: `pnpm crime:audit`
 */

import { readFileSync } from 'node:fs'

import {
  DEED_HONOR,
  REPUTATION_BANDS,
  bodyOf,
  createInitialState,
  runOver,
  type GameState,
  type ReputationBand,
} from '../src/engine/state'
import { CRIME_DEEDS, commitCrime, type CrimeEntity } from '../src/engine/crime'
import { createDslContent } from '../src/engine/content'
import { escapeRefusal } from '../src/engine/honor'
import { reduce } from '../src/engine/kernel/reduce'
import { enemyAnswers, resolveConflictMove } from '../src/engine/conflict'
import { parseCondition } from '../src/engine/dsl'
import {
  destinationCrimeOffers,
  placeCrimeOffers,
  wildCrimeOffers,
  type CrimeOfferView,
} from '../src/engine/views'
import type { DomainEvent } from '../src/engine/kernel'
import { RngCursor } from '../src/engine/rng'
import { readUiSource } from '../src/ui/sourceText'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const content = createDslContent(index)
const crimes = [...index.crimes.values()]

if (crimes.length === 0) bad('no crime is authored')

/** Every flag a witness condition names, and whether it is negated there. */
function flagsOf(condition: unknown, negated = false): { flag: string; negated: boolean }[] {
  if (Array.isArray(condition)) return condition.flatMap((entry) => flagsOf(entry, negated))
  if (!condition || typeof condition !== 'object') return []
  const record = condition as Record<string, unknown>
  const out: { flag: string; negated: boolean }[] = []
  if (typeof record.flag === 'string') out.push({ flag: record.flag, negated })
  if (record.not !== undefined) out.push(...flagsOf(record.not, !negated))
  for (const key of ['all', 'any']) {
    if (Array.isArray(record[key])) out.push(...flagsOf(record[key], negated))
  }
  return out
}

function start(seed: string, crime: CrimeEntity, witnessed: boolean): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.calendar.day = 1200
  state.player.money = 20
  state.player.honor = 50
  state.player.reputation[crime.faction] = 'trusted'
  for (const { flag, negated } of flagsOf(crime.witnessed)) {
    state.player.flags[flag] = witnessed ? !negated : negated
  }
  const wildKind = crime.wilds?.[0]
  const place = [...index.wilds.values()].find((entry) => entry.kind === wildKind)
  if (place) {
    state.narrative.wild = {
      place: place.id,
      variant: place.variants[0]?.id ?? place.id,
      taken: 0,
    }
  }
  return state
}

function attempt(state: GameState, id: string) {
  const events: DomainEvent[] = []
  const result = commitCrime({ state, events, content, rng: new RngCursor(state.rng) }, id)
  return { result, events }
}

for (const crime of crimes) {
  if (crime.provenance.confidence !== 'fictional' && crime.provenance.sources.length === 0) {
    bad(`${crime.id} carries no source for a ${crime.provenance.confidence} claim`)
  }
  if (!index.factions.has(crime.faction))
    bad(`${crime.id} names an unknown faction ${crime.faction}`)
  if (!index.conflicts.has(crime.response.encounter)) {
    bad(`${crime.id} names an unknown guard response ${crime.response.encounter}`)
  }
  if (crime.response.rival) {
    if (!index.factions.has(crime.response.rival)) {
      bad(`${crime.id} names an unknown rival ${crime.response.rival}`)
    }
    if (crime.response.rival === crime.faction) bad(`${crime.id} is its own rival`)
  }
  for (const destination of crime.destinations ?? []) {
    if (!index.destinations.has(destination)) {
      bad(`${crime.id} names an unknown destination ${destination}`)
    }
  }
  if ((crime.destinations ?? []).length === 0 && (crime.wilds ?? []).length === 0) {
    bad(`${crime.id} names no place`)
  }
  if (crime.when) {
    const parsed = parseCondition(crime.when)
    if (!parsed.ok) bad(`${crime.id} requirement: ${parsed.issues.join('; ')}`)
  }
  const witness = parseCondition(crime.witnessed)
  if (!witness.ok) bad(`${crime.id} witness: ${witness.issues.join('; ')}`)
  for (const good of crime.payoff?.goods ?? []) {
    if (!index.goods.has(good.item)) bad(`${crime.id} yields an unknown good ${good.item}`)
  }
}

const steal = crimes.find((crime) => crime.kind === 'steal')
if (!steal) bad('no theft is authored')

// The surface is not an orphan: every authored crime must be reachable from a place
// or a wild scene, carrying its authored requirement, risk and payoff.
const app = readUiSource()
if (!app.includes("type: 'crime'")) bad('the app never dispatches a crime')
if (!app.includes('<CrimeOffers')) bad('the app renders no crime offers')
if (!app.includes('view.crimes')) bad('the destination surface does not read its crime offers')
if (!app.includes('wildCrimeOffers')) bad('the wild scene does not read its crime offers')

for (const crime of crimes) {
  const at = createInitialState({ seed: 'crime-surface', location: 'dest.ugarit' })
  at.narrative.pending = null
  at.player.flags['market.busy'] = false
  at.player.flags['road.watched'] = false
  at.player.flags['road.empty'] = true
  let offered: CrimeOfferView[] = []
  if (crime.places && crime.places.length > 0) {
    const place = crime.places[0]
    if (!place) continue
    const destination = [...index.destinations.values()].find((entry) =>
      entry.places.some((candidate) => candidate.id === place),
    )
    if (destination) at.player.location = destination.id
    offered = placeCrimeOffers(at, place, index)
  } else if (crime.destinations && crime.destinations.length > 0) {
    at.player.location = crime.destinations[0] ?? 'dest.ugarit'
    offered = destinationCrimeOffers(at, at.player.location, index)
  } else if (crime.wilds && crime.wilds.length > 0) {
    const kind = crime.wilds[0]
    const place = [...index.wilds.values()].find((entry) => entry.kind === kind)
    if (place) {
      at.narrative.wild = {
        place: place.id,
        variant: place.variants[0]?.id ?? place.id,
        taken: 0,
      }
      offered = wildCrimeOffers(at, index)
    }
  }
  const view = offered.find((entry) => entry.id === crime.id)
  if (!view) {
    bad(`${crime.id} is offered nowhere`)
    continue
  }
  if (view.risk !== crime.offer.risk) bad(`${crime.id} does not surface its authored risk`)
  if (view.payoff !== crime.offer.payoff) bad(`${crime.id} does not surface its authored payoff`)
  if (crime.when && !view.requirement) bad(`${crime.id} does not surface its requirement`)
  const numbers = [
    ...(crime.payoff?.silver !== undefined ? [crime.payoff.silver] : []),
    ...(crime.payoff?.goods ?? []).map((good) => good.quantity),
  ]
  for (const number of numbers) {
    if (!crime.offer.payoff.includes(String(number))) {
      bad(`${crime.id} payoff line does not state ${number}`)
    }
  }
}

// The authored place/kind condition is the only gate: the road robbery is not a
// market crime, and the market theft is not offered in the wild.
const port = createInitialState({ seed: 'crime-surface', location: 'dest.ugarit' })
port.narrative.pending = null
port.player.flags['market.busy'] = false
if (
  placeCrimeOffers(port, 'act.ugarit.market', index).some(
    (view) => view.id === 'crime.levant.road-rob',
  )
) {
  bad('the road robbery is offered at the market')
}
if (
  placeCrimeOffers(port, 'act.ugarit.temple', index).some(
    (view) => view.id === 'crime.ugarit.market-steal',
  )
) {
  bad('the market theft is offered at the temple')
}
const forest = [...index.wilds.values()].find((entry) => entry.kind === 'forest')
if (forest) {
  port.narrative.wild = {
    place: forest.id,
    variant: forest.variants[0]?.id ?? forest.id,
    taken: 0,
  }
  if (wildCrimeOffers(port, index).some((view) => view.id === 'crime.ugarit.market-steal')) {
    bad('the market theft is offered in the wild')
  }
}

if (steal) {
  const deed = DEED_HONOR[CRIME_DEEDS[steal.kind]]

  // Unwitnessed: the act still moves honor, and nothing else follows.
  const quiet = start('crime-audit-quiet', steal, false)
  const before = quiet.player.honor
  const quietRun = attempt(quiet, steal.id)
  if ('reason' in quietRun.result) bad(`unwitnessed theft refused: ${quietRun.result.reason}`)
  const quietOutcome = 'outcome' in quietRun.result ? quietRun.result.outcome : null
  if (quietOutcome?.witnessed) bad('an unwitnessed theft found a witness')
  if (quietOutcome?.witness !== null) bad('an unwitnessed theft left a witness')
  if (quietOutcome?.standing !== null) bad('an unwitnessed theft moved standing')
  if (quietOutcome?.encounter !== null) bad('an unwitnessed theft opened a conflict')
  if (quiet.player.honor !== before + deed) bad('an unwitnessed theft did not move honor')
  if (quiet.narrative.conflict !== null) bad('an unwitnessed theft opened a conflict')
  if (!quietRun.events.some((event) => event.type === 'CrimeCommitted' && !event.witnessed)) {
    bad('an unwitnessed theft emitted no CrimeCommitted')
  }
  if (quietRun.events.some((event) => event.type === 'CrimeCommitted' && event.witnessed)) {
    bad('an unwitnessed theft emitted a witnessed event')
  }

  // Witnessed: honor, standing, the witness, the guard response and the rival diverge.
  const caught = start('crime-audit-caught', steal, true)
  const caughtBefore = caught.player.honor
  const rival = steal.response.rival
  const rivalBefore: ReputationBand = rival
    ? (caught.player.reputation[rival] ?? 'unknown')
    : 'unknown'
  caught.player.reputation[steal.faction] = 'trusted'
  const caughtRun = attempt(caught, steal.id)
  if ('reason' in caughtRun.result) bad(`witnessed theft refused: ${caughtRun.result.reason}`)
  const caughtOutcome = 'outcome' in caughtRun.result ? caughtRun.result.outcome : null
  if (caughtOutcome?.witnessed !== true) bad('a witnessed theft found no witness')
  if (caught.player.honor !== caughtBefore + deed) bad('a witnessed theft did not move honor')
  if (caught.player.reputation[steal.faction] === 'trusted') {
    bad('a witnessed theft did not lower standing')
  }
  if (caught.narrative.witness === null) bad('a witnessed theft left no witness record')
  if (!caught.narrative.conflict) bad('a witnessed theft opened no guard response')
  if (caughtOutcome?.encounter !== steal.response.encounter) {
    bad('the guard response is not the authored one')
  }
  if (rival) {
    if (caught.player.reputation[rival] === rivalBefore) bad('the rival was not favoured')
    if (!caught.player.flags[`crime.rival-favour:${rival}`]) {
      bad('the rival favour flag was not set')
    }
    if (quiet.player.reputation[rival] === caught.player.reputation[rival]) {
      bad('an unwitnessed theft moved the rival too')
    }
  }
  if (!caughtRun.events.some((event) => event.type === 'CrimeCommitted' && event.witnessed)) {
    bad('a witnessed theft emitted no witnessed CrimeCommitted')
  }
  if (!caughtRun.events.some((event) => event.type === 'ConflictOpened')) {
    bad('a witnessed theft emitted no ConflictOpened')
  }

  // The same seed replays the same consequences.
  const first = start('crime-audit-replay', steal, true)
  first.player.reputation[steal.faction] = 'trusted'
  const second = start('crime-audit-replay', steal, true)
  second.player.reputation[steal.faction] = 'trusted'
  const firstRun = attempt(first, steal.id)
  const secondRun = attempt(second, steal.id)
  if (JSON.stringify(first) !== JSON.stringify(second))
    bad('the same seed did not replay the theft')
  if (JSON.stringify(firstRun.events) !== JSON.stringify(secondRun.events)) {
    bad('the same seed did not replay the theft events')
  }

  // The act does not make any honor gate a wall: the authored escapes stay open.
  const murder = crimes.find((crime) => crime.kind === 'murder')
  if (murder) {
    const after = start('crime-audit-gate', murder, true)
    after.player.reputation[murder.faction] = 'trusted'
    after.player.money = 100
    after.narrative.relationships['char.ugarit.amnit'] = {
      trust: 3,
      affection: 2,
      obligation: 1,
      fear: 0,
      respect: 2,
    }
    attempt(after, murder.id)
    for (const gate of index.honors.values()) {
      if (gate.kind !== 'gate') continue
      const open = gate.escapes.filter((escape) => escapeRefusal(after, escape) === null)
      if (open.length === 0) bad(`${gate.id} has no way around after a murder`)
    }
  }

  // A crime that turns into a fatal fight ends the run at 0 health on Perilous.
  const fatal = start('crime-audit-fatal', steal, true)
  fatal.meta.difficulty = 'perilous'
  fatal.player.health = 1
  const fatalRun = attempt(fatal, steal.id)
  if ('reason' in fatalRun.result) bad(`the fatal crime refused: ${fatalRun.result.reason}`)
  const guard = index.conflicts.get(steal.response.encounter)
  const scene = fatal.narrative.conflict
  if (guard && scene) {
    let found = false
    for (let seed = 1; seed <= 50 && !found; seed += 1) {
      const probe = start(`crime-audit-fight-${seed}`, steal, true)
      probe.meta.difficulty = 'perilous'
      probe.player.health = 1
      probe.player.reputation[steal.faction] = 'trusted'
      const probeRun = attempt(probe, steal.id)
      if ('reason' in probeRun.result) continue
      if (!probe.narrative.conflict) continue
      const cursor = new RngCursor(probe.rng)
      const ctx = { state: probe, rng: cursor }
      if (!resolveConflictMove(ctx, guard, 'fight')) continue
      for (let round = 0; round < 50 && probe.player.health > 0; round += 1) {
        const open = probe.narrative.conflict
        if (!open || open.ended || open.phase !== 'fight') break
        enemyAnswers(ctx, guard, open)
      }
      if (probe.player.health === 0) {
        found = true
        fatal.player.health = 0
        fatal.narrative.conflict = probe.narrative.conflict
        if (!runOver(fatal)) bad('0 health on Perilous did not end the run')
        const after = reduce(fatal, { type: 'advanceTime', days: 1 }, index)
        if (!after.rejected) bad('a command ran after the run ended')
        break
      }
    }
    if (!found) bad('no seeded fatal fight was found')
  } else {
    bad('the fatal theft opened no guard response')
  }

  // The run-end is derived, not a second meter: 0 health on Perilous alone.
  const over = start('crime-audit-over', steal, true)
  over.meta.difficulty = 'perilous'
  over.player.health = 0
  if (!runOver(over)) bad('0 health on Perilous did not end the run')
  const gentle = start('crime-audit-gentle', steal, true)
  gentle.player.health = 0
  if (runOver(gentle)) bad('0 health ended a Wanderer run')
}

// The doc pins the authored crime table from the same source the engine reads.
const pinned = Object.fromEntries(
  crimes.map((crime) => [
    crime.id,
    {
      kind: crime.kind,
      faction: crime.faction,
      destinations: crime.destinations ?? [],
      places: crime.places ?? [],
      wilds: crime.wilds ?? [],
      when: crime.when ?? null,
      witnessed: crime.witnessed,
      payoff: crime.payoff ?? null,
      response: crime.response,
    },
  ]),
)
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
const design = readFileSync('docs/design/crime.md', 'utf8')
if (!design.includes('## 7. Scenario')) bad('docs/design/crime.md has no authored scenario')
if (!design.includes('crime:audit')) bad('docs/design/crime.md does not name the gate')
const adr = readFileSync('docs/DECISIONS/ADR-0065-crime-is-authored-and-consequential.md', 'utf8')
if (!adr.includes('ADR-0065')) bad('ADR-0065 is missing or not named')
if (!adr.includes('crime:audit')) bad('ADR-0065 does not name the gate')
const doc = design
const fenced = doc.match(/```json crime-tables\r?\n([\s\S]*?)```/)
if (!fenced) {
  bad('docs/design/crime.md has no crime-tables block')
} else {
  let declared: unknown = null
  try {
    declared = JSON.parse(fenced[1] ?? '')
  } catch {
    bad('the crime-tables block is not valid JSON')
  }
  if (declared !== null && JSON.stringify(canon(declared)) !== JSON.stringify(canon(pinned))) {
    bad('the pinned crime tables in docs/design/crime.md drifted from the engine')
  }
}

if (REPUTATION_BANDS[0] !== 'unknown') bad('the lowest band is not unknown')

if (problems.length > 0) {
  process.stderr.write(`${problems.map((line) => `crime:audit - ${line}`).join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `crime:audit - ${crimes.length} authored crimes, ${index.conflicts.size} conflicts, ${bodyOf(createInitialState({ seed: 'crime-audit', location: 'dest.ugarit' }))} Body, 0 problems, ok\n`,
)
