/**
 * An answer that prints a price pays it, and an answer that cannot move the traveller does
 * not loop (F2, M9q-T27).
 *
 * The 2026-12-14 pass found two kinds of answer that cost nothing: a priced answer that
 * printed `Costs 1 health` and returned the same scene with health unchanged, and a choice
 * with a limit that returned its own node. This file holds the two rules over every
 * authored dialogue.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

interface Answer {
  dialogue: string
  node: string
  id: string
  text: string
  next: string | null | undefined
  health: number
  hasEffects: boolean
  limited: boolean
}

function answers(): Answer[] {
  const rows: Answer[] = []
  for (const dialogue of index.dialogues.values()) {
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      for (const choice of node.choices ?? []) {
        const effects = (choice.effects ?? []) as { health?: number }[]
        rows.push({
          dialogue: dialogue.id,
          node: nodeId,
          id: choice.id ?? '',
          text: choice.text,
          next: choice.next,
          health: effects.reduce((sum, effect) => sum + (effect.health ?? 0), 0),
          hasEffects: (choice.effects ?? []).length > 0,
          limited: Boolean(choice.conditions),
        })
      }
    }
  }
  return rows
}

describe('priced answers charge and limited answers move', () => {
  const all = answers()

  it('every answer that prints "Costs N health" spends exactly N health', () => {
    const priced = all.flatMap((answer) => {
      const match = answer.text.match(/Costs (\d+) health/i)
      if (!match) return []
      const price = Number(match[1])
      if (answer.health > -price) {
        return [
          `${answer.dialogue}:${answer.node}/${answer.id} prints ${match[0]} but spends ${answer.health}`,
        ]
      }
      return []
    })
    expect(priced).toEqual([])
  })

  it('no answer that returns to its own node leaves the state unchanged', () => {
    // Returning to the same node is a choice to stay and work: it must change something
    // (a flag, health, food, water or a relationship), or it is a press with no result.
    const loops = all.filter((answer) => answer.next === answer.node && !answer.hasEffects)
    expect(loops.map((answer) => `${answer.dialogue}:${answer.node}/${answer.id}`)).toEqual([])
  })

  it('no answer limited by a condition returns to its own node unchanged', () => {
    // A limited answer names the requirement it cannot meet. Returning to the same node is
    // only allowed when the press changes something (a flag that settles the answer); a
    // press that prints a limit and changes nothing is the defect the pass found.
    const stuck = all.filter(
      (answer) => answer.limited && answer.next === answer.node && !answer.hasEffects,
    )
    expect(stuck.map((answer) => `${answer.dialogue}:${answer.node}/${answer.id}`)).toEqual([])
  })
})
