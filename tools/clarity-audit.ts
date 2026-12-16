/**
 * Clarity audit.
 *
 * Communication ambiguity is a bug; mystery is a decision. This looks for the four shapes
 * that make prose read as a riddle by accident — a beat that opens on a pronoun with
 * nothing to point at, an answer that says yes or no and nothing else, a narrator that
 * tells the player what they know, and a time jump with no floor under it.
 *
 * Findings are reported node by node with a fix hint. `error` findings fail the gate;
 * `warning` findings are reported and do not. Deliberate ambiguity is allowed by naming
 * the rule, the node and the reason in `docs/design/clarity.allowlist.json`; an allowlist
 * entry that matches nothing is stale and fails too.
 *
 * Usage: `pnpm clarity:audit`
 */

import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readJson } from './lib/json'

const PACKS = 'src/content/packs'
const ALLOWLIST = 'docs/design/clarity.allowlist.json'

export interface Finding {
  dialogue: string
  node: string
  rule: string
  severity: 'error' | 'warning'
  message: string
  hint: string
}

export interface AllowEntry {
  dialogue: string
  node: string
  rule: string
  reason: string
}

export interface ClarityChoice {
  id: string
  text: string
  outcome?: string
  next?: string | null
  nextDialogue?: string
  /** True when the authored JSON carries `next` or `nextDialogue`; loaded files always set it. */
  exitDeclared?: boolean
}

export interface ClarityBeat {
  text: string
  choices: ClarityChoice[]
  nextDialogue?: string
}

export interface ClarityInput {
  /** Dialogue id → node id → { text, choices, nextDialogue }. */
  dialogues: Map<string, Map<string, ClarityBeat>>
  /** Character and place names; a beat that names one is not ambiguous. */
  names: string[]
  allowlist: AllowEntry[]
}

const POLARITY = /^(yes|no|aye|nay|sure|okay|ok|fine|of course|no thanks|yes please)\b[.!]?$/i
const PRONOUN = /^(he|she|it|they|this|that|these|those|his|her|its|their)\b/i
const NARRATOR_KNOWLEDGE =
  /\byou (know|knows|realise|realize|understand|remember|recognise|recognize)\b/i
const TIME_JUMP =
  /^(later|afterwards|eventually|some time later|days later|hours later|by the time)\b/i

/**
 * Labels and phrases the playtest found unclear, plus the internal “Remember…” endings.
 * A label the player reads has to name a concrete action, person or place.
 */
export const VAGUE_LABELS: readonly RegExp[] = [
  /^the moment closes\.?$/i,
  /^choose what you came for\.?$/i,
  /^stand a moment, and name what i am here for\.?$/i,
  /^ask about the winter lot\.?$/i,
  /^remember\b/i,
]

/** Words retired from player-facing copy because they were never introduced or were renamed. */
export const RETIRED_PHRASES: readonly RegExp[] = [/the moment closes/i, /winter lot/i]

/** Terms a choice may use only after the scene (this beat or an earlier one) has named them. */
export const INTRODUCED_TERMS: readonly string[] = ['winter grain share']

function ancestorsOf(nodes: Map<string, ClarityBeat>, target: string): Set<string> {
  const previous = new Map<string, Set<string>>()
  for (const [id, beat] of nodes) {
    for (const choice of beat.choices) {
      if (typeof choice.next !== 'string') continue
      const set = previous.get(choice.next) ?? new Set<string>()
      set.add(id)
      previous.set(choice.next, set)
    }
  }
  const seen = new Set<string>([target])
  const queue = [target]
  while (queue.length > 0) {
    const current = queue.pop() as string
    for (const parent of previous.get(current) ?? []) {
      if (seen.has(parent)) continue
      seen.add(parent)
      queue.push(parent)
    }
  }
  return seen
}

function stripQuotes(text: string): string {
  return text.replace(/[“"][\s\S]*?[”"]/g, '""')
}

export function auditDialogue(
  dialogue: string,
  nodes: Map<string, ClarityBeat>,
  names: string[] = [],
): Finding[] {
  const findings: Finding[] = []
  const named = (text: string): boolean =>
    names.some((name) =>
      new RegExp(`\\b${name.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text),
    )
  for (const [node, beat] of nodes) {
    if (PRONOUN.test(beat.text) && !named(beat.text)) {
      findings.push({
        dialogue,
        node,
        rule: 'pronoun-open',
        severity: 'warning',
        message: 'the beat opens on a pronoun',
        hint: 'name the person or thing in the first clause, or move the pronoun after its referent',
      })
    }
    if (NARRATOR_KNOWLEDGE.test(stripQuotes(beat.text))) {
      findings.push({
        dialogue,
        node,
        rule: 'narrator-knowledge',
        severity: 'error',
        message: 'the narrator states what the player knows',
        hint: 'let the player learn it from evidence, or say who told them',
      })
    }
    if (TIME_JUMP.test(beat.text)) {
      findings.push({
        dialogue,
        node,
        rule: 'unexplained-time',
        severity: 'warning',
        message: 'the beat jumps time without a floor under it',
        hint: 'anchor the jump to a day mark, a place, or a thing that changed',
      })
    }
    for (const phrase of RETIRED_PHRASES) {
      if (phrase.test(beat.text)) {
        findings.push({
          dialogue,
          node,
          rule: 'retired-copy',
          severity: 'error',
          message: `the beat still says "${beat.text.match(phrase)?.[0] ?? phrase.source}"`,
          hint: 'replace the retired phrase with the concrete fact or action the scene shows',
        })
      }
    }
    if (beat.nextDialogue !== undefined && beat.nextDialogue.length === 0) {
      findings.push({
        dialogue,
        node,
        rule: 'missing-exit',
        severity: 'error',
        message: 'the node names an empty nextDialogue',
        hint: 'name a real dialogue or remove the key',
      })
    }
    const introduced = new Set<string>()
    if (INTRODUCED_TERMS.some((term) => beat.text.toLowerCase().includes(term))) {
      for (const ancestor of ancestorsOf(nodes, node)) {
        const text = nodes.get(ancestor)?.text.toLowerCase() ?? ''
        for (const term of INTRODUCED_TERMS) if (text.includes(term)) introduced.add(term)
      }
    } else {
      for (const ancestor of ancestorsOf(nodes, node)) {
        const text = nodes.get(ancestor)?.text.toLowerCase() ?? ''
        for (const term of INTRODUCED_TERMS) if (text.includes(term)) introduced.add(term)
      }
    }
    for (const choice of beat.choices) {
      const text = choice.text.trim()
      if (POLARITY.test(text)) {
        findings.push({
          dialogue,
          node,
          rule: 'bare-answer',
          severity: 'error',
          message: `answer "${choice.id}" says only yes or no`,
          hint: 'say what the traveler actually does or agrees to',
        })
      }
      if (VAGUE_LABELS.some((pattern) => pattern.test(text))) {
        findings.push({
          dialogue,
          node,
          rule: 'vague-label',
          severity: 'error',
          message: `answer "${choice.id}" uses a vague or retired label ("${text}")`,
          hint: 'name the action, person or place the traveller chooses',
        })
      }
      for (const phrase of RETIRED_PHRASES) {
        if (phrase.test(choice.text) || phrase.test(choice.outcome ?? '')) {
          findings.push({
            dialogue,
            node,
            rule: 'retired-copy',
            severity: 'error',
            message: `answer "${choice.id}" still says "${(choice.text.match(phrase) ?? choice.outcome?.match(phrase) ?? [phrase.source])[0]}"`,
            hint: 'replace the retired phrase with the concrete fact or action the scene shows',
          })
        }
      }
      for (const term of INTRODUCED_TERMS) {
        if (text.toLowerCase().includes(term) && !introduced.has(term)) {
          findings.push({
            dialogue,
            node,
            rule: 'introduced-term',
            severity: 'error',
            message: `answer "${choice.id}" uses "${term}" before the scene names it`,
            hint: 'introduce the term in the beat or an earlier beat the player must pass through',
          })
        }
      }
      if (choice.exitDeclared === false) {
        findings.push({
          dialogue,
          node,
          rule: 'missing-exit',
          severity: 'error',
          message: `answer "${choice.id}" has no next or nextDialogue exit`,
          hint: 'set next to a node id, nextDialogue to a dialogue id, or null to close the conversation',
        })
      }
      if (typeof choice.next === 'string' && !nodes.has(choice.next)) {
        findings.push({
          dialogue,
          node,
          rule: 'dangling-exit',
          severity: 'error',
          message: `answer "${choice.id}" points at missing node "${choice.next}"`,
          hint: 'point next at a node in this dialogue or null to close the conversation',
        })
      }
    }
  }
  return findings
}

export function audit(input: ClarityInput): { findings: Finding[]; problems: string[] } {
  const problems: string[] = []
  const findings: Finding[] = []
  for (const [dialogue, nodes] of input.dialogues) {
    findings.push(...auditDialogue(dialogue, nodes, input.names))
    for (const [node, beat] of nodes) {
      const targets = [
        ...(beat.nextDialogue ? [beat.nextDialogue] : []),
        ...beat.choices.flatMap((choice) => (choice.nextDialogue ? [choice.nextDialogue] : [])),
      ]
      for (const target of targets) {
        if (!input.dialogues.has(target)) {
          findings.push({
            dialogue,
            node,
            rule: 'dangling-dialogue',
            severity: 'error',
            message: `the beat points at missing dialogue "${target}"`,
            hint: 'point nextDialogue at a dialogue id in the pack',
          })
        }
      }
    }
  }

  const keys = new Set(
    findings.map((finding) => `${finding.dialogue}|${finding.node}|${finding.rule}`),
  )
  const allowed = new Set<string>()
  for (const entry of input.allowlist) {
    if (!entry.reason || !entry.reason.trim())
      problems.push(`allowlist: ${entry.dialogue}/${entry.node} has no reason`)
    const key = `${entry.dialogue}|${entry.node}|${entry.rule}`
    if (!keys.has(key))
      problems.push(`allowlist: ${entry.dialogue}/${entry.node}/${entry.rule} matches nothing`)
    allowed.add(key)
  }

  const kept = findings.filter(
    (finding) => !allowed.has(`${finding.dialogue}|${finding.node}|${finding.rule}`),
  )
  return { findings: kept, problems }
}

async function loadDialogues(): Promise<{ dialogues: ClarityInput['dialogues']; names: string[] }> {
  const dialogues: ClarityInput['dialogues'] = new Map()
  const names = new Set<string>()
  for (const pack of await readdir(PACKS)) {
    for (const folder of ['characters', 'destinations']) {
      const dir = join(PACKS, pack, folder)
      if (!existsSync(dir)) continue
      for (const file of await readdir(dir)) {
        if (!file.endsWith('.json')) continue
        const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as { name?: string }
        if (doc.name) names.add(doc.name.split(/\s+/)[0] ?? doc.name)
      }
    }
  }
  for (const pack of await readdir(PACKS)) {
    const dir = join(PACKS, pack, 'dialogues')
    if (!existsSync(dir)) continue
    for (const file of await readdir(dir)) {
      if (!file.endsWith('.json')) continue
      const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
        id?: string
        nodes?: Record<
          string,
          {
            text?: string
            nextDialogue?: string
            choices?: {
              id: string
              text: string
              outcome?: string
              next?: string | null
              nextDialogue?: string
            }[]
          }
        >
      }
      if (!doc.id) continue
      const nodes = new Map<string, ClarityBeat>()
      for (const [node, beat] of Object.entries(doc.nodes ?? {})) {
        nodes.set(node, {
          text: beat.text ?? '',
          ...(beat.nextDialogue ? { nextDialogue: beat.nextDialogue } : {}),
          choices: (beat.choices ?? []).map((choice) => ({
            id: choice.id,
            text: choice.text,
            ...(choice.outcome ? { outcome: choice.outcome } : {}),
            ...('next' in choice ? { next: choice.next ?? null } : {}),
            ...(choice.nextDialogue ? { nextDialogue: choice.nextDialogue } : {}),
            exitDeclared: 'next' in choice || 'nextDialogue' in choice,
          })),
        })
      }
      dialogues.set(doc.id, nodes)
    }
  }
  return { dialogues, names: [...names] }
}

async function main(): Promise<void> {
  const allowlist = await readJson<AllowEntry[]>(ALLOWLIST, [])

  const { dialogues, names } = await loadDialogues()
  const { findings, problems } = audit({ dialogues, names, allowlist })
  for (const finding of findings) {
    console.log(
      `clarity:${finding.severity} ${finding.dialogue}/${finding.node} [${finding.rule}] ${finding.message}`,
    )
    console.log(`  hint: ${finding.hint}`)
  }
  for (const problem of problems) console.log(`clarity:audit ${problem}`)
  const errors = findings.filter((finding) => finding.severity === 'error').length
  console.log(
    `clarity:audit - ${errors} errors, ${findings.length - errors} warnings, ${problems.length} allowlist problems`,
  )
  if (errors > 0 || problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
