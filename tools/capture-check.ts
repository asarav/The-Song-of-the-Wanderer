/**
 * The capture index and the evidence images must agree in both directions.
 *
 * An entry that names a missing image is a claim with no evidence; an image with no entry is
 * evidence nobody can look up, and it is how `live-world-*` and `live-roads-*` sat outside the
 * index until this check existed. `docs:check` reads the documents, not the folder, so without
 * this the two drift silently.
 *
 * Usage: `pnpm capture:check [--json]`
 */

import { readdir, readFile, stat } from 'node:fs/promises'

const root = 'docs/playtests/plan-v12'
const indexPath = `${root}/capture-index.json`
const markdownPath = `${root}/capture-index.md`

interface Entry {
  file: string
  claim: string
  surface: string
  width: number | null
  run: string
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const problems: string[] = []
  let entries: Entry[] = []
  let markdown = ''

  try {
    const parsed = JSON.parse(await readFile(indexPath, 'utf8')) as { entries?: Entry[] }
    entries = Array.isArray(parsed.entries) ? parsed.entries : []
  } catch (error) {
    problems.push(`${indexPath}: ${error instanceof Error ? error.message : String(error)}`)
  }

  try {
    markdown = await readFile(markdownPath, 'utf8')
  } catch {
    problems.push(`${markdownPath}: missing`)
  }

  if (entries.length === 0 && problems.length === 0) {
    problems.push(`${indexPath}: no entries`)
  }

  const seen = new Set<string>()
  for (const entry of entries) {
    const label = entry.file || '(entry with no file)'
    for (const field of ['file', 'claim', 'surface', 'run'] as const) {
      if (!entry[field]) problems.push(`${label}: entry is missing "${field}"`)
    }
    if (entry.width !== null && typeof entry.width !== 'number') {
      problems.push(`${label}: "width" must be a number or null`)
    }
    if (seen.has(entry.file)) problems.push(`${label}: listed twice in the index`)
    seen.add(entry.file)
    try {
      const info = await stat(entry.file)
      if (!info.isFile()) problems.push(`${label}: listed but not a file`)
    } catch {
      problems.push(`${label}: listed in the index but not on disk`)
      continue
    }
    if (markdown && !markdown.includes(entry.file)) {
      problems.push(`${label}: missing from ${markdownPath}`)
    }
  }

  const images = (await readdir(root)).filter((name) => name.toLowerCase().endsWith('.png'))
  for (const name of images) {
    const file = `${root}/${name}`
    if (!seen.has(file)) problems.push(`${file}: image has no entry in ${indexPath}`)
  }

  const summary =
    `capture:check - ${entries.length} entries, ${images.length} images, ` +
    `${problems.length} problems`

  if (json) {
    process.stdout.write(
      `${JSON.stringify({ ok: problems.length === 0, entries: entries.length, images: images.length, problems }, null, 2)}\n`,
    )
  } else {
    for (const problem of problems) process.stdout.write(`capture:check ${problem}\n`)
    process.stdout.write(`${summary}\n`)
  }
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('capture-check.ts')) {
  await main()
}
