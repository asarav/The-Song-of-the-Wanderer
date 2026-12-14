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

export interface ClarityInput {
  /** Dialogue id → node id → { text, choices: { id, text }[] }. */
  dialogues: Map<string, Map<string, { text: string; choices: { id: string; text: string }[] }>>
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

function stripQuotes(text: string): string {
  return text.replace(/[“"][\s\S]*?[”"]/g, '""')
}

export function auditDialogue(
  dialogue: string,
  nodes: Map<string, { text: string; choices: { id: string; text: string }[] }>,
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
    for (const choice of beat.choices) {
      if (POLARITY.test(choice.text.trim())) {
        findings.push({
          dialogue,
          node,
          rule: 'bare-answer',
          severity: 'error',
          message: `answer "${choice.id}" says only yes or no`,
          hint: 'say what the traveler actually does or agrees to',
        })
      }
    }
  }
  return findings
}

export function audit(input: ClarityInput): { findings: Finding[]; problems: string[] } {
  const problems: string[] = []
  const findings: Finding[] = []
  for (const [dialogue, nodes] of input.dialogues)
    findings.push(...auditDialogue(dialogue, nodes, input.names))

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
        nodes?: Record<string, { text?: string; choices?: { id: string; text: string }[] }>
      }
      if (!doc.id) continue
      const nodes = new Map<string, { text: string; choices: { id: string; text: string }[] }>()
      for (const [node, beat] of Object.entries(doc.nodes ?? {})) {
        nodes.set(node, {
          text: beat.text ?? '',
          choices: (beat.choices ?? []).map((choice) => ({ id: choice.id, text: choice.text })),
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
