import { readdir, readFile } from 'node:fs/promises'
import { runScenario } from '../src/engine/testing/scenario'
import { dialogueOpenings } from './lib/reach-openings'
import { loadContent, SCENARIO_ROOT } from './simulate'

interface Producer {
  label: string
  conditions: unknown
}

const producers = new Map<string, Producer[]>()

function addProducer(key: string, producer: Producer): void {
  const list = producers.get(key) ?? []
  list.push(producer)
  producers.set(key, list)
}

function effectsOf(effects: unknown, label: string, conditions: unknown): void {
  if (!Array.isArray(effects)) return
  for (const effect of effects) {
    if (!effect || typeof effect !== 'object') continue
    const record = effect as Record<string, unknown>
    if (typeof record.flag === 'string') addProducer(`flag:${record.flag}`, { label, conditions })
    if (record.flag && typeof record.flag === 'object') {
      const flag = record.flag as { name?: unknown; value?: unknown }
      if (typeof flag.name === 'string' && flag.value !== false) {
        addProducer(`flag:${flag.name}`, { label, conditions })
      }
    }
    const journal = record.journal as { entry?: unknown } | undefined
    if (journal && typeof journal.entry === 'string') {
      addProducer(`journal:${journal.entry}`, { label, conditions })
    }
    const promise = record.promise as { id?: unknown } | undefined
    if (promise && typeof promise.id === 'string') {
      addProducer(`promise:${promise.id}`, { label, conditions })
    }
    const grantPass = record.grantPass as { id?: unknown } | undefined
    if (grantPass && typeof grantPass.id === 'string') {
      addProducer(`pass:${grantPass.id}`, { label, conditions })
    }
    const grantKnack = record.grantKnack as { id?: unknown } | undefined
    if (grantKnack && typeof grantKnack.id === 'string') {
      addProducer(`knack:${grantKnack.id}`, { label, conditions })
    }
    const contract = record.acceptContract as { contract?: unknown } | undefined
    if (contract && typeof contract.contract === 'string') {
      addProducer(`contract:${contract.contract}`, { label, conditions })
    }
    const obligation = record.openObligation as { id?: unknown } | undefined
    if (obligation && typeof obligation.id === 'string') {
      addProducer(`obligation:${obligation.id}`, { label, conditions })
    }
  }
}

const index = await loadContent()
for (const dialogue of index.dialogues.values()) {
  for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
    for (const choice of node.choices) {
      effectsOf(choice.effects, `${dialogue.id}:${nodeId}:${choice.id ?? '?'}`, choice.conditions)
    }
  }
}
for (const event of index.events.values()) {
  effectsOf(event.effects, `event:${event.id}`, event.conditions)
}
// A contract's acceptance grants its pass, objects and flags; the reach tool must read
// that producer or a pass the contract really grants reads as dead.
for (const contract of index.contracts.values()) {
  effectsOf(contract.onAccept, `contract:${contract.id}:accept`, undefined)
}

const files = (await readdir(SCENARIO_ROOT)).filter((file) => file.endsWith('.json'))
const visited = new Set<string>()
const taken = new Set<string>()
for (const file of files) {
  const scenario = JSON.parse(await readFile(`${SCENARIO_ROOT}/${file}`, 'utf8')) as Parameters<
    typeof runScenario
  >[0]
  for (const command of scenario.commands) {
    if ('type' in command && command.type === 'chooseChoice') {
      taken.add(`${command.dialogue ?? ''}:${command.node ?? ''}:${command.choiceId}`)
    }
  }
  for (const step of runScenario(scenario, index).steps) {
    for (const event of step.events) {
      if (event.type === 'DialoguePresented') visited.add(`${event.dialogue}:${event.node}`)
    }
  }
}

type Reason = string | null

function producer(key: string, seen: Set<string>, forbidden: Set<string>): Reason {
  if (forbidden.has(key)) return `${key} is required and forbidden together`
  const list = producers.get(key)
  if (!list || list.length === 0) return `${key} has no authored producer`
  let last: Reason = null
  for (const entry of list) {
    if (seen.has(entry.label)) continue
    const next = new Set(seen)
    next.add(entry.label)
    const why = missing(entry.conditions, next, forbidden)
    if (!why) return null
    last = why
  }
  return last ?? `${key} is only produced by a cycle`
}

function missing(
  condition: unknown,
  seen: Set<string> = new Set(),
  forbidden: Set<string> = new Set(),
): Reason {
  if (!condition || typeof condition !== 'object') return null
  const atom = condition as Record<string, unknown>
  if (Array.isArray(atom.all)) {
    for (const part of atom.all) {
      const why = missing(part, seen, forbidden)
      if (why) return why
    }
    return null
  }
  if (Array.isArray(atom.any)) {
    const reasons = atom.any.map((part) => missing(part, new Set(seen), forbidden))
    return reasons.some((why) => why === null) ? null : reasons.join(' / ')
  }
  if ('not' in atom) return null
  if (typeof atom.flag === 'string') return producer(`flag:${atom.flag}`, seen, forbidden)
  if (typeof atom.promiseOpen === 'string')
    return producer(`promise:${atom.promiseOpen}`, seen, forbidden)
  if (typeof atom.hasPass === 'string') return producer(`pass:${atom.hasPass}`, seen, forbidden)
  if (typeof atom.hasJournalEntry === 'string')
    return producer(`journal:${atom.hasJournalEntry}`, seen, forbidden)
  if (typeof atom.hasKnack === 'string') return producer(`knack:${atom.hasKnack}`, seen, forbidden)
  if (typeof atom.contractStatus === 'object' && atom.contractStatus) {
    const status = (atom.contractStatus as { status?: string }).status
    const id = (atom.contractStatus as { contract: string }).contract
    if (!index.contracts.has(id)) return `contract ${id} absent`
    return status === 'open' ? producer(`contract:${id}`, seen, forbidden) : null
  }
  if (typeof atom.itemAtLeast === 'object' && atom.itemAtLeast) {
    const id = (atom.itemAtLeast as { item: string }).item
    return index.goods.has(id) || index.objects.has(id) ? null : `item ${id} absent`
  }
  if (typeof atom.holdsObject === 'string')
    return index.objects.has(atom.holdsObject) ? null : `object ${atom.holdsObject} absent`
  if (typeof atom.languageAtLeast === 'object' && atom.languageAtLeast) {
    const id = (atom.languageAtLeast as { language: string }).language
    return index.languages.has(id) ? null : `language ${id} absent`
  }
  if (typeof atom.characterAlive === 'string')
    return index.characters.has(atom.characterAlive)
      ? null
      : `character ${atom.characterAlive} absent`
  if (typeof atom.characterAt === 'object' && atom.characterAt) {
    const id = (atom.characterAt as { character: string }).character
    return index.characters.has(id) ? null : `character ${id} absent`
  }
  if (typeof atom.routeOpen === 'string')
    return index.routes.has(atom.routeOpen) ? null : `route ${atom.routeOpen} absent`
  if (typeof atom.knowsFact === 'string')
    return index.facts.has(atom.knowsFact) || index.rumors.has(atom.knowsFact)
      ? null
      : `fact ${atom.knowsFact} absent`
  if (typeof atom.factionStanding === 'object' && atom.factionStanding) {
    const id = (atom.factionStanding as { faction: string }).faction
    return index.factions.has(id) ? null : `faction ${id} absent`
  }
  if (typeof atom.knownAs === 'object' && atom.knownAs) {
    const id = (atom.knownAs as { region: string }).region
    return index.regions.has(id) ? null : `region ${id} absent`
  }
  if (typeof atom.season === 'string')
    return index.seasons.has(atom.season) ? null : `season ${atom.season} absent`
  if (typeof atom.regionPhase === 'object' && atom.regionPhase) {
    const id = (atom.regionPhase as { phase: string }).phase
    return index.phases.has(id) ? null : `phase ${id} absent`
  }
  if (typeof atom.workKnown === 'string')
    return index.works.has(atom.workKnown) ? null : `work ${atom.workKnown} absent`
  if (typeof atom.cultureKnown === 'string')
    return index.cultures.has(atom.cultureKnown) ? null : `culture ${atom.cultureKnown} absent`
  if (typeof atom.obligationOpen === 'object' && atom.obligationOpen) {
    const id = (atom.obligationOpen as { id?: string }).id
    return id ? producer(`obligation:${id}`, seen, forbidden) : null
  }
  return null
}

function forbiddenKeys(condition: unknown, out: Set<string> = new Set()): Set<string> {
  if (!condition || typeof condition !== 'object') return out
  const atom = condition as Record<string, unknown>
  if (Array.isArray(atom.all)) {
    for (const part of atom.all) forbiddenKeys(part, out)
    return out
  }
  if ('not' in atom) {
    const inner = atom.not as Record<string, unknown> | undefined
    if (inner) {
      if (typeof inner.flag === 'string') out.add(`flag:${inner.flag}`)
      if (typeof inner.promiseOpen === 'string') out.add(`promise:${inner.promiseOpen}`)
      if (typeof inner.hasPass === 'string') out.add(`pass:${inner.hasPass}`)
      if (typeof inner.hasJournalEntry === 'string') out.add(`journal:${inner.hasJournalEntry}`)
      if (typeof inner.hasKnack === 'string') out.add(`knack:${inner.hasKnack}`)
    }
  }
  return out
}

const rows: {
  id: string
  raw: number
  reachable: number
  dead: string[]
  choices: string[]
}[] = []
for (const dialogue of index.dialogues.values()) {
  // The same opening rule the registry uses, so a variant node a player can meet is not
  // reported as dead content.
  const nodeReachable = new Set<string>()
  const stack = dialogueOpenings(dialogue, index.events.values())
  while (stack.length > 0) {
    const nodeId = stack.pop()
    if (!nodeId || nodeReachable.has(nodeId)) continue
    const node = dialogue.nodes[nodeId]
    if (!node) continue
    nodeReachable.add(nodeId)
    for (const choice of node.choices) if (choice.next) stack.push(choice.next)
  }
  let raw = 0
  let reachable = 0
  const dead: string[] = []
  const choices: string[] = []
  for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
    for (const choice of node.choices) {
      if (!choice.id || taken.has(`${dialogue.id}:${nodeId}:${choice.id}`)) continue
      raw += 1
      if (!nodeReachable.has(nodeId)) {
        dead.push(`${nodeId}/${choice.id}: node unreachable`)
        choices.push(`UNREACHABLE ${nodeId}/${choice.id}: node unreachable`)
        continue
      }
      const why = missing(choice.conditions, new Set(), forbiddenKeys(choice.conditions))
      if (why) {
        dead.push(`${nodeId}/${choice.id}: ${why}`)
        choices.push(`UNREACHABLE ${nodeId}/${choice.id}: ${why}`)
      } else {
        reachable += 1
        choices.push(`reachable   ${nodeId}/${choice.id}`)
      }
    }
  }
  if (raw) rows.push({ id: dialogue.id, raw, reachable, dead, choices })
}
rows.sort((a, b) => b.reachable - a.reachable || b.raw - a.raw)
const list = process.argv.includes('--list')
for (const row of rows) {
  console.log(
    `${String(row.reachable).padStart(3)} reachable / ${String(row.raw).padStart(3)} raw  ${row.id}`,
  )
  for (const line of row.dead) console.log(`      DEAD ${line}`)
  if (list) for (const line of row.choices) console.log(`      ${line}`)
}
console.log(
  `TOTAL ${rows.reduce((n, r) => n + r.reachable, 0)} reachable / ${rows.reduce((n, r) => n + r.raw, 0)} raw`,
)
