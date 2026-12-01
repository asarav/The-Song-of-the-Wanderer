/**
 * Why is this route, scene, event or arc beat available?
 *
 * Loads the authored index (and optionally a save), evaluates each condition with the same
 * registry play uses, and prints the atom-level reason. Read-only: it never writes content
 * or a save. Closes the M8-T04 explanation item that situation authoring needed.
 *
 * Usage:
 *   pnpm why:is dialogue:dlg.ugarit.gate-queue
 *   pnpm why:is route:route.ugarit-cyprus
 *   pnpm why:is event:evt.ugarit.temple-omen
 *   pnpm why:is beat:arc.amnit.ledger/island-check --state save.json
 *   pnpm why:is <id> --json
 */

import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { createDslContent } from '../src/engine/content'
import type { Condition, ConditionExplanation } from '../src/engine/dsl'
import { explainCondition, firstFailure } from '../src/engine/dsl'
import type { KernelContext } from '../src/engine/kernel'
import { RngCursor } from '../src/engine/rng'
import { deserialize } from '../src/engine/save'
import { createInitialState, type GameState } from '../src/engine/state'
import { loadContent } from './simulate'

interface Report {
  source: string
  ok: boolean
  note?: string
  explanation?: ConditionExplanation
  reason?: string
}

function option(name: string): string | undefined {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : undefined
}

function report(source: string, condition: Condition, ctx: KernelContext): Report {
  const explanation = explainCondition(condition, ctx)
  return {
    source,
    ok: explanation.ok,
    explanation,
    reason: firstFailure(explanation),
  }
}

function beatId(arcId: string, beat: string): string {
  return `${arcId}/${beat}`
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const raw = argv.find((arg) => !arg.startsWith('--') && arg !== option('--state'))
  const statePath = option('--state')
  if (!raw) {
    process.stderr.write(
      'why: name dialogue:<id>, route:<id>, event:<id>, beat:<arc>/<beat>, or a bare id\n',
    )
    process.exitCode = 2
    return
  }

  const index = await loadContent()
  let state: GameState = createInitialState({
    seed: 'why',
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
  })
  if (statePath) {
    const loaded = deserialize(JSON.parse(await readFile(resolve(statePath), 'utf8')) as unknown)
    if (!loaded.ok) {
      process.stderr.write(`why: ${loaded.error.code}: ${loaded.error.message}\n`)
      process.exitCode = 1
      return
    }
    state = loaded.state
  }

  const ctx: KernelContext = {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }

  const [prefix, ...rest] = raw.split(':')
  const name = rest.join(':')
  const reports: Report[] = []

  const dialogueId =
    prefix === 'dialogue' ? name : index.dialogues.has(raw) ? raw : undefined
  if (dialogueId) {
    const dialogue = index.dialogues.get(dialogueId)
    if (!dialogue) {
      process.stderr.write(`why: no dialogue "${dialogueId}"\n`)
      process.exitCode = 1
      return
    }
    ;(dialogue.entries ?? []).forEach((entry, position) => {
      reports.push(report(`dialogue ${dialogue.id} entry ${position + 1} → ${entry.node}`, entry.when, ctx))
    })
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      for (const choice of node.choices) {
        if (!choice.conditions) continue
        reports.push(
          report(
            `dialogue ${dialogue.id} ${nodeId}/${choice.id ?? '(no id)'} ${JSON.stringify(choice.text.slice(0, 40))}`,
            choice.conditions,
            ctx,
          ),
        )
      }
    }
  }

  const routeId = prefix === 'route' ? name : index.routes.has(raw) ? raw : undefined
  if (routeId) {
    const route = index.routes.get(routeId)
    if (!route) {
      process.stderr.write(`why: no route "${routeId}"\n`)
      process.exitCode = 1
      return
    }
    if (route.requirements) reports.push(report(`route ${route.id} requirements`, route.requirements, ctx))
    if (route.closedWhen) reports.push(report(`route ${route.id} closedWhen`, route.closedWhen, ctx))
    for (const gate of route.gates ?? []) {
      const condition = (gate as unknown as { when?: Condition }).when
      if (condition) reports.push(report(`route ${route.id} gate ${gate.id}`, condition, ctx))
    }
  }

  const eventId = prefix === 'event' ? name : index.events.has(raw) ? raw : undefined
  if (eventId) {
    const event = index.events.get(eventId)
    if (!event) {
      process.stderr.write(`why: no event "${eventId}"\n`)
      process.exitCode = 1
      return
    }
    reports.push(report(`event ${event.id}`, event.conditions, ctx))
    const window = (event as unknown as { window?: { from: string; to?: string } }).window
    if (window) {
      reports.push({
        source: `event ${event.id} window`,
        ok: true,
        note: `${window.from}${window.to ? ` to ${window.to}` : ' onward'}`,
      })
    }
  }

  const beatName = prefix === 'beat' ? name : raw.includes('/') ? raw : undefined
  if (beatName) {
    const [arcId, beat] = beatName.split('/')
    const arc = arcId ? index.arcs.get(arcId) : undefined
    const entry = arc?.beats.find((candidate) => candidate.id === beat)
    if (!arc || !entry) {
      process.stderr.write(`why: no beat "${beatName}" (expected arc.id/beat)\n`)
      process.exitCode = 1
      return
    }
    if (entry.conditions) {
      reports.push(report(`beat ${beatId(arc.id, entry.id)}`, entry.conditions, ctx))
    }
    if (entry.window) {
      reports.push({
        source: `beat ${beatId(arc.id, entry.id)} window`,
        ok: true,
        note: `${entry.window.from}${entry.window.to ? ` to ${entry.window.to}` : ' onward'}`,
      })
    }
    if (entry.cooldownDays !== undefined) {
      reports.push({
        source: `beat ${beatId(arc.id, entry.id)} cooldown`,
        ok: true,
        note: `${entry.cooldownDays} day(s)`,
      })
    }
  }

  if (reports.length === 0) {
    process.stderr.write(
      `why: "${raw}" has no conditions to explain, or no such entity\n`,
    )
    process.exitCode = 1
    return
  }

  if (argv.includes('--json')) {
    process.stdout.write(`${JSON.stringify({ id: raw, reports }, null, 2)}\n`)
    return
  }

  for (const entry of reports) {
    process.stdout.write(
      `${entry.ok ? 'ok  ' : 'FAIL'} ${entry.source}${entry.note ? ` (${entry.note})` : ''}\n`,
    )
    if (!entry.ok && entry.reason) process.stdout.write(`       ${entry.reason}\n`)
  }
  process.stdout.write(
    `why - ${reports.filter((entry) => !entry.ok).length} of ${reports.length} condition(s) fail in this state\n`,
  )
}

void main()
