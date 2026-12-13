/**
 * Stories: plan before drafting.
 *
 * A scene can be written in an afternoon; a story cannot. This tool makes the structure
 * the artefact that exists first: premise, beginning/middle/end, character arcs with an
 * ending for every character, the causal chain, the scene breakdown — and only then the
 * prose, with an audit that answers the outline.
 *
 * `check` fails when an approved story is unfinished, when it names a scene or character
 * that does not exist, when a scene contract has no story behind it, or when a character
 * in a story has no ending.
 *
 * Usage:
 *   pnpm story:new story.sibtu-cloth
 *   pnpm story:check
 */

import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readJson } from './lib/json'

const STORIES = 'docs/design/stories'
const COVERAGE = 'docs/design/stories/coverage.json'
const PACKS = 'src/content/packs'
const TEMPLATE = 'docs/templates/story.md'

export const SECTIONS = [
  'Premise',
  'Human want and values',
  'Reader',
  'Beginning, middle, end',
  'Character arcs',
  'Causal outline',
  'Scene outline',
  'Draft',
  'Audit',
  'Review',
  'Endings',
] as const

export interface StorySnapshot {
  /** File name → text. */
  stories: Map<string, string>
  /** Dialogue id → whether it carries a scene contract. */
  dialogues: Map<string, boolean>
  characters: Set<string>
  coverage: Record<string, { story?: string; legacy?: boolean; reason?: string }>
}

export interface Story {
  file: string
  id: string
  status: string
  scenes: string[]
  characters: string[]
  sections: Map<string, string>
  text: string
}

export function parseStory(file: string, text: string): Story | string {
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!front) return `${file}: no front matter`
  const fields = new Map<string, string>()
  let current: string | undefined
  for (const line of (front[1] ?? '').split(/\r?\n/)) {
    const trimmed = line.trim()
    const match = /^([a-z]+):\s*(.*)$/.exec(trimmed)
    if (match) {
      const key = match[1]
      if (!key) continue
      current = key
      fields.set(key, match[2] ?? '')
      continue
    }
    // Prettier wraps a long front-matter array over several indented lines. Keep those
    // lines attached to their key so the list parser sees the whole value.
    if (current && trimmed) {
      fields.set(current, `${fields.get(current) ?? ''} ${trimmed}`.trim())
    }
  }
  const list = (value: string | undefined): string[] =>
    (value ?? '')
      .replace(/^\[|\]$/g, '')
      .replace(/\s+/g, ' ')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)

  const body = text.slice(front[0].length)
  const sections = new Map<string, string>()
  for (const chunk of body.split(/^## /m).slice(1)) {
    const newline = chunk.indexOf('\n')
    const heading = (newline < 0 ? chunk : chunk.slice(0, newline)).trim()
    sections.set(heading, newline < 0 ? '' : chunk.slice(newline + 1).trim())
  }

  return {
    file,
    id: fields.get('id') ?? '',
    status: fields.get('status') ?? '',
    scenes: list(fields.get('scenes')),
    characters: list(fields.get('characters')),
    sections,
    text,
  }
}

/** The predicate. The CLI and the broken-fixture test both run this function. */
export function checkStories(snapshot: StorySnapshot): string[] {
  const problems: string[] = []
  const stories = new Map<string, Story>()

  for (const [file, text] of snapshot.stories) {
    const parsed = parseStory(file, text)
    if (typeof parsed === 'string') {
      problems.push(parsed)
      continue
    }
    if (parsed.id === '') problems.push(`${file}: front matter has no id`)
    else if (parsed.id !== file.replace(/\.md$/, '')) {
      problems.push(`${file}: id ${parsed.id} does not match the file name`)
    }
    if (!['draft', 'approved'].includes(parsed.status)) {
      problems.push(`${file}: status is ${parsed.status || 'missing'}; expected draft or approved`)
    }
    if (parsed.status === 'approved') {
      if (/TODO:/.test(parsed.text))
        problems.push(`${file}: an approved story still has TODO markers`)
      for (const section of SECTIONS) {
        const body = parsed.sections.get(section)
        if (body === undefined) problems.push(`${file}: approved story is missing "${section}"`)
        else if (body.trim() === '') problems.push(`${file}: "${section}" is empty`)
      }
    }
    for (const scene of parsed.scenes) {
      if (!snapshot.dialogues.has(scene)) problems.push(`${file}: unknown scene ${scene}`)
      else if (!snapshot.dialogues.get(scene)) {
        problems.push(`${file}: ${scene} has no scene contract to plan`)
      }
    }
    for (const character of parsed.characters) {
      if (!snapshot.characters.has(character))
        problems.push(`${file}: unknown character ${character}`)
    }
    if (parsed.status === 'approved') {
      const endings = parsed.sections.get('Endings') ?? ''
      for (const character of parsed.characters) {
        if (!new RegExp(`^-\\s*${character.replaceAll('.', '\\.')}\\s*:`, 'm').test(endings)) {
          problems.push(`${file}: ${character} has no ending line under "Endings"`)
        }
      }
    }
    stories.set(parsed.id, parsed)
  }

  for (const [dialogue, hasScene] of snapshot.dialogues) {
    if (!hasScene) continue
    const entry = snapshot.coverage[dialogue]
    if (!entry) {
      problems.push(
        `${dialogue} has a scene contract and no story; add it to a story or list it as legacy in ${COVERAGE}`,
      )
      continue
    }
    if (entry.legacy) {
      if (!entry.reason) problems.push(`${COVERAGE}: ${dialogue} is legacy with no reason`)
      continue
    }
    if (!entry.story) {
      problems.push(`${COVERAGE}: ${dialogue} names no story`)
      continue
    }
    const story = stories.get(entry.story)
    if (!story) problems.push(`${COVERAGE}: ${dialogue} points at unknown story ${entry.story}`)
    else if (!story.scenes.includes(dialogue)) {
      problems.push(
        `${COVERAGE}: ${dialogue} says it belongs to ${entry.story}, which does not list it`,
      )
    }
  }

  for (const dialogue of Object.keys(snapshot.coverage)) {
    if (!snapshot.dialogues.has(dialogue)) {
      problems.push(`${COVERAGE}: ${dialogue} no longer exists`)
    }
  }

  return problems
}

async function readPacks(): Promise<Pick<StorySnapshot, 'dialogues' | 'characters'>> {
  const dialogues = new Map<string, boolean>()
  const characters = new Set<string>()
  for (const pack of await readdir(PACKS)) {
    for (const folder of ['dialogues', 'characters']) {
      const dir = join(PACKS, pack, folder)
      if (!existsSync(dir)) continue
      for (const file of await readdir(dir)) {
        if (!file.endsWith('.json')) continue
        const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
          id?: string
          scene?: unknown
        }
        if (!doc.id) continue
        if (folder === 'dialogues') dialogues.set(doc.id, Boolean(doc.scene))
        else characters.add(doc.id)
      }
    }
  }
  return { dialogues, characters }
}

async function readStories(): Promise<Map<string, string>> {
  const stories = new Map<string, string>()
  if (!existsSync(STORIES)) return stories
  for (const file of await readdir(STORIES)) {
    if (file.endsWith('.md')) stories.set(file, await readFile(join(STORIES, file), 'utf8'))
  }
  return stories
}

async function main(): Promise<void> {
  const [command, id] = process.argv.slice(2)

  if (command === 'new') {
    if (!id) {
      console.log('usage: pnpm story:new story.<id>')
      process.exitCode = 1
      return
    }
    await mkdir(STORIES, { recursive: true })
    const path = join(STORIES, `${id}.md`)
    if (existsSync(path)) {
      console.log(`story:new ${path} already exists; refusing to overwrite`)
      process.exitCode = 1
      return
    }
    const template = await readFile(TEMPLATE, 'utf8')
    await writeFile(path, template.replaceAll('{{id}}', id))
    console.log(`story:new wrote ${path}; fill every TODO before marking it approved`)
    return
  }

  const coverage = await readJson<StorySnapshot['coverage']>(COVERAGE, {})

  const problems = checkStories({
    stories: await readStories(),
    coverage,
    ...(await readPacks()),
  })
  for (const problem of problems) console.log(`story:check ${problem}`)
  console.log(`story:check - ${problems.length} problems`)
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
