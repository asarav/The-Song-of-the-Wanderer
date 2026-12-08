/**
 * The conflict gate (ADR-0057). It asserts the invariants the authored-conflict model
 * promises, over the engine and the shipped content, and fails loudly when one drifts.
 *
 * Usage: `pnpm combat:audit`
 */

import { readFileSync } from 'node:fs'

import {
  enemyAnswers,
  CONFLICT_ODDS,
  CONFLICT_VICTORIES,
  ENEMY_BEHAVIOURS,
  FIGHT_MOVES,
  FIGHT_MOVE_LABELS,
  conflictOffers,
  enemyStatuses,
  fightOptions,
  fightRefusal,
  openConflict,
  refusalOf,
  resolveConflictMove,
} from '../src/engine/conflict'
import type { ConflictDef } from '../src/engine/conflict'
import { RngCursor } from '../src/engine/rng'
import { createInitialState } from '../src/engine/state'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const conflicts = [...index.conflicts.values()]
function def(id: string): ConflictDef {
  const found = index.conflicts.get(id)
  if (!found) throw new Error(`missing conflict ${id}`)
  return found
}
function base(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}
function open(state: ReturnType<typeof base>, id: string) {
  const opened = openConflict({ state, rng: new RngCursor(state.rng) }, def(id), () => true)
  state.narrative.conflict = opened.state
}

// 1. Content: a hostile person, a predator and a crossing, authored and static.
const persons = conflicts.filter((c) => c.enemy.kind === 'person' && !c.crossing)
const predators = conflicts.filter((c) => c.enemy.kind === 'predator')
const crossings = conflicts.filter((c) => c.crossing)
if (persons.length === 0) bad('no hostile person encounter is authored')
if (predators.length === 0) bad('no predator encounter is authored')
if (crossings.length === 0) bad('no bridge, canyon or river crossing is authored')
for (const conflict of conflicts) {
  if (!conflict.provenance || conflict.provenance.sources.length === 0)
    bad(`${conflict.id} has no provenance`)
  if (/generated at runtime|generate at runtime/i.test(JSON.stringify(conflict)))
    bad(`${conflict.id} asks for runtime generation`)
  if (conflict.variants.length === 0) bad(`${conflict.id} has no authored variant`)
  for (const variant of conflict.variants)
    if (variant.weight <= 0) bad(`${variant.id} has no weight`)
  if (!conflict.variants.some((variant) => variant.when))
    bad(`${conflict.id} has no clamped variant`)
}

// 2. Pre-violence offers, then a fight's verbs; ranged needs distance.
const sample = persons[0] ?? def('conflict.road.bandits')
const state = base('combat-audit')
open(state, sample.id)
const scene = state.narrative.conflict
if (!scene) bad('the sample encounter did not open')
else {
  const offered = conflictOffers(scene, sample)
  for (const move of ['flee', 'fight'] as const)
    if (!offered.includes(move)) bad(`${move} is not offered before violence`)
  scene.phase = 'fight'
  scene.distance = 2
  for (const move of FIGHT_MOVES) {
    const refused = fightRefusal(scene, sample, move, 5, null)
    const offered = conflictOffers(scene, sample, 5).includes(move)
    if (refused === null && !offered) bad(`fight move ${move} is available but not offered`)
    if (refused !== null && offered) bad(`fight move ${move} is refused but still offered`)
  }
  for (const move of ['feint', 'strike', 'sand', 'ranged', 'guard', 'distract'] as const) {
    if (!conflictOffers(scene, sample, 5).includes(move))
      bad(`fight move ${move} is unreachable at distance`)
  }
  if (conflictOffers(scene, sample, 5).includes('trip')) bad('trip reaches at a distance')
  scene.distance = 0
  for (const move of ['trip', 'grapple', 'disarm', 'distract'] as const) {
    if (!conflictOffers(scene, sample, 5).includes(move))
      bad(`close move ${move} is unreachable at arm's length`)
  }
  if (conflictOffers(scene, sample, 5).includes('ranged')) bad('ranged is offered at no distance')
  if (conflictOffers(scene, sample, 5).includes('shove')) bad('shove is offered with no room')
  if (refusalOf(scene, sample, 'ranged', 0) === null) bad('ranged is not refused at no distance')
  if (refusalOf(scene, sample, 'bribe', 0) === null) bad('a fight still offers a bribe')
  if (refusalOf(scene, sample, 'persuade', 0) === null) bad('a fight still offers talk')
}

// 2b. The ground decides what can be done, and the stats decide how soon again.
{
  const forest = base('combat-audit-forest')
  open(forest, sample.id)
  const ground = forest.narrative.conflict
  if (!ground) bad('the forest encounter did not open')
  else {
    forest.narrative.wild = { place: 'wild.forest', variant: 'variant.wild.forest.day', taken: 0 }
    ground.phase = 'fight'
    ground.distance = 0
    if (fightRefusal(ground, sample, 'terrain', 5, 'wild.forest') !== null)
      bad('the forest ground is refused')
    if (!conflictOffers(ground, sample, 5, 'wild.forest').includes('terrain'))
      bad('the forest ground is never offered')
    const terrain = fightOptions({ state: forest }, sample, 'wild.forest').find(
      (option) => option.move === 'terrain',
    )
    if (!terrain || !terrain.line.includes('branch'))
      bad('the forest ground does not name its own line')
  }

  const road = base('combat-audit-road')
  open(road, sample.id)
  const pavement = road.narrative.conflict
  if (!pavement) bad('the road encounter did not open')
  else {
    pavement.phase = 'fight'
    pavement.distance = 0
    if (fightRefusal(pavement, sample, 'terrain', 5, null) === null)
      bad('the road offers ground to use')
  }

  const winded = base('combat-audit-winded')
  winded.player.health = 3
  open(winded, sample.id)
  const exertion = winded.narrative.conflict
  if (!exertion) bad('the winded encounter did not open')
  else {
    exertion.phase = 'fight'
    exertion.distance = 0
    if (!resolveConflictMove({ state: winded, rng: new RngCursor(winded.rng) }, sample, 'trip')) {
      bad('a trip was refused at close range')
    }
    if (fightRefusal(exertion, sample, 'trip', 2) === null)
      bad('a heavy exertion was offered again immediately')
    exertion.round = 4
    if (fightRefusal(exertion, sample, 'trip', 2) !== null) bad('a heavy exertion never recovered')
  }

  const marked = base('combat-audit-status')
  open(marked, sample.id)
  const hit = marked.narrative.conflict
  if (!hit) bad('the status encounter did not open')
  else {
    hit.phase = 'fight'
    hit.distance = 0
    hit.morale = 10
    hit.condition = 10
    let prone = false
    for (let n = 0; n < 30 && !prone; n += 1) {
      resolveConflictMove({ state: marked, rng: new RngCursor(marked.rng) }, sample, 'trip')
      prone = enemyStatuses(hit).includes('prone')
    }
    if (!prone) bad('a trip never left the enemy prone')
    const plain = base('combat-audit-plain')
    open(plain, 'conflict.road.bandits')
    const bare = plain.narrative.conflict
    if (!bare) bad('the plain encounter did not open')
    else {
      bare.phase = 'fight'
      bare.distance = 0
      const plainStrike = fightOptions({ state: plain }, sample).find(
        (option) => option.move === 'strike',
      )
      const proneStrike = fightOptions({ state: marked }, sample).find(
        (option) => option.move === 'strike',
      )
      if (!plainStrike || !proneStrike || proneStrike.chance <= plainStrike.chance) {
        bad('a prone enemy does not make a strike more likely')
      }
    }
    hit.round = 10
    if (enemyStatuses(hit).includes('prone')) bad('a status never expired')
  }
}

// 3. A failed flee forces the fight and never offers a second run.
let forced = false
for (let n = 0; n < 60 && !forced; n += 1) {
  const other = base(`combat-audit-flee-${n}`)
  open(other, sample.id)
  const conflict = other.narrative.conflict
  if (!conflict) continue
  resolveConflictMove({ state: other, rng: new RngCursor(other.rng) }, sample, 'flee')
  if (!conflict.fledFailed) continue
  forced = true
  if (conflict.phase !== 'fight') bad('a failed flee did not force the fight')
  if (conflictOffers(conflict, sample).includes('flee')) bad('a failed flee still offers a run')
}
if (!forced) bad('no seed produced a failed flee, so the forced fight is unproven')

// 4. Every enemy behaviour is handled, and a predator never begs.
const seen = new Set<string>()
for (let n = 0; n < 120; n += 1) {
  const other = base(`combat-audit-enemy-${n}`)
  open(other, sample.id)
  const conflict = other.narrative.conflict
  if (!conflict) continue
  conflict.morale = 1
  enemyAnswers({ state: other, rng: new RngCursor(other.rng) }, sample, conflict)
  for (const line of conflict.log) if (line.startsWith('enemy:')) seen.add(line.slice(6))
}
for (const behaviour of ENEMY_BEHAVIOURS)
  if (!seen.has(behaviour)) bad(`the enemy behaviour ${behaviour} is never handled`)
if (predators[0]) {
  const other = base('combat-audit-predator')
  open(other, predators[0].id)
  const conflict = other.narrative.conflict
  if (conflict) {
    conflict.morale = 2
    for (let round = 0; round < 4; round += 1) {
      resolveConflictMove({ state: other, rng: new RngCursor(other.rng) }, predators[0], 'strike')
    }
    if (conflict.log.join(',').includes('enemy:begs')) bad('a predator begged')
  }
}

// 4b. A fight ends in a wound or a rout, and loot only after it.
const winner = base('combat-audit-victory')
open(winner, sample.id)
resolveConflictMove({ state: winner, rng: new RngCursor(winner.rng) }, sample, 'fight')
for (let round = 0; round < 40; round += 1) {
  if (winner.narrative.conflict?.ended) break
  resolveConflictMove({ state: winner, rng: new RngCursor(winner.rng) }, sample, 'strike')
}
if (!winner.narrative.conflict?.ended) bad('a fight never ended')
else if (!CONFLICT_VICTORIES.includes(winner.narrative.conflict.ended.kind))
  bad('a fight ended without a wound or a rout')

// 5. No victory requires a death.
for (const kind of CONFLICT_VICTORIES)
  if (/death|die|kill|dead/i.test(kind)) bad(`a victory requires a death: ${kind}`)

// 6. Determinism: the same seed and the same moves give the same state.
const a = base('combat-audit-replay')
const b = base('combat-audit-replay')
open(a, sample.id)
open(b, sample.id)
for (const move of ['persuade', 'strike', 'sand', 'guard', 'strike'] as const) {
  const ca = a.narrative.conflict
  const cb = b.narrative.conflict
  if (!ca || !cb) break
  resolveConflictMove({ state: a, rng: new RngCursor(a.rng) }, sample, move)
  resolveConflictMove({ state: b, rng: new RngCursor(b.rng) }, sample, move)
}
if (JSON.stringify(a.narrative.conflict) !== JSON.stringify(b.narrative.conflict))
  bad('the same seed and moves did not replay identically')

// 7. The design doc pins the same menu and the same odds the engine ships.
const doc = readFileSync('docs/design/conflict.md', 'utf8')
const after = (marker: string) => doc.split(marker)[1]?.split('```')[0]?.trim()
const block = after('conflict-odds')
if (!block) bad('docs/design/conflict.md has no conflict-odds block')
else if (JSON.stringify(JSON.parse(block)) !== JSON.stringify(CONFLICT_ODDS))
  bad('the pinned odds in docs/design/conflict.md drifted from the engine')
const menu = after('fight-moves')
if (!menu) bad('docs/design/conflict.md has no fight-moves block')
else if (
  JSON.stringify(JSON.parse(menu)) !==
  JSON.stringify({ moves: FIGHT_MOVES, labels: FIGHT_MOVE_LABELS })
) {
  bad('the pinned fight menu in docs/design/conflict.md drifted from the engine')
}
const sceneScreen = readFileSync('src/ui/SceneScreen.tsx', 'utf8')
if (!sceneScreen.includes('What the ground offers'))
  bad('the scene screen never names the ground it offers')
if (!sceneScreen.includes('fightOptions('))
  bad('the scene screen never asks the engine for the fight menu')
if (!sceneScreen.includes('enemyStatuses(')) bad('the scene screen never shows the enemy status')

if (problems.length > 0) {
  for (const line of problems) process.stdout.write(`combat:audit - ${line}\n`)
  process.stdout.write(`combat:audit - ${problems.length} problems\n`)
  process.exit(1)
}
process.stdout.write('combat:audit - 0 problems, ok\n')
