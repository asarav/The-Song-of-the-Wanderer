/**
 * The arc director (M6-T05, ADR-0024).
 *
 * Beats advance by authored rule, never by a scene improvising. On time passing:
 * collect beats whose conditions and window hold, whose owner is alive and present or
 * plausibly absent, skip anything in cooldown, allow one beat per character per day, and
 * never interrupt a scene that is already on screen. A beat the player cannot see is
 * resolved off-screen and reported through its own effects and knowledge.
 */

import { applyEffects, evaluateCondition } from '../dsl'
import type { ArcDef, BeatDef, ContentIndex } from '../content'
import { isBorn } from './families'
import { placementOn } from './itinerary'
import { remember, runReactions } from './reactions'
import { openingNode } from './dialogue'
import { markArcPresented, type ArcState, type GameState } from '../state'
import type { KernelContext } from '../kernel'
import { tryParseDate } from '../time'

export interface DueBeat {
  arc: ArcDef
  beat: BeatDef
  owner: string
  /** True when the traveller is standing where the owner is. */
  present: boolean
}

function inWindow(beat: BeatDef, day: number): boolean {
  if (!beat.window) return true
  const from = tryParseDate(beat.window.from)
  const to = beat.window.to ? tryParseDate(beat.window.to) : Number.POSITIVE_INFINITY
  if (from === null || to === null) return false
  return day >= from && day <= to
}

function ownerIsAlive(state: GameState, owner: string, index: ContentIndex): boolean {
  const character = index.characters.get(owner)
  if (!character || !isBorn(character, state.calendar.day)) return false
  const runtime = state.narrative.characterStates[owner]
  if (runtime) return runtime.status === 'alive' || runtime.status === 'displaced'
  return true
}

function ownerIsHere(state: GameState, owner: string, index: ContentIndex): boolean {
  const runtime = state.narrative.characterStates[owner]
  if (runtime?.location === 'travelling') return false
  if (runtime?.location) return runtime.location === state.player.location
  const character = index.characters.get(owner)
  if (!character) return false
  const at = placementOn(character, state.calendar.day)?.location ?? character.home
  return at === state.player.location
}

/** Every beat that could advance today, in priority then authored order. */
export function dueBeats(state: GameState, index: ContentIndex, ctx?: KernelContext): DueBeat[] {
  const due: DueBeat[] = []
  for (const arc of index.arcs.values()) {
    const runtime = state.narrative.arcStates[arc.id]
    if (!runtime || runtime.stranded || runtime.visibility === 'player-present') continue
    // One beat per character per day: the day it last advanced is a floor, not a hint.
    if (runtime.lastAdvanced >= state.calendar.day) continue
    if (!ownerIsAlive(state, arc.owner, index)) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    if (!beat) continue
    if (inWindow(beat, state.calendar.day) === false) continue
    // A beat with an authored condition waits for the world to satisfy it.
    if (
      beat.conditions &&
      ctx &&
      !evaluateCondition(beat.conditions, { state: ctx.state, content: ctx.content, rng: ctx.rng })
    ) {
      continue
    }
    const last = state.narrative.storyletCooldowns[`${arc.id}:${beat.id}`]
    // A `once` beat has already said what it has to say. Without this, a terminal beat
    // such as a settled count would be offered again on every later day pass.
    if (beat.once && last !== undefined) continue
    if (last !== undefined && state.calendar.day <= last + (beat.cooldownDays ?? 0)) continue
    due.push({ arc, beat, owner: arc.owner, present: ownerIsHere(state, arc.owner, index) })
  }
  return due.sort((a, b) => {
    const priority = (b.beat.priority ?? 0) - (a.beat.priority ?? 0)
    if (priority !== 0) return priority
    return a.arc.id.localeCompare(b.arc.id)
  })
}

/** Start every arc a character carries, at its opening beat. */
export function openArcs(state: GameState, index: ContentIndex): void {
  for (const arc of index.arcs.values()) {
    if (state.narrative.arcStates[arc.id]) continue
    const opening = arc.beats[0]
    if (!opening) continue
    const started: ArcState = {
      arc: arc.id,
      owner: arc.owner,
      current: opening.id,
      flags: {},
      lastAdvanced: state.calendar.day,
      visibility: 'offscreen',
      stranded: false,
    }
    state.narrative.arcStates[arc.id] = started
  }
}

function nextBeat(arc: ArcDef, beat: BeatDef, ctx?: KernelContext): BeatDef | null {
  const next = beat.next === undefined ? [] : Array.isArray(beat.next) ? beat.next : [beat.next]
  for (const id of next) {
    const candidate = arc.beats.find((entry) => entry.id === id)
    if (!candidate) continue
    if (
      candidate.conditions &&
      ctx &&
      !evaluateCondition(candidate.conditions, {
        state: ctx.state,
        content: ctx.content,
        rng: ctx.rng,
      })
    ) {
      continue
    }
    return candidate
  }
  return null
}

/** Whether a beat is one of the arc's authored endings. */
function isEnding(arc: ArcDef, beatId: string): boolean {
  return [...arc.resolutionStates, ...arc.failureStates].some((ending) => ending.beat === beatId)
}

/**
 * A scene that has just closed can author its own consequence. When the next step is the
 * arc's ending and its owner is standing there, present it in the same moment rather than
 * waiting for the next day's director pass: a choice that costs a line of state is not yet
 * a choice the player can feel. Mid-arc beats keep their authored day gate, so this does
 * not chain a whole arc in one sitting.
 */
export function presentChainedEnding(ctx: KernelContext): boolean {
  let presented = false
  for (const runtime of Object.values(ctx.state.narrative.arcStates)) {
    if (runtime.visibility !== 'player-present') continue
    const arc = ctx.index.arcs.get(runtime.arc)
    if (!arc) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    if (!beat) continue

    const following = nextBeat(arc, beat, ctx)
    runtime.visibility = 'offscreen'
    if (!following) continue
    runtime.current = following.id
    if (presented || ctx.state.narrative.pending) continue
    if (!isEnding(arc, following.id) || !following.scene) continue
    if (!ownerIsHere(ctx.state, arc.owner, ctx.index)) continue

    const due: DueBeat = { arc, beat: following, owner: arc.owner, present: true }
    if (advanceBeat(ctx, due, ctx.state.calendar.day)) presented = true
  }
  return presented
}

/**
 * Advance one due beat. A present beat waits in the queue; an absent one resolves now and
 * reports through its effects. Returns whether anything advanced.
 */
export function advanceBeat(
  ctx: KernelContext,
  due: DueBeat,
  today = ctx.state.calendar.day,
): boolean {
  const runtime = ctx.state.narrative.arcStates[due.arc.id]
  if (!runtime) return false
  const following = nextBeat(due.arc, due.beat, ctx)

  if (due.present && ctx.state.narrative.pending) return false // never interrupt a scene
  if (due.present) {
    const dialogue = ctx.index.dialogues.get(due.beat.scene)
    const node = dialogue ? openingNode(ctx, dialogue) : undefined
    ctx.state.narrative.pending = {
      kind: 'dialogue',
      dialogue: due.beat.scene,
      node: node ?? 'start',
    }
    // The beat is not finished until its scene is. If the player walks away, the
    // director can offer the same beat again instead of advancing past a decision
    // the scene never made.
    markArcPresented(runtime)
  } else {
    if (due.beat.effects) applyEffects(due.beat.effects, ctx)
    runtime.visibility = 'offscreen'
    runtime.current = following ? following.id : due.beat.id
  }

  // What the owner takes away, whether or not the player watched. A beat with no memory
  // still fires the owner's reactions for the moment it touches them.
  if (due.beat.memory) {
    remember(ctx.state, ctx.index, due.owner, due.beat.memory.fact, due.beat.memory.belief)
  }
  runReactions(ctx, {
    moment: due.present ? 'player-arrives' : 'news-arrives',
    character: due.owner,
  })

  runtime.lastAdvanced = today
  ctx.state.narrative.storyletCooldowns[`${due.arc.id}:${due.beat.id}`] = today
  if (!due.present) {
    // No authored next step: the beat we just played is where this arc ends.
    runtime.current = following ? following.id : due.beat.id
  }
  ctx.events.push({ type: 'ArcAdvanced', arc: due.arc.id, beat: due.beat.id })
  return true
}

/** Run the director for one pass, one beat per owner per day. */
export function runDirector(ctx: KernelContext): number {
  // A beat presented as a scene stops claiming the player's attention once that scene is
  // finished. Resolve its next step here, after the scene's effects, so a branch can depend
  // on what the player just did. Without this, an arc that showed one scene could never show
  // the next, and a resolved situation would keep re-offering itself.
  const transitioned = new Set<string>()
  for (const runtime of Object.values(ctx.state.narrative.arcStates)) {
    const arc = ctx.index.arcs.get(runtime.arc)
    const beat = arc?.beats.find((entry) => entry.id === runtime.current)
    const pending = ctx.state.narrative.pending
    const leavingPresentedScene =
      !pending ||
      (pending.kind === 'dialogue' && beat !== undefined && pending.dialogue !== beat.scene)
    if (runtime.visibility === 'player-present' && leavingPresentedScene) {
      if (arc && beat) {
        const following = nextBeat(arc, beat, ctx)
        if (following) {
          runtime.current = following.id
          transitioned.add(runtime.arc)
        }
      }
      runtime.visibility = 'offscreen'
    }
  }

  let advanced = 0
  const seen = new Set<string>()
  for (const due of dueBeats(ctx.state, ctx.index, ctx)) {
    if (transitioned.has(due.arc.id)) continue
    if (seen.has(due.owner)) continue
    if (advanceBeat(ctx, due)) {
      seen.add(due.owner)
      advanced += 1
    }
  }
  markStranded(ctx.state, ctx.index, ctx)
  return advanced
}

/** An arc whose current beat has no authored step and no ending is stranded, not paused. */
export function markStranded(state: GameState, index: ContentIndex, ctx?: KernelContext): string[] {
  const stranded: string[] = []
  for (const [id, runtime] of Object.entries(state.narrative.arcStates)) {
    const arc = index.arcs.get(id)
    if (!arc) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    if (!beat) continue
    // A beat whose scene is on screen is waiting for the player's answer, not stranded:
    // its branches only set the flags that unlock the next beat once a choice is made.
    if (runtime.visibility === 'player-present') {
      runtime.stranded = false
      continue
    }
    const endings = [...arc.resolutionStates, ...arc.failureStates]
    const isEnding = endings.some((ending) => ending.beat === beat.id)
    // A beat that has not been played yet is still presentable, even if every successor is
    // condition-blocked. Once it has been played and has nowhere to go, it is stranded.
    const played = state.narrative.storyletCooldowns[`${arc.id}:${beat.id}`] !== undefined
    runtime.stranded = played && !isEnding && nextBeat(arc, beat, ctx) === null
    if (runtime.stranded) stranded.push(id)
  }
  return stranded
}

/** Whether the owner's belief makes a reaction rule apply, when the rule names a belief. */
export function believes(
  state: GameState,
  character: string,
  fact: string,
  belief: string,
): boolean {
  const memory = state.narrative.characterStates[character]?.memory
  if (!memory) return false
  return memory.believes[fact] === belief
}
