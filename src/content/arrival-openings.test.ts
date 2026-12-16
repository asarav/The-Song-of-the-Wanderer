/**
 * The four authored arrival scenes open on four different moves (G37, M9q-T24).
 *
 * The whole-act pass found the fourth arrival asking what the player carried in the
 * same shape as the ones before it. The Knossos gate now asks for a name the steward
 * knows. This file fails if two arrivals fall back onto one question: it would have
 * failed on the old Knossos text, where both Ugarit and Knossos opened by asking what
 * the traveller carried.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

const ARRIVALS = [
  'dlg.ugarit.arrival',
  'dlg.rhodes.arrival',
  'dlg.pylos.arrival',
  'dlg.knossos.arrival',
] as const

interface Opening {
  key: string
  text: string
  choices: string[]
}

function opening(dialogueId: string): Opening {
  const dialogue = index.dialogues.get(dialogueId)
  if (!dialogue) throw new Error(`no dialogue ${dialogueId}`)
  const node = dialogue.nodes[dialogue.start]
  if (!node) throw new Error(`${dialogueId} has no start node ${dialogue.start}`)
  return {
    key: `${dialogueId}:${dialogue.start}`,
    text: node.text,
    choices: (node.choices ?? []).map((choice) => choice.text),
  }
}

/** The shape the finding named: an opening that asks what the traveller carries. */
const asksCargo = (text: string) => /what do you carry|what you carry|name\. cargo/i.test(text)

/** One sentence per line, lowercased and stripped, so a copy-paste shows up. */
const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim().toLowerCase())
    .filter((sentence) => sentence.length > 24)

describe('the four arrival scenes', () => {
  const openings = ARRIVALS.map(opening)

  it('opens each on its own node', () => {
    expect(new Set(openings.map((entry) => entry.key)).size).toBe(ARRIVALS.length)
  })

  it('asks for cargo in at most one of them', () => {
    const cargo = openings.filter((entry) => asksCargo(entry.text))
    expect(cargo.map((entry) => entry.key)).toHaveLength(1)
  })

  it('points every destination arrival at an authored event for that place', () => {
    for (const destination of index.destinations.values()) {
      const id = destination.onArrival
      if (!id) continue
      const event = index.events.get(id)
      expect(event, `${destination.id} names missing event ${id}`).toBeTruthy()
      expect(event?.scope?.destinations, `${id} is not scoped to ${destination.id}`).toContain(
        destination.id,
      )
      if (event?.scene) {
        expect(index.dialogues.has(event.scene), `${id} names missing scene ${event.scene}`).toBe(
          true,
        )
      }
    }
  })

  it('gives each a different first move', () => {
    for (let a = 0; a < openings.length; a += 1) {
      for (let b = a + 1; b < openings.length; b += 1) {
        const first = openings[a]
        const second = openings[b]
        if (!first || !second) continue
        const shared = first.choices.filter((choice) => second.choices.includes(choice))
        expect(shared, `${first.key} and ${second.key} share a first move`).toEqual([])
        const sharedText = sentences(first.text).filter((sentence) =>
          sentences(second.text).includes(sentence),
        )
        expect(sharedText, `${first.key} and ${second.key} share a sentence`).toEqual([])
      }
    }
  })
})
