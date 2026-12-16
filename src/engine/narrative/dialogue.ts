/**
 * Dialogue graphs.
 *
 * A scene is a node in an authored graph. Choices carry conditions, effects, and the
 * next node. Resolution order is: apply the choice's effects, record its journal entry,
 * then move to the next node (or end the scene). If a journey was interrupted, ending
 * the scene resumes it.
 */

import { contractTerms, evaluateCondition, pickCargoItem } from '../dsl'
import { applyEffects } from '../dsl'
import type { DslContent, Effect } from '../dsl'
import { clauseReadable, forfeitLine } from '../forfeit'
import { RngCursor } from '../rng'
import {
  characterName,
  goodName,
  type ContentIndex,
  type DialogueDef,
  type DialogueNodeDef,
} from '../content'
import { comprehensionFor, tierRank } from '../culture'
import { markArcPresented, type GameState } from '../state'
import type { KernelContext } from '../kernel'
import { resumeJourney } from './journey'

/**
 * What an answer asks of the traveller before it is taken. Presentation says it beside
 * the answer, so a fare is never discovered by watching the purse drop.
 */
export interface SceneChoiceCost {
  /** Silver it takes, in whole shekels. */
  money?: number
  /** Goods it gives up, with the name the market uses, and the count. */
  items?: { id: string; name: string; quantity: number }[]
  /** Loads taken from whatever cargo is actually in the hold. */
  cargo?: number
  /** Days it spends. */
  days?: number
  /** Health it spends. */
  health?: number
}

export interface SceneChoiceView {
  index: number
  id?: string | undefined
  intent?: string | undefined
  text: string
  available: boolean
  reason?: string | undefined
  cost?: SceneChoiceCost | undefined
  /** True when this answer leaves the conversation; the interface marks it. */
  endsConversation: boolean
  /**
   * What declining the contract this answer takes would forfeit, in the same words the
   * Record uses. Present only on an answer that offers a contract with a forfeit (C38).
   */
  forfeit?: string | undefined
}

/**
 * The forfeit an answer would carry, read from the very terms acceptance will use, and from
 * the one readability rule the Record reads. An answer to a contract already taken prices
 * nothing, because taking it again changes nothing.
 */
function offerForfeit(
  state: GameState,
  index: ContentIndex,
  content: DslContent,
  effects: readonly Effect[] | undefined,
): string | undefined {
  for (const effect of effects ?? []) {
    if (!('acceptContract' in effect)) continue
    const id = effect.acceptContract.contract
    if (state.narrative.contracts.some((record) => record.contract === id)) return undefined
    const def = index.contracts.get(id)
    if (!def) return undefined
    const terms = contractTerms(def, { state, content, rng: new RngCursor(state.rng), events: [] })
    return forfeitLine(terms?.penalty, clauseReadable(state, index, def.goal.destination))
  }
  return undefined
}

/**
 * Reads the price out of a choice's effects: silver spent, goods given up, cargo lost,
 * days passed. What an answer pays or gives is not a cost; the scene text says it.
 */
export function choiceCost(
  effects: readonly Effect[] | undefined,
  index: ContentIndex,
): SceneChoiceCost | undefined {
  if (!effects || effects.length === 0) return undefined

  const cost: SceneChoiceCost = {}
  for (const effect of effects) {
    if ('money' in effect) {
      if (effect.money < 0) cost.money = (cost.money ?? 0) - effect.money
    } else if ('items' in effect) {
      const { item, quantity } = effect.items
      if (quantity >= 0) continue
      const name = goodName(index, item)
      cost.items = [...(cost.items ?? []), { id: item, name, quantity: -quantity }]
    } else if ('loseCargo' in effect) {
      if (effect.loseCargo.quantity > 0) {
        cost.cargo = (cost.cargo ?? 0) + effect.loseCargo.quantity
      }
    } else if ('advanceTime' in effect) {
      if (effect.advanceTime.days > 0) {
        cost.days = (cost.days ?? 0) + effect.advanceTime.days
      }
    } else if ('health' in effect) {
      if (effect.health < 0) cost.health = (cost.health ?? 0) - effect.health
    }
  }

  if (!cost.money && !cost.items?.length && !cost.cargo && !cost.days && !cost.health) {
    return undefined
  }
  return cost
}

export interface SceneView {
  dialogue: string
  node: string
  speaker: string | null
  speakerName: string | null
  text: string
  /** The illustration this authored beat carries, if it has one. Presentation only. */
  art?: string | undefined
  /** The illustration for each prose beat, in order. Presentation only. */
  beatArt?: string[] | undefined
  choices: SceneChoiceView[]
  event?: string | undefined
}

/**
 * How a scene names the load. Scenes that talk about cargo write `{cargo}` and the text
 * is filled from the hold at the moment the scene is shown, so a trader carrying copper
 * never reads about a jar of oil going over the side.
 */
export function cargoPhrase(state: GameState, index: ContentIndex): string {
  const item = pickCargoItem(state.player.inventory)
  if (!item) return "a coil of the ship's rope"
  const name = goodName(index, item)
  return `the ${name.toLowerCase()}`
}

export function renderCargoText(text: string, state: GameState, index: ContentIndex): string {
  if (!text.includes('{cargo}')) return text
  return text.split('{cargo}').join(cargoPhrase(state, index))
}

/**
 * The node's text in the best language the player actually understands. With the
 * registry, comprehension of a related language counts at its reduced tier, so fluent
 * Akkadian can surface the Ugaritic line a traveller could follow without studying it.
 */
export function localizedText(
  state: GameState,
  node: DialogueNodeDef,
  index?: ContentIndex,
): string {
  let best = node.text
  let bestRank = -1

  for (const [languageId, variants] of Object.entries(node.textByLanguage ?? {})) {
    const tier = index
      ? comprehensionFor(state, languageId, index.languages.get(languageId)?.related ?? []).tier
      : state.player.languages[languageId]?.tier
    if (!tier) continue
    const variant = variants[tier]
    if (variant && tierRank(tier) > bestRank) {
      best = variant
      bestRank = tierRank(tier)
    }
  }

  return best
}

export function deriveScene(
  state: GameState,
  index: ContentIndex,
  content: DslContent,
): SceneView | null {
  const pending = state.narrative.pending
  if (!pending) return null

  const dialogue = index.dialogues.get(pending.dialogue)
  if (!dialogue) return null
  const node = dialogue.nodes[pending.node]
  if (!node) return null

  const speaker = dialogue.speaker ?? null
  const speakerName = speaker ? characterName(index, speaker) : null

  const choices: SceneChoiceView[] = node.choices.flatMap((choice, choiceIndex) => {
    const available = choice.conditions
      ? evaluateCondition(choice.conditions, {
          state,
          content,
          rng: new RngCursor(state.rng),
        })
      : true
    if (!available && choice.hiddenWhenUnavailable) return []
    return [
      {
        index: choiceIndex,
        ...(choice.id ? { id: choice.id } : {}),
        ...(choice.intent ? { intent: choice.intent } : {}),
        text: choice.text,
        available,
        reason: available
          ? undefined
          : (choice.unavailableNote ?? 'You cannot follow where this would lead.'),
        cost: choiceCost(choice.effects, index),
        endsConversation: !choice.next && !choice.nextDialogue && !node.nextDialogue,
        forfeit: offerForfeit(state, index, content, choice.effects),
      },
    ]
  })

  // Standing counsel: one option, at the top of the conversation, so a traveller who does
  // not know what to do can ask. It is not a flag and not a counter — the same question is
  // there on every visit, because being lost is not a thing to spend.
  const counsel = dialogue.counsel
  const counselOpen =
    counsel &&
    openingNodes(dialogue).has(pending.node) &&
    dialogue.nodes[counsel.node] &&
    (!counsel.when ||
      evaluateCondition(counsel.when, {
        state,
        content,
        rng: new RngCursor(state.rng),
      }))
  if (counsel && counselOpen) {
    choices.push({
      index: node.choices.length,
      id: 'counsel',
      intent: 'probe',
      text: counsel.ask,
      available: true,
      endsConversation:
        !dialogue.nodes[counsel.node]?.nextDialogue &&
        !dialogue.nodes[counsel.node]?.choices.some((choice) => choice.next || choice.nextDialogue),
    })
  }

  return {
    dialogue: dialogue.id,
    node: pending.node,
    speaker,
    speakerName,
    text: renderCargoText(localizedText(state, node, index), state, index),
    art: node.art,
    beatArt: node.beatArt,
    event: pending.event,
    choices,
  }
}

/**
 * The beats a conversation can open on: the authored start and every remembered entry.
 * Counsel rides on these, and only these, so an argument halfway through a scene does not
 * sprout a help option.
 */
export function openingNodes(dialogue: DialogueDef): Set<string> {
  return new Set([dialogue.start, ...(dialogue.entries ?? []).map((entry) => entry.node)])
}

/** The node a conversation opens on: the first matching entry, else the authored start. */
export function openingNode(ctx: KernelContext, dialogue: DialogueDef): string {
  for (const entry of dialogue.entries ?? []) {
    if (
      evaluateCondition(entry.when, {
        state: ctx.state,
        content: ctx.content,
        rng: ctx.rng,
      })
    ) {
      return entry.node
    }
  }
  return dialogue.start
}

export function startDialogue(ctx: KernelContext, dialogueId: string): string | null {
  const dialogue = ctx.index.dialogues.get(dialogueId)
  if (!dialogue) return `There is no conversation "${dialogueId}".`

  const node = openingNode(ctx, dialogue)
  if (!dialogue.nodes[node]) return `"${node}" is missing from the conversation.`

  ctx.state.narrative.pending = { kind: 'dialogue', dialogue: dialogue.id, node }
  // A dialogue can reach the screen through a direct entry or handoff rather than through
  // advanceBeat. Mark the matching current arc beat as presented so its next step resolves
  // after this scene instead of the arc replaying the same beat.
  for (const runtime of Object.values(ctx.state.narrative.arcStates)) {
    const arc = ctx.index.arcs.get(runtime.arc)
    const beat = arc?.beats.find((entry) => entry.id === runtime.current)
    if (beat?.scene === dialogue.id) {
      markArcPresented(runtime)
    }
  }
  rememberSpeaker(ctx, dialogue, node)
  ctx.events.push({ type: 'DialoguePresented', dialogue: dialogue.id, node })
  return null
}

function rememberSpeaker(ctx: KernelContext, dialogue: DialogueDef, node: string): void {
  const speakerId = dialogue.speaker
  if (!speakerId) return
  const character = ctx.index.characters.get(speakerId)
  if (!character) return

  const existing = ctx.state.knowledge.characterIndex[speakerId]
  ctx.state.knowledge.characterIndex[speakerId] = {
    name: character.name,
    lastSeen: { day: ctx.state.calendar.day, location: ctx.state.player.location },
    ...(existing?.status ? { status: existing.status } : {}),
    ...(existing?.notes ? { notes: existing.notes } : {}),
  }

  const runtime = ctx.state.narrative.characterStates[speakerId]
  if (!runtime) {
    ctx.state.narrative.characterStates[speakerId] = {
      status: 'alive',
      location: character.home,
      age: 'unknown',
      relationships: {},
      flags: {},
      lastSeenByPlayer: { day: ctx.state.calendar.day, location: ctx.state.player.location },
      metDay: ctx.state.calendar.day,
      lastScene: node,
      topics: [],
    }
  } else {
    runtime.lastSeenByPlayer = { day: ctx.state.calendar.day, location: ctx.state.player.location }
    runtime.metDay ??= ctx.state.calendar.day
    runtime.lastScene = node
  }
}

function endScene(ctx: KernelContext): void {
  const pending = ctx.state.narrative.pending
  ctx.state.narrative.pending = null
  if (pending) {
    ctx.events.push({ type: 'DialogueEnded', dialogue: pending.dialogue })
    makeDeferredSceneDueTomorrow(ctx, pending.dialogue)
  }
  resumeJourney(ctx)
}

/**
 * A deferrable scene is an invitation to come back, not a dead end. When its scene closes
 * without resolving the beat, let the next day's director offer it again even if the beat
 * was first staged by an event and its cooldown began today. Resolving branches set their
 * flags before this runs, so their ending or transition still wins.
 */
function makeDeferredSceneDueTomorrow(ctx: KernelContext, dialogueId: string): void {
  const dialogue = ctx.index.dialogues.get(dialogueId)
  if (dialogue?.situation?.kind !== 'deferrable') return
  for (const runtime of Object.values(ctx.state.narrative.arcStates)) {
    const arc = ctx.index.arcs.get(runtime.arc)
    const beat = arc?.beats.find((entry) => entry.id === runtime.current)
    if (beat?.scene !== dialogueId) continue
    const key = `${runtime.arc}:${beat.id}`
    const last = ctx.state.narrative.storyletCooldowns[key]
    if (last !== undefined && last >= ctx.state.calendar.day) {
      ctx.state.narrative.storyletCooldowns[key] = ctx.state.calendar.day - 1
    }
    runtime.stranded = false
  }
}

/** Resolve choice `choiceIndex` of the pending scene. Returns a rejection reason. */
export function resolveChoice(ctx: KernelContext, choiceIndex: number): string | null {
  const pending = ctx.state.narrative.pending
  if (!pending) return 'There is nothing to answer.'

  const dialogue = ctx.index.dialogues.get(pending.dialogue)
  if (!dialogue) return 'That conversation is missing from the content.'
  const node = dialogue.nodes[pending.node]
  if (!node) return 'That part of the conversation has gone missing.'

  // The counsel option is offered by the engine rather than authored into every beat, so
  // it resolves by its one-past-the-end index: ask to be told, and the graph answers.
  const counsel = dialogue.counsel
  if (counsel && choiceIndex === node.choices.length && openingNodes(dialogue).has(pending.node)) {
    if (!dialogue.nodes[counsel.node]) return 'That question has no answer in this scene.'
    if (
      counsel.when &&
      !evaluateCondition(counsel.when, {
        state: ctx.state,
        content: ctx.content,
        rng: ctx.rng,
      })
    ) {
      return 'That question does not come up now.'
    }
    ctx.state.narrative.pending = { ...pending, node: counsel.node }
    ctx.events.push({ type: 'DialoguePresented', dialogue: dialogue.id, node: counsel.node })
    return null
  }

  const choice = node.choices[choiceIndex]
  if (!choice) return 'That is not one of the answers available.'

  if (choice.conditions) {
    const available = evaluateCondition(choice.conditions, {
      state: ctx.state,
      content: ctx.content,
      rng: ctx.rng,
    })
    if (!available) return 'You cannot follow where this would lead.'
  }

  if (choice.effects) applyEffects(choice.effects, ctx)

  // A character remembers what was already discussed. `topicAsked` can then open a
  // shorter second meeting instead of repeating the first one word for word.
  if (dialogue.speaker) {
    const runtime = ctx.state.narrative.characterStates[dialogue.speaker]
    if (runtime) {
      runtime.topics ??= []
      if (!runtime.topics.includes(pending.node)) runtime.topics.push(pending.node)
      runtime.lastScene = pending.node
    }
  }

  if (choice.journal && !ctx.state.knowledge.journalEntries.includes(choice.journal)) {
    ctx.state.knowledge.journalEntries.push(choice.journal)
    ctx.events.push({ type: 'JournalEntryAdded', entry: choice.journal })
  }

  if (choice.next) {
    if (!dialogue.nodes[choice.next]) {
      return `The conversation points at a missing node "${choice.next}".`
    }
    ctx.state.narrative.pending = { ...pending, node: choice.next }
    ctx.events.push({ type: 'DialoguePresented', dialogue: dialogue.id, node: choice.next })
    return null
  }

  if (choice.nextDialogue) {
    return startDialogue(ctx, choice.nextDialogue)
  }

  if (node.nextDialogue) {
    return startDialogue(ctx, node.nextDialogue)
  }

  endScene(ctx)
  return null
}
