/**
 * Model check.
 *
 * Enforces the character/scene model the prose depends on: wants that reach a scene, a
 * dramatic contract on every recurring graph, stable choice ids, at least one answer that
 * does more than ask a question, callbacks that resolve, ties that agree, and no dead
 * nodes. This is the gate that makes "surface-level" a structural failure.
 *
 * Usage: `pnpm model:check [--json]`
 */

import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { splitBeats } from '../src/engine/text/beats'
import { flagUses } from './lib/flags'
import { loadContent } from './simulate'

export interface ModelIssue {
  level: 'error' | 'warning'
  entity: string
  message: string
  /** Source file from the content index, when the entity has one. */
  source?: string | undefined
}

export interface TerminalFlag {
  flag: string
  reason: string
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function effectList(effects: unknown): Record<string, unknown>[] {
  return Array.isArray(effects) ? effects.filter(isObject) : []
}

function conditionFlags(condition: unknown, out: Set<string>): void {
  if (!isObject(condition)) return
  if (typeof condition.flag === 'string') out.add(condition.flag)
  for (const key of ['all', 'any']) {
    const list = condition[key]
    if (Array.isArray(list)) for (const entry of list) conditionFlags(entry, out)
  }
  if (condition.not) conditionFlags(condition.not, out)
}

function sourceOf(index: ContentIndex, id: string): string | undefined {
  return index.byId?.get(id)?.path
}

/**
 * Is this condition impossible against the content we actually ship?
 *
 * This is deliberately conservative: it only rejects references nothing writes and
 * literal `flag` / `not flag` contradictions. Numeric or relational conditions may still
 * be unreachable in a particular save without being dead in content.
 */
function deadReason(
  condition: unknown,
  context: {
    flagsWritten: Set<string>
    journalsWritten: Set<string>
    index: ContentIndex
  },
): string | undefined {
  if (!isObject(condition)) return undefined

  if (typeof condition.flag === 'string' && !context.flagsWritten.has(condition.flag)) {
    return `flag "${condition.flag}" is never written`
  }
  if (typeof condition.hasJournalEntry === 'string') {
    const id = condition.hasJournalEntry
    if (!context.journalsWritten.has(id) && !context.index.journal.has(id)) {
      return `journal entry "${id}" is never written`
    }
  }
  if (isObject(condition.itemAtLeast) && typeof condition.itemAtLeast.item === 'string') {
    if (!context.index.goods.has(condition.itemAtLeast.item)) {
      return `item "${condition.itemAtLeast.item}" does not exist`
    }
  }
  if (typeof condition.routeOpen === 'string' && !context.index.routes.has(condition.routeOpen)) {
    return `route "${condition.routeOpen}" does not exist`
  }
  if (
    isObject(condition.factionStanding) &&
    typeof condition.factionStanding.faction === 'string'
  ) {
    if (!context.index.factions.has(condition.factionStanding.faction)) {
      return `faction "${condition.factionStanding.faction}" does not exist`
    }
  }
  if (
    isObject(condition.languageAtLeast) &&
    typeof condition.languageAtLeast.language === 'string'
  ) {
    if (!context.index.languages.has(condition.languageAtLeast.language)) {
      return `language "${condition.languageAtLeast.language}" does not exist`
    }
  }
  if (
    typeof condition.hasAffliction === 'string' &&
    !context.index.afflictions.has(condition.hasAffliction)
  ) {
    return `affliction "${condition.hasAffliction}" does not exist`
  }
  for (const key of ['characterAlive', 'characterAt', 'topicAsked', 'regardBand'] as const) {
    const value = condition[key]
    const character =
      typeof value === 'string' ? value : isObject(value) ? value.character : undefined
    if (typeof character === 'string' && !context.index.characters.has(character)) {
      return `character "${character}" does not exist`
    }
  }

  // `not X` is true whenever X is false, so an impossible inner atom makes the negation
  // possible, not dead. We cannot prove tautologies here.
  if ('not' in condition) return undefined

  if (Array.isArray(condition.any)) {
    if (condition.any.length === 0) return 'any [] can never be true'
    const reasons = condition.any.map((entry) => deadReason(entry, context))
    return reasons.every(Boolean) ? (reasons[0] ?? 'every branch is impossible') : undefined
  }

  if (Array.isArray(condition.all)) {
    for (const entry of condition.all) {
      const reason = deadReason(entry, context)
      if (reason) return reason
    }
    const positive = new Set<string>()
    const negative = new Set<string>()
    const collect = (entry: unknown): void => {
      if (!isObject(entry)) return
      if (typeof entry.flag === 'string') positive.add(entry.flag)
      if (isObject(entry.not) && typeof entry.not.flag === 'string') {
        negative.add(entry.not.flag)
      }
      if (Array.isArray(entry.all)) for (const child of entry.all) collect(child)
    }
    for (const entry of condition.all) collect(entry)
    const contradiction = [...positive].find((flag) => negative.has(flag))
    if (contradiction) {
      return `requires both flag "${contradiction}" and not flag "${contradiction}"`
    }
  }

  return undefined
}

/** The predicate. The CLI and the broken-fixture test both run this function. */
export function checkModel(index: ContentIndex, terminals: TerminalFlag[] = []): ModelIssue[] {
  const issues: ModelIssue[] = []

  const add = (
    level: ModelIssue['level'],
    entity: string,
    message: string,
    source?: string,
  ): void => {
    issues.push({ level, entity, message, source })
  }

  // Every fact a scene can answer must be produced somewhere.
  const flagsWritten = new Set<string>()
  const journalsWritten = new Set<string>()
  const deedsWritten = new Set<string>()
  const relationsWritten = new Set<string>()
  const factsWritten = new Set<string>()
  /** Every explicit promise the pack writes, and who it is owed to. */
  const promiseIds = new Set<string>()
  const promiseOwners = new Map<string, string>()

  const noteEffect = (effect: Record<string, unknown>): void => {
    if ('flag' in effect) {
      const value = effect.flag
      if (typeof value === 'string') flagsWritten.add(value)
      else if (isObject(value) && typeof value.name === 'string') flagsWritten.add(value.name)
    }
    if (isObject(effect.journal) && typeof effect.journal.entry === 'string') {
      journalsWritten.add(effect.journal.entry)
    }
    if (isObject(effect.deed) && typeof effect.deed.id === 'string') {
      deedsWritten.add(effect.deed.id)
    }
    if (isObject(effect.relationship) && typeof effect.relationship.character === 'string') {
      relationsWritten.add(effect.relationship.character)
    }
    if (isObject(effect.knowledge) && typeof effect.knowledge.fact === 'string') {
      factsWritten.add(effect.knowledge.fact)
    }
    if (isObject(effect.promise) && typeof effect.promise.id === 'string') {
      promiseIds.add(effect.promise.id)
      if (typeof effect.promise.character === 'string') {
        promiseOwners.set(effect.promise.id, effect.promise.character)
      }
    }
  }

  for (const dialogue of index.dialogues.values()) {
    for (const node of Object.values(dialogue.nodes)) {
      for (const choice of node.choices) {
        for (const effect of effectList(choice.effects)) {
          noteEffect(effect)
          if (
            isObject(effect.promise) &&
            !['player', 'character'].includes(String(effect.promise.owedBy))
          ) {
            add('error', dialogue.id, `promise "${String(effect.promise.id)}" has no valid owedBy`)
          }
        }
        if (choice.journal) journalsWritten.add(choice.journal)
      }
    }
  }
  for (const event of index.events.values()) {
    for (const effect of effectList(event.effects)) {
      noteEffect(effect)
      if (
        isObject(effect.promise) &&
        !['player', 'character'].includes(String(effect.promise.owedBy))
      ) {
        add('error', event.id, `promise "${String(effect.promise.id)}" has no valid owedBy`)
      }
    }
    if (event.journal) journalsWritten.add(event.journal)
  }

  // A repeat entry is the only place a one-shot marker can stop a scene from replaying.
  const entryFlags = new Set<string>()
  for (const dialogue of index.dialogues.values()) {
    for (const entry of dialogue.entries ?? []) conditionFlags(entry.when, entryFlags)
  }

  const resolvesCallback = (callback: string): boolean => {
    const [kind, ...rest] = callback.split(':')
    const id = rest.join(':')
    if (!id) return false
    if (kind === 'flag') return flagsWritten.has(id)
    if (kind === 'journal') return journalsWritten.has(id) || Boolean(index.journal.get(id))
    if (kind === 'deed') return deedsWritten.has(id)
    if (kind === 'relationship') return relationsWritten.has(id)
    if (kind === 'fact') return factsWritten.has(id)
    return false
  }

  const seenTies = new Set<string>()

  // Names a choice may not use before the traveller can know the person or the fact.
  const characterNames = new Map<string, string[]>()
  for (const character of index.characters.values()) {
    const words = character.name
      .split(/[^\p{L}'-]+/u)
      .map((word) => word.trim())
      .filter((word) => word.length >= 3)
    if (words.length > 0) characterNames.set(character.id, [...new Set(words)])
  }
  const factPhrases = [...(index.facts?.values() ?? [])]
    .map((fact) => ({
      id: fact.id,
      phrase: typeof fact.value === 'string' ? fact.value.trim() : '',
    }))
    .filter((fact) => fact.phrase.length >= 12)

  /**
   * Does a condition actually require the traveller to know this person or fact?
   *
   * `all` is true when any branch is about them, because a conjunction still
   * requires it. `any` only counts when every branch is about them, because an
   * unrelated branch would let the choice through without knowing them. A negated
   * condition is a real gate too: "Any word of Sibtu?" may be offered only while
   * she has not been met.
   */
  function relevantTo(condition: unknown, needles: string[]): boolean {
    if (!isObject(condition)) return false
    if (Array.isArray(condition.all)) {
      return condition.all.some((entry) => relevantTo(entry, needles))
    }
    if (Array.isArray(condition.any)) {
      return condition.any.length > 0 && condition.any.every((entry) => relevantTo(entry, needles))
    }
    if ('not' in condition) return relevantTo(condition.not, needles)
    const text = JSON.stringify(condition).toLowerCase()
    return needles.some((needle) => text.includes(needle.toLowerCase()))
  }

  const characterNeedles = new Map<string, string[]>()
  for (const [id, words] of characterNames) {
    characterNeedles.set(id, [id, ...words])
  }

  for (const character of index.characters.values()) {
    if (character.tier !== 'major' && character.tier !== 'recurring') continue

    const wants = character.wants ?? []
    if (wants.length === 0) {
      add('error', character.id, 'recurring character has no want')
    }
    for (const want of wants) {
      if (typeof want === 'string') {
        add(
          'error',
          character.id,
          `want "${want}" is a string; recurring wants need id, stake and scene`,
        )
        continue
      }
      if (!want.id || !want.stake || !want.scene) {
        add('error', character.id, `want "${want.text ?? '?'}" is missing id, stake or scene`)
        continue
      }
      if (!index.dialogues.has(want.scene)) {
        add('error', character.id, `want "${want.id}" names missing scene ${want.scene}`)
      }
    }

    if (!character.voice) {
      add('error', character.id, 'recurring character has no voice profile')
    } else if (!character.voice.sampleLines || character.voice.sampleLines.length !== 3) {
      add('error', character.id, 'voice profile needs exactly three sample lines')
    }

    for (const scene of character.appearances ?? []) {
      if (!index.dialogues.has(scene)) {
        add('error', character.id, `appearance names missing scene ${scene}`)
      }
    }

    const graphs = new Set<string>()
    if (character.dialogue) graphs.add(character.dialogue)
    for (const scene of Object.values(character.dialogueByDestination ?? {})) {
      graphs.add(scene)
    }
    for (const scene of character.appearances ?? []) graphs.add(scene)
    for (const want of wants) {
      if (typeof want !== 'string' && want.scene) graphs.add(want.scene)
    }
    for (const graph of index.dialogues.values()) {
      if (graph.speaker === character.id) graphs.add(graph.id)
    }
    if (graphs.size < 2) {
      add(
        'error',
        character.id,
        `recurring character has only ${graphs.size} dialogue graph; add a second or correct the tier`,
        sourceOf(index, character.id),
      )
    }

    for (const tie of character.ties ?? []) {
      if (!index.characters.has(tie.character)) {
        add('error', character.id, `tie names missing character ${tie.character}`)
        continue
      }
      if (tie.kind !== 'kin') continue
      const key = [character.id, tie.character].sort().join('|')
      if (seenTies.has(key)) continue
      seenTies.add(key)
      const other = index.characters.get(tie.character)
      const mirrored = (other?.ties ?? []).some(
        (entry) => entry.character === character.id && entry.kind === 'kin',
      )
      if (!mirrored) {
        add('error', character.id, `kin tie to ${tie.character} is not mirrored`)
      }
    }
  }

  for (const dialogue of index.dialogues.values()) {
    const speaker = dialogue.speaker ? index.characters.get(dialogue.speaker) : undefined
    const recurring = speaker?.tier === 'major' || speaker?.tier === 'recurring'
    // A conversation graph is one `talkTo` can open (the character's dialogue, here or
    // in another destination). A scheduled event scene can use the same speaker, but it
    // happens once and must not be asked for a repeat entry.
    const conversation = Boolean(
      speaker &&
      (speaker.dialogue === dialogue.id ||
        Object.values(speaker.dialogueByDestination ?? {}).includes(dialogue.id)),
    )
    const contract = dialogue.scene

    if (recurring && conversation && !contract) {
      add('error', dialogue.id, 'recurring scene has no scene contract')
    }
    if (contract) {
      for (const key of ['goal', 'obstacle', 'turn', 'stakes'] as const) {
        if (!contract[key]) add('error', dialogue.id, `scene contract is missing ${key}`)
      }
      if (contract.callback && !resolvesCallback(contract.callback)) {
        add('error', dialogue.id, `callback "${contract.callback}" is never written`)
      }
    }

    const reachable = new Set<string>()
    // A generated road variant opens the scene at its own node, so every event's
    // `sceneNode` is an authored entry point beside `start` and `entries`.
    const variantNodes = [...index.events.values()]
      .filter((event) => event.scene === dialogue.id && event.sceneNode)
      .map((event) => event.sceneNode as string)
    const queue = [
      dialogue.start,
      ...variantNodes,
      ...(dialogue.entries ?? []).map((entry) => entry.node),
      // Counsel is entered by an option the engine offers rather than by a `next` edge,
      // so its node is a root for the reachability walk too.
      ...(dialogue.counsel ? [dialogue.counsel.node] : []),
    ]
    while (queue.length > 0) {
      const nodeId = queue.pop()
      if (!nodeId || reachable.has(nodeId)) continue
      const node = dialogue.nodes[nodeId]
      if (!node) {
        add('error', dialogue.id, `points at missing node "${nodeId}"`)
        continue
      }
      reachable.add(nodeId)
      for (const choice of node.choices) {
        if (choice.next) queue.push(choice.next)
      }
      if (node.nextDialogue) queue.push(dialogue.start)
    }
    for (const nodeId of Object.keys(dialogue.nodes)) {
      if (!reachable.has(nodeId)) add('error', dialogue.id, `node "${nodeId}" is unreachable`)
    }

    let nonProbe = 0
    let ids = 0
    let choices = 0

    // The only ways out of a probe are back toward this dialogue's hub — its start
    // or a remembered entry — or an explicit `ending`. A branch that happens to
    // close further down is not a substitute for either.
    const hubs = new Set([dialogue.start, ...(dialogue.entries ?? []).map((entry) => entry.node)])
    const returnsToHub = (from: string): boolean => {
      const queue = (dialogue.nodes[from]?.choices ?? [])
        .map((choice) => choice.next)
        .filter((next): next is string => typeof next === 'string')
      const seen = new Set<string>()
      while (queue.length > 0) {
        const next = queue.pop()
        if (!next || seen.has(next)) continue
        if (hubs.has(next)) return true
        seen.add(next)
        for (const choice of dialogue.nodes[next]?.choices ?? []) {
          if (choice.next) queue.push(choice.next)
        }
      }
      return false
    }
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      const choiceIds: string[] = []
      for (const choice of node.choices) {
        const dead = deadReason(choice.conditions, {
          flagsWritten,
          journalsWritten,
          index,
        })
        if (dead) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" choice "${choice.id ?? choice.text}" can never be satisfied: ${dead}`,
            sourceOf(index, dialogue.id),
          )
        }
        choices += 1
        if (choice.id) {
          ids += 1
          choiceIds.push(choice.id)
        }
        if (choice.intent && choice.intent !== 'probe') nonProbe += 1
        if (!choice.intent) {
          add('warning', dialogue.id, `${nodeId}: choice "${choice.text}" has no intent`)
        }
      }
      if (new Set(choiceIds).size !== choiceIds.length) {
        add('error', dialogue.id, `choice ids must be unique within node "${nodeId}"`)
      }
      if (node.choices.length === 0 && !node.nextDialogue) {
        add(
          'error',
          dialogue.id,
          `node "${nodeId}" has no choices and no next dialogue; the scene cannot close`,
          sourceOf(index, dialogue.id),
        )
      }
      const allTerminal =
        node.choices.length > 0 &&
        node.choices.every((choice) => !choice.next && !choice.nextDialogue) &&
        !node.nextDialogue
      if (
        allTerminal &&
        node.choices.some((choice) => effectList(choice.effects).length > 0) &&
        splitBeats(node.text).length < 2
      ) {
        add(
          'warning',
          dialogue.id,
          `node "${nodeId}" ends on its last choice without a closing beat`,
          sourceOf(index, dialogue.id),
        )
      }

      // A node that only asks questions is a probe. It has to give the player a way
      // back to the hub, or declare that it closes the scene; a single terminal
      // "Go on" leaves the conversation with nowhere to go.
      const probes = node.choices.filter((choice) => choice.intent === 'probe')
      if (probes.length > 0 && probes.length === node.choices.length) {
        if (!returnsToHub(nodeId) && !node.ending) {
          add(
            'error',
            dialogue.id,
            `probe node "${nodeId}" neither returns to its hub nor declares ending`,
            sourceOf(index, dialogue.id),
          )
        }
      }
    }
    if (ids !== choices) {
      add('error', dialogue.id, `${choices - ids} choices have no stable id`)
    }
    if (recurring && conversation && nonProbe === 0) {
      add('error', dialogue.id, 'every answer is a probe; the scene does nothing but ask')
    }

    if (recurring && conversation && (dialogue.entries ?? []).length === 0) {
      add(
        'warning',
        dialogue.id,
        'recurring graph has no memory entry; a second meeting repeats the first',
      )
    }
  }

  // Standing counsel. Two rules, both about the player who is stuck:
  // a gate or a promise with nobody to ask about it is a thread that can dead-end, and
  // advice from someone the thread does not concern is a hint that reads as a cheat.
  const gateHome = new Map<string, { destinations: string[] }>()
  for (const destination of index.destinations?.values() ?? []) {
    for (const place of destination.places) {
      for (const gate of place.gates ?? []) {
        gateHome.set(gate.id, { destinations: [destination.id] })
      }
    }
  }
  for (const route of index.routes?.values() ?? []) {
    for (const gate of route.gates ?? []) {
      gateHome.set(gate.id, { destinations: [route.from, route.to] })
    }
  }

  const resolvedThreads = new Set<string>()

  for (const dialogue of index.dialogues.values()) {
    const counsel = dialogue.counsel
    if (!counsel) {
      for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
        if (node.resolves) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" declares ${node.resolves} but the dialogue has no counsel`,
            sourceOf(index, dialogue.id),
          )
        }
      }
      continue
    }

    const speaker = dialogue.speaker ? index.characters.get(dialogue.speaker) : undefined
    if (!speaker) {
      add(
        'error',
        dialogue.id,
        'counsel has no speaker who could give it',
        sourceOf(index, dialogue.id),
      )
    }
    const root = dialogue.nodes[counsel.node]
    if (!root) {
      add('error', dialogue.id, `counsel names missing node "${counsel.node}"`)
      continue
    }

    // Advice answers the question and stops. If counsel could pay, schedule or
    // promise anything, the help line would become a route through the thread. A route
    // that an answer explains (Tiro's crossing) is unlocked by that answer; the plan
    // requires every branch that explains the crossing to open it on the map.
    const seenNodes = new Set<string>()
    const queue = [counsel.node]
    while (queue.length > 0) {
      const nodeId = queue.pop()
      if (!nodeId || seenNodes.has(nodeId)) continue
      seenNodes.add(nodeId)
      const node = dialogue.nodes[nodeId]
      if (!node) continue
      for (const choice of node.choices) {
        if (choice.next) queue.push(choice.next)
        if (choice.journal) {
          add(
            'error',
            dialogue.id,
            `counsel answer "${choice.id ?? choice.text}" writes a journal entry`,
          )
        }
        for (const effect of effectList(choice.effects)) {
          const keys = Object.keys(effect)
          const pure = keys.every(
            (key) => key === 'relationship' || key === 'knowledge' || key === 'unlockRoute',
          )
          if (!pure) {
            add(
              'error',
              dialogue.id,
              `counsel answer "${choice.id ?? choice.text}" carries ${keys.join(', ')}; advice may not move money, goods, flags, promises, passes or time`,
              sourceOf(index, dialogue.id),
            )
          }
        }
      }
    }

    // The conversation proper, opened without the help option. An answer that lives here is
    // the scene, not an answer.
    const conversation = new Set<string>()
    const openQueue = [dialogue.start, ...(dialogue.entries ?? []).map((entry) => entry.node)]
    while (openQueue.length > 0) {
      const nodeId = openQueue.pop()
      if (!nodeId || conversation.has(nodeId)) continue
      const node = dialogue.nodes[nodeId]
      if (!node) continue
      conversation.add(nodeId)
      for (const choice of node.choices) {
        if (choice.next) openQueue.push(choice.next)
      }
      if (node.nextDialogue) openQueue.push(dialogue.start)
    }

    // A declaration is only an answer if it sits on a node the hub actually reaches.
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      if (node.resolves && !seenNodes.has(nodeId)) {
        add(
          'error',
          dialogue.id,
          `node "${nodeId}" declares ${node.resolves} but is not reachable from the advice hub`,
          sourceOf(index, dialogue.id),
        )
      }
    }

    // Coverage is read from the answer nodes, never from a list beside them.
    const declarations = new Map<string, string[]>()
    for (const nodeId of seenNodes) {
      const thread = dialogue.nodes[nodeId]?.resolves
      if (!thread) continue
      if (nodeId === counsel.node) {
        add(
          'error',
          dialogue.id,
          `the advice hub "${nodeId}" declares ${thread}; the hub asks, it does not answer`,
          sourceOf(index, dialogue.id),
        )
        continue
      }
      if (conversation.has(nodeId)) {
        add(
          'error',
          dialogue.id,
          `node "${nodeId}" declares ${thread} but is part of the conversation, not an answer to it`,
          sourceOf(index, dialogue.id),
        )
        continue
      }
      const nodes = declarations.get(thread) ?? []
      nodes.push(nodeId)
      declarations.set(thread, nodes)
    }

    for (const [thread, nodes] of declarations) {
      if (nodes.length > 1) {
        add(
          'error',
          dialogue.id,
          `${thread} is declared by two nodes (${[...nodes].sort().join(', ')}); one thread, one answer`,
          sourceOf(index, dialogue.id),
        )
        continue
      }

      const home = gateHome.get(thread)
      if (home) {
        const cast = home.destinations.some((id) =>
          (index.destinations?.get(id)?.cast ?? []).includes(speaker?.id ?? ''),
        )
        if (!cast) {
          add(
            'error',
            dialogue.id,
            `counsel on ${thread} comes from ${speaker?.id ?? 'nobody'}, who is not cast where it applies`,
            sourceOf(index, dialogue.id),
          )
        }
        resolvedThreads.add(thread)
        continue
      }
      if (promiseIds.has(thread)) {
        const owner = promiseOwners.get(thread)
        if (owner && owner !== speaker?.id) {
          add(
            'error',
            dialogue.id,
            `counsel on ${thread} comes from ${speaker?.id ?? 'nobody'}, but that promise belongs to ${owner}`,
            sourceOf(index, dialogue.id),
          )
        }
        resolvedThreads.add(thread)
        continue
      }
      add(
        'error',
        dialogue.id,
        `answer node "${nodes[0] ?? counsel.node}" declares "${thread}", which is neither a gate nor a promise in this pack`,
        sourceOf(index, dialogue.id),
      )
    }
  }

  for (const gateId of gateHome.keys()) {
    if (!resolvedThreads.has(gateId)) {
      add('error', 'counsel', `no one can be asked about ${gateId}`)
    }
  }
  for (const promiseId of promiseIds) {
    if (!resolvedThreads.has(promiseId)) {
      add('error', 'counsel', `no one can be asked about ${promiseId}`)
    }
  }

  // A first meeting must not greet the traveller as a repeat. A node that says
  // "You again" is a second meeting, so it may only be reached after a condition; if
  // it sits on the unguarded path from the start, the first visit says it too.
  for (const dialogue of index.dialogues.values()) {
    const firstVisit = new Set<string>()
    const queue = [dialogue.start]
    while (queue.length > 0) {
      const nodeId = queue.pop()
      if (!nodeId || firstVisit.has(nodeId)) continue
      firstVisit.add(nodeId)
      const node = dialogue.nodes[nodeId]
      if (!node) continue
      for (const choice of node.choices) {
        if (choice.conditions) continue
        if (choice.next) queue.push(choice.next)
      }
    }
    for (const nodeId of firstVisit) {
      const text = dialogue.nodes[nodeId]?.text.trimStart() ?? ''
      const repeatedId = /(?:^|[-_.])again(?:$|[-_.])/i.test(nodeId)
      if (/^["“]?\s*(?:you )?again\b/i.test(text) || repeatedId) {
        add(
          'error',
          dialogue.id,
          `node "${nodeId}" is a repeat ("again") reachable without a condition; gate it or give the first meeting its own answer`,
          sourceOf(index, dialogue.id),
        )
      }
    }
  }

  // A question about a named person or a fact must be gated. "Any word of X?" is only
  // fair once the traveller can have met X, and the same is true of any other choice
  // that names someone the speaker is not.
  for (const dialogue of index.dialogues.values()) {
    const speaker = dialogue.speaker
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      for (const choice of node.choices) {
        if (!choice.conditions && /^any word of [A-Z][\p{L}'-]+\?$/u.test(choice.text.trim())) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" asks "${choice.text}" with no condition; the traveller may not know them yet`,
            sourceOf(index, dialogue.id),
          )
          continue
        }
        const named = [...characterNeedles.entries()]
          .filter(([id]) => id !== speaker)
          .filter(([, needles]) =>
            needles
              .slice(1)
              .some((word) =>
                new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(
                  choice.text,
                ),
              ),
          )
        const ungated = named
          .filter(([, needles]) => !relevantTo(choice.conditions, needles))
          .map(([id]) => id)
        if (ungated.length > 0) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" choice "${choice.id ?? choice.text}" names ${ungated.join(', ')} with no meeting or knowledge condition`,
            sourceOf(index, dialogue.id),
          )
          continue
        }
        const facts = factPhrases.filter((fact) => choice.text.includes(fact.phrase))
        const unknownFacts = facts.filter((fact) => !relevantTo(choice.conditions, [fact.id]))
        if (unknownFacts.length > 0) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" choice "${choice.id ?? choice.text}" states ${unknownFacts
              .map((fact) => fact.id)
              .join(', ')} with no knowledge condition`,
            sourceOf(index, dialogue.id),
          )
        }
      }
    }
  }

  // An answer that leaves the scene must say what it changed: the exit card is all the
  // reader carries out. An answer with a next beat shows the change on the page, so it
  // needs no second telling.
  for (const dialogue of index.dialogues.values()) {
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      for (const choice of node.choices) {
        if (
          (choice.effects ?? []).length > 0 &&
          !choice.outcome &&
          !choice.next &&
          !choice.nextDialogue &&
          !node.nextDialogue
        ) {
          add(
            'error',
            dialogue.id,
            `node "${nodeId}" choice "${choice.id ?? choice.text}" has effects but no outcome line`,
            sourceOf(index, dialogue.id),
          )
        }
      }
    }
  }

  // A scene happens somewhere. A staged scene names a place, or says "anywhere" and
  // gives the reason the scene can find the traveller wherever they are. A scope says
  // which deck or destination may fire the event; it does not say where the scene
  // stages, so it cannot stand in for a place.
  for (const event of index.events.values()) {
    if (event.scene && !event.place) {
      add(
        'error',
        event.id,
        `scene "${event.id}" must say where it happens: a place, or "anywhere" with a reason`,
        sourceOf(index, event.id),
      )
    }
    if (event.place === 'anywhere' && !event.placeReason?.trim()) {
      add(
        'error',
        event.id,
        '"anywhere" needs a placeReason: say why this scene can find the traveller anywhere',
        sourceOf(index, event.id),
      )
    }
    if (event.place === 'anywhere' && !event.scene) {
      add(
        'error',
        event.id,
        '"anywhere" is only for a scene; this event has no stage',
        sourceOf(index, event.id),
      )
    }
    if (event.placeReason && event.place !== 'anywhere') {
      add(
        'warning',
        event.id,
        'placeReason is only read when the place is "anywhere"',
        sourceOf(index, event.id),
      )
    }
  }

  // An object that no entity names is a prop with no scene. It cannot be shown, given,
  // asked about or lost, so it is not content yet.
  const serializedEntities = [...(index.byId?.entries() ?? [])]
    .filter(([, entry]) => entry.folder !== 'objects')
    .map(([, entry]) => JSON.stringify(entry.entity))
    .join('\n')
  for (const id of index.objects?.keys() ?? []) {
    if (!serializedEntities.includes(id)) {
      add(
        'error',
        id,
        `object "${id}" is never referenced by a scene, condition or effect`,
        sourceOf(index, id),
      )
    }
  }

  // Every written flag must change something later, or be declared terminal with a
  // reason. A terminal declaration that has since gained a reader is stale.
  const declared = new Map(terminals.map((entry) => [entry.flag, entry.reason]))
  for (const use of flagUses(index).values()) {
    if (use.writer.length === 0) continue
    if (use.reader.length === 0 && !declared.has(use.flag)) {
      add('error', use.flag, 'flag is written but never read, and not declared terminal')
    } else if (
      use.reader.length > 0 &&
      !entryFlags.has(use.flag) &&
      !declared.has(use.flag) &&
      !use.reader.some((reader) => reader.startsWith('evt.'))
    ) {
      add(
        'error',
        use.flag,
        `one-shot flag is not read by any dialogue entry (written at ${use.writer[0] ?? 'unknown'}); add an entry or declare it terminal`,
        sourceOf(index, use.writer[0]?.split(':')[0] ?? ''),
      )
    }
    if (use.reader.length > 0 && declared.has(use.flag)) {
      add('warning', use.flag, 'declared terminal but read by a later condition')
    }
  }

  return issues
}

async function loadTerminals(): Promise<TerminalFlag[]> {
  return JSON.parse(
    await readFile(join(process.cwd(), 'content', 'terminals.json'), 'utf8'),
  ) as TerminalFlag[]
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const index = await loadContent()
  const terminals = await loadTerminals().catch((): TerminalFlag[] => [])
  const issues = checkModel(index, terminals)
  if (terminals.length === 0) {
    issues.push({
      level: 'error',
      entity: 'content/terminals.json',
      message: 'terminal flag declarations are missing',
    })
  }
  const errors = issues.filter((issue) => issue.level === 'error')

  if (json) {
    process.stdout.write(`${JSON.stringify({ ok: errors.length === 0, issues }, null, 2)}\n`)
  } else {
    for (const issue of issues) {
      process.stdout.write(
        `model:check ${issue.level} ${issue.source ? `${issue.source}: ` : ''}${issue.entity}: ${issue.message}\n`,
      )
    }
    process.stdout.write(
      `model:check - ${index.characters.size} characters, ${index.dialogues.size} dialogues, ${errors.length} errors, ${issues.length - errors.length} warnings\n`,
    )
  }
  if (errors.length > 0) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  await main()
}
