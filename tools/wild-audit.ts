/**
 * The wild-place gate (ADR-0061). It asserts what the authored wild places promise,
 * over the engine and the shipped content, and fails loudly when one drifts.
 *
 * Usage: `pnpm wild:check`
 */

import { readFileSync } from 'node:fs'

import {
  WILD_ACTIONS,
  WILD_ACTIONS_TABLE,
  WILD_KINDS,
  applyWildYield,
  openWild,
  wildOffers,
  type WildPlaceDef,
} from '../src/engine/wild'
import { reduce } from '../src/engine/kernel/reduce'
import { RngCursor } from '../src/engine/rng'
import { createInitialState } from '../src/engine/state'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const places = [...index.wilds.values()]

function base(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

function open(state: ReturnType<typeof base>, place: WildPlaceDef) {
  const opened = openWild(new RngCursor(state.rng), place, () => true)
  state.narrative.wild = opened.state
}

// 1. All six kinds are authored, and every place is valid authored content.
for (const kind of WILD_KINDS) {
  if (!places.some((place) => place.kind === kind)) bad(`no ${kind} wild place is authored`)
}
for (const place of places) {
  if (place.provenance.sources.length === 0) bad(`${place.id} carries no source`)
  if (!place.variants.some((variant) => variant.weight > 0))
    bad(`${place.id} has no weighted variant`)
  for (const action of place.actions) {
    if (!WILD_ACTIONS.includes(action)) bad(`${place.id} offers ${action}, not an authored action`)
  }
  if (place.goods && !index.goods.has(place.goods))
    bad(`${place.id} gathers an unknown good ${place.goods}`)
  if (place.knowledge) {
    const known = index.journal.has(place.knowledge) || index.codex.has(place.knowledge)
    if (!known) bad(`${place.id} gives unknown knowledge ${place.knowledge}`)
  }
  if (place.thread) {
    const known = index.events.has(place.thread) || index.dialogues.has(place.thread)
    if (!known) bad(`${place.id} hands an unknown thread ${place.thread}`)
  }
  if (wildOffers(place).length === 0) bad(`${place.id} offers no gather`)
}

// 2. Entering never opens a conflict, and a gather is deterministic.
const foragePlace = places.find((place) => place.actions.includes('forage'))
const huntPlace = places.find((place) => place.actions.includes('hunt'))
if (!foragePlace) bad('no wild place offers forage')
if (!huntPlace) bad('no wild place offers hunt')

if (foragePlace) {
  const state = base('wild-audit-feed')
  open(state, foragePlace)
  if (state.narrative.conflict) bad('entering a wild place opened a conflict')
  const beforeFood = state.player.food
  const beforeWater = state.player.water
  const fed = reduce(state, { type: 'wildAction', action: 'forage' }, index)
  if (fed.rejected) bad(`forage was rejected: ${fed.rejected.reason}`)
  if (fed.state.player.food <= beforeFood) bad('forage did not feed the traveller with food')
  if (fed.state.narrative.wild?.taken !== 1) bad('forage did not count as one gather')
  if (!fed.events.some((entry) => entry.event.type === 'WildGathered')) {
    bad('forage did not emit WildGathered')
  }
  const replay = base('wild-audit-feed')
  open(replay, foragePlace)
  const again = reduce(replay, { type: 'wildAction', action: 'forage' }, index)
  if (JSON.stringify(again.state) !== JSON.stringify(fed.state)) {
    bad('the same seed and gather did not replay identically')
  }
  const water = beforeWater + 1 <= 12 ? fed.state.player.water > beforeWater : true
  if (!water) bad('forage did not top up water when there was room')
}

if (huntPlace) {
  const state = base('wild-audit-sell')
  open(state, huntPlace)
  const beforeMoney = state.player.money
  const hunted = reduce(state, { type: 'wildAction', action: 'hunt' }, index)
  if (hunted.rejected) bad(`hunt was rejected: ${hunted.rejected.reason}`)
  if (hunted.state.player.money <= beforeMoney) bad('hunt did not sell for silver')
  if (hunted.state.narrative.conflict) bad('hunting in a wild place opened a conflict')
}

// 3. The doc pins the authored tables: one source of truth, no drift.
const doc = readFileSync('docs/design/wild-places.md', 'utf8')
const fenced = doc.match(/```json wild-tables\n([\s\S]*?)```/)
if (!fenced) {
  bad('docs/design/wild-places.md has no wild-tables block')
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
    bad('the wild-tables block is not valid JSON')
  }
  const expected = { kinds: [...WILD_KINDS], actions: WILD_ACTIONS_TABLE }
  if (pinned !== null && JSON.stringify(canon(pinned)) !== JSON.stringify(canon(expected))) {
    bad('the pinned wild tables in docs/design/wild-places.md drifted from the engine')
  }
}

// 4. A place with knowledge or a thread only gives it on the first gather.
const giftPlace = places.find((place) => place.knowledge || place.thread)
if (giftPlace) {
  const state = base('wild-audit-gift')
  const scene = {
    place: giftPlace.id,
    variant: giftPlace.variants[0]?.id ?? 'variant.test',
    taken: 1,
  }
  const knownBefore = state.knowledge.journalEntries.length
  applyWildYield(state, giftPlace, scene, { food: 1 })
  if (state.knowledge.journalEntries.length !== knownBefore) {
    bad(`${giftPlace.id} gave knowledge on a later gather`)
  }
}

const lines = [...problems]
if (problems.length > 0) {
  process.stderr.write(`${lines.map((line) => `wild:check - ${line}`).join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `wild:check - ${places.length} wild places, ${places.reduce((sum, place) => sum + place.variants.length, 0)} variants, 0 problems, ok\n`,
)
