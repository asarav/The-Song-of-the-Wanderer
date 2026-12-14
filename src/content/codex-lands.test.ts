/**
 * Every land the traveller can reach has something to read about it (M9q-T08).
 *
 * A place entry in the Codex unlocks on a fact. So each destination needs an entry, an
 * entry needs the fact it names, and that fact needs an authored source the traveller can
 * meet — here the arrival event or an arrival scene. The seven lands added on 2026-12-14
 * (Byblos, Kadesh, Hattusa, Knossos, Pylos, Rhodes, Mycenae) are the ones this guards.
 */

import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '@engine/content'
import { loadContentIndex } from '@store/content'

const index: ContentIndex = loadContentIndex()

const NEW_LANDS = ['byblos', 'kadesh', 'hattusa', 'knossos', 'pylos', 'rhodes', 'mycena'] as const

/** Every fact an authored effect can teach: arrival events and dialogue answers. */
function taughtFacts(content: ContentIndex): Map<string, string> {
  const sources = new Map<string, string>()
  for (const event of content.events.values()) {
    for (const effect of event.effects ?? []) {
      const fact = (effect as { knowledge?: { fact?: string } }).knowledge?.fact
      if (fact) sources.set(fact, event.id)
    }
  }
  for (const dialogue of content.dialogues.values()) {
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      for (const choice of node.choices ?? []) {
        for (const effect of choice.effects ?? []) {
          const fact = (effect as { knowledge?: { fact?: string } }).knowledge?.fact
          if (fact) sources.set(fact, `${dialogue.id}:${nodeId}`)
        }
      }
    }
  }
  return sources
}

const taught = taughtFacts(index)

describe('the Codex holds every land', () => {
  it('gives every destination a place entry', () => {
    for (const destination of index.destinations.values()) {
      const entry = [...index.codex.values()].find(
        (candidate) =>
          candidate.category === 'place' &&
          candidate.id === `codex.${destination.id.replace('dest.', '')}`,
      )
      expect(entry, `${destination.id} has no codex entry`).toBeDefined()
      expect(entry?.beatArt?.length ?? 0, `${entry?.id} has no picture`).toBeGreaterThan(0)
    }
  })

  it('unlocks each entry on a fact that exists', () => {
    for (const entry of index.codex.values()) {
      const fact = entry.unlockedBy as { knowsFact?: string } | undefined
      if (!fact?.knowsFact) continue
      expect(index.facts.get(fact.knowsFact), `${entry.id} names ${fact.knowsFact}`).toBeDefined()
    }
  })

  it('teaches the seven new lands on arrival', () => {
    for (const land of NEW_LANDS) {
      const factId = `dest.${land}.control`
      const fact = index.facts.get(factId)
      expect(fact, `no fact ${factId}`).toBeDefined()
      expect(fact?.subject).toBe(`dest.${land}`)
      expect(taught.get(factId), `${factId} is never taught`).toBeDefined()
    }
  })
})
