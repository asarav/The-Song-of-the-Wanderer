/**
 * The player-facing layer, rendered (M6 visible-surface pass).
 *
 * These tests render the real `App` over the real pack and a seeded save: an open promise,
 * Amnit's arc mid-beat, a character's memory projected as a note the player has been told,
 * a journal entry, and a family whose second generation has activated. They then read the
 * produced markup — not the source — so a section that fails to render, a raw id, or a
 * British spelling in visible copy is a failing test.
 */

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import {
  advanceGenerations,
  applyEvent,
  isEligible,
  isOnCooldown,
  selectEncounter,
  startDialogue,
  storyletCandidates,
} from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import type { GameState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { App } from './App'
import { findBritishSpellings, findMetaNotes } from './copyRules'

/** The visible text of a rendered tree: tags, entities and attributes removed. */
export function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Render whichever screen is current with the seeded save.
 *
 * React's server renderer asks zustand for its *initial* snapshot, so the seeded store is
 * copied onto that snapshot. This is the seam the app's own `<App />` is rendered through;
 * no component is stubbed and no screen is bypassed.
 */
function render(screen: string): string {
  const store = useGameStore
  store.setState({ screen: screen as never })
  Object.assign(store.getInitialState(), store.getState())
  return renderToStaticMarkup(<App />)
}

function seeded(): GameState {
  useGameStore.getState().start({ seed: 'visible-surface' })
  const { state, index } = useGameStore.getState()
  if (!state) throw new Error('the seeded run did not start')

  state.narrative.pending = null
  state.player.location = 'dest.ugarit'

  // A started arc, at its middle beat. The view and the Stories section read this.
  state.narrative.arcStates['arc.amnit.ledger'] = {
    arc: 'arc.amnit.ledger',
    owner: 'char.ugarit.amnit',
    current: 'island-check',
    flags: {},
    lastAdvanced: state.calendar.day,
    visibility: 'offscreen',
    stranded: false,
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

  // A character's own memory: she has heard the family story and doubts it. The player
  // has been told her impression, which is what the People screen may show.
  state.narrative.characterStates['char.ugarit.amnit'] = {
    status: 'alive',
    location: 'dest.ugarit',
    age: 'unknown',
    relationships: {},
    flags: {},
    memory: {
      knows: ['cyprus.ada.blade-for-a-votive'],
      believes: { 'cyprus.ada.blade-for-a-votive': 'doubted' },
      aboutPlayer: { regard: 'warm', deeds: ['carried her tablet'] },
    },
  }
  state.knowledge.characterIndex['char.ugarit.amnit'] = {
    name: 'Amnit',
    notes: ['She thinks you kept your word about the witness.'],
  }
  state.knowledge.journalEntries.push('journal.slice.amnit-met')

  // The hundred-year jump: the smithy's second generation activates and inherits.
  const day = state.calendar.day
  state.calendar.day = 36_000
  const ctx = {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
  advanceGenerations(ctx)
  state.calendar.day = day

  // The hundred-year jump is part of the save these screens render.
  expect(state.narrative.characterStates['char.cyprus.kinyras.ii']?.flags['family.generation']).toBe(
    2,
  )

  useGameStore.setState({ state, index, screen: 'status', placeId: 'act.ugarit.market' })
  return state
}

describe('the rendered interface over a seeded save', () => {
  it('renders the promise, the running arc and its current beat on the Status screen', () => {
    seeded()
    const text = visibleText(render('status'))

    expect(text).toContain('Promises')
    expect(text).toContain('Stand as Amnit’s witness when she collects the debt')
    expect(text).toContain('Stories in motion')
    expect(text).toContain('The winter ledger')
    expect(text).toContain('The debt falls due in spring')
    expect(text).toContain('Amnit')
    expect(text).toContain('You promised')
    expect(text).toContain('No day was named.')
    // Neither section is an empty header: both carry their authored content.
    expect(text).not.toContain('No promises stand open.')
    expect(text).not.toContain('Nothing is moving out of your sight.')
    expect(text).not.toContain('arc.amnit.ledger')
    expect(text).not.toContain('island-check')
    expect(text).not.toMatch(/\bundefined\b|\bNaN\b/)
  })

  it('renders the player-known memory note and the journal story entry', () => {
    seeded()
    const people = visibleText(render('characters'))
    expect(people).toContain('She thinks you kept your word about the witness.')
    expect(people).not.toContain('char.ugarit.amnit')

    const journal = visibleText(render('journal'))
    expect(journal).toContain('Journal')
    expect(journal).toContain('Amnit of the harbor')
    expect(journal).toContain('If I need a name vouched for at the harbor')
    expect(journal).not.toContain('journal.slice.amnit-met')
  })

  it('renders Yada’s temple storylet from the pool, and its cooldown is not a blank scene', () => {
    const state = seeded()
    const index = useGameStore.getState().index

    state.player.flags['yada.free-lesson'] = true
    state.narrative.pending = null
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }

    const candidates = storyletCandidates(index, 'dest.ugarit', ['temple'])
    expect(candidates.map((entry) => entry.event)).toContain('evt.ugarit.yada-archive')
    const event = selectEncounter(ctx, candidates)
    expect(event?.id).toBe('evt.ugarit.yada-archive')
    if (!event) throw new Error('the temple pool did not draw the archive storylet')
    applyEvent(ctx, event)

    useGameStore.setState({ state: ctx.state, screen: 'scene' })
    const scene = visibleText(render('scene'))
    expect(scene).toContain('The archive is moving')
    expect(scene).toContain('Take the other handle')
    expect(scene).not.toMatch(/\bundefined\b|\bNaN\b/)

    // The storylet is now on cooldown: the pool must not hand it out again, and whatever
    // the next temple scene is, it renders.
    expect(isOnCooldown(ctx.state, event)).toBe(true)
    expect(isEligible(ctx.state, event, ctx.content, ctx.rng, index)).toBe(false)
    ctx.state.narrative.pending = null
    const next = selectEncounter(ctx, candidates)
    expect(next?.id).not.toBe('evt.ugarit.yada-archive')
    if (next) {
      applyEvent(ctx, next)
      useGameStore.setState({ state: ctx.state, screen: 'scene' })
      const following = visibleText(render('scene'))
      expect(following.length).toBeGreaterThan(120)
      expect(following).not.toMatch(/\bundefined\b|\bNaN\b/)
    } else {
      useGameStore.setState({ state: ctx.state, screen: 'destination' })
      expect(visibleText(render('destination'))).toContain('Ugarit')
    }
  })

  it('names every place in the one dialect the player reads', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    const problems: string[] = []

    for (const destination of index.destinations.values()) {
      state.player.location = destination.id
      for (const place of destination.places) {
        useGameStore.setState({ placeId: place.id, screen: 'place' })
        const text = visibleText(render('place'))
        if (!text.includes(place.name)) problems.push(`${place.id}: missing its own name`)
        for (const word of findBritishSpellings(text)) problems.push(`${place.id}: ${word}`)
        for (const phrase of findMetaNotes(text)) problems.push(`${place.id}: ${phrase}`)
        expect(text).not.toMatch(/\bundefined\b|\bNaN\b/)
      }
    }

    expect(problems).toEqual([])
    // The raw enum used to reach the screen: a harbor place said "harbour" in its tag.
    const harbour = index.destinations.get('dest.ugarit')?.places.find((p) => p.kind === 'harbour')
    expect(harbour).toBeDefined()
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ placeId: harbour?.id, screen: 'place' })
    const tag = visibleText(render('place'))
    expect(tag).toContain('The harbor')
    expect(tag).toContain('harbor')
    expect(tag).not.toContain('harbour')
  })

  it('renders the Cypriot temple storylet from its pool, with its scene prose', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    state.player.location = 'dest.cyprus'
    state.narrative.pending = null

    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const candidates = storyletCandidates(index, 'dest.cyprus', ['temple'])
    const votive = candidates.find((entry) => entry.event === 'evt.cyprus.temple-votive')
    expect(votive).toBeDefined()
    const event = selectEncounter(ctx, votive ? [votive] : [])
    expect(event?.id).toBe('evt.cyprus.temple-votive')
    if (!event) throw new Error('the temple pool did not draw the votive storylet')
    applyEvent(ctx, event)

    useGameStore.setState({ state: ctx.state, screen: 'scene' })
    const scene = visibleText(render('scene'))
    expect(scene).toContain('The shrine above the harbor keeps a low fire')
    expect(scene).toContain('a shelf of small clay figures')
    expect(scene).toContain('a promise somebody could not keep in person')
    expect(scene).toContain('Continue')
    expect(scene).not.toMatch(/\bundefined\b|\bNaN\b/)
  })

  it.each([
    ['dlg.ugarit.archive.baskets', 'The new archive smells of straw and dust', 'Read the two names aloud.'],
    ['dlg.ugarit.archive.lamp', 'The archive door is sealed', 'Hold the lamp steady.'],
    ['dlg.ugarit.temple.hymn-short', 'The temple is empty except for the lamps', 'Ask her to sing both.'],
    ['dlg.cyprus.yard.pouring', 'The blade lies on the bench', 'Ask who promised it.'],
    ['dlg.ugarit.market.weighing', 'Amnit stands at the beam scale', 'Hold the beam and call it level when it is.'],
    ['dlg.cyprus.harbour.net', 'A net lies spread on the shingle', 'Hold the edge of the net while she works the knot.'],
  ])('renders %s from its first beat with its first choice', (dialogue, anchor, choice) => {
    const state = seeded()
    const index = useGameStore.getState().index
    state.player.location = dialogue.includes('cyprus') ? 'dest.cyprus' : 'dest.ugarit'
    state.narrative.pending = null
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    expect(startDialogue(ctx, dialogue)).toBeNull()
    useGameStore.setState({ state: ctx.state, screen: 'scene' })
    const text = visibleText(render('scene'))
    expect(text).toContain(anchor)
    expect(text).toContain(choice)
    expect(text).not.toMatch(/\bundefined\b|\bNaN\b/)
  })

  it('renders every seeded screen without a British spelling or a note about the drawing', () => {
    const state = seeded()
    const index = useGameStore.getState().index

    // A scene too: the temple storylet's prose is player-facing copy.
    state.player.flags['yada.free-lesson'] = true
    state.narrative.pending = null
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    const storylet = selectEncounter(
      ctx,
      storyletCandidates(index, 'dest.ugarit', ['temple']),
    )
    if (storylet) applyEvent(ctx, storylet)
    useGameStore.setState({ state: ctx.state, screen: 'scene' })

    const anchors: Record<string, string> = {
      status: 'Promises',
      characters: 'People',
      journal: 'Journal',
      destination: 'Ugarit',
      map: 'Map',
      codex: 'Codex',
      routes: 'Roads you know',
      market: 'Market',
      cargo: 'Cargo',
      settings: 'Settings',
      place: 'The market',
      night: 'Ugarit',
      factions: 'Factions',
      languages: 'Languages',
      save: 'Save',
      scene: 'The archive is moving',
    }
    const problems: string[] = []
    for (const [screen, anchor] of Object.entries(anchors)) {
      const text = visibleText(render(screen))
      // A blank or truncated screen would pass a spelling scan silently.
      if (!text.includes(anchor)) problems.push(`${screen}: missing "${anchor}"`)
      if (text.length < 200) problems.push(`${screen}: only ${text.length} characters rendered`)
      for (const word of findBritishSpellings(text)) problems.push(`${screen}: ${word}`)
      for (const phrase of findMetaNotes(text)) problems.push(`${screen}: ${phrase}`)
      if (/\bundefined\b|\bNaN\b/.test(text)) problems.push(`${screen}: undefined or NaN`)
      const ids = text.match(
        /\b(?:char|dlg|evt|place|dest|fact|good|route|region|lang|journal|codex|rumou?r|family|arc|phase|season|culture|faction|item|deed|promise|art)\.[a-z][\w.-]*/gi,
      )
      if (ids) problems.push(`${screen}: raw id ${[...new Set(ids)].join(', ')}`)
    }

    // The two screens reached before a run: the title and the world gallery. They render
    // only with no save, so they are scanned last.
    const preRun: [string, string][] = [
      ['title', 'The Song of the Wanderer'],
      ['world', 'The world in 1230 BCE'],
    ]
    for (const [screen, anchor] of preRun) {
      useGameStore.setState({ state: null, screen: screen as never })
      Object.assign(useGameStore.getInitialState(), useGameStore.getState())
      const text = visibleText(renderToStaticMarkup(<App />))
      if (!text.includes(anchor)) problems.push(`${screen}: missing "${anchor}"`)
      if (text.length < 200) problems.push(`${screen}: only ${text.length} characters rendered`)
      for (const word of findBritishSpellings(text)) problems.push(`${screen}: ${word}`)
      for (const phrase of findMetaNotes(text)) problems.push(`${screen}: ${phrase}`)
      if (/\bundefined\b|\bNaN\b/.test(text)) problems.push(`${screen}: undefined or NaN`)
    }
    expect(problems).toEqual([])
  })
})
