/**
 * The authored arrival scenes through the real screen, not the static reader.
 *
 * Each landfall is paced over more than one beat, so its answers appear only after
 * Continue. These tests drive every scene to its closing answer and assert the authored
 * Codex fact on the save, the scene exit and return to the map, and the absence of the old
 * terminal flag and of any item or money change the scene does not author.
 */

// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { App } from './App'

beforeAll(() => {
  // jsdom does not implement scrolling; the screen calls it only to bring a new beat into view.
  Object.defineProperty(window, 'scrollTo', { value: () => undefined, writable: true })
})

afterEach(() => {
  cleanup()
  useGameStore.setState({ screen: 'title', state: null })
})

const arrivals = [
  {
    dialogue: 'dlg.rhodes.arrival',
    node: 'quay',
    location: 'dest.rhodes',
    firstBeat: /comes up as two harbors/,
    choices: ['Ask which harbor takes a foreign hull.', 'Choose the north harbor.'],
    outcome: 'The clerk marks the north harbor on your board and turns to the next hull.',
    fact: 'rhodes.two-harbors-one-dues-list',
    retiredFlag: 'rhodes.north-harbor',
  },
  {
    dialogue: 'dlg.knossos.arrival',
    node: 'gate',
    location: 'dest.knossos',
    firstBeat: /road up from the harbor ends at a wall/,
    choices: [
      'Ask what the steward counts.',
      'Say you know no one here.',
      'Ask how long the yard waits.',
      'Find someone the steward remembers.',
    ],
    outcome: 'You begin asking the yard who the steward remembers.',
    fact: 'knossos.wool-is-counted-in-the-old-storerooms',
    retiredFlag: 'knossos.yard-waiting',
  },
  {
    dialogue: 'dlg.pylos.arrival',
    node: 'landing',
    location: 'dest.pylos',
    firstBeat: /bay is shallow and warm/,
    choices: ['Give your name and cargo.', 'Correct the number.', 'Step back and go.'],
    outcome: 'You keep the month in mind: the bay record is read at the palace once a month.',
    fact: 'pylos.the-bay-record-is-read-monthly',
    retiredFlag: 'pylos.bay-record',
  },
] as const

async function choose(user: ReturnType<typeof userEvent.setup>, label: string): Promise<void> {
  for (let step = 0; step < 8; step += 1) {
    const choice = screen
      .queryAllByRole('button')
      .find((button) => button.textContent?.trim().startsWith(label))
    if (choice) {
      await user.click(choice)
      return
    }
    const next = screen.queryByRole('button', { name: 'Continue' })
    if (!next) {
      const available = screen
        .getAllByRole('button')
        .map((button) => button.textContent)
        .join(' | ')
      throw new Error(`No "${label}" and no Continue. Buttons: ${available}`)
    }
    await user.click(next)
  }
  throw new Error(`"${label}" did not appear within eight beats.`)
}

describe('an authored arrival scene', () => {
  it.each(arrivals)('drives $dialogue to its closing answer and outcome', async (arrival) => {
    const store = useGameStore.getState()
    store.start({ seed: `arrival-dom-${arrival.location}` })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the arrival test state did not start')

    const beforeFlags = structuredClone(state.player.flags)
    const beforeInventory = structuredClone(state.player.inventory)
    const beforeMoney = state.player.money
    expect(state.knowledge.entries.some((entry) => entry.fact === arrival.fact)).toBe(false)
    expect(state.player.flags[arrival.retiredFlag]).toBeUndefined()

    state.player.location = arrival.location
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: arrival.dialogue,
      node: arrival.node,
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })

    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByText(arrival.firstBeat)).toBeTruthy()

    for (const choice of arrival.choices) await choose(user, choice)

    const after = useGameStore.getState().state
    if (!after) throw new Error('the arrival test state disappeared')
    const closed = useGameStore.getState()
    expect(after.narrative.pending).toBeNull()
    expect(closed.screen).toBe('scene')
    expect(closed.sceneClosure?.text).toBe(arrival.outcome)
    expect(closed.sceneExit).toBeNull()
    expect(after.knowledge.entries.filter((entry) => entry.fact === arrival.fact)).toHaveLength(1)
    expect(after.player.flags[arrival.retiredFlag]).toBeUndefined()
    expect(after.player.flags).toEqual(beforeFlags)
    expect(after.player.inventory).toEqual(beforeInventory)
    expect(after.player.money).toBe(beforeMoney)

    // The closing step has one way out; pressing it returns to the map.
    const leave = screen.getByRole('button', { name: /^(Leave |End talk)/ })
    await user.click(leave)
    expect(useGameStore.getState().sceneClosure).toBeNull()
    expect(useGameStore.getState().screen).toBe('map')
  })
})

describe('an answer that keeps its scene open', () => {
  it('reads out the line the answer printed under the prose', async () => {
    const store = useGameStore.getState()
    store.start({ seed: 'borrowed-work-dom' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the work test state did not start')
    // The borrowed life's work list answers inside one node; before this line the three
    // jobs changed a counter and left the prose saying the press still leaked.
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.act1.borrowed-life',
      node: 'work',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null, answerOutcome: null })

    const user = userEvent.setup()
    render(<App />)

    // The choice's accessible name carries its cost, so it is matched by its words.
    const mend = await screen.findByRole('button', { name: /Mend the seam on the press/ })
    await user.click(mend)

    expect(useGameStore.getState().state?.narrative.pending?.node).toBe('work')
    expect(screen.getByText('The seam holds, and your hands are split by noon.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Mend the seam on the press/ })).toBeNull()
  })
})
