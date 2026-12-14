/**
 * Coverage report for authored data. It reads the same index the game loads and names
 * missing profiles, thin roads and unreachable pools. It does not invent a situation model:
 * situation coverage lands with M8b.
 *
 * Usage: `pnpm coverage` (warnings) or `pnpm coverage --strict` (exit 1 on any finding).
 */

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { validateStorylets } from '../src/engine/narrative/storylets'
import {
  applyBaseline,
  expiredEntries,
  loadBaseline,
  nextEntries,
  reasonArgument,
  saveBaseline,
} from './lib/quality-baseline'
import { loadContent } from './simulate'

export interface Finding {
  level: 'error' | 'warning'
  area: string
  entity: string
  message: string
}

function push(
  findings: Finding[],
  level: Finding['level'],
  area: string,
  entity: string,
  message: string,
): void {
  findings.push({ level, area, entity, message })
}

function outboundCount(index: ContentIndex, id: string): number {
  let count = 0
  for (const [, entry] of index.byId) {
    if (entry.entity === undefined) continue
    if (JSON.stringify(entry.entity).includes(`"${id}"`)) count += 1
  }
  return Math.max(0, count - 1)
}

export function coverage(index: ContentIndex): Finding[] {
  const findings: Finding[] = []
  const phases = [...index.phases.values()]
  const ambient = [...index.ambient.values()]
  const events = [...index.events.values()]

  for (const [id, destination] of index.destinations) {
    if (!(destination.cultures ?? []).length) {
      push(findings, 'error', 'destination', id, 'has no culture profile')
    }
    if (!(destination.languages ?? []).length) {
      push(findings, 'error', 'destination', id, 'has no language profile')
    }
    if (!destination.currency) {
      push(findings, 'warning', 'destination', id, 'has no currency profile')
    }
    if (!destination.art) {
      push(findings, 'warning', 'destination', id, 'has no destination art')
    }
    if (!destination.places.length) {
      push(findings, 'error', 'destination', id, 'has no places')
    }
    const inPhase = phases.some((phase) => phase.destinations?.includes(id))
    if (!inPhase) push(findings, 'warning', 'destination', id, 'is in no region phase')
    for (const culture of destination.cultures ?? []) {
      if (!index.cultures.has(culture)) continue
      const day = ambient.filter(
        (entry) =>
          entry.context === 'day' &&
          entry.cultures.includes(culture) &&
          entry.scope?.destinations?.includes(id),
      )
      const night = ambient.filter(
        (entry) =>
          entry.context === 'night' &&
          entry.cultures.includes(culture) &&
          entry.scope?.destinations?.includes(id),
      )
      if (day.length < 4) {
        push(
          findings,
          'warning',
          'ambient',
          id,
          `has ${day.length}/4 day observations for ${culture}`,
        )
      }
      if (night.length < 4) {
        push(
          findings,
          'warning',
          'ambient',
          id,
          `has ${night.length}/4 night observations for ${culture}`,
        )
      }
    }
    for (const route of destination.routes) {
      if (!index.routes.has(route)) {
        push(findings, 'error', 'destination', id, `names missing route ${route}`)
      }
    }
  }

  for (const [id, route] of index.routes) {
    if (!index.destinations.has(route.from)) {
      push(findings, 'error', 'route', id, `starts at unknown destination ${route.from}`)
    }
    if (!index.destinations.has(route.to)) {
      push(findings, 'error', 'route', id, `ends at unknown destination ${route.to}`)
    }
    if (!route.segments?.length) push(findings, 'warning', 'route', id, 'has no segments')
    if (!route.waypoints?.length) push(findings, 'warning', 'route', id, 'has no waypoints')
    if (!route.encounters.length) push(findings, 'warning', 'route', id, 'has no encounters')
    const travel = ambient.filter(
      (entry) => entry.context === 'travel' && entry.scope?.routes?.includes(id),
    )
    if (travel.length < 6) {
      push(findings, 'warning', 'ambient', id, `has ${travel.length}/6 travel observations`)
    }
    const road = events.some(
      (event) =>
        event.kind === 'storylet' &&
        event.pool === 'road' &&
        (event.scope?.routes?.includes(id) || route.encounters.some((e) => e.event === event.id)),
    )
    if (!road) push(findings, 'warning', 'storylet', id, 'has no road storylet')
  }

  for (const [id, character] of index.characters) {
    if (character.tier === 'ambient') continue
    if (!character.presence?.length && !character.home) {
      push(findings, 'warning', 'character', id, 'has no home or presence')
    }
    if (!character.wants?.length) push(findings, 'warning', 'character', id, 'has no wants')
    if (!character.fears?.length) push(findings, 'warning', 'character', id, 'has no fears')
    if (!character.dialogue) push(findings, 'warning', 'character', id, 'has no dialogue')
    const uses = outboundCount(index, id)
    if (uses === 0) push(findings, 'warning', 'character', id, 'is orphaned')
    if (uses > 20) push(findings, 'warning', 'character', id, `is referenced ${uses} times`)
  }

  for (const [id, faction] of index.factions) {
    if (!faction.interests.length) push(findings, 'warning', 'faction', id, 'has no interests')
    if (!faction.territory?.length) push(findings, 'warning', 'faction', id, 'has no territory')
  }

  for (const [id, work] of index.works) {
    if (!work.variants?.length) push(findings, 'warning', 'work', id, 'has no variants')
  }

  for (const [id, observance] of index.observances) {
    if (!observance.calendar) push(findings, 'warning', 'observance', id, 'has no calendar')
  }

  for (const id of index.goods.keys()) {
    const markets = [...index.destinations.values()].filter((destination) =>
      destination.market?.goods.some((entry) => entry.item === id),
    )
    if (!markets.length) push(findings, 'warning', 'good', id, 'appears in no market')
  }

  for (const id of index.languages.keys()) {
    const learned = [...index.dialogues.values()].some(
      (dialogue) =>
        JSON.stringify(dialogue).includes(id) && JSON.stringify(dialogue).includes('language'),
    )
    if (!learned) push(findings, 'warning', 'language', id, 'has no visible learning path')
  }

  for (const problem of validateStorylets(index)) {
    push(findings, 'error', 'storylet', 'storylets', problem)
  }

  // Situations (M8b). The block is authored on the scene (ADR-0044), so every check reads
  // the dialogue and its real choices rather than a parallel list.
  const anchored = new Map<string, number>()
  for (const dialogue of index.dialogues.values()) {
    const situation = dialogue.situation
    if (!situation) continue
    if ('arc' in situation.anchor) {
      anchored.set(situation.anchor.arc, (anchored.get(situation.anchor.arc) ?? 0) + 1)
    }
    if (situation.routes.length < 2) {
      push(findings, 'warning', 'situation', dialogue.id, 'has a single route')
    }
    if (situation.routes.length > 3) {
      push(
        findings,
        'warning',
        'situation',
        dialogue.id,
        `has ${situation.routes.length} routes; three is the ceiling`,
      )
    }
    const families = new Set(situation.routes.map((route) => route.family))
    if (families.size === 6) {
      push(findings, 'warning', 'situation', dialogue.id, 'uses all six families')
    }
    if (!situation.routes.some((route) => route.family !== 'force')) {
      push(findings, 'warning', 'situation', dialogue.id, 'has no non-violent route')
    }
    for (const route of situation.routes) {
      if (route.family === 'force' && !route.consequence) {
        push(
          findings,
          'warning',
          'situation',
          dialogue.id,
          `force route "${route.choice}" names no consequence`,
        )
      }
      if (route.family === 'providence') {
        push(
          findings,
          'warning',
          'situation',
          dialogue.id,
          `providence is offered as the standard route "${route.choice}"`,
        )
      }
      const choice = dialogue.nodes[route.node]?.choices.find((entry) => entry.id === route.choice)
      if (choice?.conditions && !choice.unavailableNote && !choice.hiddenWhenUnavailable) {
        push(
          findings,
          'warning',
          'situation',
          dialogue.id,
          `route "${route.choice}" has a hidden requirement (conditions with no unavailableNote)`,
        )
      }
    }
    if (!situation.exit.returnTo && !situation.exit.trace) {
      push(findings, 'warning', 'situation', dialogue.id, 'exit has no return address or trace')
    }
    const blocked = situation.routes.some(
      (route) =>
        dialogue.nodes[route.node]?.choices.find((entry) => entry.id === route.choice)?.conditions,
    )
    if (blocked && !situation.preparation?.length) {
      push(
        findings,
        'warning',
        'situation',
        dialogue.id,
        'has a blocked route and no preparation path',
      )
    }
    if (situation.kind === 'time-critical' && !situation.deadline) {
      push(findings, 'warning', 'situation', dialogue.id, 'is time-critical and states no deadline')
    }
    if (situation.kind === 'deferrable' && situation.deadline) {
      push(findings, 'warning', 'situation', dialogue.id, 'is deferrable but declares a deadline')
    }
  }
  for (const [id] of index.arcs) {
    if ((anchored.get(id) ?? 0) === 0) {
      push(findings, 'warning', 'situation', id, 'has no authored situation')
    }
  }

  const routeIds = new Set(index.routes.keys())
  const seen = new Set<string>()
  const walk = (id: string): void => {
    if (seen.has(id)) return
    seen.add(id)
    const route = index.routes.get(id)
    if (!route) return
    for (const next of routeIds) {
      if (next === id) continue
      const candidate = index.routes.get(next)
      if (
        candidate &&
        (candidate.from === route.from ||
          candidate.from === route.to ||
          candidate.to === route.from ||
          candidate.to === route.to)
      ) {
        walk(next)
      }
    }
  }
  const first = [...routeIds][0]
  if (first) walk(first)
  for (const id of routeIds) {
    if (!seen.has(id)) push(findings, 'warning', 'route', id, 'is on a disconnected route island')
  }

  return findings
}

async function main(): Promise<void> {
  const index = await loadContent()
  const findings = coverage(index)
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const strict = args.includes('--strict')
  const update = args.includes('--update')
  const failOnIndex = args.indexOf('--fail-on')
  const failOn = failOnIndex >= 0 ? (args[failOnIndex + 1] ?? 'warning') : 'warning'
  if (!['error', 'warning', 'none'].includes(failOn)) {
    process.stderr.write('coverage - --fail-on expects error, warning or none\n')
    process.exitCode = 2
    return
  }

  const errors = findings.filter((entry) => entry.level === 'error')
  const warnings = findings
    .filter((entry) => entry.level === 'warning')
    .map((entry) => ({
      level: entry.level,
      rule: entry.area,
      entity: entry.entity,
      message: entry.message,
    }))
  const baseline = await loadBaseline()

  if (update) {
    const reason = reasonArgument(args)
    if (!reason) {
      process.stderr.write(
        'coverage - --update requires --reason "why this exception is accepted"\n',
      )
      process.exitCode = 2
      return
    }
    const entries = nextEntries('coverage', warnings, baseline, reason)
    await saveBaseline({ version: 1, entries })
    process.stdout.write(
      `coverage - baseline updated: ${entries.filter((entry) => entry.tool === 'coverage').length} accepted exceptions\n`,
    )
    return
  }

  const report = applyBaseline('coverage', warnings, baseline)
  const reviewDue = expiredEntries(baseline.entries.filter((entry) => entry.tool === 'coverage'))
  const ok = strict
    ? findings.length === 0
    : failOn === 'none'
      ? true
      : failOn === 'error'
        ? errors.length === 0
        : errors.length === 0 && report.unexpected.length === 0

  if (json) {
    process.stdout.write(
      `${JSON.stringify(
        {
          ok,
          errors,
          unexpected: report.unexpected,
          accepted: report.accepted.length,
          stale: report.stale,
          reviewDue,
          failOn,
        },
        null,
        2,
      )}\n`,
    )
  } else {
    for (const finding of errors) {
      process.stdout.write(
        `coverage error [${finding.area}] ${finding.entity}: ${finding.message}\n`,
      )
    }
    for (const finding of strict ? warnings : report.unexpected) {
      process.stdout.write(
        `coverage warning [${finding.rule}] ${finding.entity}: ${finding.message}\n`,
      )
    }
    for (const entry of report.stale) {
      process.stdout.write(
        `coverage stale [${entry.rule}] ${entry.entity}: ${entry.message} (accepted finding is gone; remove it with --update)\n`,
      )
    }
    for (const entry of reviewDue) {
      process.stdout.write(
        `coverage review due [${entry.rule}] ${entry.entity}: accepted until ${entry.reviewBy}; review the reason and re-baseline or fix\n`,
      )
    }
    process.stdout.write(
      `coverage - ${index.destinations.size} destinations, ${index.routes.size} routes, ${index.characters.size} characters; ${errors.length} errors, ${findings.length - errors.length} warnings (${report.accepted.length} accepted, ${report.unexpected.length} new, ${report.stale.length} stale)\n`,
    )
  }
  if (!ok) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) void main()
