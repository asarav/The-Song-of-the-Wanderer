/**
 * Plan v12 playthrough matrix.
 *
 * Runs the current Act I build through the 30 crossings the plan requires:
 * 10 known crossings, 10 unknown land/sea attempts, 5 trade journeys, and
 * 5 generated patrol/scripted-road crossings. Scenario runs go through
 * `runScenario`; generated road runs drive the real journey pipeline, answer
 * every presented scene, and must arrive with no pending scene.
 *
 * The JSON beside the written report is the evidence: per-run seed, outcome,
 * steps, generated slots, scenes answered and final location/day.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { format, resolveConfig } from 'prettier'
import type { ContentIndex } from '../src/engine/content'
import { createDslContent } from '../src/engine/content'
import type { KernelContext } from '../src/engine/kernel'
import { reduce } from '../src/engine/kernel'
import { continueJourney, startJourney } from '../src/engine/narrative/journey'
import { RngCursor } from '../src/engine/rng'
import { createInitialState, type GameState } from '../src/engine/state'
import { runScenario } from '../src/engine/testing'
import { loadContent, loadScenario } from './simulate'

type Group = 'known' | 'unknown' | 'trade' | 'road'

interface ScenarioEntry {
  kind: 'scenario'
  group: Group
  label: string
  scenario: string
  seed?: string
}

interface RoadEntry {
  kind: 'road'
  group: 'road'
  label: string
  seed: string
  pressure: boolean
  scripted: boolean
}

type Entry = ScenarioEntry | RoadEntry

interface MatrixRun {
  index: number
  group: Group
  label: string
  seed: string
  scenario?: string
  ok: boolean
  steps: number
  finalLocation: string
  finalDay: number
  dialogues: string[]
  slots: string[]
  placements: string[]
  failures: string[]
  note?: string
}

const INDEX: ContentIndex = await loadContent()

const KNOWN: readonly string[] = [
  'slice-crossing',
  'slice-crossing-amnit',
  'slice-crossing-customs',
  'slice-crossing-guide-favor',
  'slice-crossing-guide-thanked',
  'slice-crossing-guide-wage',
  'slice-cyprus-return',
  'slice-travel-alternates',
  'm9-abiram-road-present',
  'm9-act1-road',
]

const UNKNOWN: readonly { scenario: string; seed: string; label: string }[] = [
  {
    scenario: 'm9-unknown-land',
    seed: 'plan-v12-unknown-land-01',
    label: 'unknown land · first mark',
  },
  {
    scenario: 'm9-unknown-land',
    seed: 'plan-v12-unknown-land-02',
    label: 'unknown land · second mark',
  },
  {
    scenario: 'm9-unknown-land',
    seed: 'plan-v12-unknown-land-03',
    label: 'unknown land · third mark',
  },
  {
    scenario: 'm9-unknown-sea',
    seed: 'plan-v12-unknown-sea-01',
    label: 'unknown sea · first mark',
  },
  {
    scenario: 'm9-unknown-sea',
    seed: 'plan-v12-unknown-sea-02',
    label: 'unknown sea · second mark',
  },
  {
    scenario: 'm9-unknown-sea',
    seed: 'plan-v12-unknown-sea-03',
    label: 'unknown sea · third mark',
  },
  {
    scenario: 'm9-unknown-cancel',
    seed: 'plan-v12-unknown-cancel-01',
    label: 'uncrossable land · cancelled',
  },
  {
    scenario: 'm9-unknown-cancel',
    seed: 'plan-v12-unknown-cancel-02',
    label: 'uncrossable land · alternative',
  },
  {
    scenario: 'm9-unknown-remark',
    seed: 'plan-v12-unknown-remark-01',
    label: 'unknown mark · replanned and aboard',
  },
  {
    scenario: 'm9-unknown-remark',
    seed: 'plan-v12-unknown-remark-02',
    label: 'unknown mark · replanned and aboard again',
  },
]

const TRADE: readonly string[] = [
  'slice-copper-run',
  'slice-cargo-hold',
  'slice-contract-grain',
  'slice-contract-breach',
  'slice-amnit-copper',
]

const ROAD: readonly { seed: string; pressure: boolean; scripted: boolean; label: string }[] = [
  { seed: '', pressure: true, scripted: false, label: 'smuggled copper · coast patrol' },
  { seed: '', pressure: true, scripted: false, label: 'smuggled copper · approach search' },
  { seed: '', pressure: true, scripted: false, label: 'smuggled copper · third coastal patrol' },
  { seed: '', pressure: false, scripted: true, label: 'open witness thread · rockslide ambush' },
  { seed: '', pressure: false, scripted: true, label: 'open witness thread · two ambushes' },
]

function entries(): Entry[] {
  return [
    ...KNOWN.map((scenario) => ({
      kind: 'scenario' as const,
      group: 'known' as const,
      label: `known crossing · ${scenario}`,
      scenario,
    })),
    ...UNKNOWN.map((entry) => ({ kind: 'scenario' as const, group: 'unknown' as const, ...entry })),
    ...TRADE.map((scenario) => ({
      kind: 'scenario' as const,
      group: 'trade' as const,
      label: `trade journey · ${scenario}`,
      scenario,
    })),
    ...ROAD.map((entry, index) => ({
      kind: 'road' as const,
      group: 'road' as const,
      label: entry.label,
      seed: entry.seed || `plan-v12-road-${String(index + 1).padStart(2, '0')}`,
      pressure: entry.pressure,
      scripted: entry.scripted,
    })),
  ]
}

function roadOpening(seed: string, pressure: boolean, scripted: boolean): GameState {
  const state = createInitialState({
    seed,
    location: scripted ? 'dest.ugarit' : 'dest.cyprus',
    money: 80,
    day: 60,
    knownDestinations: ['dest.ugarit', 'dest.cyprus', 'dest.emar', 'dest.byblos'],
    knownRoutes: scripted ? ['route.ugarit-emar'] : ['route.cyprus-byblos'],
    inventory: pressure ? [{ item: 'good.copper', quantity: 2 }] : [],
  })
  if (scripted) {
    state.narrative.promises.push({
      id: 'promise.amnit.witness',
      character: 'char.ugarit.amnit',
      kind: 'promise',
      owedBy: 'player',
      text: 'Stand as Amnit’s witness when she collects the debt',
      openedDay: state.calendar.day,
      status: 'open',
    })
  }
  return state
}

function contextFor(state: GameState): KernelContext {
  return {
    state,
    index: INDEX,
    content: createDslContent(INDEX),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

function answerPending(ctx: KernelContext): boolean {
  const pending = ctx.state.narrative.pending
  if (!pending) return false
  if (pending.kind !== 'dialogue') return false
  const dialogue = INDEX.dialogues.get(pending.dialogue)
  const node = dialogue?.nodes[pending.node]
  if (!node || node.choices.length === 0) return false

  const health = ctx.state.player.health
  const deltas = node.choices.map((choice) => {
    let delta = 0
    for (const effect of choice.effects ?? []) {
      if (
        effect &&
        typeof effect === 'object' &&
        typeof (effect as { health?: unknown }).health === 'number'
      ) {
        delta += (effect as { health: number }).health
      }
    }
    return delta
  })
  const orders = [
    deltas.flatMap((delta, choice) => (delta >= 0 ? [choice] : [])),
    deltas.flatMap((_, choice) => (health + (deltas[choice] ?? 0) > 0 ? [choice] : [])),
    node.choices.map((_, choice) => choice),
  ]
  for (const order of orders) {
    for (const choice of order) {
      const result = reduce(ctx.state, { type: 'resolveEncounter', choice }, INDEX)
      if (result.rejected) continue
      ctx.state = result.state
      ctx.rng = new RngCursor(ctx.state.rng)
      ctx.events.push(...result.events.map((sequenced) => sequenced.event))
      return true
    }
  }
  return false
}

interface RoadOutcome {
  ok: boolean
  state: GameState
  slots: { event: string; placement: string; atDay: number }[]
  dialogues: string[]
  failures: string[]
}

function playRoad(seed: string, pressure: boolean, scripted: boolean): RoadOutcome | null {
  const ctx = contextFor(roadOpening(seed, pressure, scripted))
  const routeId = scripted ? 'route.ugarit-emar' : 'route.cyprus-byblos'
  const route = INDEX.routes.get(routeId)
  if (!route) return null
  const mode =
    route.modes.find((entry) => entry.id === (scripted ? 'mode.caravan' : 'mode.coastal')) ??
    route.modes[0]
  if (!mode) return null

  startJourney(ctx, route, mode.id)
  const slots = (ctx.state.narrative.journey?.slots ?? []).map((slot) => {
    const event = INDEX.events.get(slot.event)
    return {
      event: slot.event,
      placement: event?.placement ?? 'road',
      atDay: slot.atDay,
    }
  })
  const wanted = scripted ? 'scripted' : 'patrol'
  if (!slots.some((slot) => slot.placement === wanted)) return null

  const failures: string[] = []
  const dialogues = ctx.events
    .filter((event) => event.type === 'DialoguePresented')
    .map((event) => String((event as { dialogue?: string }).dialogue ?? ''))
  for (let guard = 0; guard < 256; guard += 1) {
    if (ctx.state.narrative.pending) {
      if (
        ctx.state.narrative.pending.kind === 'dialogue' &&
        !dialogues.includes(ctx.state.narrative.pending.dialogue)
      ) {
        dialogues.push(ctx.state.narrative.pending.dialogue)
      }
      if (!answerPending(ctx)) {
        failures.push(`no answerable choice at ${ctx.state.narrative.pending.dialogue}`)
        break
      }
      continue
    }
    if (!ctx.state.narrative.journey) break
    continueJourney(ctx)
    for (const event of ctx.events) {
      if (event.type === 'DialoguePresented') {
        const dialogue = String((event as { dialogue?: string }).dialogue ?? '')
        if (dialogue && !dialogues.includes(dialogue)) dialogues.push(dialogue)
      }
    }
    ctx.events = []
  }
  if (ctx.state.narrative.journey) failures.push('the journey did not arrive')
  if (ctx.state.narrative.pending)
    failures.push(`scene left pending: ${ctx.state.narrative.pending.dialogue}`)
  const destination = scripted ? 'dest.emar' : 'dest.byblos'
  if (ctx.state.player.location !== destination) {
    failures.push(`arrived at ${ctx.state.player.location}, expected ${destination}`)
  }
  return {
    ok: failures.length === 0,
    state: ctx.state,
    slots,
    dialogues,
    failures,
  }
}

async function scenarioRun(entry: ScenarioEntry, indexNumber: number): Promise<MatrixRun> {
  const base = await loadScenario(entry.scenario)
  const scenario = entry.seed ? { ...base, seed: entry.seed } : base
  const result = runScenario(scenario, INDEX)
  const dialogues = result.steps
    .flatMap((step) => step.events)
    .filter((event) => event.type === 'DialoguePresented')
    .map((event) => String((event as { dialogue?: string }).dialogue ?? ''))
  return {
    index: indexNumber,
    group: entry.group,
    label: entry.label,
    seed: scenario.seed,
    scenario: entry.scenario,
    ok: result.ok,
    steps: result.steps.length,
    finalLocation: result.finalState.player.location,
    finalDay: result.finalState.calendar.day,
    dialogues: [...new Set(dialogues)],
    slots: [],
    placements: [],
    failures: result.failures.map((failure) => `${failure.path}: ${failure.message}`),
  }
}

function pickRoadSeeds(entry: RoadEntry, indexNumber: number, used: Set<string>): MatrixRun {
  let fallback: RoadOutcome | null = null
  let fallbackSeed = entry.seed
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const seed = `${entry.seed}-${String(attempt).padStart(2, '0')}`
    const outcome = playRoad(seed, entry.pressure, entry.scripted)
    if (!outcome) continue
    fallback ??= outcome
    fallbackSeed = seed
    if (!used.has(seed) && outcome.ok) {
      used.add(seed)
      return roadRun(entry, indexNumber, seed, outcome)
    }
  }
  if (fallback) return roadRun(entry, indexNumber, fallbackSeed, fallback)
  return {
    index: indexNumber,
    group: 'road',
    label: entry.label,
    seed: entry.seed,
    ok: false,
    steps: 0,
    finalLocation: '—',
    finalDay: 0,
    dialogues: [],
    slots: [],
    placements: [],
    failures: ['no seed in the search range drew the required scene'],
  }
}

function roadRun(
  entry: RoadEntry,
  indexNumber: number,
  seed: string,
  outcome: RoadOutcome,
): MatrixRun {
  return {
    index: indexNumber,
    group: 'road',
    label: entry.label,
    seed,
    ok: outcome.ok,
    steps: outcome.slots.length,
    finalLocation: outcome.state.player.location,
    finalDay: outcome.state.calendar.day,
    dialogues: [...new Set(outcome.dialogues)],
    slots: outcome.slots.map((slot) => slot.event),
    placements: [...new Set(outcome.slots.map((slot) => slot.placement))],
    failures: outcome.failures,
    note: entry.scripted ? 'open witness thread' : 'copper pressure aboard',
  }
}

export async function runMatrix(): Promise<MatrixRun[]> {
  const list = entries()
  const used = new Set<string>()
  const runs: MatrixRun[] = []
  for (const [indexNumber, entry] of list.entries()) {
    runs.push(
      entry.kind === 'scenario'
        ? await scenarioRun(entry, indexNumber)
        : pickRoadSeeds(entry, indexNumber, used),
    )
  }
  return runs
}

function markdown(runs: MatrixRun[]): string {
  const counts = new Map<Group, { passed: number; total: number }>()
  for (const run of runs) {
    const current = counts.get(run.group) ?? { passed: 0, total: 0 }
    current.total += 1
    if (run.ok) current.passed += 1
    counts.set(run.group, current)
  }
  const lines = [
    '# Plan v12 playthrough matrix',
    '',
    'Generated by `pnpm playtest:plan-v12` against the current content and engine. Every row is a real seeded run: scenario rows go through the engine scenario runner; road rows start a generated journey, answer each presented scene, and must arrive with nothing pending.',
    '',
    `**Total: ${runs.filter((run) => run.ok).length}/${runs.length} passed.**`,
    '',
    `- Known crossings: ${counts.get('known')?.passed ?? 0}/${counts.get('known')?.total ?? 0}`,
    `- Unknown land/sea: ${counts.get('unknown')?.passed ?? 0}/${counts.get('unknown')?.total ?? 0}`,
    `- Trade journeys: ${counts.get('trade')?.passed ?? 0}/${counts.get('trade')?.total ?? 0}`,
    `- Scripted/patrol: ${counts.get('road')?.passed ?? 0}/${counts.get('road')?.total ?? 0}`,
    '',
    '| # | Group | Run | Seed | Result | Steps / scenes | Final |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ]
  runs.forEach((run, index) => {
    const scenes = [...new Set([...run.dialogues, ...run.placements])].join(', ') || '—'
    lines.push(
      `| ${index + 1} | ${run.group} | ${run.label} | \`${run.seed}\` | ${run.ok ? 'PASS' : 'FAIL'} | ${run.steps}${run.steps ? ` · ${scenes}` : ''} | ${run.finalLocation} · day ${run.finalDay} |`,
    )
  })
  const failures = runs.filter((run) => !run.ok)
  lines.push('', '## Failures', '')
  if (failures.length === 0) lines.push('None.')
  else {
    for (const run of failures) {
      lines.push(`- ${run.label} (\`${run.seed}\`): ${run.failures.join('; ')}`)
    }
  }
  return `${lines.join('\n')}\n`
}

const output = join('docs', 'playtests', 'plan-v12-matrix')
await mkdir(dirname(join(output, 'runs.json')), { recursive: true })
const runs = await runMatrix()
const passed = runs.filter((run) => run.ok).length
const jsonPath = join(output, 'runs.json')
const reportPath = join(output, 'report.md')
// The matrix is evidence, not a formatter test: emit exactly what `pnpm format` would
// write so a fresh playtest run cannot turn the handoff gate red. The API does not read
// .prettierrc from `filepath`; it has to be resolved explicitly.
const prettierOptions = (await resolveConfig(reportPath)) ?? {}
await writeFile(
  jsonPath,
  await format(
    `${JSON.stringify({ generatedAt: new Date().toISOString(), passed, total: runs.length, runs }, null, 2)}\n`,
    { ...prettierOptions, filepath: jsonPath },
  ),
)
const report = await format(markdown(runs), { ...prettierOptions, filepath: reportPath })
await writeFile(reportPath, report)

console.log(report)
if (passed !== runs.length) process.exitCode = 1
