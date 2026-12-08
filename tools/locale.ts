/**
 * Locale extraction and the missing-key gate.
 *
 * The source language is content, not source code. Every player-facing authored string
 * gets a stable key derived from its entity and field; `--write` regenerates the catalog,
 * and the default mode fails when the catalog is missing a key, has an extra key, or has
 * drifted from the authored text. A UI string is not silently translated as a fallback:
 * a missing key is a gate failure, not an empty label.
 *
 * Usage:
 *   pnpm locale:extract
 *   pnpm locale:check
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { loadContent } from './simulate'

export const LOCALE_FILE = join(process.cwd(), 'content', 'locale', 'en.json')

type Json = Record<string, unknown>

function text(value: unknown, key: string, out: Record<string, string>): void {
  if (typeof value === 'string' && value.trim().length > 0) out[key] = value
}

function record(value: unknown): Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : {}
}

/** Every key the player can read, in a stable order. */
export function extractLocale(index: ContentIndex): Record<string, string> {
  const out: Record<string, string> = {}

  for (const entity of index.destinations.values()) {
    text(entity.name, `destination.${entity.id}.name`, out)
    text(entity.intro, `destination.${entity.id}.intro`, out)
    text(entity.night?.text, `destination.${entity.id}.night`, out)
    for (const place of entity.places) {
      text(place.name, `destination.${entity.id}.place.${place.id}.name`, out)
      text(place.description, `destination.${entity.id}.place.${place.id}.description`, out)
    }
  }

  for (const entity of index.events.values()) {
    text(entity.title, `event.${entity.id}.title`, out)
    text(entity.description, `event.${entity.id}.description`, out)
  }

  for (const entity of index.ambient.values()) {
    text(entity.text, `ambient.${entity.id}.text`, out)
  }

  for (const entity of index.dialogues.values()) {
    text(entity.counsel?.ask, `dialogue.${entity.id}.counsel`, out)
    for (const [nodeId, node] of Object.entries(entity.nodes)) {
      text(node.text, `dialogue.${entity.id}.${nodeId}.text`, out)
      for (const [choiceIndex, choice] of node.choices.entries()) {
        const choiceKey = choice.id ?? String(choiceIndex)
        text(choice.text, `dialogue.${entity.id}.${nodeId}.${choiceKey}.text`, out)
        text(
          choice.unavailableNote,
          `dialogue.${entity.id}.${nodeId}.${choiceKey}.unavailable`,
          out,
        )
      }
    }
  }

  for (const entity of index.characters.values()) {
    text(entity.name, `character.${entity.id}.name`, out)
    for (const [indexInList, role] of entity.roles.entries()) {
      text(role, `character.${entity.id}.role.${indexInList}`, out)
    }
    for (const [indexInList, want] of (entity.wants ?? []).entries()) {
      text(
        typeof want === 'string' ? want : want.text,
        `character.${entity.id}.want.${indexInList}`,
        out,
      )
    }
    for (const [indexInList, fear] of (entity.fears ?? []).entries()) {
      text(fear, `character.${entity.id}.fear.${indexInList}`, out)
    }
  }

  for (const entity of index.journal.values()) {
    text(entity.title, `journal.${entity.id}.title`, out)
    text(entity.text, `journal.${entity.id}.text`, out)
  }

  for (const entity of index.codex.values()) {
    text(entity.title, `codex.${entity.id}.title`, out)
    text(entity.text, `codex.${entity.id}.text`, out)
  }

  for (const entity of index.goods.values()) {
    text(entity.name, `good.${entity.id}.name`, out)
    text(entity.description, `good.${entity.id}.description`, out)
  }

  for (const entity of index.objects.values()) {
    text(entity.name, `object.${entity.id}.name`, out)
    text(entity.description, `object.${entity.id}.description`, out)
  }

  for (const entity of index.cultures.values()) {
    text(entity.name, `culture.${entity.id}.name`, out)
    text(entity.notes, `culture.${entity.id}.notes`, out)
  }

  for (const entity of index.factions.values()) {
    text(entity.name, `faction.${entity.id}.name`, out)
    text(entity.description, `faction.${entity.id}.description`, out)
  }

  for (const entity of index.regions.values()) {
    text(entity.name, `region.${entity.id}.name`, out)
  }

  for (const entity of index.languages.values()) {
    text(entity.name, `language.${entity.id}.name`, out)
    text(entity.notes, `language.${entity.id}.notes`, out)
  }

  for (const entity of index.routes.values()) {
    text(entity.name, `route.${entity.id}.name`, out)
    for (const segment of entity.segments ?? []) {
      text(segment.name, `route.${entity.id}.segment.${segment.id}.name`, out)
      text(segment.notes, `route.${entity.id}.segment.${segment.id}.notes`, out)
    }
    for (const waypoint of entity.waypoints ?? []) {
      text(waypoint.name, `route.${entity.id}.waypoint.${waypoint.id}.name`, out)
      text(waypoint.description, `route.${entity.id}.waypoint.${waypoint.id}.description`, out)
    }
    for (const mode of entity.modes) {
      text(mode.name, `route.${entity.id}.mode.${mode.id}.name`, out)
      text(mode.description, `route.${entity.id}.mode.${mode.id}.description`, out)
    }
    for (const service of entity.services ?? []) {
      text(service.name, `route.${entity.id}.service.${service.id}.name`, out)
      text(service.description, `route.${entity.id}.service.${service.id}.description`, out)
    }
  }

  for (const entity of index.contracts.values()) {
    const base = record(entity)
    text(base.title, `contract.${entity.id}.title`, out)
    text(base.description, `contract.${entity.id}.description`, out)
  }

  for (const entity of index.wilds.values()) {
    text(entity.title, `wild.${entity.id}.title`, out)
    for (const variant of entity.variants) {
      text(variant.title, `wild.${entity.id}.variant.${variant.id}.title`, out)
      text(variant.text, `wild.${entity.id}.variant.${variant.id}.text`, out)
    }
  }

  for (const entity of index.honors.values()) {
    text(entity.title, `honor.${entity.id}.title`, out)
    text(entity.text, `honor.${entity.id}.text`, out)
    if (entity.kind === 'gate') {
      for (const escape of entity.escapes) {
        text(escape.title, `honor.${entity.id}.escape.${escape.id}.title`, out)
        text(escape.text, `honor.${entity.id}.escape.${escape.id}.text`, out)
      }
    }
  }

  for (const entity of index.epiloguePowers.values()) {
    text(entity.title, `power.${entity.id}.title`, out)
    text(entity.text, `power.${entity.id}.text`, out)
    text(entity.costText, `power.${entity.id}.cost`, out)
    if (entity.review.note) text(entity.review.note, `power.${entity.id}.review`, out)
  }

  for (const entity of index.crimes.values()) {
    text(entity.title, `crime.${entity.id}.title`, out)
    text(entity.text, `crime.${entity.id}.text`, out)
    if (entity.offer.requirement) {
      text(entity.offer.requirement, `crime.${entity.id}.offer.requirement`, out)
    }
    text(entity.offer.risk, `crime.${entity.id}.offer.risk`, out)
    text(entity.offer.payoff, `crime.${entity.id}.offer.payoff`, out)
  }

  for (const entity of index.collapses.values()) {
    text(entity.title, `collapse.${entity.id}.title`, out)
    text(entity.text, `collapse.${entity.id}.text`, out)
    for (const thread of entity.threads) {
      text(thread.note, `collapse.${entity.id}.thread.${thread.thread}.note`, out)
    }
  }

  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}

export function localeProblems(
  expected: Record<string, string>,
  actual: Record<string, string>,
): string[] {
  const problems: string[] = []
  for (const key of Object.keys(expected)) {
    if (!(key in actual)) problems.push(`missing key ${key}`)
    else if (actual[key] !== expected[key]) problems.push(`text differs at ${key}`)
  }
  for (const key of Object.keys(actual)) {
    if (!(key in expected)) problems.push(`extra key ${key}`)
  }
  return problems
}

async function main(): Promise<void> {
  const write = process.argv.includes('--write')
  const json = process.argv.includes('--json')
  const index = await loadContent()
  const expected = extractLocale(index)

  if (write) {
    await mkdir(dirname(LOCALE_FILE), { recursive: true })
    await writeFile(LOCALE_FILE, `${JSON.stringify(expected, null, 2)}\n`)
    process.stdout.write(
      `locale:extract - wrote ${Object.keys(expected).length} keys to ${LOCALE_FILE}\n`,
    )
    return
  }

  let actual: Record<string, string> = {}
  try {
    actual = JSON.parse(await readFile(LOCALE_FILE, 'utf8')) as Record<string, string>
  } catch {
    // A missing catalog is the first missing key, not a crash.
  }
  const problems = localeProblems(expected, actual)
  if (json) {
    process.stdout.write(`${JSON.stringify({ ok: problems.length === 0, problems }, null, 2)}\n`)
  } else {
    for (const problem of problems) process.stdout.write(`locale:check ${problem}\n`)
    process.stdout.write(
      `locale:check - ${Object.keys(expected).length} keys, ${problems.length} problems\n`,
    )
  }
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main()
}
