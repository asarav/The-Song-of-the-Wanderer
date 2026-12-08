/**
 * Canon against working material.
 *
 * The design folder holds two kinds of document and used to say so only by tone. Canon is
 * what content is allowed to assume: the world, the protagonist, the acts, the cast. A
 * draft — an audit, a proposal, a story under construction — may contradict canon on the
 * way to being approved, so nothing may cite it as settled. This gate makes the
 * distinction a field instead of a habit.
 *
 * Rules:
 * 1. every design document under `docs/design` declares `status: canon` or `status: draft`
 *    in front matter;
 * 2. every canon document is listed in the register at `docs/design/canon/README.md`
 *    (a folder line covers the folder), as are the canon JSON files;
 * 3. content provenance may cite a design document only if that document is canon.
 *
 * Machine-written folders (generated tables, briefs, cards, stories, the bench) and the
 * register itself are exempt. Drafts are listed on every run so the working set is visible
 * rather than inferred.
 *
 * Usage: `pnpm canon:check`
 */

import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readText } from './lib/json'

const ROOT = 'docs/design'
const REGISTER = 'docs/design/canon/README.md'
const CONTENT = 'src/content/packs'
/** Canon documents that are data rather than prose, so they cannot carry front matter. */
const CANON_JSON = ['cast.json', 'canon/facts.json']
/** Folders whose documents are produced by a tool or are themselves working material. */
const EXEMPT = [
  /^generated\//,
  /^briefs\//,
  /^cards\//,
  /^stories\//,
  /^bench\//,
  /^canon\/README\.md$/,
]

/**
 * Canon data, not just canon presence. A registered JSON file that does not parse, or a
 * fact list whose rows have no usable id, is a claim nothing can check — and it used to
 * pass because only the file name was looked at.
 */
export function checkCanonData(documents: Map<string, string>): string[] {
  const problems: string[] = []

  for (const [path, text] of documents) {
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      problems.push(`${ROOT}/${path} is not valid JSON`)
      continue
    }

    if (path === 'canon/facts.json') {
      const facts = (parsed as { facts?: unknown }).facts
      if (!Array.isArray(facts)) {
        problems.push(`${ROOT}/${path} has no facts array`)
        continue
      }
      const seen = new Set<string>()
      for (const [index, row] of facts.entries()) {
        const id = (row as { id?: unknown }).id
        if (typeof id !== 'string' || id.length === 0) {
          problems.push(`${ROOT}/${path} fact ${index} has no id`)
          continue
        }
        if (seen.has(id)) problems.push(`${ROOT}/${path} lists fact "${id}" twice`)
        seen.add(id)
        const taughtBy = (row as { taughtBy?: unknown }).taughtBy
        if (!Array.isArray(taughtBy) || taughtBy.some((entry) => typeof entry !== 'string')) {
          problems.push(`${ROOT}/${path} fact "${id}" has no taughtBy list`)
        }
      }
    }
  }

  return problems
}

export interface CanonSnapshot {
  /** Path relative to `docs/design`, all slashes forward. */
  files: Map<string, string>
  register: string | null
  /** Content file path → text, scanned for provenance citations. */
  content?: Map<string, string>
  /** Canon JSON documents present on disk, e.g. `facts.json`. */
  canonJson?: string[]
}

export function statusOf(text: string): 'canon' | 'draft' | null | 'missing' {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!match) return 'missing'
  const line = /^status:\s*(\S+)\s*$/m.exec(match[1] ?? '')
  if (!line) return 'missing'
  const value = line[1]
  return value === 'canon' || value === 'draft' ? value : null
}

/** Canon documents a text cites as `docs/design/<path>`. */
export function citations(text: string): string[] {
  const found = new Set<string>()
  for (const match of text.matchAll(/docs\/design\/([A-Za-z0-9._/-]+)/g)) {
    const path = (match[1] ?? '').replace(/[.,;:)]+$/, '')
    if (path) found.add(path)
  }
  return [...found]
}

/** The predicate. The CLI and the broken-fixture test both run this function. */
export function checkCanon(snapshot: CanonSnapshot): string[] {
  const problems: string[] = []
  const canon: string[] = []

  for (const [path, text] of snapshot.files) {
    if (EXEMPT.some((pattern) => pattern.test(path))) continue
    const status = statusOf(text)
    if (status === 'missing') {
      problems.push(`${ROOT}/${path} has no status; add "status: canon" or "status: draft"`)
      continue
    }
    if (status === null) {
      problems.push(`${ROOT}/${path} has a status that is neither canon nor draft`)
      continue
    }
    if (status === 'canon') canon.push(path)
  }

  if (snapshot.register === null) {
    problems.push(`missing ${REGISTER}`)
    return problems
  }

  const listed = (path: string): boolean => {
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : null
    return (
      snapshot.register!.includes(path) || (folder !== null && snapshot.register!.includes(folder))
    )
  }

  for (const path of canon) {
    if (!listed(path)) problems.push(`canon document ${path} is not listed in the register`)
  }
  for (const path of snapshot.canonJson ?? []) {
    if (!snapshot.register.includes(path))
      problems.push(`canon data ${path} is not listed in the register`)
  }

  if (snapshot.content) {
    const canonSet = new Set(canon)
    for (const [file, text] of snapshot.content) {
      for (const path of citations(text)) {
        if (path.endsWith('.json')) {
          if (!(snapshot.canonJson ?? []).includes(path) && !CANON_JSON.includes(path)) {
            problems.push(`${file} cites ${path}, which is not canon`)
          }
          continue
        }
        if (!snapshot.files.has(path)) {
          problems.push(`${file} cites docs/design/${path}, which does not exist`)
        } else if (!canonSet.has(path)) {
          problems.push(`${file} cites docs/design/${path}, which is not canon`)
        }
      }
    }
  }

  return problems
}

async function walk(dir: string, base = dir): Promise<Map<string, string>> {
  const files = new Map<string, string>()
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      for (const [key, value] of await walk(path, base)) files.set(key, value)
    } else if (entry.name.endsWith('.md')) {
      files.set(relative(base, path).replaceAll('\\', '/'), await readFile(path, 'utf8'))
    }
  }
  return files
}

async function walkContent(): Promise<Map<string, string>> {
  const text = new Map<string, string>()
  const walkPack = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) await walkPack(path)
      else if (entry.name.endsWith('.json'))
        text.set(path.replaceAll('\\', '/'), await readFile(path, 'utf8'))
    }
  }
  if (existsSync(CONTENT)) await walkPack(CONTENT)
  return text
}

async function main(): Promise<void> {
  const files = await walk(ROOT)
  const problems = checkCanon({
    files,
    register: await readText(REGISTER),
    content: await walkContent(),
    canonJson: CANON_JSON.filter((name) => existsSync(join(ROOT, name))),
  })

  const dataDocuments = new Map<string, string>()
  for (const name of CANON_JSON) {
    const path = join(ROOT, name)
    if (existsSync(path)) dataDocuments.set(name, (await readText(path)) ?? '')
  }
  problems.push(...checkCanonData(dataDocuments))
  for (const problem of problems) console.log(`canon:check ${problem}`)

  const canon = [...files].filter(([, text]) => statusOf(text) === 'canon').map(([path]) => path)
  const drafts = [...files].filter(([, text]) => statusOf(text) === 'draft').map(([path]) => path)
  console.log(`canon:check drafts (${drafts.length}): ${drafts.join(', ') || 'none'}`)
  console.log(`canon:check - ${problems.length} problems (${canon.length} canon documents)`)
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
