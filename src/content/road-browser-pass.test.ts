/**
 * Two browser-pass findings proved on the runtime path.
 *
 * R9: the copy at the setting-out beat buys bread, and the pack must get it.
 * R10: the dry well's shepherd promises a track, and the track must be takeable.
 *
 * Both are driven with the commands a player gives, not by reading the content file.
 */

import { describe, expect, it } from 'vitest'

import { reduce, type Command } from '@engine/kernel'
import { createInitialState, type GameState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

/** A run on the inland road, already moving, with its first scene open or one day away. */
function setOut(seed: string): { state: GameState; run: (command: Command) => GameState } {
  const route = index.routes.get('route.ugarit-emar')
  if (!route) throw new Error('route.ugarit-emar is missing')
  const mode = route.modes.find((candidate) => candidate.id === 'mode.own-pace') ?? route.modes[0]
  if (!mode) throw new Error('route.ugarit-emar has no mode to walk')

  let state = createInitialState({
    seed,
    location: route.from,
    money: 60,
    food: 8,
    water: 8,
    knownRoutes: [route.id],
    knownDestinations: [route.from, route.to],
  })
  // The Act I thread has its own fixtures; this road is the subject here.
  state.player.flags['act1.seen.dying-man'] = true

  const run = (command: Command): GameState => {
    const result = reduce(state, command, index)
    if (result.rejected) throw new Error(`${command.type} refused: ${result.rejected.reason}`)
    state = result.state
    return state
  }

  run({ type: 'travel', route: route.id, mode: mode.id })
  for (let day = 0; day < 3 && !state.narrative.pending; day += 1) {
    run({ type: 'advanceTime', days: 1 })
  }

  return { state, run }
}

describe('the setting-out bread (R9)', () => {
  it('puts the bread the copy buys into the pack', () => {
    const { state, run } = setOut('bread-reaches-pack')
    const pending = state.narrative.pending
    if (!pending) throw new Error('the crossing opened no scene')
    const node = index.dialogues.get(pending.dialogue)?.nodes[pending.node]
    if (!node) throw new Error(`${pending.dialogue}:${pending.node} is missing`)
    expect(pending.dialogue).toBe('dlg.road.departure')
    expect(node.text).toMatch(/You buy bread/)

    const before = state.player.food
    const choice = node.choices[0]
    if (!choice) throw new Error('the setting-out beat has no answer')

    const after = run({ type: 'chooseDialogue', choice: 0 })

    expect(after.player.food).toBe(before + 2)
  })
})

describe("the shepherd's track (R10)", () => {
  it('pays the day the track saves', () => {
    const { state, run } = setOut('stones-found')
    const dialogue = index.dialogues.get('dlg.road.water')
    const node = dialogue?.nodes['well-shared']
    if (!dialogue || !node) throw new Error('dlg.road.water:well-shared is missing')
    // The well is a road scene, staged anywhere; put it in front of the traveller.
    state.narrative.pending = { kind: 'dialogue', dialogue: dialogue.id, node: 'well-shared' }
    state.player.water = 3

    const stones = node.choices.findIndex(
      (choice) => choice.text === 'Look for the stones he drew.',
    )
    expect(stones).toBeGreaterThanOrEqual(0)

    const after = run({ type: 'chooseDialogue', choice: stones })

    expect(after.player.water).toBe(4)
    expect(after.narrative.pending).toBeNull()
  })

  it('leaves the promise as the only other road', () => {
    const { state } = setOut('stones-passed')
    const node = index.dialogues.get('dlg.road.water')?.nodes['well-shared']
    if (!node) throw new Error('dlg.road.water:well-shared is missing')
    expect(node.choices.map((choice) => choice.text)).toEqual([
      'Look for the stones he drew.',
      'Go on toward the next water.',
    ])
    expect(state.narrative.pending?.dialogue).toBe('dlg.road.departure')
  })
})
