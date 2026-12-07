/**
 * The collapse gate (ADR-0063). It asserts that the reset is real and authored, over
 * the engine and the shipped content, and fails loudly when one drifts.
 *
 * Usage: `pnpm collapse:audit`
 */

import { readFileSync } from 'node:fs'

import {
  POST_COLLAPSE_FATES,
  bodyOf,
  createInitialState,
  type GameState,
} from '../src/engine/state'
import { createDslContent } from '../src/engine/content'
import { runEffects } from '../src/engine/dsl'
import { RngCursor } from '../src/engine/rng'
import { loadContent } from './simulate'

const problems: string[] = []
const bad = (line: string) => problems.push(line)

const index = await loadContent()
const collapses = [...index.collapses.values()]

if (collapses.length === 0) bad('no collapse is authored')
for (const collapse of collapses) {
  if (collapse.provenance.sources.length === 0) bad(`${collapse.id} carries no source`)
  if (!index.regions.has(collapse.region)) bad(`${collapse.id} names an unknown region`)
  for (const route of collapse.closes) {
    if (!index.routes.has(route)) bad(`${collapse.id} closes an unknown road ${route}`)
  }
  for (const route of collapse.opens) {
    if (!index.routes.has(route)) bad(`${collapse.id} opens an unknown road ${route}`)
  }
  for (const character of collapse.scatters) {
    if (!index.characters.has(character)) bad(`${collapse.id} scatters an unknown character`)
  }
  for (const faction of collapse.reforms) {
    if (!index.factions.has(faction)) bad(`${collapse.id} reforms an unknown faction`)
  }
  for (const loss of collapse.loses.goods ?? []) {
    if (!index.goods.has(loss.item)) bad(`${collapse.id} loses an unknown good ${loss.item}`)
  }
  const declared = new Map<string, string>()
  for (const thread of collapse.threads) {
    if (!POST_COLLAPSE_FATES.includes(thread.fate)) bad(`${collapse.id} gives ${thread.fate}`)
    if (declared.has(thread.thread)) bad(`${collapse.id} declares ${thread.thread} twice`)
    declared.set(thread.thread, thread.fate)
  }
  for (const contract of index.contracts.keys()) {
    if (!declared.has(contract)) bad(`${collapse.id} leaves ${contract} with no declared fate`)
  }
}

function base(seed: string, collapse: (typeof collapses)[number]): GameState {
  const state = createInitialState({ seed, location: collapse.region })
  state.narrative.pending = null
  state.player.money = 50
  state.player.inventory = [{ item: 'good.sibtu-cloth', quantity: 2 }]
  state.narrative.relationships['char.ugarit.amnit'] = {
    trust: 3,
    affection: 2,
    obligation: 1,
    fear: 0,
    respect: 2,
  }
  state.player.reputation['faction.hattusa.court'] = 'trusted'
  for (const thread of collapse.threads) {
    state.narrative.contracts.push({
      contract: thread.thread,
      status: 'open',
      acceptedDay: 1,
      dueDay: 5,
      reward: 1,
      fate: thread.fate,
    })
  }
  return state
}

for (const collapse of collapses) {
  const before = base('collapse-audit', collapse)
  const honor = before.player.honor
  const health = before.player.health
  const body = bodyOf(before)

  const result = runEffects(
    before,
    [{ collapse: { region: collapse.region } }],
    createDslContent(index),
    new RngCursor(before.rng),
  )
  const after = result.state

  // Stats carry; what the traveller built does not.
  if (after.player.honor !== honor) bad(`${collapse.id} moved honor instead of carrying it`)
  if (after.player.health !== health) bad(`${collapse.id} moved health instead of carrying it`)
  if (bodyOf(after) !== body) bad(`${collapse.id} moved Body instead of carrying it`)

  const record = after.narrative.collapse
  if (!record) {
    bad(`${collapse.id} did not record the collapse`)
    continue
  }
  for (const route of collapse.closes) {
    if (!record.closed.includes(route)) bad(`${collapse.id} did not close ${route}`)
  }
  for (const route of collapse.opens) {
    if (!record.opened.includes(route)) bad(`${collapse.id} did not open ${route}`)
  }
  if (record.lostSilver !== (collapse.loses.silver ?? 0)) {
    bad(`${collapse.id} lost the wrong amount of silver`)
  }
  if (after.player.money !== 50 - (collapse.loses.silver ?? 0)) {
    bad(`${collapse.id} did not take the authored silver`)
  }
  for (const loss of collapse.loses.goods ?? []) {
    const held = after.player.inventory.find((cargo) => cargo.item === loss.item)
    const want = 2 - loss.quantity
    if (want <= 0 && held) bad(`${collapse.id} did not lose ${loss.item}`)
    if (want > 0 && held?.quantity !== want) bad(`${collapse.id} lost the wrong ${loss.item}`)
  }
  if (!record.scattered.includes('char.ugarit.amnit')) bad(`${collapse.id} scattered no one`)
  const scattered = after.narrative.relationships['char.ugarit.amnit']
  if (!scattered || scattered.trust !== 0) bad(`${collapse.id} kept the scattered trust`)
  if (!record.reformed.includes('faction.hattusa.court')) bad(`${collapse.id} reformed no faction`)
  if (after.player.reputation['faction.hattusa.court'] !== 'unknown') {
    bad(`${collapse.id} kept a reformed faction's standing`)
  }

  // Every declared thread's fate is observable, one kept, one lost, one changed.
  for (const thread of collapse.threads) {
    const contract = after.narrative.contracts.find((entry) => entry.contract === thread.thread)
    if (!contract) {
      bad(`${collapse.id} lost the record of ${thread.thread}`)
      continue
    }
    if (thread.fate === 'kept' && contract.status === 'failed') bad(`${collapse.id} broke a kept thread`)
    if (thread.fate === 'lost' && contract.status !== 'failed') bad(`${collapse.id} kept a lost thread`)
    if (thread.fate === 'changed' && !after.player.flags[`collapse.changed:${thread.thread}`]) {
      bad(`${collapse.id} changed a thread without its flag`)
    }
  }
  const lost = collapse.threads.filter((thread) => thread.fate === 'lost').length
  const changed = collapse.threads.filter((thread) => thread.fate === 'changed').length
  if (lost === 0) bad(`${collapse.id} loses no thread`)
  if (changed === 0) bad(`${collapse.id} changes no thread`)

  if (!result.events.some((entry) => entry.type === 'CollapseCame')) {
    bad(`${collapse.id} did not emit CollapseCame`)
  }

  const replay = runEffects(
    base('collapse-audit', collapse),
    [{ collapse: { region: collapse.region } }],
    createDslContent(index),
    new RngCursor(base('collapse-audit', collapse).rng),
  ).state
  if (JSON.stringify(replay) !== JSON.stringify(after)) {
    bad(`${collapse.id} did not replay identically`)
  }
}

// The doc pins the authored reset from the same source the engine reads.
const pinned = Object.fromEntries(
  collapses.map((collapse) => [
    collapse.region,
    {
      closes: collapse.closes,
      opens: collapse.opens,
      loses: collapse.loses,
      scatters: collapse.scatters,
      reforms: collapse.reforms,
      threads: Object.fromEntries(
        collapse.threads.map((thread) => [thread.thread, thread.fate]),
      ),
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
const doc = readFileSync('docs/design/collapse.md', 'utf8')
const fenced = doc.match(/```json collapse-tables\n([\s\S]*?)```/)
if (!fenced) {
  bad('docs/design/collapse.md has no collapse-tables block')
} else {
  let declared: unknown = null
  try {
    declared = JSON.parse(fenced[1] ?? '')
  } catch {
    bad('the collapse-tables block is not valid JSON')
  }
  if (declared !== null && JSON.stringify(canon(declared)) !== JSON.stringify(canon(pinned))) {
    bad('the pinned collapse tables in docs/design/collapse.md drifted from the engine')
  }
}

const lines = [...problems]
if (problems.length > 0) {
  process.stderr.write(`${lines.map((line) => `collapse:audit - ${line}`).join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `collapse:audit - ${collapses.length} collapse events, ${collapses.reduce((sum, collapse) => sum + collapse.threads.length, 0)} declared threads, 0 problems, ok\n`,
)
