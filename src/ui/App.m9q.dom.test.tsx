/**
 * What the 2026-12-13 whole-act pass asked of the shell (M9q-T02, T08, T19, T21).
 *
 * The Act I ending card is one card with no toast over it. The prologue is two pages of
 * world and then the shore. A conflict is drawn once. The skip link is the first tab stop
 * and says what it skips to. A scene plate is a plate: its file is a real picture and the
 * one frame loads it eagerly, so the 1.6 px strip cannot come back.
 */

// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { decode } from 'jpeg-js'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { App } from './App'
import { ART } from './art'
import { PROLOGUE_BEATS, PROLOGUE_CHOICE_AT } from './title'

beforeAll(() => {
  Object.defineProperty(window, 'scrollTo', { value: () => undefined, writable: true })
  Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
    value: () => Promise.resolve(),
    writable: true,
  })
  Object.defineProperty(window, 'matchMedia', {
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
    writable: true,
  })
})

afterEach(() => {
  cleanup()
  useGameStore.setState({ screen: 'title', state: null, feedback: null })
})

function started(seed: string) {
  useGameStore.getState().start({ seed })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the journey did not start')
  return state
}

describe('the Act I ending card', () => {
  it('holds the heading, the body and the counts in one card, with no toast over it', () => {
    const state = started('m9q-ending-card')
    state.player.flags['act1.curtain'] = true
    useGameStore.setState({
      state,
      screen: 'map',
      feedback: 'A day passes and the road counts it.',
      actCardDismissed: false,
      sceneExit: null,
    })

    render(<App />)

    const card = screen.getByRole('status', { name: 'Act I complete' })
    expect(card.textContent).toContain('Act I is complete')
    expect(card.textContent).toContain('threads closed or failed')
    expect(card.textContent).toContain('What you carried and what you learned go with you.')
    // The feedback line is a toast and would sit over the card (G2). It waits.
    expect(screen.queryAllByRole('status')).toHaveLength(1)
  })
})

describe('the prologue', () => {
  it('is two pages of world and then the shore', () => {
    // G12: the courts of Egypt, Nubia, Hatti, Mycenae, Elam, Shang and the Indus are not
    // read on the way in. Two world pages, then the arrival and the two shore pages.
    expect(PROLOGUE_BEATS).toHaveLength(5)
    expect(PROLOGUE_BEATS[0]?.art).toBe('art.prologue.gate')
    expect(PROLOGUE_BEATS[1]?.art).toBe('art.prologue.bronze')
    expect(PROLOGUE_BEATS[2]?.art).toBe('art.prologue.arrival')
    expect(PROLOGUE_CHOICE_AT).toBe(1)
    expect(PROLOGUE_BEATS.some((beat) => beat.art.startsWith('art.world.'))).toBe(false)
  })
})

describe('the road watch', () => {
  it('is drawn once, with one set of answers', () => {
    const state = started('m9q-road-watch')
    const index = useGameStore.getState().index
    const def = index.conflicts.get('conflict.road.bandits')
    if (!def) throw new Error('the road watch is missing')
    const variant = def.variants[0]
    if (!variant) throw new Error('the road watch has no variant')
    state.narrative.conflict = {
      encounter: def.id,
      variant: variant.id,
      phase: 'fight',
      round: 0,
      distance: 0,
      morale: 7,
      condition: 7,
      fledFailed: false,
      ended: null,
      log: [],
    }
    state.narrative.pending = null
    state.narrative.wild = null
    useGameStore.setState({ state, screen: 'scene', sceneExit: null, feedback: null })

    render(<App />)

    // G32: a second copy made a press land on a stale panel and do nothing.
    expect(screen.queryAllByRole('region', { name: 'A conflict' })).toHaveLength(1)
    expect(screen.queryAllByRole('button', { name: /Trip your opponent/ })).toHaveLength(1)
    expect(screen.queryAllByRole('button', { name: /Flee/ })).toHaveLength(1)
  })
})

describe('the reading setting in the run', () => {
  it('stands in Settings as well as the rail, and the two move together', () => {
    window.localStorage.clear()
    started('m9q-text-size')
    useGameStore.setState({ screen: 'settings', sceneExit: null, feedback: null })

    render(<App />)

    const selects = screen.getAllByRole('combobox', { name: 'Text size' }) as HTMLSelectElement[]
    expect(selects.length).toBeGreaterThanOrEqual(2)
    fireEvent.change(selects[0]!, { target: { value: 'larger' } })
    expect(document.documentElement.dataset.textSize).toBe('larger')
    expect(selects.every((select) => select.value === 'larger')).toBe(true)
    fireEvent.change(selects[0]!, { target: { value: 'default' } })
    window.localStorage.clear()
  })
})

describe('the skip link', () => {
  it('is the first tab stop and says what it skips to', () => {
    started('m9q-skip-link')
    useGameStore.setState({ screen: 'map' })

    render(<App />)

    const first = document.body.querySelector('a, button, [tabindex]')
    expect(first?.className).toBe('skip-link')
    expect(first?.textContent?.trim()).toBe('Skip to the main screen')
    expect(first?.getAttribute('href')).toBe('#main')
  })
})

describe('a scene plate', () => {
  it('is a real picture the frame loads eagerly, not a strip', () => {
    const art = ART['art.prologue.gate']
    if (!art) throw new Error('the prologue plate is missing')
    // The file itself: a plate narrower than 40 px would be a strip, not a picture.
    const file = readFileSync(join(process.cwd(), 'public', art.src.replace(/^\//, '')))
    const { width, height } = decode(file, { useTArray: true })
    expect(width).toBeGreaterThan(40)
    expect(height).toBeGreaterThan(40)

    started('m9q-plate')
    useGameStore.setState({ screen: 'prologue', state: null })
    render(<App />)
    const img = document.querySelector('.prologue-art img')
    // G34: a lazy plate had no height, so the browser never fetched it.
    expect(img?.getAttribute('loading')).toBe('eager')
    expect(img?.getAttribute('src')).toBe(art.src)
  })
})
