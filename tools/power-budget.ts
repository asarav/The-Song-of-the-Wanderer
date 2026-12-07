/**
 * The power gate (ADR-0059, ADR-0064). One authored act, once, in the epilogue,
 * at a visible cost; never combat power, never the answer to the mystery.
 *
 * Usage: `pnpm power:budget`
 */

import { readFileSync } from 'node:fs'

import { bodyOf, createInitialState, type GameState } from '../src/engine/state'
import { createDslContent } from '../src/engine/content'
import { runEffects } from '../src/engine/dsl'
import { RngCursor } from '../src/engine/rng'
import {
  EPILOGUE_FLAG,
  POWER_ACT,
  POWER_COMBAT_EFFECTS,
  POWER_COST_KEYS,
  POWER_MYSTERY_EFFECTS,
  type EpiloguePowerEntity,
} from '../src/engine/power'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const powers = [...index.epiloguePowers.values()]

if (powers.length === 0) bad('no epilogue power is authored')

for (const power of powers) {
  if (power.act !== POWER_ACT) bad(`${power.id} is not an epilogue act`)
  if (
    power.provenance.confidence !== 'fictional' &&
    power.provenance.sources.length === 0
  ) {
    bad(`${power.id} carries no source for a ${power.provenance.confidence} claim`)
  }
  if (power.review.owner.trim().length === 0) bad(`${power.id} has no named reviewer`)

  const costs = power.costs
  for (const key of Object.keys(costs)) {
    if (!(POWER_COST_KEYS as readonly string[]).includes(key)) {
      bad(`${power.id} declares an unknown cost ${key}`)
    }
  }
  if (!((costs.silver ?? 0) > 0 || (costs.days ?? 0) > 0 || costs.relationship)) {
    bad(`${power.id} declares no visible cost`)
  }
  if (costs.relationship && !index.characters.has(costs.relationship.character)) {
    bad(`${power.id} spends an unknown relationship ${costs.relationship.character}`)
  }

  // The player reads the cost before committing: every number is in the cost line.
  for (const value of [
    costs.silver ?? 0,
    costs.days ?? 0,
    costs.relationship ? Math.abs(costs.relationship.delta) : 0,
  ]) {
    if (value > 0 && !power.costText.includes(String(value))) {
      bad(`${power.id} does not state ${value} in its cost line`)
    }
  }

  for (const effect of power.effects ?? []) {
    const key = Object.keys(effect as Record<string, unknown>)[0] ?? ''
    if ((POWER_COMBAT_EFFECTS as readonly string[]).includes(key)) {
      bad(`${power.id} would be combat power (${key})`)
    }
    if ((POWER_MYSTERY_EFFECTS as readonly string[]).includes(key)) {
      bad(`${power.id} would answer the mystery (${key})`)
    }
    const target = (effect as Record<string, unknown>)[key]
    if (key === 'unlockRoute' || key === 'closeRoute') {
      if (typeof target !== 'string' || !index.routes.has(target)) {
        bad(`${power.id} names an unknown road ${String(target)}`)
      }
    }
    if (key === 'learnCulture' && (typeof target !== 'string' || !index.cultures.has(target))) {
      bad(`${power.id} teaches an unknown culture ${String(target)}`)
    }
    if (key === 'flag') {
      const payload = (effect as Record<string, unknown>).flag
      const name = typeof payload === 'string' ? payload : String((payload as { name?: string }).name)
      if (/mystery|divine/i.test(name)) bad(`${power.id} would settle the mystery (${name})`)
    }
  }
}

function start(seed: string, power: EpiloguePowerEntity): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.calendar.day = 1200
  state.player.money = 60
  state.narrative.relationships['char.ugarit.amnit'] = {
    trust: 3,
    affection: 2,
    obligation: 1,
    fear: 0,
    respect: 2,
  }
  if (power.costs.relationship) {
    const held = state.narrative.relationships[power.costs.relationship.character]
    if (held) held[power.costs.relationship.dimension] = 3
  }
  return state
}

for (const power of powers) {
  const effect = [{ power: { id: power.id } }]

  // Before the epilogue the power is refused, not run.
  const early = start('power-budget', power)
  const refused = runEffects(early, effect, createDslContent(index), new RngCursor(early.rng))
  if (refused.state.narrative.power !== null) bad(`${power.id} ran before the epilogue`)
  if (!refused.events.some((event) => event.type === 'EffectSkipped' && event.effect === 'power')) {
    bad(`${power.id} was not refused before the epilogue`)
  }

  // In the epilogue it runs exactly once, spending its authored cost.
  const ready = start('power-budget', power)
  ready.player.flags[EPILOGUE_FLAG] = true
  // What the traveller knows as fact carries; a road or a culture may be authored.
  const knowledge = JSON.stringify(ready.knowledge.entries)
  const honor = ready.player.honor
  const health = ready.player.health
  const body = bodyOf(ready)
  const afflictions = JSON.stringify(ready.player.afflictions)
  const day = ready.calendar.day
  const money = ready.player.money

  const result = runEffects(ready, effect, createDslContent(index), new RngCursor(ready.rng))
  const after = result.state
  const record = after.narrative.power

  if (!record) bad(`${power.id} did not record the power`)
  else {
    if (record.id !== power.id) bad(`${power.id} recorded ${record.id}`)
    if (record.act !== POWER_ACT) bad(`${power.id} recorded act ${record.act}`)
  }
  if (!result.events.some((event) => event.type === 'PowerTaken')) {
    bad(`${power.id} did not emit PowerTaken`)
  }

  const silver = power.costs.silver ?? 0
  if (after.player.money !== money - silver) bad(`${power.id} did not take its silver`)
  const days = power.costs.days ?? 0
  if (after.calendar.day !== day + days) bad(`${power.id} did not take its days`)
  const relationship = power.costs.relationship
  if (relationship) {
    const held = after.narrative.relationships[relationship.character]
    const want = Math.max(-5, Math.min(5, 3 + relationship.delta))
    if (!held || held[relationship.dimension] !== want) {
      bad(`${power.id} did not take its relationship cost`)
    }
  }

  // Never combat power: the body, health, honor and afflictions carry.
  if (after.player.honor !== honor) bad(`${power.id} moved honor`)
  if (after.player.health !== health) bad(`${power.id} moved health`)
  if (bodyOf(after) !== body) bad(`${power.id} moved Body`)
  if (JSON.stringify(after.player.afflictions) !== afflictions) {
    bad(`${power.id} touched an affliction`)
  }
  if (after.narrative.conflict !== null) bad(`${power.id} opened a conflict`)

  // Never the answer to the mystery: what the player knows carries.
  if (JSON.stringify(after.knowledge.entries) !== knowledge) bad(`${power.id} touched facts`)

  // A cost that cannot be paid in full is refused, never clamped.
  if (relationship) {
    const poor = start('power-budget-poor', power)
    poor.player.flags[EPILOGUE_FLAG] = true
    const held = poor.narrative.relationships[relationship.character]
    if (held) held[relationship.dimension] = -4
    const poorResult = runEffects(
      poor,
      effect,
      createDslContent(index),
      new RngCursor(poor.rng),
    )
    if (poorResult.state.narrative.power !== null) bad(`${power.id} clamped an unpayable cost`)
    if (
      !poorResult.events.some(
        (event) => event.type === 'EffectSkipped' && event.effect === 'power',
      )
    ) {
      bad(`${power.id} did not refuse an unpayable cost`)
    }
  }

  // Once means once, whatever the form: another power is refused too.
  const other = powers.find((entry) => entry.id !== power.id)
  if (other) {
    const cross = runEffects(
      after,
      [{ power: { id: other.id } }],
      createDslContent(index),
      new RngCursor(after.rng),
    )
    if (JSON.stringify(cross.state) !== JSON.stringify(after)) {
      bad(`${power.id} let ${other.id} be taken after it`)
    }
  }

  // Once means once: the second attempt is refused and changes nothing.
  const second = runEffects(after, effect, createDslContent(index), new RngCursor(after.rng))
  if (JSON.stringify(second.state) !== JSON.stringify(after)) {
    bad(`${power.id} applied a second time`)
  }
  if (
    !second.events.some(
      (event) => event.type === 'EffectSkipped' && event.effect === 'power',
    )
  ) {
    bad(`${power.id} did not refuse the second use`)
  }

  // The same seed replays to the same state and events.
  const replay = runEffects(
    ready,
    effect,
    createDslContent(index),
    new RngCursor(ready.rng),
  )
  if (JSON.stringify(replay.state) !== JSON.stringify(after)) {
    bad(`${power.id} did not replay identically (state)`)
  }
  if (JSON.stringify(replay.events) !== JSON.stringify(result.events)) {
    bad(`${power.id} did not replay identically (events)`)
  }
}

// The doc pins the authored table from the same source the engine reads.
const pinned = Object.fromEntries(
  powers.map((power) => [
    power.id,
    {
      act: power.act,
      costText: power.costText,
      costs: power.costs,
      effects: power.effects ?? [],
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

const doc = readFileSync('docs/design/power.md', 'utf8')
const fenced = doc.match(/```json power-tables\n([\s\S]*?)```/)
if (!fenced) {
  bad('docs/design/power.md has no power-tables block')
} else {
  let declared: unknown = null
  try {
    declared = JSON.parse(fenced[1] ?? '')
  } catch {
    bad('the power-tables block is not valid JSON')
  }
  if (declared !== null && JSON.stringify(canon(declared)) !== JSON.stringify(canon(pinned))) {
    bad('the pinned power tables in docs/design/power.md drifted from the engine')
  }
}

if (problems.length > 0) {
  process.stderr.write(`${problems.map((line) => `power:budget - ${line}`).join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `power:budget - ${powers.length} authored acts, ${powers.length} declared costs, 0 problems, ok\n`,
)
