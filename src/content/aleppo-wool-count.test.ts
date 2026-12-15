/**
 * Aleppo's local thread, read from the shipped pack.
 *
 * The wool count is one scene, not an arc: the temple's steward reads her tally, Abdi-milku
 * reads the gate's, and the share was counted twice. These assertions cover the wiring the
 * nine scenarios cannot show — that the market stages the event, that the non-violent routes
 * exist, that the two outcomes write their flags, and that the journal, fact and cast want
 * all point at the same scene.
 */

import { describe, expect, it } from 'vitest'

import scenario from '@engine/scenarios/m9l-aleppo-wool-count-01.json'
import { runScenario, type Scenario } from '@engine/testing'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const EVENT = 'evt.aleppo.wool-count'
const DIALOGUE = 'dlg.aleppo.wool-count'

describe('Aleppo wool-count thread', () => {
  it('is staged by the market and opens the wool-count scene', () => {
    const event = index.events.get(EVENT)
    if (!event) throw new Error('the pack is missing the Aleppo wool-count event')
    expect(event.place).toBe('act.aleppo.market')
    expect(event.scene).toBe(DIALOGUE)
  })

  it('offers non-violent routes through the count', () => {
    const dialogue = index.dialogues.get(DIALOGUE)
    if (!dialogue) throw new Error('the pack is missing the Aleppo wool-count dialogue')
    const choices = Object.values(dialogue.nodes).flatMap((node) => node.choices ?? [])
    const ids = new Set(choices.map((choice) => choice.id))
    for (const id of [
      'ask-to-hear-both-counts',
      'stand-with-the-factor',
      'ask-the-steward-to-check',
    ]) {
      expect(ids.has(id), `missing non-violent route ${id}`).toBe(true)
    }
  })

  it('writes a settled or left outcome flag from its endings', () => {
    const dialogue = index.dialogues.get(DIALOGUE)
    if (!dialogue) throw new Error('the pack is missing the Aleppo wool-count dialogue')
    const flags = new Set(
      Object.values(dialogue.nodes)
        .flatMap((node) => node.choices ?? [])
        .flatMap((choice) => choice.effects ?? [])
        .map((effect) => ('flag' in effect ? effect.flag : undefined))
        .filter((flag): flag is string => typeof flag === 'string'),
    )
    expect(flags.has('aleppo.wool-count.settled')).toBe(true)
    expect(flags.has('aleppo.wool-count.left')).toBe(true)
  })

  it('keeps its journal, fact and cast want on the same scene', () => {
    expect(index.journal.has('journal.aleppo.wool')).toBe(true)
    expect(index.facts.has('aleppo.wool-counted-by-bale')).toBe(true)
    const abdi = index.characters.get('char.aleppo.abdi-milku')
    const want = abdi?.wants?.find(
      (entry) => typeof entry !== 'string' && entry.id === 'the-count-settled',
    )
    if (!want || typeof want === 'string') throw new Error('Abdi-milku has no wool-count want')
    expect(want.scene).toBe(DIALOGUE)
  })

  it('runs the settled scenario through the engine runner and writes the flag', () => {
    const result = runScenario(scenario as unknown as Scenario, index)
    expect(result.failures).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.finalState.player.flags['aleppo.wool-count.settled']).toBe(true)
  })
})
