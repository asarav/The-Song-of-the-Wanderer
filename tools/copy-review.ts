/**
 * Copy review.
 *
 * The existing gates catch broken clarity and broken prose mechanics. This report covers
 * the editorial layer they cannot: generic profundity, vague filler, AI-tell phrasing,
 * thin scene contracts, and whether a scene has enough authored material to review as a
 * scene. It is deliberately warning-first. Hard slop phrases fail; taste does not.
 *
 * `pnpm copy:check` is the gate (errors only). `pnpm copy:review` prints the full report
 * for a human pass; `--strict` also fails on warnings and `--structure` prints every scene
 * contract so the forest can be read beside the trees.
 *
 * Usage: `pnpm copy:review [--strict] [--structure] [--json] [--only <entity>]`
 */

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { splitBeats } from '../src/engine/text/beats'
import {
  applyBaseline,
  expiredEntries,
  loadBaseline,
  nextEntries,
  reasonArgument,
  saveBaseline,
} from './lib/quality-baseline'
import { loadContent } from './simulate'

export type CopyKind =
  | 'dialogue'
  | 'choice'
  | 'journal'
  | 'ambient'
  | 'codex'
  | 'phase'
  | 'observance'
  | 'astronomy'
  | 'weather'
  | 'contract'
  | 'route'
  | 'service'
  | 'destination'
  | 'event'

export interface CopyUnit {
  entity: string
  node?: string | undefined
  kind: CopyKind
  text: string
  source?: string | undefined
}

export interface CopyIssue {
  level: 'error' | 'warning'
  rule: string
  entity: string
  node?: string | undefined
  kind: CopyKind
  message: string
  hint: string
  source?: string | undefined
}

export interface SceneContractView {
  goal: string
  obstacle: string
  turn: string
  stakes: string
  want?: string | undefined
  callback?: string | undefined
}

export interface StructureEntry {
  dialogue: string
  goal: string
  obstacle: string
  turn: string
  stakes: string
  want?: string | undefined
  callback?: string | undefined
}

export interface CopyStats {
  dialogues: number
  nodes: number
  choices: number
  nonProbeChoices: number
  beats: number
  words: number
  sceneContracts: number
  journals: number
  ambient: number
  codex: number
  contracts: number
  routes: number
  services: number
  destinations: number
  events: number
}

export interface CopyReport {
  stats: CopyStats
  issues: CopyIssue[]
  structure: StructureEntry[]
}

/**
 * Phrases that are almost never doing work in this game's prose. These are errors because
 * they are not a matter of taste: they are a modern summary voice replacing a concrete
 * observation. Keep the list narrow; a broad ban would punish legitimate period prose.
 */
const HARD_SLOP: { rule: string; pattern: RegExp; hint: string }[] = [
  {
    rule: 'slop-testament',
    pattern: /\ba testament to\b/i,
    hint: 'show the thing being tested; cut the summary that calls it a testament',
  },
  {
    rule: 'slop-little-did',
    pattern: /\blittle did\b/i,
    hint: 'let the next line carry the reversal; do not announce it',
  },
  {
    rule: 'slop-world-where',
    pattern: /\bin a world where\b/i,
    hint: 'name the harbor, household or road instead of a world',
  },
  {
    rule: 'slop-tapestry',
    pattern: /\btapestry of\b/i,
    hint: 'name the actual threads: goods, people, obligations',
  },
  {
    rule: 'slop-dance-of',
    pattern: /\bdance of\b/i,
    hint: 'say what moved and who moved it',
  },
  {
    rule: 'slop-palpable',
    pattern: /\bpalpable\b/i,
    hint: 'name the behavior that made it noticeable',
  },
  {
    rule: 'slop-unspoken',
    pattern: /\bunspoken\b/i,
    hint: 'let the silence be shown by what nobody says',
  },
  {
    rule: 'slop-air-thick',
    pattern: /\bthe air was (?:thick|electric)\b/i,
    hint: 'give a sensory detail a person in the room would actually notice',
  },
  {
    rule: 'slop-something-shifted',
    pattern: /\bsomething (?:shifted|changed)\b/i,
    hint: 'name what changed and who noticed it',
  },
  {
    rule: 'slop-couldnt-help',
    pattern: /\bcouldn't help but\b/i,
    hint: 'give the choice a reason; cut the helpless framing',
  },
  {
    rule: 'slop-found-themselves',
    pattern: /\bfound (?:himself|herself|themselves)\b/i,
    hint: 'say what they did, not where the sentence discovered them',
  },
]

/** Single phrases that are weak but can be literal. Reported, never fatal. */
const SOFT_PHRASES: { rule: string; pattern: RegExp; hint: string }[] = [
  {
    rule: 'soft-sense-of',
    pattern: /\ba sense of\b/i,
    hint: 'name the thing sensed, or cut the abstraction',
  },
  {
    rule: 'soft-kind-of',
    pattern: /\ba kind of\b/i,
    hint: 'say what kind, or name the thing directly',
  },
  {
    rule: 'soft-weight-of',
    pattern: /\bthe weight of\b/i,
    hint: 'if this is literal cargo, keep it; otherwise name the cost',
  },
  {
    rule: 'soft-mix-of',
    pattern: /\ba mix of\b/i,
    hint: 'separate the things being mixed and give one of them a detail',
  },
  {
    rule: 'soft-almost-as-if',
    pattern: /\balmost as if\b/i,
    hint: 'commit to the comparison or cut it',
  },
  {
    rule: 'soft-seemed-to',
    pattern: /\bseemed to\b/i,
    hint: 'say what happened; the narrator does not need to hedge',
  },
  {
    rule: 'soft-in-that-moment',
    pattern: /\bin that moment\b/i,
    hint: 'let the action carry the moment',
  },
]

const VAGUE_WORDS = [
  'something',
  'things',
  'stuff',
  'someone',
  'somewhere',
  'very',
  'really',
  'quite',
  'simply',
  'began to',
  'started to',
  'decided to',
  'in order to',
]

const ABSTRACT_STAKES = [
  'fate',
  'destiny',
  'meaning',
  'truth',
  'power',
  'soul',
  'spirit',
  'energy',
  'connection',
  'tension',
  'presence',
]

const GENERIC_FIELD =
  /^(?:something|things?|someone|people|the (?:problem|situation|issue|scene|moment)|deal with (?:it|this|that|things|the situation|the problem)|get through (?:it|this|that)|find out (?:what happens|the truth|more)|learn (?:what happens|the truth)|talk (?:to them|about it)|help (?:them|out)|resolve (?:it|this|that)|survive)$/i

function sourceOf(index: ContentIndex, id: string): string | undefined {
  return index.byId?.get(id)?.path
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

function add(
  out: CopyIssue[],
  unit: CopyUnit,
  level: CopyIssue['level'],
  rule: string,
  message: string,
  hint: string,
): void {
  out.push({
    level,
    rule,
    entity: unit.entity,
    node: unit.node,
    kind: unit.kind,
    message,
    hint,
    source: unit.source,
  })
}

/** Review one player-facing string. Exported for the broken-fixture test. */
export function copyIssues(unit: CopyUnit): CopyIssue[] {
  const issues: CopyIssue[] = []
  const text = unit.text

  for (const entry of HARD_SLOP) {
    if (entry.pattern.test(text)) {
      add(
        issues,
        unit,
        'error',
        entry.rule,
        `AI-slop phrasing "${text.match(entry.pattern)?.[0] ?? entry.rule}"`,
        entry.hint,
      )
    }
  }

  for (const entry of SOFT_PHRASES) {
    if (entry.pattern.test(text)) {
      add(
        issues,
        unit,
        'warning',
        entry.rule,
        `generic phrasing "${text.match(entry.pattern)?.[0] ?? entry.rule}"`,
        entry.hint,
      )
    }
  }

  const vague = VAGUE_WORDS.filter((word) =>
    new RegExp(`\\b${word.replaceAll(' ', '\\s+')}\\b`, 'i').test(text),
  )
  if (vague.length >= 3) {
    add(
      issues,
      unit,
      'warning',
      'vague-density',
      `vague/filler wording: ${vague.join(', ')}`,
      'replace the vague words with the concrete thing, action or amount',
    )
  }

  const abstractions = ABSTRACT_STAKES.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(text))
  if (abstractions.length >= 2) {
    add(
      issues,
      unit,
      'warning',
      'abstract-stakes',
      `abstract nouns in one passage: ${abstractions.join(', ')}`,
      'name the household, person, cargo, room or obligation at stake',
    )
  }

  if (/\bnot just\b[^.!?]*\bbut\b/i.test(text) || /\bwasn't just\b/i.test(text)) {
    add(
      issues,
      unit,
      'warning',
      'rhetorical-not-just',
      'rhetorical "not just X but Y" construction',
      'say the second thing plainly; the contrast should come from the scene',
    )
  }

  return issues
}

/** Review a scene contract for a goal/turn that is too thin to direct a scene. */
export function contractIssues(dialogue: string, contract: SceneContractView): CopyIssue[] {
  const issues: CopyIssue[] = []
  const fields = ['goal', 'obstacle', 'turn', 'stakes'] as const
  for (const field of fields) {
    const value = contract[field].trim()
    if (words(value) < 3 || GENERIC_FIELD.test(value)) {
      issues.push({
        level: 'warning',
        rule: 'thin-contract',
        entity: dialogue,
        kind: 'dialogue',
        message: `scene contract ${field} is too generic: "${value}"`,
        hint: 'name the want, the obstacle, the reversal and the thing that can be lost',
      })
    }
  }
  if (contract.goal.trim().toLowerCase() === contract.turn.trim().toLowerCase()) {
    issues.push({
      level: 'warning',
      rule: 'contract-repeat',
      entity: dialogue,
      kind: 'dialogue',
      message: 'scene contract turn repeats the goal',
      hint: 'state what changes between the opening want and the close',
    })
  }
  if (contract.obstacle.trim().toLowerCase() === contract.turn.trim().toLowerCase()) {
    issues.push({
      level: 'warning',
      rule: 'contract-repeat',
      entity: dialogue,
      kind: 'dialogue',
      message: 'scene contract turn repeats the obstacle',
      hint: 'state the reversal, not the thing that was already in the way',
    })
  }
  return issues
}

export function unitsFromIndex(index: ContentIndex): CopyUnit[] {
  const units: CopyUnit[] = []

  for (const dialogue of index.dialogues.values()) {
    const source = sourceOf(index, dialogue.id)
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      units.push({ entity: dialogue.id, node: nodeId, kind: 'dialogue', text: node.text, source })
      for (const choice of node.choices) {
        units.push({
          entity: dialogue.id,
          node: nodeId,
          kind: 'choice',
          text: choice.text,
          source,
        })
      }
      for (const [language, variants] of Object.entries(node.textByLanguage ?? {})) {
        for (const [tier, text] of Object.entries(variants)) {
          units.push({
            entity: dialogue.id,
            node: `${nodeId}/${language}/${tier}`,
            kind: 'dialogue',
            text,
            source,
          })
        }
      }
    }
  }

  for (const journal of index.journal.values()) {
    units.push({
      entity: journal.id,
      kind: 'journal',
      text: journal.text,
      source: sourceOf(index, journal.id),
    })
  }

  for (const entry of index.ambient?.values() ?? []) {
    units.push({
      entity: entry.id,
      kind: 'ambient',
      text: entry.text,
      source: sourceOf(index, entry.id),
    })
  }

  for (const entry of index.codex.values()) {
    units.push({
      entity: entry.id,
      kind: 'codex',
      text: entry.text,
      source: sourceOf(index, entry.id),
    })
  }

  for (const phase of index.phases?.values() ?? []) {
    units.push({
      entity: phase.id,
      kind: 'phase',
      text: phase.description,
      source: sourceOf(index, phase.id),
    })
  }

  for (const observance of index.observances?.values() ?? []) {
    units.push({
      entity: observance.id,
      kind: 'observance',
      text: observance.text,
      source: sourceOf(index, observance.id),
    })
  }

  for (const event of index.astronomy?.values() ?? []) {
    units.push({
      entity: event.id,
      kind: 'astronomy',
      text: event.text,
      source: sourceOf(index, event.id),
    })
  }

  for (const season of index.seasons?.values() ?? []) {
    for (const weather of season.weather ?? []) {
      units.push({
        entity: season.id,
        node: weather.id,
        kind: 'weather',
        text: weather.text,
        source: sourceOf(index, season.id),
      })
    }
  }

  for (const contract of index.contracts.values()) {
    const source = sourceOf(index, contract.id)
    units.push({ entity: contract.id, kind: 'contract', text: contract.name, source })
    units.push({ entity: contract.id, kind: 'contract', text: contract.summary, source })
  }

  for (const route of index.routes.values()) {
    const source = sourceOf(index, route.id)
    units.push({ entity: route.id, kind: 'route', text: route.name, source })
    if (route.closureNote) {
      units.push({
        entity: route.id,
        node: 'closureNote',
        kind: 'route',
        text: route.closureNote,
        source,
      })
    }
    for (const segment of route.segments ?? []) {
      units.push({
        entity: route.id,
        node: segment.id,
        kind: 'route',
        text: segment.name,
        source,
      })
      if (segment.notes) {
        units.push({
          entity: route.id,
          node: segment.id,
          kind: 'route',
          text: segment.notes,
          source,
        })
      }
    }
    for (const waypoint of route.waypoints ?? []) {
      units.push({
        entity: route.id,
        node: waypoint.id,
        kind: 'route',
        text: waypoint.name,
        source,
      })
      units.push({
        entity: route.id,
        node: waypoint.id,
        kind: 'route',
        text: waypoint.description,
        source,
      })
      if (waypoint.unavailableNote) {
        units.push({
          entity: route.id,
          node: waypoint.id,
          kind: 'route',
          text: waypoint.unavailableNote,
          source,
        })
      }
    }
    for (const gate of route.gates ?? []) {
      units.push({ entity: route.id, node: gate.id, kind: 'route', text: gate.note, source })
    }
    for (const season of route.seasonality ?? []) {
      if (season.note) {
        units.push({
          entity: route.id,
          node: season.season,
          kind: 'route',
          text: season.note,
          source,
        })
      }
    }
    for (const mode of route.modes) {
      units.push({ entity: route.id, node: mode.id, kind: 'route', text: mode.name, source })
      units.push({
        entity: route.id,
        node: mode.id,
        kind: 'route',
        text: mode.description,
        source,
      })
    }
    for (const service of route.services ?? []) {
      units.push({
        entity: route.id,
        node: service.id,
        kind: 'service',
        text: service.name,
        source,
      })
      if (service.description) {
        units.push({
          entity: route.id,
          node: service.id,
          kind: 'service',
          text: service.description,
          source,
        })
      }
      if (service.cancelNote) {
        units.push({
          entity: route.id,
          node: service.id,
          kind: 'service',
          text: service.cancelNote,
          source,
        })
      }
      if (service.unavailableNote) {
        units.push({
          entity: route.id,
          node: service.id,
          kind: 'service',
          text: service.unavailableNote,
          source,
        })
      }
      if (service.delay?.note) {
        units.push({
          entity: route.id,
          node: service.id,
          kind: 'service',
          text: service.delay.note,
          source,
        })
      }
    }
  }

  for (const destination of index.destinations.values()) {
    const source = sourceOf(index, destination.id)
    units.push({ entity: destination.id, kind: 'destination', text: destination.name, source })
    units.push({ entity: destination.id, kind: 'destination', text: destination.intro, source })
    if (destination.night?.text) {
      units.push({
        entity: destination.id,
        node: 'night',
        kind: 'destination',
        text: destination.night.text,
        source,
      })
    }
    for (const [state, note] of Object.entries(destination.stateNotes ?? {})) {
      units.push({ entity: destination.id, node: state, kind: 'destination', text: note, source })
    }
    for (const place of destination.places) {
      units.push({
        entity: destination.id,
        node: place.id,
        kind: 'destination',
        text: place.name,
        source,
      })
      units.push({
        entity: destination.id,
        node: place.id,
        kind: 'destination',
        text: place.description,
        source,
      })
      if (place.unavailableNote) {
        units.push({
          entity: destination.id,
          node: place.id,
          kind: 'destination',
          text: place.unavailableNote,
          source,
        })
      }
      for (const gate of place.gates ?? []) {
        units.push({
          entity: destination.id,
          node: gate.id,
          kind: 'destination',
          text: gate.note,
          source,
        })
      }
    }
  }

  for (const event of index.events.values()) {
    const source = sourceOf(index, event.id)
    units.push({ entity: event.id, kind: 'event', text: event.title, source })
    if (event.description) {
      units.push({ entity: event.id, kind: 'event', text: event.description, source })
    }
  }

  return units
}

function structureOf(index: ContentIndex): StructureEntry[] {
  const entries: StructureEntry[] = []
  for (const dialogue of index.dialogues.values()) {
    const scene = dialogue.scene
    if (!scene) continue
    entries.push({
      dialogue: dialogue.id,
      goal: scene.goal,
      obstacle: scene.obstacle,
      turn: scene.turn,
      stakes: scene.stakes,
      want: scene.want,
      callback: scene.callback,
    })
  }
  return entries
}

export function reviewIndex(index: ContentIndex): CopyReport {
  const units = unitsFromIndex(index)
  const issues: CopyIssue[] = []
  const stats: CopyStats = {
    dialogues: index.dialogues.size,
    nodes: 0,
    choices: 0,
    nonProbeChoices: 0,
    beats: 0,
    words: 0,
    sceneContracts: 0,
    journals: index.journal.size,
    ambient: index.ambient?.size ?? 0,
    codex: index.codex.size,
    contracts: index.contracts.size,
    routes: index.routes.size,
    services: [...index.routes.values()].reduce(
      (sum, route) => sum + (route.services?.length ?? 0),
      0,
    ),
    destinations: index.destinations.size,
    events: index.events.size,
  }

  for (const unit of units) {
    issues.push(...copyIssues(unit))
    stats.beats += splitBeats(unit.text).length
    stats.words += words(unit.text)
  }

  for (const dialogue of index.dialogues.values()) {
    for (const node of Object.values(dialogue.nodes)) {
      stats.nodes += 1
      stats.choices += node.choices.length
      stats.nonProbeChoices += node.choices.filter((choice) => choice.intent !== 'probe').length
    }
    const scene = dialogue.scene
    if (scene) {
      stats.sceneContracts += 1
      issues.push(...contractIssues(dialogue.id, scene))
    }
  }

  return { stats, issues, structure: structureOf(index) }
}

function main(): void {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const strict = args.includes('--strict')
  const check = args.includes('--check')
  const update = args.includes('--update')
  const structure = args.includes('--structure')
  const onlyIndex = args.indexOf('--only')
  const only = onlyIndex >= 0 ? args[onlyIndex + 1] : undefined

  void (async () => {
    const index = await loadContent()
    const report = reviewIndex(index)
    const issues = report.issues.filter(
      (issue) => !only || issue.entity === only || issue.entity.startsWith(`${only}:`),
    )
    const structureEntries = report.structure.filter(
      (entry) => !only || entry.dialogue === only || entry.dialogue.startsWith(`${only}:`),
    )
    const errors = issues.filter((issue) => issue.level === 'error')
    const allWarnings = report.issues.filter((issue) => issue.level === 'warning')
    const baseline = await loadBaseline()

    if (update) {
      const reason = reasonArgument(args)
      if (!reason) {
        process.stderr.write(
          'copy:review - --update requires --reason "why this exception is accepted"\n',
        )
        process.exitCode = 2
        return
      }
      const entries = nextEntries('copy', allWarnings, baseline, reason)
      await saveBaseline({ version: 1, entries })
      process.stdout.write(
        `copy:review - baseline updated: ${entries.filter((entry) => entry.tool === 'copy').length} accepted warnings\n`,
      )
      return
    }

    const accepted = applyBaseline('copy', allWarnings, baseline)
    const warnings = check
      ? accepted.unexpected
      : issues.filter((issue) => issue.level === 'warning')
    const reviewDue = expiredEntries(baseline.entries.filter((entry) => entry.tool === 'copy'))

    if (json) {
      process.stdout.write(
        `${JSON.stringify(
          {
            ok: errors.length === 0 && (!strict || warnings.length === 0),
            stats: report.stats,
            issues: check ? [...errors, ...warnings] : issues,
            accepted: accepted.accepted.length,
            stale: accepted.stale,
            reviewDue,
            structure: structureEntries,
          },
          null,
          2,
        )}\n`,
      )
    } else {
      for (const issue of check ? [...errors, ...warnings] : issues) {
        process.stdout.write(
          `copy:review ${issue.level} ${issue.source ? `${issue.source}: ` : ''}${issue.entity}${issue.node ? `:${issue.node}` : ''} [${issue.rule}] ${issue.message}\n  hint: ${issue.hint}\n`,
        )
      }
      if (structure) {
        for (const entry of structureEntries) {
          process.stdout.write(
            `contract ${entry.dialogue}\n  goal: ${entry.goal}\n  obstacle: ${entry.obstacle}\n  turn: ${entry.turn}\n  stakes: ${entry.stakes}${entry.want ? `\n  want: ${entry.want}` : ''}${entry.callback ? `\n  callback: ${entry.callback}` : ''}\n`,
          )
        }
      }
      if (check) {
        for (const entry of accepted.stale) {
          process.stdout.write(
            `copy:review stale ${entry.entity}${entry.node ? `:${entry.node}` : ''} [${entry.rule}] ${entry.message} (accepted warning is gone; remove it with --update)\n`,
          )
        }
        for (const entry of reviewDue) {
          process.stdout.write(
            `copy:review review due ${entry.entity}${entry.node ? `:${entry.node}` : ''} [${entry.rule}] accepted until ${entry.reviewBy}; review the reason and re-baseline or fix\n`,
          )
        }
      }
      process.stdout.write(
        `copy:review - ${errors.length} errors, ${warnings.length} warnings; ${report.stats.dialogues} dialogues, ${report.stats.nodes} nodes, ${report.stats.beats} beats, ${report.stats.choices} choices, ${report.stats.sceneContracts} scene contracts, ${report.stats.contracts} contracts, ${report.stats.routes} routes, ${report.stats.services} services, ${report.stats.destinations} destinations, ${report.stats.events} events\n`,
      )
    }

    if (errors.length > 0 || ((check || strict) && warnings.length > 0)) process.exitCode = 1
  })()
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main()
}
