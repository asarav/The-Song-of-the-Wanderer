/**
 * Plate review contract.
 *
 * `content/art-reviews.json` records, for each plate that has been looked at, what it
 * must show, what it excludes, and the exact prose it was compared with. A published
 * plate that predates the contract is named in the backlog, and that list may only
 * shrink: a new plate with no verdict fails the gate.
 *
 * A paced plate is compared with the beat's prose. A standalone plate (a title, a good,
 * the world gallery, the prologue) is paced by no prose at all, so it is compared with
 * its authored alt text and names itself as `plate:<id>` in `reviewedAgainst`.
 *
 * This gate forces the look; it cannot judge a picture by itself.
 *
 * Usage:
 *   pnpm art:review --check
 *   pnpm art:review --sheet place:dest.emar
 */

import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { splitBeats } from '../src/engine/text/beats'
import { loadContent } from './simulate'

interface Passage {
  key: string
  text: string
  beatArt?: readonly string[]
}

interface ReviewedPassage {
  passage: string
  hash: string
}

export interface Review {
  /** What the picture must show, in one sentence. */
  depicts: string
  /** What it must never show. */
  excludes: string[]
  /**
   * The exact prose it was compared with, with the hash reviewed. A standalone plate
   * names `plate:<its id>` and the hash of its authored alt text instead.
   */
  reviewedAgainst: ReviewedPassage[]
  verdict: 'pass' | 'residual'
  residuals: string[]
  date: string
}

export interface BacklogEntry {
  /** One exact ART key. Never a count, prefix, wildcard or date. */
  plate: string
  /** Why this individual plate is still unreviewed. */
  backlogReason: string
}

export interface Catalog {
  version: number
  /** The legacy list may only shrink; a plate added after this cap fails. */
  backlogCap: number
  /** Why these pre-contract plates are declared instead of reviewed yet. */
  backlogReason: string
  /** Seal over the exact named set; replacing a plate with a new one fails. */
  backlogSeal: string
  /** Each entry is named with its own reason; the set may only shrink. */
  backlog: BacklogEntry[]
  reviews: Record<string, Review>
}

export const hashOf = (text: string): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 16)

/** Every paced passage whose beats each need their own picture. */
export function passages(index: ContentIndex): Map<string, Passage> {
  const rows = new Map<string, Passage>()

  for (const dialogue of index.dialogues.values()) {
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      rows.set(`dialogue:${dialogue.id}:${nodeId}`, {
        key: `dialogue:${dialogue.id}:${nodeId}`,
        text: node.text,
        ...(node.beatArt ? { beatArt: node.beatArt } : {}),
      })
    }
  }
  for (const destination of index.destinations.values()) {
    rows.set(`place:${destination.id}`, {
      key: `place:${destination.id}`,
      text: destination.intro,
      ...(destination.beatArt ? { beatArt: destination.beatArt } : {}),
    })
    if (destination.night) {
      rows.set(`night:${destination.id}`, {
        key: `night:${destination.id}`,
        text: destination.night.text,
        ...(destination.night.beatArt ? { beatArt: destination.night.beatArt } : {}),
      })
    }
  }
  for (const entry of index.journal.values()) {
    rows.set(`journal:${entry.id}`, {
      key: `journal:${entry.id}`,
      text: entry.text,
      ...(entry.beatArt ? { beatArt: entry.beatArt } : {}),
    })
  }
  for (const entry of index.codex.values()) {
    rows.set(`codex:${entry.id}`, {
      key: `codex:${entry.id}`,
      text: entry.text,
      ...(entry.beatArt ? { beatArt: entry.beatArt } : {}),
    })
  }
  for (const entry of index.ambient.values()) {
    rows.set(`ambient:${entry.id}`, {
      key: `ambient:${entry.id}`,
      text: entry.text,
      ...(entry.beatArt ? { beatArt: entry.beatArt } : {}),
    })
  }

  return rows
}

export async function plateIds(): Promise<Set<string>> {
  const source = await readFile('src/ui/art.ts', 'utf8')
  return new Set([...source.matchAll(/^\s{2}'([^']+)': \{/gm)].map((match) => match[1] ?? ''))
}

/**
 * Each plate's authored alt text, keyed by plate id. A plate with no alt line is absent,
 * so a standalone review of it fails rather than comparing with an invented description.
 */
export async function plateAlts(): Promise<Map<string, string>> {
  const source = await readFile('src/ui/art.ts', 'utf8')
  const alts = new Map<string, string>()
  for (const block of source.matchAll(/^ {2}'([^']+)': \{$([\s\S]*?)^ {2}\},$/gm)) {
    const id = block[1]
    const body = block[2] ?? ''
    const alt = /alt:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/.exec(body)
    const text = alt?.[1] ?? alt?.[2]
    if (!id || !text) continue
    alts.set(id, text.replace(/\\'/g, "'").replace(/\\"/g, '"'))
  }
  return alts
}

/** The scope key a standalone plate names, so no passage key can stand in for it. */
export const STANDALONE = 'plate:'

/** The plate a standalone scope names, or null when the scope is a paced passage. */
function standalonePlate(key: string): string | null {
  return key.startsWith(STANDALONE) ? key.slice(STANDALONE.length) : null
}

export function check(
  catalog: Catalog,
  plates: Set<string>,
  rows: Map<string, Passage>,
  options: { strict?: boolean; alts?: Map<string, string> } = {},
): string[] {
  const errors: string[] = []
  const reviews = catalog.reviews
  const reviewed = new Set(Object.keys(reviews))
  const backlog = new Map<string, BacklogEntry>()

  if (!catalog.backlogReason?.trim()) {
    errors.push('the legacy backlog has no declared reason; say why these plates are not reviewed')
  }

  for (const entry of catalog.backlog ?? []) {
    if (!entry?.plate?.trim()) {
      errors.push('a legacy entry has no plate id')
      continue
    }
    if (!entry.backlogReason?.trim()) {
      errors.push(`${entry.plate}: legacy entry has no backlogReason`)
    }
    if (backlog.has(entry.plate)) errors.push(`${entry.plate}: named twice in the legacy backlog`)
    backlog.set(entry.plate, entry)
  }

  // The count cap alone cannot stop a new plate replacing an old one. The seal freezes
  // the exact named set, so any addition or substitution is a visible failure. Removing
  // a reviewed plate changes the seal too; update it only after a look.
  const expectedSeal = hashOf([...backlog.keys()].sort().join('\n'))
  if (catalog.backlogSeal !== expectedSeal) {
    errors.push(
      `legacy backlog seal is ${catalog.backlogSeal || '(missing)'}; the named set hashes to ${expectedSeal}. The declared legacy set changed: review a plate and remove it, never add a new plate to inherit legacy status.`,
    )
  }

  // Every plate in the catalog is either reviewed or named in the bounded legacy list.
  // A new ART entry cannot be added quietly without one or the other.
  for (const id of plates) {
    if (!reviewed.has(id) && !backlog.has(id)) {
      errors.push(`${id}: plate has no review and is not in the declared legacy list`)
    }
  }

  for (const id of backlog.keys()) {
    if (!plates.has(id)) errors.push(`${id}: backlog names a plate that no longer exists`)
    if (reviewed.has(id)) errors.push(`${id}: reviewed and in the backlog; remove one`)
    if (options.strict) {
      errors.push(`${id}: no verdict; look at this plate and record what it shows`)
    }
  }
  if (backlog.size > catalog.backlogCap) {
    errors.push(
      `backlog grew to ${backlog.size}; it may only shrink from ${catalog.backlogCap} (review, never add)`,
    )
  }

  for (const [id, review] of Object.entries(reviews)) {
    if (!plates.has(id)) errors.push(`${id}: review names a plate that no longer exists`)
    if (!review.depicts?.trim()) errors.push(`${id}: review has no depiction contract`)
    if (!Array.isArray(review.excludes)) {
      errors.push(`${id}: review has no exclusion contract`)
    }
    if (review.verdict !== 'pass' && review.verdict !== 'residual') {
      errors.push(`${id}: review has no verdict`)
    }
    if (!Array.isArray(review.residuals)) {
      errors.push(`${id}: review has no residuals field`)
    } else if (review.verdict === 'residual' && review.residuals.length === 0) {
      errors.push(`${id}: a residual verdict must name the residual`)
    }
    for (const against of review.reviewedAgainst ?? []) {
      // A standalone plate has no passage to read beside it. Its authored alt is the
      // one description it must show, so the review is compared with that, and an alt
      // that changed is the same signal as prose that changed.
      const standalone = standalonePlate(against.passage)
      if (standalone !== null) {
        if (standalone !== id) {
          errors.push(
            `${id}: a standalone review must name its own plate, not ${against.passage}`,
          )
        }
        if (!plates.has(standalone)) {
          errors.push(`${id}: standalone review names missing plate ${standalone}`)
          continue
        }
        const alt = options.alts?.get(standalone)
        if (alt === undefined) {
          errors.push(`${id}: standalone plate has no authored alt to compare with`)
          continue
        }
        if (hashOf(alt) !== against.hash) {
          errors.push(`${id}: authored alt changed since review; look at the picture again`)
        }
        continue
      }

      const passage = rows.get(against.passage)
      if (!passage) {
        errors.push(`${id}: reviewed against missing passage ${against.passage}`)
        continue
      }
      if (hashOf(passage.text) !== against.hash) {
        errors.push(
          `${id}: prose changed since review (${against.passage}); look at the picture again`,
        )
      }
    }
    if (!review.reviewedAgainst?.length) {
      errors.push(`${id}: review was not compared with any prose`)
    }
  }

  for (const passage of rows.values()) {
    for (const id of passage.beatArt ?? []) {
      if (!reviewed.has(id) && !backlog.has(id)) {
        errors.push(
          `${id}: beat plate in ${passage.key} has no review and is not legacy debt`,
        )
        continue
      }
      const review = reviews[id]
      if (!review) continue
      const against = new Set(review.reviewedAgainst.map((entry) => entry.passage))
      if (!against.has(passage.key)) {
        errors.push(
          `${id}: used by ${passage.key}, which is not in reviewedAgainst; look at the picture against this prose again`,
        )
      }
    }
  }

  return errors
}

export function sheet(key: string, rows: Map<string, Passage>, catalog: Catalog): void {
  const passage = rows.get(key)
  if (!passage) {
    process.stderr.write(`art:sheet - no passage ${key}\n`)
    process.exitCode = 1
    return
  }
  const beats = splitBeats(passage.text)
  process.stdout.write(`=== ${key} (${beats.length} beats) ===\n`)
  beats.forEach((beat, index) => {
    const plate = passage.beatArt?.[index]
    const review = plate ? catalog.reviews[plate] : undefined
    process.stdout.write(
      `\n[${index + 1}] ${plate ?? '(no plate)'}${
        review ? ` — ${review.verdict}: ${review.depicts}` : ''
      }\n${beat}\n`,
    )
  })
}

async function main(): Promise<void> {
  const catalog = JSON.parse(
    await readFile('content/art-reviews.json', 'utf8'),
  ) as Catalog
  const index = await loadContent()
  const rows = passages(index)

  const strict = process.argv.includes('--strict')
  const hashIndex = process.argv.indexOf('--hash')
  if (hashIndex >= 0) {
    for (const key of process.argv.slice(hashIndex + 1)) {
      const passage = rows.get(key)
      if (!passage) {
        process.stdout.write(`${key} missing\n`)
        process.exitCode = 1
        continue
      }
      process.stdout.write(`${key} ${hashOf(passage.text)}\n`)
    }
    return
  }

  const sheetIndex = process.argv.indexOf('--sheet')
  if (sheetIndex >= 0) {
    const requested = process.argv[sheetIndex + 1]
    if (!requested) {
      process.stderr.write('art:review - --sheet needs a passage key\n')
      process.exitCode = 1
      return
    }
    // A bare destination id is the passage a reviewer means by `--sheet emar`.
    const key = rows.has(requested)
      ? requested
      : rows.has(`place:dest.${requested}`)
        ? `place:dest.${requested}`
        : requested
    sheet(key, rows, catalog)
    return
  }

  const plates = await plateIds()
  // A standalone plate is compared with its authored alt, so this run needs the alt
  // table too; without it every standalone review would look altless.
  const errors = check(catalog, plates, rows, { strict, alts: await plateAlts() })
  for (const error of errors) process.stdout.write(`art:review ${error}\n`)
  process.stdout.write(
    `art:review - ${plates.size} plates, ${Object.keys(catalog.reviews).length} reviewed, ${
      catalog.backlog.length
    } legacy, ${errors.length} problems${strict ? ' (strict)' : ''}\n`,
  )
  if (errors.length > 0) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  await main()
}
