/**
 * Arc validation (M6-T04).
 *
 * An arc says what can happen next. Validation proves that every next step exists, that
 * the owner is a person, and that both a resolution and a failure can actually be reached
 * from the opening beat — an arc that cannot end is a stalled story, not a mystery.
 */

import type { ArcDef, ContentIndex } from '../content'

/** Beat ids reachable from the opening beat, following every `next`. */
export function reachableBeats(arc: ArcDef): Set<string> {
  const ids = new Set(arc.beats.map((beat) => beat.id))
  const reachable = new Set<string>()
  const opening = arc.beats[0]
  if (!opening) return reachable
  const queue = [opening.id]
  while (queue.length > 0) {
    const id = queue.shift()
    if (id === undefined || reachable.has(id) || !ids.has(id)) continue
    reachable.add(id)
    const beat = arc.beats.find((entry) => entry.id === id)
    const next = beat?.next === undefined ? [] : Array.isArray(beat.next) ? beat.next : [beat.next]
    for (const target of next) queue.push(target)
  }
  return reachable
}

/** Terminal beats are the ones no authored step follows. */
export function terminalBeats(arc: ArcDef): string[] {
  return arc.beats
    .filter(
      (beat) => beat.next === undefined || (Array.isArray(beat.next) && beat.next.length === 0),
    )
    .map((beat) => beat.id)
}

export function validateArcs(index: ContentIndex): string[] {
  const problems: string[] = []

  // A scene belongs to the arc that authored it. An event that presents the same scene
  // would consume the beat's next step, so the director and the event scheduler would
  // both believe they own it.
  const arcScenes = new Map<string, string>()
  for (const arc of index.arcs.values()) {
    for (const beat of arc.beats) arcScenes.set(beat.scene, `${arc.id} beat "${beat.id}"`)
  }

  for (const arc of index.arcs.values()) {
    if (!index.characters.has(arc.owner)) {
      problems.push(`arc "${arc.id}" is owned by unknown character "${arc.owner}"`)
    }

    const ids = new Set<string>()
    for (const beat of arc.beats) {
      if (ids.has(beat.id)) problems.push(`arc "${arc.id}" has two beats named "${beat.id}"`)
      ids.add(beat.id)
    }

    for (const beat of arc.beats) {
      // The Stories list has to print something a player can read. Without an authored
      // title it can only print the beat id, which is not copy.
      if (!beat.title) {
        problems.push(
          `arc "${arc.id}" beat "${beat.id}" has no title; the Stories list would have to print the id`,
        )
      }
      if (!index.dialogues.has(beat.scene)) {
        problems.push(`arc "${arc.id}" beat "${beat.id}" plays unknown scene "${beat.scene}"`)
      }
      const next = beat.next === undefined ? [] : Array.isArray(beat.next) ? beat.next : [beat.next]
      for (const target of next) {
        if (!ids.has(target)) {
          problems.push(`arc "${arc.id}" beat "${beat.id}" points at unknown beat "${target}"`)
        }
      }
      if (beat.memory && !index.facts.has(beat.memory.fact)) {
        problems.push(
          `arc "${arc.id}" beat "${beat.id}" remembers undeclared fact "${beat.memory.fact}"`,
        )
      }
      for (const [choice, effects] of Object.entries(beat.consequences ?? {})) {
        if (effects.length === 0) {
          problems.push(
            `arc "${arc.id}" beat "${beat.id}" has an empty consequence for choice "${choice}"`,
          )
        }
      }
    }

    const reachable = reachableBeats(arc)
    const endings = [...arc.resolutionStates, ...arc.failureStates]
    for (const ending of endings) {
      if (!ids.has(ending.beat)) {
        problems.push(`arc "${arc.id}" ending "${ending.id}" names unknown beat "${ending.beat}"`)
      } else if (!reachable.has(ending.beat)) {
        problems.push(
          `arc "${arc.id}" ending "${ending.id}" cannot be reached from the opening beat`,
        )
      }
    }

    for (const ending of endings) {
      const beat = arc.beats.find((entry) => entry.id === ending.beat)
      if (beat?.next !== undefined) {
        problems.push(
          `arc "${arc.id}" beat "${ending.beat}" continues after its ending "${ending.id}"`,
        )
      }
    }

    const reachableResolutions = arc.resolutionStates.filter((ending) => reachable.has(ending.beat))
    const reachableFailures = arc.failureStates.filter((ending) => reachable.has(ending.beat))
    if (reachableResolutions.length === 0) {
      problems.push(`arc "${arc.id}" has no resolution reachable from the opening beat`)
    }
    if (reachableFailures.length === 0) {
      problems.push(`arc "${arc.id}" has no failure reachable from the opening beat`)
    }
  }

  for (const event of index.events.values()) {
    const owner = event.scene ? arcScenes.get(event.scene) : undefined
    if (owner) {
      problems.push(
        `event "${event.id}" presents arc-owned scene "${event.scene}" (${owner}); an arrival event must not claim an arc's scene`,
      )
    }
  }

  return problems
}
