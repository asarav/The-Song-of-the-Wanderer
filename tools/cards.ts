/**
 * Conversation cards.
 *
 * A scene contract says what a conversation is for; a card says who wants what inside it,
 * what each of them knows and hides, and what the answers actually change. The cards are
 * authored as data (`docs/design/cards/cards.json`) and rendered to markdown so the prose
 * and the check agree on one source.
 *
 * `check` fails when a scene contract has no card, when a card names a node the dialogue
 * does not have, when a card claims a change whose effect kind never appears in that
 * dialogue, when a required field is empty or still a TODO, or when a rendered card is
 * stale.
 *
 * Usage:
 *   pnpm card:new dlg.ugarit.water-line
 *   pnpm card:sync
 *   pnpm card:check
 */

import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readJson } from './lib/json'

const CARDS = 'docs/design/cards'
const DATA = 'docs/design/cards/cards.json'
const TEMPLATE = 'docs/templates/scene-card.md'
const PACKS = 'src/content/packs'

export const FIELDS = [
  'who',
  'wants',
  'knows',
  'conceals',
  'wontSay',
  'understand',
  'voice',
  'forbidden',
] as const

export interface CardData {
  who: string
  nodes: string[]
  wants: string
  knows: string
  conceals: string
  wontSay: string
  changes: { effect: string; text: string }[]
  understand: string
  voice: string
  forbidden: string
}

export interface DialogueFacts {
  hasScene: boolean
  nodes: Set<string>
  effectKinds: Set<string>
}

export interface CardsSnapshot {
  cards: Record<string, CardData>
  dialogues: Map<string, DialogueFacts>
  /** Card id → rendered markdown that is on disk. */
  rendered: Map<string, string>
  template: string
}

export function renderCard(id: string, card: CardData, template: string): string {
  const nodes = card.nodes.map((node) => `- \`${node}\``).join('\n')
  const changes = card.changes.map((change) => `- \`${change.effect}\` — ${change.text}`).join('\n')
  const values: Record<string, string> = {
    dialogue: id,
    who: card.who,
    nodes,
    wants: card.wants,
    knows: card.knows,
    conceals: card.conceals,
    wontSay: card.wontSay,
    changes,
    understand: card.understand,
    voice: card.voice,
    forbidden: card.forbidden,
  }
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] ?? '')
}

/** The predicate. The CLI and the broken-fixture test both run this function. */
export function checkCards(snapshot: CardsSnapshot): string[] {
  const problems: string[] = []

  for (const [id, facts] of snapshot.dialogues) {
    if (facts.hasScene && !snapshot.cards[id])
      problems.push(`${id} has a scene contract and no card`)
  }

  for (const [id, card] of Object.entries(snapshot.cards)) {
    const facts = snapshot.dialogues.get(id)
    if (!facts) {
      problems.push(`${DATA}: ${id} is not a dialogue`)
      continue
    }
    for (const field of FIELDS) {
      const value = card[field]
      if (typeof value !== 'string' || value.trim() === '')
        problems.push(`${id}: "${field}" is empty`)
      else if (/TODO:/.test(value)) problems.push(`${id}: "${field}" still says TODO`)
    }
    if (!Array.isArray(card.nodes) || card.nodes.length === 0)
      problems.push(`${id}: no nodes named`)
    for (const node of card.nodes ?? []) {
      if (!facts.nodes.has(node)) problems.push(`${id}: node ${node} does not exist`)
    }
    if (!Array.isArray(card.changes) || card.changes.length === 0) {
      problems.push(`${id}: no changes named`)
    }
    for (const change of card.changes ?? []) {
      if (!change?.effect) problems.push(`${id}: a change names no effect`)
      else if (!facts.effectKinds.has(change.effect)) {
        problems.push(`${id}: claims "${change.effect}", which no answer in this dialogue carries`)
      }
      if (!change?.text) problems.push(`${id}: a change has no description`)
    }

    const expected = renderCard(id, card, snapshot.template)
    const actual = snapshot.rendered.get(id)
    if (actual === undefined) problems.push(`${CARDS}/${id}.md is missing; run pnpm card:sync`)
    else if (actual.replaceAll('\r\n', '\n') !== expected.replaceAll('\r\n', '\n')) {
      problems.push(`${CARDS}/${id}.md is stale; run pnpm card:sync`)
    }
  }

  for (const file of snapshot.rendered.keys()) {
    if (!snapshot.cards[file]) problems.push(`${CARDS}/${file}.md has no card entry in ${DATA}`)
  }

  return problems
}

async function loadDialogues(): Promise<Map<string, DialogueFacts>> {
  const dialogues = new Map<string, DialogueFacts>()
  for (const pack of await readdir(PACKS)) {
    const dir = join(PACKS, pack, 'dialogues')
    if (!existsSync(dir)) continue
    for (const file of await readdir(dir)) {
      if (!file.endsWith('.json')) continue
      const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
        id?: string
        scene?: unknown
        nodes?: Record<string, { choices?: { effects?: Record<string, unknown>[] }[] }>
      }
      if (!doc.id) continue
      const nodes = new Set(Object.keys(doc.nodes ?? {}))
      const effectKinds = new Set<string>()
      for (const node of Object.values(doc.nodes ?? {})) {
        for (const choice of node.choices ?? []) {
          for (const effect of choice.effects ?? []) {
            for (const kind of Object.keys(effect)) effectKinds.add(kind)
          }
        }
      }
      dialogues.set(doc.id, { hasScene: Boolean(doc.scene), nodes, effectKinds })
    }
  }
  return dialogues
}

async function main(): Promise<void> {
  const [command, id] = process.argv.slice(2)
  const template = await readFile(TEMPLATE, 'utf8')
  const dialogues = await loadDialogues()

  const cards = await readJson<Record<string, CardData>>(DATA, {})

  if (command === 'new') {
    if (!id) {
      console.log('usage: pnpm card:new <dialogue id>')
      process.exitCode = 1
      return
    }
    const facts = dialogues.get(id)
    if (!facts) {
      console.log(`card:new ${id} is not a dialogue`)
      process.exitCode = 1
      return
    }
    if (cards[id]) {
      console.log(`card:new ${id} already has a card`)
      process.exitCode = 1
      return
    }
    cards[id] = {
      who: 'TODO: who is in the room',
      nodes: [...facts.nodes],
      wants: 'TODO: who wants what',
      knows: 'TODO: what each of them knows',
      conceals: 'TODO: what each of them hides',
      wontSay: 'TODO: what will not be said',
      changes: [{ effect: [...facts.effectKinds][0] ?? 'flag', text: 'TODO: what changes' }],
      understand: 'TODO: what the player must understand',
      voice: 'TODO: how each of them talks',
      forbidden: 'TODO: what this scene must never do',
    }
    await mkdir(CARDS, { recursive: true })
    await writeFile(DATA, `${JSON.stringify(cards, null, 2)}\n`)
    console.log(`card:new added ${id} to ${DATA}; fill the TODOs, then pnpm card:sync`)
    return
  }

  if (command === 'sync') {
    await mkdir(CARDS, { recursive: true })
    const written = new Set<string>()
    for (const [cardId, card] of Object.entries(cards)) {
      await writeFile(join(CARDS, `${cardId}.md`), renderCard(cardId, card, template))
      written.add(`${cardId}.md`)
    }
    for (const file of await readdir(CARDS)) {
      if (file.endsWith('.md') && !written.has(file)) await unlink(join(CARDS, file))
    }
    console.log(`card:sync wrote ${written.size} cards`)
    return
  }

  const rendered = new Map<string, string>()
  for (const file of await readdir(CARDS).catch(() => [] as string[])) {
    if (!file.endsWith('.md')) continue
    rendered.set(file.slice(0, -3), await readFile(join(CARDS, file), 'utf8'))
  }

  const problems = checkCards({ cards, dialogues, rendered, template })
  for (const problem of problems) console.log(`card:check ${problem}`)
  console.log(`card:check - ${problems.length} problems`)
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
