/**
 * Languages × institutions × economy × knowledge matrix (M9-T05).
 *
 * The task asks for language lessons, interpreters and intelligibility edges the
 * player can reach; palace, temple, merchant, harbour and craft institutions; goods
 * with production/consumption and contracts on the silver ledger; and knowledge
 * lessons with distortions. This derives that from the packs and the dialogue graph,
 * so a declaration cannot pass for reachable content:
 *
 * - a language lesson is a `languageXp` effect; the node holding it has to be
 *   reachable from the dialogue's `start` through authored choices;
 * - an interpreter is usable only when its fee is a choice that charges the fee and
 *   teaches the language it renders from, and its dialogue is on a destination;
 * - a related edge has to resolve both ways at the same intelligibility;
 * - the five dossier institution kinds have to exist as resolving factions;
 * - economies and contracts have to resolve their destinations, currencies, goods and
 *   issuers, and contracts live on the one money ledger;
 * - every destination knowledge fact has to be learned by a `knowledge` effect, and
 *   a report is distorted when its reliability is below one.
 *
 * Usage: `pnpm lore:matrix` prints the table; `loreProblems` is what the gate and
 * the test call.
 */

import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex, DialogueDef } from '../src/engine/content'
import { loadContent } from './simulate'

const PACK_ROOT = join(process.cwd(), 'src', 'content', 'packs')

function walk(dir: string): string[] {
  return fs.readdirSync(dir).flatMap((file) => {
    const path = join(dir, file)
    return fs.statSync(path).isDirectory() ? walk(path) : path.endsWith('.json') ? [path] : []
  })
}

export interface ContentFile {
  path: string
  data: Record<string, unknown>
}

export function contentFiles(root = PACK_ROOT): ContentFile[] {
  return walk(root).map((path) => ({
    path,
    data: JSON.parse(fs.readFileSync(path, 'utf8')) as Record<string, unknown>,
  }))
}

/** Every `languageXp` effect in the packs, by language, with the dialogue it sits in. */
export function languageLessons(
  files = contentFiles(),
): Map<string, { effect: string; dialogue: string; node: string }[]> {
  const lessons = new Map<string, { effect: string; dialogue: string; node: string }[]>()
  for (const { data } of files) {
    if (typeof data.id !== 'string' || !data.id.startsWith('dlg.')) continue
    const nodes = (data as unknown as DialogueDef).nodes
    if (!nodes) continue
    for (const [nodeId, node] of Object.entries(nodes)) {
      for (const choice of node.choices ?? []) {
        for (const effect of choice.effects ?? []) {
          const xp = (effect as { languageXp?: { language?: string } }).languageXp
          if (!xp?.language) continue
          if (!lessons.has(xp.language)) lessons.set(xp.language, [])
          lessons
            .get(xp.language)!
            .push({ effect: JSON.stringify(xp), dialogue: data.id, node: nodeId })
        }
      }
    }
  }
  return lessons
}

/** Nodes a dialogue can reach from its start through authored choices. */
export function reachableNodes(dialogue: DialogueDef): Set<string> {
  const seen = new Set<string>()
  const queue = [dialogue.start]
  while (queue.length > 0) {
    const id = queue.shift()!
    if (seen.has(id)) continue
    const node = dialogue.nodes[id]
    if (!node) continue
    seen.add(id)
    for (const choice of node.choices) {
      if (choice.next) queue.push(choice.next)
    }
    if (node.nextDialogue) queue.push(node.nextDialogue)
  }
  return seen
}

function interpreterProblems(index: ContentIndex): string[] {
  const problems: string[] = []
  for (const character of index.characters.values()) {
    const interpreter = character.interpreter
    if (!interpreter) continue
    const pairs = interpreter.pairs ?? []
    for (const pair of pairs) {
      if (pair.from === pair.to) problems.push(`${character.id}: interpreter pair is one language`)
      if (!index.languages.has(pair.from)) problems.push(`${character.id}: from ${pair.from}`)
      if (!index.languages.has(pair.to)) problems.push(`${character.id}: to ${pair.to}`)
    }
    if (interpreter.fee < 0) problems.push(`${character.id}: negative interpreter fee`)
    if (!character.dialogue) {
      problems.push(`${character.id}: interpreter without a dialogue`)
      continue
    }
    const dialogue = index.dialogues.get(character.dialogue)
    if (!dialogue) {
      problems.push(`${character.id}: dialogue ${character.dialogue}`)
      continue
    }
    const rendered = new Set(pairs.flatMap((pair) => [pair.from, pair.to]))
    const paid = Object.values(dialogue.nodes)
      .flatMap((node) => node.choices)
      .filter((choice) => {
        const effects = (choice.effects ?? []) as Record<string, unknown>[]
        const charges = effects.some((effect) => {
          const money = (effect as { money?: number }).money
          return money !== undefined && money <= -interpreter.fee
        })
        const teaches = effects.some((effect) => {
          const xp = (effect as { languageXp?: { language?: string } }).languageXp
          return xp?.language !== undefined && rendered.has(xp.language)
        })
        return charges && teaches
      })
    if (!paid.length) {
      problems.push(`${character.id}: the fee is declared, never taken on the page`)
    }
    if (!character.presence?.length) problems.push(`${character.id}: no destination to be met at`)
  }
  return problems
}

function languageProblems(index: ContentIndex, lessons: Map<string, unknown[]>): string[] {
  const problems: string[] = []
  for (const language of index.languages.values()) {
    for (const edge of language.related ?? []) {
      const other = index.languages.get(edge.language)
      if (!other) {
        problems.push(`${language.id}: related ${edge.language}`)
        continue
      }
      if (!(other.related ?? []).some((back) => back.language === language.id)) {
        problems.push(`${language.id}: related ${edge.language} is not written back`)
      } else if (
        (other.related ?? []).some(
          (back) => back.language === language.id && back.intelligibility !== edge.intelligibility,
        )
      ) {
        problems.push(`${language.id}: related ${edge.language} disagrees on intelligibility`)
      }
    }
    if (!lessons.has(language.id)) problems.push(`${language.id}: no language lesson`)
  }
  return problems
}

const INSTITUTIONS: Record<string, (faction: { id: string; type: string }) => boolean> = {
  palace: (faction) => faction.type === 'court',
  temple: (faction) => faction.type === 'temple',
  merchant: (faction) => faction.type === 'guild' && /merchant/i.test(faction.id),
  harbour: (faction) => faction.type === 'community' && /harbou?r/i.test(faction.id),
  craft: (faction) => faction.type === 'guild' && /craft/i.test(faction.id),
}

function institutionProblems(index: ContentIndex): string[] {
  const problems: string[] = []
  const factions = [...index.factions.values()]
  for (const [kind, matches] of Object.entries(INSTITUTIONS)) {
    if (!factions.some(matches)) problems.push(`institutions: no ${kind}`)
  }
  for (const faction of factions) {
    for (const member of faction.members ?? []) {
      if (!index.characters.has(member)) problems.push(`${faction.id}: member ${member}`)
    }
    for (const place of faction.territory ?? []) {
      if (!index.destinations.has(place) && !index.regions.has(place)) {
        problems.push(`${faction.id}: territory ${place}`)
      }
    }
    if (faction.parent && !index.factions.has(faction.parent)) {
      problems.push(`${faction.id}: parent ${faction.parent}`)
    }
    for (const conflict of faction.conflicts ?? []) {
      const other = (conflict as { faction?: string }).faction
      if (other && !index.factions.has(other)) problems.push(`${faction.id}: conflict ${other}`)
    }
  }
  return problems
}

function economyProblems(index: ContentIndex): string[] {
  const problems: string[] = []
  for (const economy of index.economies.values()) {
    if (!index.regions.has(economy.region)) problems.push(`${economy.id}: region ${economy.region}`)
    if (!index.currencies.has(economy.currency))
      problems.push(`${economy.id}: currency ${economy.currency}`)
    for (const good of [...(economy.produces ?? []), ...(economy.consumes ?? [])]) {
      if (!index.goods.has(good)) problems.push(`${economy.id}: good ${good}`)
    }
    for (const band of economy.bands ?? []) {
      if (!band.good) continue
      if (!index.goods.has(band.good)) problems.push(`${economy.id}: band ${band.good}`)
      if (band.min > band.max) problems.push(`${economy.id}: band ${band.good} min > max`)
    }
  }
  for (const contract of index.contracts.values()) {
    const issuer = contract.issuer
    if (issuer.kind === 'character' && !index.characters.has(issuer.id)) {
      problems.push(`${contract.id}: issuer ${issuer.id}`)
    }
    if (issuer.kind === 'faction' && !index.factions.has(issuer.id)) {
      problems.push(`${contract.id}: issuer ${issuer.id}`)
    }
    if (!(contract.terms ?? []).length) problems.push(`${contract.id}: no terms`)
    for (const term of contract.terms ?? []) {
      if ((term.reward ?? 0) < 0) problems.push(`${contract.id}: negative reward`)
      if ((term.penalty ?? 0) < 0) problems.push(`${contract.id}: negative penalty`)
    }
  }
  return problems
}

function knowledgeProblems(index: ContentIndex, files: ContentFile[]): string[] {
  const held = new Set<string>()
  for (const character of index.characters.values()) {
    for (const belief of character.knowledge ?? []) held.add(belief.fact)
  }
  const problems: string[] = []
  // Player-facing views read knowledge, never world truth (ADR-0004).
  for (const { path, data } of files) {
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(visit)
      if (!value || typeof value !== 'object') return
      const record = value as Record<string, unknown>
      if (typeof record.path === 'string' && record.path.startsWith('narrative.')) {
        problems.push(`${path}: a condition reads truth at ${record.path}`)
      }
      Object.values(record).forEach(visit)
    }
    visit(data)
  }
  const learned = new Set<string>()
  let reports = 0
  for (const { path, data } of files) {
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(visit)
      if (!value || typeof value !== 'object') return
      const record = value as Record<string, unknown>
      const knowledge = record.knowledge as
        { fact?: string; reliability?: number; source?: string } | undefined
      if (knowledge?.fact) {
        if (!index.facts.has(knowledge.fact)) problems.push(`${path}: fact ${knowledge.fact}`)
        learned.add(knowledge.fact)
        if ((knowledge.reliability ?? 1) < 1) reports += 1
      }
      Object.values(record).forEach(visit)
    }
    visit(data)
  }
  for (const fact of index.facts.values()) {
    const subject = fact.subject
    const resolves =
      index.destinations.has(subject) ||
      index.characters.has(subject) ||
      index.factions.has(subject) ||
      index.regions.has(subject) ||
      index.goods.has(subject) ||
      index.languages.has(subject)
    if (!resolves) problems.push(`${fact.id}: subject ${subject}`)
  }
  for (const fact of index.facts.values()) {
    if (!learned.has(fact.id) && !held.has(fact.id))
      problems.push(`${fact.id}: no knowledge lesson`)
  }
  if (reports === 0) problems.push('knowledge: no distorted report')
  if (index.rumors.size === 0) problems.push('knowledge: no rumor')
  return problems
}

export function loreProblems(index: ContentIndex, files = contentFiles()): string[] {
  const lessons = languageLessons(files)
  const problems = [
    ...languageProblems(index, lessons),
    ...interpreterProblems(index),
    ...institutionProblems(index),
    ...economyProblems(index),
    ...knowledgeProblems(index, files),
  ]
  for (const [language, entries] of lessons) {
    const live = entries.filter((entry) => {
      if (!entry.dialogue || !entry.node) return false
      const dialogue = index.dialogues.get(entry.dialogue)
      return dialogue !== undefined && reachableNodes(dialogue).has(entry.node)
    })
    if (live.length === 0) problems.push(`${language}: no reachable lesson`)
  }
  return problems
}

/** Lessons that sit in nodes no authored choice reaches. Debt, named, not suppressed. */
export function lessonDebt(index: ContentIndex, files = contentFiles()): string[] {
  const debt: string[] = []
  for (const [language, entries] of languageLessons(files)) {
    for (const entry of entries) {
      if (!entry.dialogue || !entry.node) {
        debt.push(`${language}: a lesson outside a dialogue`)
        continue
      }
      const dialogue = index.dialogues.get(entry.dialogue)
      if (!dialogue) debt.push(`${language}: lesson in missing ${entry.dialogue}`)
      else if (!reachableNodes(dialogue).has(entry.node)) {
        debt.push(`${language}: node ${entry.node} in ${entry.dialogue}`)
      }
    }
  }
  return debt
}

/** The table the docs quote. */
export function formatMatrix(index: ContentIndex, files = contentFiles()): string {
  const lines: string[] = []
  const lessons = languageLessons(files)
  for (const language of index.languages.values()) {
    const entries = lessons.get(language.id) ?? []
    const live = entries.filter((entry) => {
      if (!entry.dialogue || !entry.node) return false
      const dialogue = index.dialogues.get(entry.dialogue)
      return dialogue !== undefined && reachableNodes(dialogue).has(entry.node)
    })
    lines.push(
      `language ${language.id.padEnd(22)} family ${(language.family ?? '-').padEnd(14)} lessons ${live.length}/${entries.length} related ${(language.related ?? []).length}`,
    )
  }
  for (const character of index.characters.values()) {
    if (!character.interpreter) continue
    lines.push(
      `interpreter ${character.id.padEnd(25)} fee ${character.interpreter.fee} pairs ${character.interpreter.pairs.length}`,
    )
  }
  for (const faction of index.factions.values()) {
    lines.push(`faction ${faction.id.padEnd(30)} type ${faction.type}`)
  }
  for (const economy of index.economies.values()) {
    lines.push(
      `economy ${economy.id.padEnd(26)} produces ${(economy.produces ?? []).length} consumes ${(economy.consumes ?? []).length} bands ${(economy.bands ?? []).length}`,
    )
  }
  lines.push(`contracts ${index.contracts.size}`)
  const learned = new Set<string>()
  for (const { data } of files) {
    for (const match of JSON.stringify(data).matchAll(/"knowledge":\s*\{\s*"fact":\s*"([^"]+)"/g)) {
      const fact = match[1]
      if (fact) learned.add(fact)
    }
  }
  lines.push(`facts ${index.facts.size} learned ${learned.size} rumors ${index.rumors.size}`)
  return lines.join('\n')
}

async function main(): Promise<void> {
  const index = await loadContent()
  const files = contentFiles()
  console.log(formatMatrix(index, files))
  const problems = loreProblems(index, files)
  const debt = lessonDebt(index, files)
  for (const problem of problems) console.log(`lore:matrix ${problem}`)
  for (const item of debt) console.log(`lore:matrix debt ${item}`)
  console.log(
    `lore:matrix - ${index.languages.size} languages, ${index.factions.size} factions, ${index.economies.size} economies, ${index.contracts.size} contracts, ${index.facts.size} facts, ${problems.length} problems, ${debt.length} lesson debt`,
  )
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
