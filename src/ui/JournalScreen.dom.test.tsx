/**
 * The Journal's interaction contract, driven through the real component in jsdom.
 *
 * These tests click the section tabs, move them with arrow keys, cross every thread
 * filter, type and clear the search, select a thread, and fire Show on map. They also
 * cover the empty-thread fallback, so a wiring change cannot silently leave the surface
 * on the wrong tab or a dead detail pane.
 */

// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { Journal } from './JournalScreen'

afterEach(() => {
  cleanup()
  useGameStore.setState({ screen: 'title', state: null })
})

function seedJournal(options: { completed?: boolean; empty?: boolean } = {}): void {
  const store = useGameStore.getState()
  store.start({ seed: 'journal-dom' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the journal test state did not start')

  state.narrative.pending = null
  state.player.location = 'dest.ugarit'
  state.calendar.day = 5
  state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
  state.narrative.contracts = []
  state.narrative.promises = []
  state.narrative.arcStates = {}

  if (!options.empty) {
    state.narrative.contracts.push(
      {
        contract: 'contract.ugarit.grain-palace',
        status: 'open',
        acceptedDay: 0,
        dueDay: 12,
        reward: 18,
        penalty: 4,
      },
      {
        contract: 'contract.cyprus.tin-ada',
        status: 'open',
        acceptedDay: 0,
        dueDay: 20,
        reward: 34,
      },
    )
    if (options.completed !== false) {
      state.narrative.contracts.push({
        contract: 'contract.ugarit.escort-sibtu',
        status: 'completed',
        acceptedDay: 0,
        dueDay: 8,
        reward: 20,
        closedDay: 4,
      })
    }
    state.narrative.promises.push({
      id: 'promise.amnit.witness',
      character: 'char.ugarit.amnit',
      kind: 'promise',
      owedBy: 'player',
      text: 'Stand as Amnit’s witness when she collects the debt',
      openedDay: 0,
      status: 'open',
    })
    state.narrative.arcStates['arc.amnit.ledger'] = {
      arc: 'arc.amnit.ledger',
      owner: 'char.ugarit.amnit',
      current: 'collection',
      flags: { 'thread.known': true },
      lastAdvanced: 0,
      visibility: 'offscreen',
      stranded: false,
    }
  }

  useGameStore.setState({
    state,
    screen: 'journal',
    feedback: null,
    sceneExit: null,
    timePassed: null,
    mapPlace: null,
    mapDepth: 'local',
    travelRoute: null,
  })
}

function tab(name: RegExp): HTMLElement {
  return screen.getByRole('tab', { name })
}

function selectedTab(): HTMLElement {
  const tabpanel = screen.getByRole('tabpanel')
  const id = tabpanel.getAttribute('aria-labelledby')
  const selected = document.querySelector<HTMLElement>(`#${id}`)
  if (!selected) throw new Error('the journal tabpanel has no selected tab')
  return selected
}

function threadRows(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.thread-index [data-thread]'))
}

function detail(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-thread-detail]')
}

describe('the Journal interactions', () => {
  it('opens on Threads and switches every section by pointer', async () => {
    seedJournal()
    const user = userEvent.setup()
    render(<Journal />)

    expect(selectedTab()).toBe(tab(/^Threads,/))
    expect(detail()).not.toBeNull()

    await user.click(tab(/^Entries,/))
    expect(selectedTab()).toBe(tab(/^Entries,/))
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe('journal-tab-entries')
    expect(detail()).toBeNull()

    await user.click(tab(/^Codex$/))
    expect(selectedTab()).toBe(tab(/^Codex$/))
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe('journal-tab-codex')

    await user.click(tab(/^Conversation,/))
    expect(selectedTab()).toBe(tab(/^Conversation,/))
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe('journal-tab-log')

    await user.click(tab(/^Threads,/))
    expect(selectedTab()).toBe(tab(/^Threads,/))
    expect(detail()).not.toBeNull()
  })

  it('moves the tab selection and focus with the arrow keys', async () => {
    seedJournal()
    const user = userEvent.setup()
    render(<Journal />)

    const threads = tab(/^Threads,/)
    threads.focus()
    await user.keyboard('{ArrowRight}')
    expect(selectedTab()).toBe(tab(/^Entries,/))
    expect(document.activeElement).toBe(tab(/^Entries,/))

    await user.keyboard('{ArrowLeft}')
    expect(selectedTab()).toBe(tab(/^Threads,/))
    expect(document.activeElement).toBe(threads)

    await user.keyboard('{End}')
    expect(selectedTab()).toBe(tab(/^Conversation,/))
    expect(document.activeElement).toBe(tab(/^Conversation,/))

    await user.keyboard('{Home}')
    expect(selectedTab()).toBe(tab(/^Threads,/))
    expect(document.activeElement).toBe(threads)
  })

  it('crosses Active, Here, Done and All, and shows an empty Done state', async () => {
    seedJournal()
    const user = userEvent.setup()
    render(<Journal />)

    expect(threadRows()).toHaveLength(4)
    await user.click(screen.getByRole('button', { name: /^Here:/ }))
    expect(threadRows()).toHaveLength(3)
    expect(document.querySelector('.codex-count')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '4 active · 3 here',
    )

    await user.click(screen.getByRole('button', { name: /^Done:/ }))
    expect(threadRows()).toHaveLength(1)
    expect(detail()?.dataset.threadDetail).toBe('contract.ugarit.escort-sibtu')

    await user.click(screen.getByRole('button', { name: /^All:/ }))
    expect(threadRows()).toHaveLength(5)

    await user.click(screen.getByRole('button', { name: /^Active:/ }))
    expect(threadRows()).toHaveLength(4)

    cleanup()
    seedJournal({ completed: false })
    render(<Journal />)
    await user.click(screen.getByRole('button', { name: /^Done:/ }))
    expect(threadRows()).toHaveLength(0)
    expect(screen.getByText('No thread is in this list.')).toBeTruthy()
    expect(detail()).toBeNull()
  })

  it('searches, clears, selects a thread and opens its place on the world chart', async () => {
    seedJournal()
    const user = userEvent.setup()
    render(<Journal />)

    const search = screen.getByRole('searchbox', { name: 'Filter threads' })
    await user.type(search, 'ingots')
    expect(threadRows()).toHaveLength(1)
    expect(detail()?.dataset.threadDetail).toBe('contract.cyprus.tin-ada')

    await user.clear(search)
    expect(threadRows()).toHaveLength(4)

    await user.click(
      document.querySelector<HTMLElement>('[data-thread="contract.cyprus.tin-ada"]')!,
    )
    const away = detail()
    expect(away?.dataset.threadDetail).toBe('contract.cyprus.tin-ada')
    expect(within(away!).getByRole('heading', { name: 'Two ingots for the smith' })).toBeTruthy()

    await user.click(within(away!).getByRole('button', { name: 'Show on map' }))
    const store = useGameStore.getState()
    expect(store.screen).toBe('map')
    expect(store.mapPlace).toBe('dest.cyprus')
    expect(store.mapDepth).toBe('world')
  })

  it('names what an arc costs the person who is waiting', async () => {
    seedJournal()
    const user = userEvent.setup()
    render(<Journal />)

    await user.click(document.querySelector<HTMLElement>('[data-thread="arc.amnit.ledger"]')!)
    const pane = detail()
    expect(pane?.dataset.threadDetail).toBe('arc.amnit.ledger')
    expect(pane?.querySelector('.thread-stakes')?.textContent).toContain('household')
  })

  it('falls back to Entries when no thread exists, and Threads still explains the empty ledger', async () => {
    seedJournal({ empty: true })
    const user = userEvent.setup()
    render(<Journal />)

    expect(selectedTab()).toBe(tab(/^Entries,/))
    expect(threadRows()).toHaveLength(0)
    await user.click(tab(/^Threads,/))
    expect(selectedTab()).toBe(tab(/^Threads,/))
    expect(screen.getByText('Nothing is open. Ask at the gate or in the market.')).toBeTruthy()
  })

  it('opens a ledger of settled work on Threads, Done, with its row in view', () => {
    seedJournal()
    const state = useGameStore.getState().state
    if (!state) throw new Error('the journal test state did not start')
    // One finished contract and nothing live: the common shape after a delivery.
    state.narrative.contracts = state.narrative.contracts.filter(
      (record) => record.status === 'completed',
    )
    state.narrative.promises = []
    state.narrative.arcStates = {}
    render(<Journal />)

    expect(selectedTab()).toBe(tab(/^Threads, 1/))
    expect(threadRows()).toHaveLength(1)
    expect(screen.getByRole('button', { name: /^Done: 1$/ }).getAttribute('aria-pressed')).toBe(
      'true',
    )
  })
})
