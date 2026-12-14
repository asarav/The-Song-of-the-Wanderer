/**
 * The narrative benchmark.
 *
 * Twelve pages that already work, kept as text rather than as an opinion: a snapshot
 * records the exact prose, and any later change to a benchmark page has to be re-approved
 * by the design owner with a reason — the same shape as the mechanics guard, because the
 * standard should not drift while nobody is looking.
 *
 * There are no scores here on purpose. The benchmark is read and compared, never ranked.
 *
 * Usage:
 *   pnpm bench:snapshot
 *   pnpm bench:diff
 *   pnpm bench:check
 */

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readJson } from './lib/json'

const SCENES = 'docs/design/bench/scenes.json'
const SNAPSHOTS = 'docs/design/bench/snapshots'
const APPROVALS = 'docs/design/bench/approvals.json'
const PACKS = 'src/content/packs'

export interface BenchScene {
  id: string
  dialogue: string
  node: string
  why: string
}

export interface SnapshotEntry {
  id: string
  dialogue: string
  node: string
  hash: string
  text: string
}

export interface Approval {
  id: string
  hash: string
  date: string
  reason: string
}

export function hashPage(text: string, choices: string[]): string {
  const digest = createHash('sha256')
  digest.update(text.replaceAll('\r\n', '\n'))
  for (const choice of choices) digest.update(`\n${choice.replaceAll('\r\n', '\n')}`)
  return digest.digest('hex').slice(0, 16)
}

/** The predicate the CLI and the test share: every changed page needs an approval. */
export function checkBench(
  scenes: BenchScene[],
  snapshot: SnapshotEntry[],
  current: Map<string, SnapshotEntry>,
  approvals: Approval[],
): string[] {
  const problems: string[] = []
  const saved = new Map(snapshot.map((entry) => [entry.id, entry]))

  for (const scene of scenes) {
    if (!scene.why || scene.why.trim() === '')
      problems.push(`${scene.id}: no reason it is the standard`)
    const now = current.get(scene.id)
    if (!now) {
      problems.push(`${scene.id}: ${scene.dialogue}/${scene.node} does not exist`)
      continue
    }
    const before = saved.get(scene.id)
    if (!before) {
      problems.push(`${scene.id} is not in the snapshot; run pnpm bench:snapshot`)
      continue
    }
    if (before.hash === now.hash) continue
    const approval = approvals.find((entry) => entry.id === scene.id && entry.hash === now.hash)
    if (!approval) {
      problems.push(
        `${scene.id} changed without re-approval; run pnpm bench:diff and add an approval entry`,
      )
    } else if (!approval.reason?.trim() || !approval.date?.trim()) {
      problems.push(`${scene.id} approval needs a date and a reason`)
    }
  }

  for (const entry of snapshot) {
    if (!scenes.some((scene) => scene.id === entry.id)) {
      problems.push(`${SNAPSHOTS}: ${entry.id} is no longer a benchmark page`)
    }
  }

  return problems
}

async function loadCurrent(scenes: BenchScene[]): Promise<Map<string, SnapshotEntry>> {
  const dialogues = new Map<
    string,
    { nodes?: Record<string, { text?: string; choices?: { text: string }[] }> }
  >()
  for (const pack of await readdir(PACKS)) {
    const dir = join(PACKS, pack, 'dialogues')
    if (!existsSync(dir)) continue
    for (const file of await readdir(dir)) {
      if (!file.endsWith('.json')) continue
      const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
        id?: string
        nodes?: Record<string, { text?: string; choices?: { text: string }[] }>
      }
      if (doc.id) dialogues.set(doc.id, doc)
    }
  }

  const current = new Map<string, SnapshotEntry>()
  for (const scene of scenes) {
    const node = dialogues.get(scene.dialogue)?.nodes?.[scene.node]
    if (!node) continue
    const text = node.text ?? ''
    const choices = (node.choices ?? []).map((choice) => choice.text)
    current.set(scene.id, {
      id: scene.id,
      dialogue: scene.dialogue,
      node: scene.node,
      hash: hashPage(text, choices),
      text,
    })
  }
  return current
}

async function latestSnapshot(): Promise<{ file: string; entries: SnapshotEntry[] }> {
  const files = (await readdir(SNAPSHOTS).catch(() => [] as string[]))
    .filter((file) => file.endsWith('.json'))
    .sort()
  const file = files.at(-1)
  if (!file) return { file: '', entries: [] }
  const entries = JSON.parse(await readFile(join(SNAPSHOTS, file), 'utf8')) as SnapshotEntry[]
  return { file, entries }
}

async function main(): Promise<void> {
  const command = process.argv[2]
  const { scenes } = JSON.parse(await readFile(SCENES, 'utf8')) as { scenes: BenchScene[] }
  const current = await loadCurrent(scenes)

  if (command === 'snapshot') {
    await mkdir(SNAPSHOTS, { recursive: true })
    const file = join(SNAPSHOTS, `${new Date().toISOString().slice(0, 10)}.json`)
    const entries = scenes.map((scene) => current.get(scene.id)).filter(Boolean) as SnapshotEntry[]
    await writeFile(file, `${JSON.stringify(entries, null, 2)}\n`)
    console.log(`bench:snapshot wrote ${entries.length} pages to ${file}`)
    return
  }

  const { file, entries } = await latestSnapshot()

  if (command === 'diff') {
    const saved = new Map(entries.map((entry) => [entry.id, entry]))
    let changed = 0
    for (const scene of scenes) {
      const now = current.get(scene.id)
      const before = saved.get(scene.id)
      if (!now || !before) continue
      if (now.hash === before.hash) continue
      changed += 1
      console.log(`\n== ${scene.id} (${scene.dialogue}/${scene.node}) ==`)
      console.log(`- ${before.text}`)
      console.log(`+ ${now.text}`)
    }
    console.log(`bench:diff - ${changed} changed page(s) against ${file || 'no snapshot'}`)
    return
  }

  const approvals = await readJson<Approval[]>(APPROVALS, [])

  const problems = checkBench(scenes, entries, current, approvals)
  for (const problem of problems) console.log(`bench:check ${problem}`)
  console.log(`bench:check - ${problems.length} problems (${scenes.length} benchmark pages)`)
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
