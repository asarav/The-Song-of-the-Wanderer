/**
 * Story audit.
 *
 * Act I is authored around stakes, people and a world the player can learn. This gate
 * fails the shapes that fake it: template echoes and placeholder prose, the same long
 * beat pasted into two scenes, a journal, codex or contract nobody can reach, a
 * dialogue node the graph never enters, a scene that runs past the authored budget, and
 * an Act I place with no person, arc, errand, rumor, codex or ambient life.
 *
 * It reads the authored packs directly. `prose:lint` owns sentence rules; this owns the
 * content's reach and its stakes.
 *
 * Usage: `pnpm story:audit [--json]`
 */

import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKS = 'src/content/packs'
const ACT_ONE = ['dest.ugarit', 'dest.cyprus', 'dest.emar'] as const
const SCENE_WORD_BUDGET = 1200
const CODEX_WORD_BUDGET = 400
const CAST_BUDGET = 12
const CHOICE_BUDGET = 7
const CHOICE_LABEL_BUDGET = 80

export interface StoryDoc {
  path: string
  doc: Record<string, unknown> & { id?: string }
}

export interface StoryReport {
  problems: string[]
  counts: {
    places: number
    arcs: number
    contracts: number
    dialogues: number
    codex: number
    journal: number
    rumors: number
  }
}

/** Fields a player reads. Provenance notes, ids and flags are not prose. */
const TEXT_KEYS = new Set([
  'text',
  'title',
  'intro',
  'description',
  'premise',
  'stakes',
  'summary',
  'outcome',
  'unavailableNote',
  'name',
])

const FILLER: Array<[RegExp, string]> = [
  [/\{\{|\}\}|\$\{|%[sd]\b|\[insert|<insert/i, 'a template marker'],
  [/\bTODO\b|\bTBD\b|\bFIXME\b|\bplaceholder\b|\blorem ipsum\b/i, 'a placeholder word'],
  [/^You answer: /m, 'the echo of a choice label ("You answer: ...")'],
  [/The choice is made, and it will be remembered/i, 'a stock outcome tail'],
  [/The choice is plain/i, 'a stock scene opener'],
  [/\bIt costs you \d+ shekels?\b/i, 'a stock cost line'],
  [/\b\d+ shekels? change hands\b/i, 'a stock cost line'],
  [/\bsteward, envoy, household or clerk\b/i, 'a composite role standing in for one person'],
  [/\bthe traveller\b/i, 'wrong-person narration'],
  [/It goes into the journal\./i, 'a stock outcome tail'],
  [/What follows will find you in/i, 'a scheduler line leaked into prose'],
  [/Those who count such things will remember/i, 'a stock outcome tail'],
  [
    /\bthe player\b|\bthe slice\b|\bthis game\b|\bthe build\b/i,
    'talk about the build, not the world',
  ],
]

const BRITISH =
  /\b(harbour|colour|favour|honour|neighbour|centre|theatre|defence|offence|practise|travelled|travelling|traveller|travellers|realise|recognise|organise|apologise|grey|programme|cheque|draught|plough|smoulder|storey|licence)\b/i

const folderOf = (path: string): string => path.replace(/\\/g, '/').split('/').slice(-2)[0] ?? ''
const words = (text: string): number => text.split(/\s+/).filter(Boolean).length
const idOf = (doc: StoryDoc): string => String(doc.doc.id ?? doc.path)

function stringsIn(node: unknown, path = ''): Array<{ path: string; value: string }> {
  if (typeof node === 'string') return []
  if (Array.isArray(node)) {
    return node.flatMap((entry, index) => stringsIn(entry, `${path}[${index}]`))
  }
  if (!node || typeof node !== 'object') return []
  const out: Array<{ path: string; value: string }> = []
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (key === 'provenance') continue
    if (typeof value === 'string' && TEXT_KEYS.has(key)) out.push({ path: `${path}.${key}`, value })
    else if (typeof value === 'object' && value !== null)
      out.push(...stringsIn(value, `${path}.${key}`))
  }
  return out
}

function forFolder(docs: StoryDoc[], folder: string): StoryDoc[] {
  return docs.filter((doc) => folderOf(doc.path) === folder)
}

function byId(docs: StoryDoc[]): Map<string, StoryDoc> {
  return new Map(docs.map((doc) => [idOf(doc), doc]))
}

/** Template echoes, placeholders, build talk and the wrong spelling of harbor. */
export function fillerProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  for (const entry of docs) {
    for (const text of stringsIn(entry.doc)) {
      for (const [pattern, label] of FILLER) {
        if (pattern.test(text.value)) {
          const found = text.value.match(pattern)?.[0] ?? ''
          problems.push(`${idOf(entry)}${text.path}: ${label} (${JSON.stringify(found)})`)
        }
      }
      const british = text.value.match(BRITISH)?.[0]
      if (british) {
        problems.push(
          `${idOf(entry)}${text.path}: British spelling "${british}" in player-facing copy`,
        )
      }
    }
  }
  return problems
}

/** The same long beat pasted into two entities. */
export function duplicateProblems(docs: StoryDoc[]): string[] {
  const seen = new Map<string, Set<string>>()
  for (const entry of docs) {
    for (const text of stringsIn(entry.doc)) {
      // An arc's stakes and ending summary may quote the scene they belong to; the
      // duplicate rule is for prose reused as a second scene.
      if (text.path.includes('.stakes') || text.path.includes('.premise')) continue
      const normalized = text.value.replace(/\s+/g, ' ').trim()
      if (normalized.length < 80) continue
      const holders = seen.get(normalized) ?? new Set<string>()
      holders.add(idOf(entry))
      seen.set(normalized, holders)
    }
  }
  return [...seen.entries()]
    .filter(([, holders]) => holders.size > 1)
    .map(
      ([text, holders]) =>
        `duplicate prose in ${[...holders].sort().join(' and ')}: ${text.slice(0, 72)}…`,
    )
}

interface DialogueDoc extends StoryDoc {
  doc: {
    id: string
    start: string
    nodes: Record<
      string,
      {
        choices?: Array<{ id?: string; text?: string; next?: string | null }>
        nextDialogue?: string
        ending?: boolean
      }
    >
    entries?: Array<{ node: string }>
    counsel?: { node?: string }
  }
}

/** Every node can be entered; every arrow points at a node that exists. */
export function dialogueProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const dialogues = forFolder(docs, 'dialogues') as DialogueDoc[]
  const known = byId(dialogues)
  const external = new Map<string, Set<string>>()
  for (const event of forFolder(docs, 'events')) {
    const scene = event.doc.scene
    const node = event.doc.sceneNode
    if (typeof scene === 'string' && typeof node === 'string') {
      const set = external.get(scene) ?? new Set<string>()
      set.add(node)
      external.set(scene, set)
    }
  }

  for (const dialogue of dialogues) {
    const id = dialogue.doc.id
    const nodes = dialogue.doc.nodes ?? {}
    if (!nodes[dialogue.doc.start])
      problems.push(`${id}: start node "${dialogue.doc.start}" does not exist`)
    for (const [nodeId, node] of Object.entries(nodes)) {
      for (const choice of node.choices ?? []) {
        if (choice.next && !nodes[choice.next]) {
          problems.push(
            `${id}:${nodeId}: choice "${choice.id ?? choice.text}" points at missing node "${choice.next}"`,
          )
        }
      }
      if (node.nextDialogue && !known.has(node.nextDialogue)) {
        problems.push(`${id}:${nodeId}: nextDialogue "${node.nextDialogue}" does not exist`)
      }
      if ((node.choices ?? []).length === 0 && !node.nextDialogue && !node.ending) {
        problems.push(`${id}:${nodeId}: dead end with no ending, no choices and no next scene`)
      }
    }

    const roots = new Set<string>([dialogue.doc.start])
    // The engine adds the counsel option to the top of the conversation; its node is
    // entered by that option, not by an authored arrow.
    if (dialogue.doc.counsel?.node) roots.add(dialogue.doc.counsel.node)
    for (const entry of dialogue.doc.entries ?? []) {
      if (!nodes[entry.node]) problems.push(`${id}: entry names missing node "${entry.node}"`)
      else roots.add(entry.node)
    }
    for (const node of external.get(id) ?? []) {
      if (!nodes[node]) problems.push(`${id}: an event enters missing node "${node}"`)
      else roots.add(node)
    }

    const reached = new Set<string>()
    const queue = [...roots].filter((node) => nodes[node])
    while (queue.length > 0) {
      const nodeId = queue.pop() as string
      if (reached.has(nodeId)) continue
      reached.add(nodeId)
      for (const choice of nodes[nodeId]?.choices ?? []) {
        if (choice.next && nodes[choice.next] && !reached.has(choice.next)) queue.push(choice.next)
      }
    }
    for (const nodeId of Object.keys(nodes)) {
      if (!reached.has(nodeId))
        problems.push(`${id}:${nodeId}: no start, entry or choice reaches this node`)
    }
  }
  return problems
}

function journalSources(docs: StoryDoc[]): Map<string, Set<string>> {
  const refs = new Map<string, Set<string>>()
  const walk = (doc: StoryDoc, node: unknown, key?: string): void => {
    if (typeof node === 'string') {
      if (key === 'entry' || key === 'journal') {
        const set = refs.get(node) ?? new Set<string>()
        set.add(idOf(doc))
        refs.set(node, set)
      }
      return
    }
    if (Array.isArray(node)) {
      // A container key (`entities.journal`, a choice list) is not a reference held by
      // its items.
      for (const item of node) walk(doc, item, undefined)
      return
    }
    if (node && typeof node === 'object') {
      for (const [nextKey, value] of Object.entries(node as Record<string, unknown>)) {
        walk(doc, value, nextKey)
      }
    }
  }
  for (const doc of docs) walk(doc, doc.doc)
  return refs
}

function entryRefs(docs: StoryDoc[]): Set<string> {
  return new Set(journalSources(docs).keys())
}

/** A journal entry nobody writes is content the player can never read. */
export function journalProblems(docs: StoryDoc[]): string[] {
  const refs = entryRefs(docs)
  return forFolder(docs, 'journal')
    .map(idOf)
    .filter((id) => !refs.has(id))
    .map((id) => `${id}: no effect writes this entry, so the journal can never show it`)
}

/** A place or people codex is learned; its unlocking fact has to be taught somewhere. */
export function codexProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const facts = byId(forFolder(docs, 'facts'))
  const taught = new Set<string>()
  const walkEffects = (node: unknown, key?: string): void => {
    if (key === 'knowledge' && node && typeof node === 'object') {
      const fact = (node as { fact?: unknown }).fact
      if (typeof fact === 'string') taught.add(fact)
    }
    if (Array.isArray(node)) for (const item of node) walkEffects(item, key)
    else if (node && typeof node === 'object') {
      for (const [nextKey, value] of Object.entries(node as Record<string, unknown>))
        walkEffects(value, nextKey)
    }
  }
  for (const doc of docs) walkEffects(doc.doc)

  const factsIn = (condition: unknown): string[] => {
    if (!condition || typeof condition !== 'object') return []
    const out: string[] = []
    for (const [key, value] of Object.entries(condition as Record<string, unknown>)) {
      if (key === 'knowsFact' && typeof value === 'string') out.push(value)
      else if (Array.isArray(value)) for (const item of value) out.push(...factsIn(item))
      else if (value && typeof value === 'object') out.push(...factsIn(value))
    }
    return out
  }

  for (const entry of forFolder(docs, 'codex')) {
    const category = entry.doc.category
    const unlockedBy = entry.doc.unlockedBy
    if ((category === 'place' || category === 'people') && !unlockedBy) {
      problems.push(
        `${idOf(entry)}: a ${String(category)} entry is shown before the player learns it`,
      )
      continue
    }
    for (const fact of factsIn(unlockedBy)) {
      if (!facts.has(fact)) problems.push(`${idOf(entry)}: unlocks on missing fact "${fact}"`)
      else if (!taught.has(fact))
        problems.push(`${idOf(entry)}: unlocks on "${fact}", which no scene teaches`)
    }
  }
  return problems
}

/** A rumor needs a real fact, real listeners and real hops. */
export function rumorProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const facts = byId(forFolder(docs, 'facts'))
  const destinations = byId(forFolder(docs, 'destinations'))
  for (const rumor of forFolder(docs, 'rumors')) {
    const about = rumor.doc.about
    if (typeof about === 'string' && rumor.doc.aboutKind === 'fact' && !facts.has(about)) {
      problems.push(`${idOf(rumor)}: is about missing fact "${about}"`)
    }
    for (const hop of (rumor.doc.hops as Array<{ destination?: string }> | undefined) ?? []) {
      if (hop.destination && !destinations.has(hop.destination)) {
        problems.push(`${idOf(rumor)}: hops through missing destination "${hop.destination}"`)
      }
    }
    const variants = (rumor.doc.variants as Array<{ text?: string }> | undefined) ?? []
    if (variants.length === 0) problems.push(`${idOf(rumor)}: has no variants to tell`)
  }
  return problems
}

/** An arc names a living owner, real scenes, real endings and a stake. */
export function arcProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const characters = byId(forFolder(docs, 'characters'))
  const dialogues = byId(forFolder(docs, 'dialogues'))
  for (const arc of forFolder(docs, 'arcs')) {
    const owner = arc.doc.owner
    if (typeof owner !== 'string' || !characters.has(owner)) {
      problems.push(`${idOf(arc)}: owner "${String(owner)}" is not a character`)
    }
    const stakes = String(arc.doc.stakes ?? '')
    if (words(stakes) < 6) problems.push(`${idOf(arc)}: stakes are too thin to carry a scene`)
    const beats = (arc.doc.beats as Array<{ id?: string; scene?: string }> | undefined) ?? []
    const beatIds = new Set(beats.map((beat) => beat.id))
    for (const beat of beats) {
      if (typeof beat.scene === 'string' && !dialogues.has(beat.scene)) {
        problems.push(`${idOf(arc)}:${String(beat.id)}: scene "${beat.scene}" does not exist`)
      }
    }
    for (const ending of [
      ...((arc.doc.resolutionStates as Array<{ beat?: string }> | undefined) ?? []),
      ...((arc.doc.failureStates as Array<{ beat?: string }> | undefined) ?? []),
    ]) {
      if (typeof ending.beat === 'string' && !beatIds.has(ending.beat)) {
        problems.push(`${idOf(arc)}: an ending names missing beat "${ending.beat}"`)
      }
    }
  }
  return problems
}

/** Every promise the content opens has an authored way to settle or break it. */
export function promiseProblems(docs: StoryDoc[]): string[] {
  const made = new Map<string, string>()
  const settled = new Set<string>()
  const walk = (doc: StoryDoc, node: unknown, key?: string): void => {
    if (Array.isArray(node)) {
      for (const item of node) walk(doc, item, key)
      return
    }
    if (!node || typeof node !== 'object') return
    const record = node as Record<string, unknown>
    if (key === 'promise' && typeof record.id === 'string') made.set(record.id, idOf(doc))
    if (key === 'settlePromise' && typeof record.id === 'string') settled.add(record.id)
    for (const [nextKey, value] of Object.entries(record)) walk(doc, value, nextKey)
  }
  for (const doc of docs) walk(doc, doc.doc)

  return [...made.entries()]
    .filter(([id]) => !settled.has(id))
    .map(([id, holder]) => `${holder}: promise "${id}" has no authored settlement or break`)
}

/**
 * An arc scene is staged at its owner's home. Its art must belong to that place, not to
 * the previous port the scene was copied from.
 */
export function artOwnershipProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const characters = byId(forFolder(docs, 'characters'))
  const artIds = (node: unknown, key?: string): string[] => {
    if (typeof node === 'string') return key === 'art' || key === 'beatArt' ? [node] : []
    if (Array.isArray(node)) {
      return node.flatMap((entry) =>
        typeof entry === 'string' && key === 'beatArt' ? [entry] : artIds(entry, key),
      )
    }
    if (!node || typeof node !== 'object') return []
    return Object.entries(node as Record<string, unknown>).flatMap(([nextKey, value]) =>
      artIds(value, nextKey),
    )
  }

  for (const dialogue of forFolder(docs, 'dialogues')) {
    if (!idOf(dialogue).includes('.arc')) continue
    const speaker = dialogue.doc.speaker
    if (typeof speaker !== 'string') continue
    const home = characters.get(speaker)?.doc.home
    if (typeof home !== 'string' || !home.startsWith('dest.')) continue
    const place = home.slice('dest.'.length)
    for (const art of artIds(dialogue.doc)) {
      if (!art.startsWith(`art.${place}.`) && !art.startsWith('art.good.')) {
        problems.push(
          `${idOf(dialogue)}: art "${art}" is not owned by ${home} (expected art.${place}...)`,
        )
      }
    }
  }
  return problems
}

/** A contract names real parties and goods, and Act I ones are offered and completable. */
export function contractProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const characters = byId(forFolder(docs, 'characters'))
  const factions = byId(forFolder(docs, 'factions'))
  const goods = byId(forFolder(docs, 'goods'))
  const destinations = byId(forFolder(docs, 'destinations'))
  const offered = new Set<string>()
  const completed = new Set<string>()
  const walk = (node: unknown, key?: string): void => {
    if (typeof node === 'string') {
      if (key === 'contract') offered.add(node)
      return
    }
    if (Array.isArray(node)) for (const item of node) walk(item, key)
    else if (node && typeof node === 'object') {
      const record = node as Record<string, unknown>
      if (key === 'completeContract' && typeof record.contract === 'string') {
        completed.add(record.contract)
      }
      for (const [nextKey, value] of Object.entries(record)) walk(value, nextKey)
    }
  }
  for (const doc of docs) walk(doc.doc)

  for (const contract of forFolder(docs, 'contracts')) {
    const issuer = contract.doc.issuer as { kind?: string; id?: string } | undefined
    if (
      !issuer?.id ||
      (issuer.kind === 'character' ? !characters.has(issuer.id) : !factions.has(issuer.id))
    ) {
      problems.push(`${idOf(contract)}: issuer "${String(issuer?.id)}" does not exist`)
    }
    if (words(String(contract.doc.summary ?? '')) < 6) {
      problems.push(`${idOf(contract)}: the summary does not say what the errand costs or returns`)
    }
    const goal = (contract.doc.goal ?? {}) as Record<string, unknown>
    for (const item of (goal.goods as Array<{ item?: string }> | undefined) ?? []) {
      if (item.item && !goods.has(item.item))
        problems.push(`${idOf(contract)}: goal names missing good "${item.item}"`)
    }
    if (typeof goal.destination === 'string' && !destinations.has(goal.destination)) {
      problems.push(`${idOf(contract)}: goal names missing destination "${goal.destination}"`)
    }
    for (const key of ['recipient', 'buyer', 'character']) {
      const who = goal[key]
      if (typeof who === 'string' && !characters.has(who)) {
        problems.push(`${idOf(contract)}: goal names missing character "${who}"`)
      }
    }
    const actOne =
      idOf(contract).startsWith('contract.ugarit') ||
      idOf(contract).startsWith('contract.cyprus') ||
      idOf(contract).startsWith('contract.emar')
    if (actOne && !offered.has(idOf(contract))) {
      problems.push(`${idOf(contract)}: no scene offers this Act I errand`)
    }
    if (actOne && !completed.has(idOf(contract))) {
      problems.push(`${idOf(contract)}: no scene lets the player complete this Act I errand`)
    }
  }
  return problems
}

/** Every Act I person has a want with a stake, a limit, and a scene. */
export function castProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const destinations = byId(forFolder(docs, 'destinations'))
  const dialogues = byId(forFolder(docs, 'dialogues'))
  const characters = byId(forFolder(docs, 'characters'))
  const cast = new Set<string>()
  for (const place of ACT_ONE) {
    for (const id of (destinations.get(place)?.doc.cast as string[] | undefined) ?? []) cast.add(id)
  }
  for (const id of cast) {
    const character = characters.get(id)
    if (!character) {
      problems.push(`${id}: is cast in Act I but does not exist`)
      continue
    }
    const dialogue = character.doc.dialogue
    if (typeof dialogue === 'string' && !dialogues.has(dialogue)) {
      problems.push(`${id}: dialogue "${dialogue}" does not exist`)
    }
    const wants =
      (character.doc.wants as Array<{ text?: string; stake?: string }> | undefined) ?? []
    if (wants.length === 0) problems.push(`${id}: has no want to play`)
    else if (wants.length < 2)
      problems.push(`${id}: has only one want; a person needs two ways to be moved`)
    for (const want of wants) {
      if (words(String(want.stake ?? '')) < 2) {
        problems.push(`${id}: want "${String(want.text)}" has no stake`)
      }
    }
    if (((character.doc.fears as string[] | undefined) ?? []).length === 0) {
      problems.push(`${id}: has no limit (fear) to press against`)
    }
    for (const appearance of (character.doc.appearances as string[] | undefined) ?? []) {
      if (!dialogues.has(appearance))
        problems.push(`${id}: appearance "${appearance}" does not exist`)
    }
  }
  return problems
}

/** The authored budget from CONTENT §4: scene words, codex words, cast and choices. */
export function budgetProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  for (const destination of forFolder(docs, 'destinations')) {
    const scene = [
      String(destination.doc.intro ?? ''),
      String((destination.doc.night as { text?: string } | undefined)?.text ?? ''),
      ...((destination.doc.places as Array<{ description?: string }> | undefined) ?? []).map(
        (place) => String(place.description ?? ''),
      ),
    ].join(' ')
    const count = words(scene)
    if (count > SCENE_WORD_BUDGET) {
      problems.push(
        `${idOf(destination)}: ${count} scene words is over the ${SCENE_WORD_BUDGET}-word budget`,
      )
    }
    const cast = (destination.doc.cast as string[] | undefined) ?? []
    if (cast.length > CAST_BUDGET) {
      problems.push(
        `${idOf(destination)}: ${cast.length} named people is over the ${CAST_BUDGET}-person budget`,
      )
    }
  }
  for (const codex of forFolder(docs, 'codex')) {
    const count = words(String(codex.doc.text ?? ''))
    if (count > CODEX_WORD_BUDGET) {
      problems.push(
        `${idOf(codex)}: ${count} codex words is over the ${CODEX_WORD_BUDGET}-word budget`,
      )
    }
  }
  for (const dialogue of forFolder(docs, 'dialogues')) {
    for (const [nodeId, node] of Object.entries(
      (dialogue.doc.nodes as Record<string, { choices?: Array<{ text?: string }> }> | undefined) ??
        {},
    )) {
      const choices = node.choices ?? []
      if (choices.length > CHOICE_BUDGET) {
        problems.push(
          `${idOf(dialogue)}:${nodeId}: ${choices.length} choices is over the ${CHOICE_BUDGET}-choice budget`,
        )
      }
      for (const choice of choices) {
        const label = String(choice.text ?? '')
        if (label.length > CHOICE_LABEL_BUDGET) {
          problems.push(
            `${idOf(dialogue)}:${nodeId}: a ${label.length}-character choice label is over the ${CHOICE_LABEL_BUDGET}-character budget`,
          )
        }
      }
    }
  }
  return problems
}

/** Every Act I place has people, an arc, an errand, a rumor, a codex and ambient life. */
export function coverageProblems(docs: StoryDoc[]): string[] {
  const problems: string[] = []
  const destinations = byId(forFolder(docs, 'destinations'))
  const characters = byId(forFolder(docs, 'characters'))
  const arcs = forFolder(docs, 'arcs')
  const contracts = forFolder(docs, 'contracts')
  const journals = forFolder(docs, 'journal')
  const codex = byId(forFolder(docs, 'codex'))
  const rumors = forFolder(docs, 'rumors')
  const ambient = forFolder(docs, 'ambient')
  const events = forFolder(docs, 'events')
  const facts = byId(forFolder(docs, 'facts'))
  const sources = journalSources(docs)

  for (const place of ACT_ONE) {
    const key = place.split('.')[1] ?? ''
    const destination = destinations.get(place)
    if (!destination) {
      problems.push(`${place}: Act I destination does not exist`)
      continue
    }
    const cast = (destination.doc.cast as string[] | undefined) ?? []
    if (cast.length < 3) problems.push(`${place}: fewer than three people to carry a place`)

    if (!arcs.some((arc) => cast.includes(String(arc.doc.owner)))) {
      problems.push(`${place}: no arc is carried by anyone here`)
    }
    if (
      !contracts.some((contract) => {
        const issuer = contract.doc.issuer as { id?: string } | undefined
        return typeof issuer?.id === 'string' && cast.includes(issuer.id)
      })
    ) {
      problems.push(`${place}: no errand is issued by anyone here`)
    }

    const localJournals = journals.filter((journal) =>
      [...(sources.get(idOf(journal)) ?? [])].some(
        (source) => source.startsWith(`dlg.${key}.`) || source.startsWith(`evt.${key}.`),
      ),
    )
    if (localJournals.length === 0) problems.push(`${place}: no journal entry is written here`)

    if (!codex.has(`codex.${key}`)) problems.push(`${place}: has no place codex entry`)

    const tellable = rumors.some((rumor) => {
      const about = String(rumor.doc.about ?? '')
      const fact = facts.get(about)
      const subject = String(fact?.doc.subject ?? '')
      const hops = ((rumor.doc.hops as Array<{ destination?: string }> | undefined) ?? []).map(
        (hop) => hop.destination,
      )
      return subject === place || hops.includes(place)
    })
    if (!tellable) problems.push(`${place}: no rumor reaches this place`)

    const cultures = new Set((destination.doc.cultures as string[] | undefined) ?? [])
    const localAmbient = ambient.filter((entry) => {
      const scope = (entry.doc.scope as { destinations?: string[] } | undefined)?.destinations ?? []
      const entryCultures = (entry.doc.cultures as string[] | undefined) ?? []
      return scope.includes(place) || entryCultures.some((culture) => cultures.has(culture))
    })
    if (localAmbient.length < 2) problems.push(`${place}: fewer than two ambient observations`)

    const localEvents = events.filter((event) =>
      ((event.doc.scope as { destinations?: string[] } | undefined)?.destinations ?? []).includes(
        place,
      ),
    )
    if (localEvents.length === 0) problems.push(`${place}: no event happens here`)
  }

  const dialogueDocs = forFolder(docs, 'dialogues')
  const opening = byId(dialogueDocs).get('dlg.slice.opening')
  if (!opening) problems.push('the opening dialogue does not exist')
  else {
    const nodes = (opening.doc.nodes as Record<string, { choices?: unknown[] }> | undefined) ?? {}
    const start = nodes[String(opening.doc.start)]
    if (!start || (start.choices ?? []).length < 2)
      problems.push('the opening offers fewer than two ways in')
    // The opening sequence now carries its aim entry in the arrival dialogue after the gate;
    // the first scene sets the aim choice and the ledger records it there.
    const arrival = byId(dialogueDocs).get('dlg.ugarit.arrival')
    const openingText = `${JSON.stringify(opening.doc)}${arrival ? JSON.stringify(arrival.doc) : ''}`
    if (!/journal\.[a-z0-9.-]+/.test(openingText))
      problems.push('the opening writes no journal entry')
  }
  const openingNotes = journals.filter((journal) => idOf(journal).startsWith('journal.slice.aim'))
  if (openingNotes.length === 0) problems.push('the opening has no aim to record')
  void characters

  return problems
}

export function auditStory(docs: StoryDoc[]): StoryReport {
  const problems = [
    ...fillerProblems(docs),
    ...duplicateProblems(docs),
    ...dialogueProblems(docs),
    ...promiseProblems(docs),
    ...artOwnershipProblems(docs),
    ...journalProblems(docs),
    ...codexProblems(docs),
    ...rumorProblems(docs),
    ...arcProblems(docs),
    ...contractProblems(docs),
    ...castProblems(docs),
    ...budgetProblems(docs),
    ...coverageProblems(docs),
  ]
  return {
    problems,
    counts: {
      places: ACT_ONE.length,
      arcs: forFolder(docs, 'arcs').length,
      contracts: forFolder(docs, 'contracts').length,
      dialogues: forFolder(docs, 'dialogues').length,
      codex: forFolder(docs, 'codex').length,
      journal: forFolder(docs, 'journal').length,
      rumors: forFolder(docs, 'rumors').length,
    },
  }
}

async function walk(directory: string): Promise<string[]> {
  const out: string[] = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(path)))
    else if (entry.name.endsWith('.json')) out.push(path.replace(/\\/g, '/'))
  }
  return out
}

export async function loadStoryDocs(): Promise<StoryDoc[]> {
  const docs: StoryDoc[] = []
  for (const path of await walk(PACKS)) {
    docs.push({ path, doc: JSON.parse(await readFile(path, 'utf8')) as StoryDoc['doc'] })
  }
  return docs
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const report = auditStory(await loadStoryDocs())
  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
  } else {
    for (const problem of report.problems) process.stdout.write(`story:audit ${problem}\n`)
    const { places, arcs, contracts, dialogues, codex, journal, rumors } = report.counts
    process.stdout.write(
      `story:audit - ${places} places, ${arcs} arcs, ${contracts} contracts, ${dialogues} dialogues, ${codex} codex, ${journal} journal, ${rumors} rumors, ${report.problems.length} problems\n`,
    )
  }
  if (report.problems.length > 0) process.exitCode = 1
}

const invoked = process.argv[1] ? resolve(process.argv[1]) : ''
if (invoked === fileURLToPath(import.meta.url)) {
  await main()
}
