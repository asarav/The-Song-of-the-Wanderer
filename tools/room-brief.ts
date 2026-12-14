/**
 * The room brief.
 *
 * "Don't hand it the whole game." A brief is the small, budgeted packet a drafting model
 * should see: the story it serves, the card for the scene, the contract, the house style,
 * and three approved pages as evidence of register. Everything else is named in a
 * "not included" list, so a writer knows what it was not given rather than guessing.
 *
 * Section budgets are constants and are enforced: a section that runs long is trimmed with
 * an explicit marker, and `--check` fails when a brief on disk is over budget or leaks a
 * scene from outside its own packet.
 *
 * Usage:
 *   pnpm room:brief story.sibtu-cloth
 *   pnpm room:brief dlg.cyprus.charcoal
 *   pnpm room:brief --check
 */

import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BRIEFS = 'docs/design/briefs'
const STORIES = 'docs/design/stories'
const CARDS = 'docs/design/cards'
const BENCH = 'docs/design/bench/scenes.json'
const PACKS = 'src/content/packs'

/** Per-section character budgets, and the ceiling for the whole brief. */
export const BUDGETS = {
  story: 2600,
  card: 3000,
  contract: 900,
  style: 1600,
  examples: 2400,
  notIncluded: 900,
} as const
export const TOTAL_BUDGET = 14000

/** Heading written for each budgeted section. */
export const TITLES: Record<keyof typeof BUDGETS, string> = {
  story: 'Story',
  card: 'Card',
  contract: 'Contract',
  style: 'House style',
  examples: 'Three approved pages',
  notIncluded: 'Not included',
}

export const STYLE = `- Write for the reader in docs/design/07-player.md: a modern adult who does not know this period. Anchor one unfamiliar term in action or a person's need before a choice, and never explain the world to the reader.
- After each beat the player must be able to say what is happening, what is at stake and what each answer does, using only this scene and the last.
- Second person, present tense. The traveler is "you"; the narrator never names them.
- Beats are one to three sentences. \`prose:lint\` enforces the ceiling; do not test it.
- Bold marks the one thing to act on in a beat: at most two bold phrases per beat, never
  inside a choice label, never twice in one beat. Most beats get none.
- Do not mark up names. Places and people are coloured at render time from the content
  index; a \`**name**\` in prose turns into a bold name, not a highlighted one.
- Choices say what the traveler does, not how they feel about it. No polarity-only labels.
- Register: plain, concrete, a little dry. No similes that explain. No anachronism; money
  is silver and shekels, time is the second hour and the day mark.
- Endings are quiet. Nobody delivers the moral, and no scene apologises for being small.
- Withhold what a person would withhold. Mystery is a decision recorded on the card, never
  a fog the prose hopes will read as depth.`

const NOT_INCLUDED = `- The rest of canon: other characters, regions outside this scene, the act structure.
- Other stories and their scene outlines.
- \`docs/design/generated/\` tables and the mechanics lock.
- The audits (\`dialogue-audit.md\`, \`slice-arc-audit.md\`) and \`docs/design/drafts/\`.
- The rest of the benchmark and its snapshots.
- Save format, engine code, and any gate output beyond the rules above.
- The other scenes' cards, and the full prose of any scene this brief is not about.`

export function trim(text: string, cap: number): string {
  const clean = text.trim()
  if (clean.length <= cap) return clean
  return `${clean.slice(0, Math.max(0, cap - 40)).trimEnd()}\n\n[trimmed to ${cap} characters]`
}

function cardBody(markdown: string): string {
  return markdown
    .replace(/^---[\s\S]*?---\r?\n/, '')
    .replace(/^# .*\r?\n+/, '')
    .trim()
}

function storySection(id: string, text: string): string {
  const body = text.replace(/^---[\s\S]*?---\r?\n/, '').replace(/^# .*\r?\n+/, '')
  const wanted = ['Premise', 'Reader', 'Beginning, middle, end', 'Character arcs']
  const parts: string[] = []
  for (const heading of wanted) {
    const match = new RegExp(`^## ${heading}\\r?\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm').exec(
      body,
    )
    if (match) parts.push(`### ${heading}\n${(match[1] ?? '').trim()}`)
  }
  return `Story: \`${id}\`\n\n${parts.join('\n\n')}`.trim()
}

export interface BriefInput {
  id: string
  storyId: string
  story: string
  card: string
  contract: string
  examples: { id: string; why: string; text: string }[]
  scenes: string[]
}

/** The predicate: budgets and isolation. The CLI and the test share it. */
export function checkBrief(id: string, allowed: string[], markdown: string): string[] {
  const problems: string[] = []
  const sections = new Map<string, string>()
  for (const chunk of markdown.split(/^## /m).slice(1)) {
    const newline = chunk.indexOf('\n')
    const heading = (newline < 0 ? chunk : chunk.slice(0, newline)).trim()
    sections.set(heading.toLowerCase(), newline < 0 ? '' : chunk.slice(newline + 1))
  }

  for (const [key, cap] of Object.entries(BUDGETS) as [keyof typeof BUDGETS, number][]) {
    const body = sections.get(TITLES[key].toLowerCase())
    if (body === undefined) {
      problems.push(`${id}: brief is missing the "${key}" section`)
      continue
    }
    if (body.trim().length > cap)
      problems.push(`${id}: "${key}" is ${body.trim().length} characters, over ${cap}`)
  }
  if (markdown.length > TOTAL_BUDGET)
    problems.push(`${id}: the brief is ${markdown.length} characters, over ${TOTAL_BUDGET}`)

  for (const match of markdown.matchAll(/dlg\.[a-z0-9.-]+/g)) {
    if (!allowed.includes(match[0]))
      problems.push(`${id}: the brief leaks ${match[0]}, which is not in its packet`)
  }
  return problems
}

export function renderBrief(input: BriefInput): string {
  const examples = input.examples
    .map(
      (example) =>
        `### ${example.id}\nWhy it is the standard: ${example.why}\n\n> ${example.text.replace(/\n+/g, ' ')}`,
    )
    .join('\n\n')

  const sections: [string, string][] = [
    ['Story', trim(storySection(input.storyId, input.story), BUDGETS.story)],
    ['Card', trim(cardBody(input.card), BUDGETS.card)],
    ['Contract', trim(input.contract, BUDGETS.contract)],
    ['House style', trim(STYLE, BUDGETS.style)],
    ['Three approved pages', trim(examples, BUDGETS.examples)],
    ['Not included', trim(NOT_INCLUDED, BUDGETS.notIncluded)],
  ]

  const head = [
    `# Brief — ${input.id}`,
    '',
    'Everything a drafting pass needs, and nothing else. Write to this packet; if the packet',
    'is missing what you need, the brief is wrong and should be rebuilt, not supplemented.',
    '',
  ].join('\n')

  return `${head}${sections.map(([heading, body]) => `## ${heading}\n\n${body}\n`).join('\n')}`
}

async function loadContent(): Promise<{
  nodes: Map<string, Map<string, { text: string; choices: { text: string }[] }>>
  scenes: Map<string, unknown>
}> {
  const nodes = new Map<string, Map<string, { text: string; choices: { text: string }[] }>>()
  const scenes = new Map<string, unknown>()
  for (const pack of await readdir(PACKS)) {
    const dir = join(PACKS, pack, 'dialogues')
    if (!existsSync(dir)) continue
    for (const file of await readdir(dir)) {
      if (!file.endsWith('.json')) continue
      const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
        id?: string
        scene?: unknown
        nodes?: Record<string, { text?: string; choices?: { text: string }[] }>
      }
      if (!doc.id) continue
      const map = new Map<string, { text: string; choices: { text: string }[] }>()
      for (const [node, beat] of Object.entries(doc.nodes ?? {})) {
        map.set(node, { text: beat.text ?? '', choices: beat.choices ?? [] })
      }
      nodes.set(doc.id, map)
      if (doc.scene) scenes.set(doc.id, doc.scene)
    }
  }
  return { nodes, scenes }
}

async function main(): Promise<void> {
  const arg = process.argv[2] ?? ''
  const content = await loadContent()

  if (arg === '--check') {
    const files = (await readdir(BRIEFS).catch(() => [] as string[])).filter((file) =>
      file.endsWith('.md'),
    )
    const problems: string[] = []
    for (const file of files) {
      const id = file.slice(0, -3)
      const markdown = await readFile(join(BRIEFS, file), 'utf8')
      let allowed: string[] = []
      try {
        const packet = JSON.parse(await readFile(join(BRIEFS, `${id}.json`), 'utf8')) as {
          allowed?: string[]
        }
        allowed = packet.allowed ?? []
      } catch {
        problems.push(`${id}: no packet beside the brief; rebuild it with pnpm room:brief`)
      }
      problems.push(...checkBrief(id, allowed, markdown))
    }
    for (const problem of problems) console.log(`room:brief ${problem}`)
    console.log(`room:brief - ${files.length} briefs, ${problems.length} problems`)
    if (problems.length > 0) process.exitCode = 1
    return
  }

  const target = arg.trim()
  if (!target) {
    console.log('usage: pnpm room:brief <story id | dialogue id>')
    process.exitCode = 1
    return
  }

  const coverage = JSON.parse(await readFile(join(STORIES, 'coverage.json'), 'utf8')) as Record<
    string,
    { story?: string; legacy?: boolean }
  >

  const dialogue = target.startsWith('dlg.') ? target : null
  const storyId = dialogue ? (coverage[dialogue]?.story ?? '') : target
  if (dialogue && !storyId) {
    console.log(`room:brief ${dialogue} has no story; write one first or brief a story instead`)
    process.exitCode = 1
    return
  }

  const storyPath = join(STORIES, `${storyId}.md`)
  if (!existsSync(storyPath)) {
    console.log(`room:brief no story at ${storyPath}`)
    process.exitCode = 1
    return
  }
  const story = await readFile(storyPath, 'utf8')
  const storyScenes = (/scenes:\s*\[(.*?)\]/s.exec(story)?.[1] ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

  const sceneId = dialogue ?? storyScenes[0] ?? ''
  const cardPath = join(CARDS, `${sceneId}.md`)
  const card = existsSync(cardPath) ? await readFile(cardPath, 'utf8') : ''
  const scene = content.scenes.get(sceneId) as
    { goal?: string; obstacle?: string; turn?: string; stakes?: string } | undefined
  const contract = scene
    ? [
        `Scene: \`${sceneId}\``,
        `Goal: ${scene.goal ?? '—'}`,
        `Obstacle: ${scene.obstacle ?? '—'}`,
        `Turn: ${scene.turn ?? '—'}`,
        `Stakes: ${scene.stakes ?? '—'}`,
      ].join('\n')
    : `Scene: \`${sceneId}\` has no scene contract.`

  const { scenes: bench } = JSON.parse(await readFile(BENCH, 'utf8')) as {
    scenes: { id: string; dialogue: string; node: string; why: string }[]
  }
  const examples = bench
    .filter((entry) => entry.dialogue !== sceneId)
    .slice(0, 3)
    .map((entry) => {
      const beat = content.nodes.get(entry.dialogue)?.get(entry.node)
      return { id: entry.id, why: entry.why, text: (beat?.text ?? '').slice(0, 700) }
    })
    .filter((example) => example.text !== '')

  const id = dialogue ?? `${storyId}.${sceneId.split('.').slice(-1)[0]}`
  const markdown = renderBrief({
    id,
    storyId,
    story,
    card,
    contract,
    examples,
    scenes: storyScenes,
  })

  await mkdir(BRIEFS, { recursive: true })
  const path = join(BRIEFS, `${id}.md`)
  await writeFile(path, markdown)
  const allowed = [...new Set([sceneId, ...storyScenes, ...examples.map((example) => example.id)])]
  const problems = checkBrief(id, allowed, markdown)
  await writeFile(
    join(BRIEFS, `${id}.json`),
    `${JSON.stringify({ id, scene: sceneId, allowed }, null, 2)}\n`,
  )
  console.log(`room:brief wrote ${path} (${markdown.length} characters)`)
  for (const problem of problems) console.log(`room:brief ${problem}`)
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
