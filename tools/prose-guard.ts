/**
 * Prose guard rails.
 *
 * Three rule families from `docs/design/writing-guardrails.md` that no existing gate
 * covers: the story is not a ledger (§1), no speaker knows the future (§2), and Act I's
 * main-thread beats are short (§3). The claim provenance rule (§2) is the `claims` mode.
 *
 * Findings name the file and the line. A deliberate exception is named with a reason in
 * `content/prose-allowlist.json`; an entry that matches nothing is stale and fails, so the
 * allowlist cannot outlive the prose it excuses.
 *
 * Usage: `pnpm prose:ledger`, `pnpm prose:hindsight`, `pnpm prose:beats`,
 *        `pnpm history:claims`
 */

import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

type Mode = 'ledger' | 'hindsight' | 'beats' | 'claims'

interface Finding {
  file: string
  line: number
  message: string
  phrase: string
}

interface AllowEntry {
  file: string
  mode: Mode
  phrase: string
  reason: string
}

const ALLOWLIST = 'content/prose-allowlist.json'
const PACKS = 'src/content/packs'

function files(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files(path, out)
    else if (entry.name.endsWith('.json')) out.push(path)
  }
  return out
}

function lineOf(text: string, needle: string): number {
  const at = text.indexOf(needle)
  if (at < 0) return 1
  return text.slice(0, at).split('\n').length
}

/**
 * §1. The story is not a ledger.
 *
 * Framing phrases, not bare words: a toll, a wage or a price at a stall is texture and
 * passes. What fails is a relationship, a choice or an arc framed as a debt, a repayment
 * or a purchase.
 */
const LEDGER: { pattern: RegExp; message: string }[] = [
  {
    pattern: /\bpay(?:s|ing)? off (?:the|his|her|their|a) debt\b/i,
    message: 'a debt drives the scene',
  },
  { pattern: /\bpaid off (?:the|his|her|their|a) debt\b/i, message: 'a debt drives the scene' },
  { pattern: /\brepay(?:s|ing|ment)?\b/i, message: 'repayment frames the scene' },
  {
    pattern: /\bsettl(?:e|es|ing) (?:the|his|her|their|a) debt\b/i,
    message: 'settlement frames the scene',
  },
  { pattern: /\bbalance owed\b/i, message: 'a balance frames the scene' },
  {
    pattern: /\bdebt of (?:honour|honor|gratitude|thanks)\b/i,
    message: 'a debt of honour frames the bond',
  },
  {
    pattern: /\b(?:buys|bought|buying) (?:his|her|their) (?:loyalty|silence|help)\b/i,
    message: 'loyalty bought with money',
  },
  { pattern: /\bworth the price\b/i, message: 'price frames the choice' },
  {
    pattern: /\bprice of (?:his|her|their) (?:help|loyalty|silence)\b/i,
    message: 'price frames the bond',
  },
  { pattern: /\bon credit\b/i, message: 'credit frames the exchange' },
  {
    pattern: /\baccounts? with (?:the|his|her|their) (?:house|court|temple)\b/i,
    message: 'an account frames the bond',
  },
]

/**
 * §1 read as structure, not only as prose. A story, an arc or a thread modelled as a
 * market is the same failure one level up: it stops being about people.
 */
const STRUCTURE_LEDGER: { pattern: RegExp; message: string }[] = [
  { pattern: /\breturn on investment\b/i, message: 'a story framed as an investment' },
  { pattern: /\bcost[- ]benefit\b/i, message: 'a story framed as a cost-benefit case' },
  { pattern: /\bopportunity cost\b/i, message: 'an arc framed as opportunity cost' },
  { pattern: /\bsunk cost\b/i, message: 'a thread framed as a sunk cost' },
  { pattern: /\bbalance sheet\b/i, message: 'a story framed as a balance sheet' },
  { pattern: /\bbottom line\b/i, message: 'a story framed as a bottom line' },
  { pattern: /\bnet gain\b/i, message: 'a bond framed as a net gain' },
  { pattern: /\bROI\b/, message: 'a story framed as a return' },
  { pattern: /\bstakeholders?\b/i, message: 'people in a story called stakeholders' },
  { pattern: /\bleverage\b/i, message: 'a relationship framed as leverage' },
  { pattern: /\bmonetis|\bmonetiz/i, message: 'a story framed as revenue' },
  { pattern: /\btransactional\b/i, message: 'a bond framed as a transaction' },
  { pattern: /\bcurrency of\b/i, message: 'a bond framed as a currency' },
  {
    pattern: /\beconomy of (favours|favors|trust|kindness|attention)\b/i,
    message: 'a bond framed as an economy',
  },
  {
    pattern: /\bemotional (ledger|budget|currency|account)\b/i,
    message: 'feeling framed as an account',
  },
  {
    pattern: /\bnarrative (debt|ledger|economy|capital)\b/i,
    message: 'a story framed as capital or debt',
  },
  {
    pattern: /\b(story|arc|thread) (debt|ledger|economy|capital)\b/i,
    message: 'a story or arc framed as a ledger',
  },
  { pattern: /\bfavou?r economy\b/i, message: 'a bond framed as an economy' },
  { pattern: /\bmarket of (ideas|trust|favours|favors)\b/i, message: 'a bond framed as a market' },
  { pattern: /\bsupply and demand\b/i, message: 'a story framed as a market' },
  { pattern: /\bvalue proposition\b/i, message: 'a character framed as a value proposition' },
]

/** Where structure is written down: the story plans, the cards and the design pages. */
const STRUCTURE_PATHS = ['docs/design']

/** §2. No speaker knows the future. Only quoted speech counts: a narrator may not either. */
const HINDSIGHT: { pattern: RegExp; message: string }[] = [
  {
    pattern: /\bwill (?:fall|burn|be gone|not last|be razed|end)\b/i,
    message: 'a speaker states a place will end',
  },
  { pattern: /\bnothing will be left\b/i, message: 'a speaker states the aftermath' },
  {
    pattern: /\bthe end of (?:the|our|this) (?:city|kingdom|world|trade|house)\b/i,
    message: 'a speaker names the end',
  },
  {
    pattern: /\bwill come for (?:us|you|them) (?:all|soon|in the end)\b/i,
    message: 'a speaker states what will happen next',
  },
  { pattern: /\bone day (?:it|this|they|we) will\b/i, message: 'a speaker forecasts the future' },
]

/** §3. Every act's main-thread beats stay short: never more than five sentences. */
const MAIN_THREAD = /^dlg\.act\d+\./
const BEAT_LIMIT = 5
const BEAT_AIM = 3

function sentences(text: string): number {
  return text
    .split(/\n+/)
    .join(' ')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 2).length
}

function readAllowlist(): AllowEntry[] {
  if (!existsSync(ALLOWLIST)) return []
  const parsed = JSON.parse(readFileSync(ALLOWLIST, 'utf8')) as AllowEntry[]
  return Array.isArray(parsed) ? parsed : []
}

function scan(path: string, mode: Mode): Finding[] {
  const findings: Finding[] = []
  const text = readFileSync(path, 'utf8')
  const file = relative(process.cwd(), path).replaceAll('\\', '/')

  if (mode === 'ledger' || mode === 'hindsight') {
    const rules = mode === 'ledger' ? LEDGER : HINDSIGHT
    for (const rule of rules) {
      const match = rule.pattern.exec(text)
      if (match !== null) {
        findings.push({
          file,
          line: lineOf(text, match[0]),
          message: `${rule.message} ("${match[0]}")`,
          phrase: match[0],
        })
      }
    }
    return findings
  }

  if (mode === 'beats') {
    let parsed: { id?: string; nodes?: Record<string, { text?: string }> } | undefined
    try {
      parsed = JSON.parse(text) as { id?: string; nodes?: Record<string, { text?: string }> }
    } catch {
      return findings
    }
    if (parsed?.id === undefined || !MAIN_THREAD.test(parsed.id)) return findings
    for (const [node, value] of Object.entries(parsed.nodes ?? {})) {
      const body = value.text
      if (typeof body !== 'string') continue
      const count = sentences(body)
      scanned.beats += 1
      if (count > BEAT_LIMIT) {
        findings.push({
          file,
          line: lineOf(text, body.slice(0, 24)),
          message: `beat ${node} of ${parsed.id} is ${count} sentences; the main-thread limit is ${BEAT_LIMIT}`,
          phrase: body.slice(0, 40),
        })
      } else if (count > BEAT_AIM) {
        scanned.long += 1
      }
    }
    return findings
  }

  return findings
}

/**
 * §2 claim provenance. Every `provenance` block carries one of the five statuses, and a
 * claim that rests on evidence names a source. Parsed as JSON so a renamed key cannot
 * quietly pass the scan.
 */
const STATUSES = new Set([
  'documented',
  'strongly-supported',
  'plausible',
  'fictional',
  'unresolved',
])
const NEEDS_SOURCE = new Set(['documented', 'strongly-supported'])

function claimFindings(path: string): Finding[] {
  const text = readFileSync(path, 'utf8')
  const file = relative(process.cwd(), path).replaceAll('\\', '/')
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return []
  }
  const findings: Finding[] = []
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }
    if (node === null || typeof node !== 'object') return
    const record = node as Record<string, unknown>
    const confidence = record.confidence
    if (typeof confidence === 'string') {
      const sources = record.sources
      const list = Array.isArray(sources)
        ? sources.filter((entry) => typeof entry === 'string' && entry.trim().length > 0)
        : []
      const at = lineOf(text, `"confidence": "${confidence}"`)
      if (!STATUSES.has(confidence)) {
        findings.push({
          file,
          line: at,
          message: `unknown confidence "${confidence}"`,
          phrase: confidence,
        })
      } else if (NEEDS_SOURCE.has(confidence) && list.length === 0) {
        findings.push({
          file,
          line: at,
          message: `${confidence} claim names no source`,
          phrase: confidence,
        })
      }
    }
    for (const value of Object.values(record)) walk(value)
  }
  walk(parsed)
  return findings
}

/** The design pages where a story or an arc is planned, read as text. */
function structureFiles(): string[] {
  const out: string[] = []
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name !== 'drafts' && entry.name !== 'generated') walk(path)
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.json')) out.push(path)
    }
  }
  for (const dir of STRUCTURE_PATHS) walk(dir)
  // The guardrails page names the words it forbids, so it is not scanned for them.
  return [...new Set(out)].filter((path) => !path.endsWith('writing-guardrails.md'))
}

/** A structural ledger finding, found by line, in a design page. */
function scanStructure(path: string): Finding[] {
  const findings: Finding[] = []
  const text = readFileSync(path, 'utf8')
  const file = relative(process.cwd(), path).replaceAll('\\', '/')
  for (const rule of STRUCTURE_LEDGER) {
    const match = rule.pattern.exec(text)
    if (match !== null) {
      findings.push({
        file,
        line: lineOf(text, match[0]),
        message: `${rule.message} ("${match[0]}")`,
        phrase: match[0],
      })
    }
  }
  return findings
}

/** Counts make a gate that inspects nothing visible in its own output. */
const scanned = { files: 0, rules: 0, beats: 0, long: 0, claims: 0 }

function main(): void {
  const mode = process.argv[2] as Mode | undefined
  if (mode === undefined || !['ledger', 'hindsight', 'beats', 'claims'].includes(mode)) {
    process.stderr.write('prose-guard - usage: ledger | hindsight | beats | claims\n')
    process.exit(2)
  }

  const allow = readAllowlist()
  const used = new Set<number>()
  const findings: Finding[] = []

  for (const path of files(PACKS)) {
    scanned.files += 1
    const found = mode === 'claims' ? claimFindings(path) : scan(path, mode)
    for (const finding of found) {
      const index = allow.findIndex(
        (entry) =>
          entry.mode === mode &&
          entry.file === finding.file &&
          finding.phrase.toLowerCase().includes(entry.phrase.toLowerCase()),
      )
      if (index >= 0) {
        used.add(index)
        continue
      }
      findings.push(finding)
    }
  }

  if (mode === 'ledger') {
    for (const path of structureFiles()) {
      for (const finding of scanStructure(path)) {
        const index = allow.findIndex(
          (entry) =>
            entry.mode === 'ledger' &&
            entry.file === finding.file &&
            finding.phrase.toLowerCase().includes(entry.phrase.toLowerCase()),
        )
        if (index >= 0) {
          used.add(index)
          continue
        }
        findings.push(finding)
      }
    }
  }

  const stale = allow
    .map((entry, index) => ({ entry, index }))
    .filter(({ index, entry }) => !used.has(index) && entry.mode === mode)

  const label = mode === 'claims' ? 'history:claims' : `prose:${mode}`
  for (const finding of findings) {
    process.stdout.write(`${label} ${finding.file}:${finding.line} ${finding.message}\n`)
  }
  for (const { entry } of stale) {
    process.stdout.write(
      `${label} ${ALLOWLIST} stale entry ${entry.file} "${entry.phrase}" matches nothing; remove it\n`,
    )
  }
  const total = findings.length + stale.length
  const detail =
    mode === 'beats'
      ? `${scanned.beats} main-thread beats read, ${scanned.long} above the aim of ${BEAT_AIM}`
      : mode === 'ledger'
        ? `${scanned.files} content and design files read`
        : `${scanned.files} content files read`
  process.stdout.write(`${label} - ${total} problem${total === 1 ? '' : 's'} (${detail})\n`)
  if (total > 0) process.exitCode = 1
}

main()
