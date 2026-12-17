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
  startJourney,
  storyletCandidates,
} from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import { createInitialState, type GameState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { App, Market } from './App'
import { Journal } from './JournalScreen'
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

function renderJournal(initialTab: 'threads' | 'entries' | 'codex' | 'log'): string {
  const store = useGameStore
  store.setState({ screen: 'journal' as never })
  Object.assign(store.getInitialState(), store.getState())
  return renderToStaticMarkup(<Journal initialTab={initialTab} />)
}

function renderJournalDefault(): string {
  const store = useGameStore
  store.setState({ screen: 'journal' as never })
  Object.assign(store.getInitialState(), store.getState())
  return renderToStaticMarkup(<Journal />)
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
    current: 'collection',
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

  state.narrative.contracts.push({
    contract: 'contract.ugarit.grain-palace',
    status: 'open',
    acceptedDay: 0,
    dueDay: 12,
    reward: 18,
    penalty: 4,
  })
  state.narrative.contracts.push({
    contract: 'contract.cyprus.tin-ada',
    status: 'open',
    acceptedDay: 0,
    dueDay: 3,
    reward: 34,
  })
  state.narrative.contracts.push({
    contract: 'contract.ugarit.escort-sibtu',
    status: 'completed',
    acceptedDay: 0,
    dueDay: 8,
    reward: 20,
    closedDay: 4,
  })
  state.calendar.day = 5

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
  expect(state.narrative.characterStates['char.cyprus.pygmalion']?.flags['family.generation']).toBe(
    2,
  )

  useGameStore.setState({ state, index, screen: 'characters', placeId: 'act.ugarit.market' })
  return state
}

describe('the first ten minutes', () => {
  it("renders the three authored arrival scenes' first beats", () => {
    const state = seeded()
    const scenes = [
      {
        dialogue: 'dlg.rhodes.arrival',
        node: 'quay',
        location: 'dest.rhodes',
        prose: 'Rhodes comes up as two harbors.',
      },
      {
        dialogue: 'dlg.knossos.arrival',
        node: 'gate',
        location: 'dest.knossos',
        prose: 'The road up from the harbor ends at a wall',
      },
      {
        dialogue: 'dlg.pylos.arrival',
        node: 'landing',
        location: 'dest.pylos',
        prose: 'The bay is shallow and warm',
      },
    ]

    const index = useGameStore.getState().index
    for (const scene of scenes) {
      state.player.location = scene.location
      state.narrative.pending = null
      const ctx = {
        state,
        index,
        content: createDslContent(index),
        rng: new RngCursor(state.rng),
        events: [],
      }
      expect(startDialogue(ctx, scene.dialogue)).toBeNull()
      expect(ctx.state.narrative.pending?.node).toBe(scene.node)
      useGameStore.setState({ state: ctx.state, screen: 'scene' })
      const text = visibleText(render('scene'))
      expect(text).toContain(scene.prose)
      expect(text).toContain('Continue')
      expect(text).not.toMatch(/\bundefined\b|\bNaN\b/)
    }
  })

  it('shows the first step on a genuinely fresh save', () => {
    useGameStore.getState().start({ seed: 'fresh-onboarding' })
    for (let step = 0; step < 20 && useGameStore.getState().state?.narrative.pending; step += 1) {
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    }
    const state = useGameStore.getState().state
    expect(state?.narrative.pending ?? null).toBeNull()
    expect(state?.player.deeds.some((deed) => deed.kind === 'travelled')).toBe(false)

    // No route is known yet: the cockpit must say what to do, not wait for a key that
    // only a place reading used to write.
    expect(state?.knowledge.knownRoutes).toEqual([])
    const text = visibleText(render('map'))
    expect(text).toContain('Next step.')
    expect(text).toContain('The quarter is your base')
  })

  it('paints the local water from the audited smooth outline', () => {
    seeded()
    useGameStore.setState({ mapDepth: 'local' })
    const html = render('map')
    const body = html.match(/<path d="([^"]+)" class="map-local-water-body"/)?.[1]

    expect(body).toBeDefined()
    expect(body).toContain('C')
    expect(body).not.toContain('L')
  })
})

describe('the rendered interface over a seeded save', () => {
  it('renders the open contract and its terms in the People record', () => {
    seeded()
    const text = visibleText(render('characters'))
    expect(text).toContain('Contracts')
    expect(text).toContain('Two measures for the palace')
    expect(text).toContain('18 shekels')
    expect(text).toContain('overdue')
    expect(text).toContain('completed')
    expect(text).not.toContain('contract.ugarit.grain-palace')
  })

  it('renders the promise, the running arc and its current beat in the People record', () => {
    seeded()
    const text = visibleText(render('characters'))

    expect(text).toContain('Promises')
    expect(text).toContain('Stand as Amnit’s witness when she collects the debt')
    expect(text).toContain('Stories in motion')
    expect(text).toContain('The winter ledger')
    expect(text).toContain('The copper yard before the tide')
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

    const journal = visibleText(renderJournal('entries'))
    expect(journal).toContain('Journal')
    expect(journal).toContain('Amnit of the harbor')
    expect(journal).toContain('If I need a name vouched for at the harbor')
    expect(journal).not.toContain('journal.slice.amnit-met')
  })

  it('opens on the active thread index with a selected thread detail', () => {
    seeded()
    const html = renderJournalDefault()
    const text = visibleText(html)

    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-controls="journal-panel"')
    expect(html).toContain('aria-label="Threads,')
    expect(html).toContain('aria-selected="true"')
    expect(html).toMatch(/data-thread-detail="[^"]+"/)
    expect(text).toContain('Threads')
    expect(text).toContain('active')
    expect(text).toContain('Stage')
    expect(text).toContain('Given by')
    expect(text).toContain('Return to')
    expect(text).not.toContain('Amnit of the harbor')
  })

  it('shows scene-less storylet prose in the day note after a pass', () => {
    const state = createInitialState({
      seed: 'visible-storylet-note',
      location: 'dest.pylos',
      money: 40,
      capacity: 20,
    })
    state.player.flags['act1.seen.dying-man'] = true
    state.narrative.storyletCooldowns['evt.act1.pylos.harbor'] = state.calendar.day
    state.narrative.storyletCooldowns['evt.act1.pylos.temple'] = state.calendar.day
    useGameStore.setState({ state, screen: 'map', timePassed: null })

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })

    const text = visibleText(render('map'))
    expect(text).toContain('The olive press')
    expect(text).toContain(
      'A pressman shows the first oil on a flat stone, then asks twice what you think it is worth.',
    )
    expect(text).toContain('Bay water')
    expect(text).toContain(
      'The bay goes dark before the land does. A drum from the palace carries across the water and stops.',
    )
  })

  it('renders a scene-less storylet without a description as a title only', () => {
    const state = createInitialState({
      seed: 'visible-storylet-title-only',
      location: 'dest.ugarit',
      money: 40,
      capacity: 20,
    })
    useGameStore.setState({
      state,
      screen: 'map',
      timePassed: {
        id: 1,
        from: 0,
        to: 1,
        report: null,
        sticky: true,
        storylets: [{ id: 'evt.test.title-only', title: 'A plain title', description: '' }],
      },
    })

    const html = render('map')
    expect(visibleText(html)).toContain('A plain title')
    expect(html).not.toContain('undefined')
    expect(html).not.toMatch(/A plain title<\/strong>\s+<\/span>/)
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
      useGameStore.setState({ state: ctx.state, screen: 'map' })
      expect(visibleText(render('map'))).toContain('Ugarit')
    }
  })

  it('renders a shut palace audience note, and drops it once the letter is held', () => {
    const state = seeded()
    // A traveller the palace does not know, and no letter in hand.
    state.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 0,
    }
    state.narrative.passes = []
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ placeId: 'act.ugarit.palace-gate', screen: 'map' })

    const shutMarkup = render('map')
    const shut = visibleText(shutMarkup)
    expect(shut).toContain('The palace gate')
    expect(shut).toContain(
      'The scribe takes your name and asks you to come back when the palace has heard of you.',
    )
    // The sentence belongs to the gate that refused, in its own note paragraph.
    expect(shutMarkup).toContain('data-gate="gate.ugarit.palace-audience"')

    state.narrative.passes.push({
      id: 'pass.ugarit.palace-letter',
      kind: 'letter',
      text: 'The tablet with your name on the outside.',
      grantedDay: 0,
    })
    const open = visibleText(render('map'))
    expect(open).toContain('The palace gate')
    expect(open).not.toContain('The scribe takes your name')
  })

  it('hides the market trade action and says why when the palace is watching', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ placeId: 'act.ugarit.market', screen: 'map' })

    const clear = visibleText(render('map'))
    expect(clear).toContain('Trade at the market')
    expect(clear).not.toContain('The stalls are closed to anyone the palace is watching.')

    state.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 2,
    }
    const watchedMarkup = render('map')
    const watched = visibleText(watchedMarkup)
    expect(watched).toContain('The stalls are closed to anyone the palace is watching.')
    expect(watched).not.toContain('Trade at the market')
    expect(watchedMarkup).toContain('data-gate="gate.ugarit.market-watch"')
    // One paragraph per shut gate, so two refusals in one place do not merge into one note.
    expect(watchedMarkup.match(/<p class="note" data-gate=/g)?.length).toBe(1)
  })

  it('does not keep a separate market page outside the map', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ screen: 'map', placeId: 'act.ugarit.market' })

    const clear = visibleText(render('map'))
    expect(clear).toContain('Trade at the market')
    expect(clear).not.toContain('Quantity')
  })

  it('names the local chart after the place and gives the rail name a way back to it', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ screen: 'map', mapDepth: 'local', mapPlace: null, placeId: null })

    const markup = render('map')
    const text = visibleText(markup)
    expect(text).toContain('Ugarit')
    expect(text).not.toContain('This place')
    expect(markup).toContain('aria-label="Open Ugarit on the local map"')
    // The old permanent "What you have heard of" margin is gone. The chart reading is
    // hover/focus-only; without a mark under the pointer there is no inspector at all.
    expect(markup).not.toContain('class="map-inspector-figure"')
  })

  it('disables the place link while a scene holds the floor', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    state.player.location = 'dest.ugarit'
    state.narrative.pending = null
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'local',
      mapPlace: null,
      placeId: null,
    })

    const link = (html: string) => html.match(/<button[^>]*class="place place-link"[^>]*>/)?.[0]
    const open = link(render('map'))
    expect(open).toBeDefined()
    expect(open).toContain('aria-label="Open Ugarit on the local map"')
    expect(open).not.toMatch(/\bdisabled\b/)

    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    expect(startDialogue(ctx, 'dlg.ugarit.archive.baskets')).toBeNull()
    useGameStore.setState({ state: ctx.state, screen: 'scene' })

    const held = link(render('scene'))
    expect(held).toBeDefined()
    expect(held).toContain('aria-label="Open Ugarit on the local map"')
    expect(held).toMatch(/\bdisabled\b/)
  })

  it('shows the scheduled passages, a booked place, a wait and a give-up path', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.player.flags['met.tiro'] = true
    useGameStore.setState({ screen: 'map', travelRoute: 'route.ugarit-cyprus' })

    const offered = visibleText(render('map'))
    expect(offered).toContain("The merchant house's sailing")
    expect(offered).toContain("The house's priority berth")
    expect(offered).toContain('keeps this berth for traders it has counted with')
    expect(offered).toContain('Book a place')
    expect(offered).toContain('A place for a traveler and twenty minas of cargo')
    expect(offered).toContain('8 shekels')
    // The sheet says the order itself: book a place, then join it (UI review, U6).
    expect(offered).toContain('Book a place, then join it.')

    state.narrative.booking = {
      service: 'service.ugarit.merchant-sailing',
      route: 'route.ugarit-cyprus',
      mode: 'mode.coastal',
      owner: 'faction.ugarit.merchants',
      departureDay: 7,
      farePaid: 8,
    }
    const booked = visibleText(render('map'))
    expect(booked).toContain('Your place aboard')
    expect(booked).toContain('Wait one day')
    expect(booked).toContain('Give up your place')
    expect(booked).toContain('Giving up a place forfeits the fare.')
    expect(booked).toContain('You already hold a place aboard.')
  })

  it('puts own pace first on a land road and keeps the caravan as a scheduled extra', () => {
    const state = seeded()
    state.player.location = 'dest.byblos'
    state.knowledge.knownRoutes = ['route.byblos-kadesh']
    state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
    useGameStore.setState({ screen: 'map', travelRoute: 'route.byblos-kadesh' })

    const text = visibleText(render('map'))
    expect(text).toContain('Ways to go')
    expect(text).toContain('Book a place, then join it.')
    expect(text).toContain('On your own pace')
    expect(text).toContain('Default')
    expect(text).toContain('10 days at your own pace')
    expect(text).toContain('The cedar caravan')
    expect(text.indexOf('On your own pace')).toBeLessThan(text.indexOf('The cedar caravan'))
    expect(text).toContain('fares from 3 shekels')
  })

  it('draws the crossing on the journey screen, with its stops and day marker', () => {
    const state = seeded()
    const { index } = useGameStore.getState()
    const route = index.routes.get('route.ugarit-cyprus')
    if (!route) throw new Error('the Cyprus crossing is missing')
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    startJourney(ctx, route, 'mode.coastal', 5)
    ctx.state.calendar.day = 7
    useGameStore.setState({ state: ctx.state, screen: 'map' })

    const markup = render('map')
    const text = visibleText(markup)
    expect(text).toContain('The crossing')
    expect(text).toContain('Day 3 of 5')
    expect(text).toContain('3 days remaining')
    expect(markup).toContain('class="map-travel-route"')
    expect(markup).toContain('class="map-travel-marker"')
    expect(markup).toContain('class="map-travel-stop passed"')
    expect(markup).toContain('class="map-travel-stop next"')
    expect(markup).toContain('class="map-travel-next-ring"')
    expect(markup).toContain('class="map-travel-destination-ring"')
    expect(markup).toContain('aria-label="Progress: 40% of the crossing"')
    // The day's choices are on the screen, not behind a fold, and going on is one of them.
    expect(text).toContain('A day on the water')
    expect(text).toContain('Sail on')
    // On water the day's first choice is a fishing line, not a hunt (ADR-0089).
    for (const choice of [
      'Fish from the deck',
      'Gather water and food',
      'Make camp and a fire',
      'Cook the catch',
    ]) {
      expect(text, `${choice} is missing from the crossing`).toContain(choice)
    }
    expect(text).toContain('Stops and water (')
    expect(text).not.toContain('road work')
    expect(text).not.toContain('Hunt for game')
  })

  it("lets the map choose one road and opens only that road's options", () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
    useGameStore.setState({ screen: 'map', travelRoute: null, mapPlace: 'dest.cyprus' })

    const map = visibleText(render('map'))
    expect(map).toContain('Cyprus')
    expect(map).toContain('The Cyprus crossing')
    useGameStore.setState({ mapPlace: null })

    useGameStore.setState({ screen: 'map', travelRoute: 'route.ugarit-cyprus' })
    const focused = visibleText(render('map'))
    expect(focused).toContain('The Cypriot harbor')
    expect(focused).toContain('From Ugarit')
    expect(focused).not.toContain('Roads you know')
    expect(focused).toContain('Book a place')
    expect(focused).toContain('Other roads')
  })

  it('keeps a chosen place card rather than a separate roads page', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
    useGameStore.setState({ screen: 'map', travelRoute: null, mapPlace: 'dest.cyprus' })

    const card = visibleText(render('map'))
    expect(card).toContain('Cyprus')
    expect(card).toContain('The Cyprus crossing')
    expect(card).not.toContain('Roads you know')
    useGameStore.setState({ mapPlace: null })
  })

  it('hovers only a price the traveller was told, with its day', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
    state.player.inventory.push({ item: 'good.copper', quantity: 2 })
    // Nothing was told: the card names no price.
    useGameStore.setState({ screen: 'map', mapPlace: 'dest.cyprus' })
    expect(render('map')).not.toContain('told on day')

    state.knowledge.prices['dest.cyprus'] = {
      'good.copper': { price: 22, day: 3, source: 'told', reliability: 0.6 },
    }
    const markup = render('map')
    expect(markup).toContain('22 shekels there, told on day 3')

    // The card is the plan of a run: a told figure that pays nothing still shows,
    // and it comes from the store seam rather than from a pointer on a mark.
    state.knowledge.prices['dest.cyprus']['good.grain'] = {
      price: 1,
      day: 4,
      source: 'told',
      reliability: 0.6,
    }
    useGameStore.setState({ mapPlace: 'dest.cyprus' })
    const card = render('map')
    expect(card).toContain('Told to you there')
    expect(card).toContain('1 shekel there, told on day 4')
    useGameStore.setState({ mapPlace: null })

    // Standing in the market is the other channel and the stronger one: once Cyprus
    // is a port the traveller has been in, the claim is no longer what the mark says.
    state.player.deeds.push({
      id: 'deed.cyprus.arrival',
      kind: 'travelled',
      day: 1,
      place: 'dest.cyprus',
      subject: 'dest.cyprus',
      witnesses: [],
      knowledge: [],
    })
    expect(render('map')).not.toContain('told on day')
  })

  it('names every place in the one dialect the player reads', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    const problems: string[] = []

    for (const destination of index.destinations.values()) {
      state.player.location = destination.id
      for (const place of destination.places) {
        useGameStore.setState({ placeId: place.id, screen: 'map' })
        const text = visibleText(render('map'))
        if (!text.includes(place.name)) problems.push(`${place.id}: missing its own name`)
        for (const word of findBritishSpellings(text)) problems.push(`${place.id}: ${word}`)
        for (const phrase of findMetaNotes(text)) problems.push(`${place.id}: ${phrase}`)
        // "1 shekels" reached an interpreter's line because the count was pasted in
        // instead of formatted; no screen may say it.
        if (/\b1 shekels\b/.test(text)) problems.push(`${place.id}: says "1 shekels"`)
        expect(text).not.toMatch(/\bundefined\b|\bNaN\b/)
      }
    }

    expect(problems).toEqual([])
    // The raw enum used to reach the screen: a harbor place said "harbour" in its tag.
    const harbour = index.destinations.get('dest.ugarit')?.places.find((p) => p.kind === 'harbour')
    expect(harbour).toBeDefined()
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ placeId: harbour?.id ?? null, screen: 'map' })
    const tag = visibleText(render('map'))
    expect(tag).toContain('The harbor')
    expect(tag).toContain('harbor')
    expect(tag).not.toContain('harbour')
  })

  it('closes a terminal talk inside the scene, with no separate result card', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.player.flags['act1.curtain'] = true
    useGameStore.setState({
      state,
      sceneClosure: {
        id: 99,
        dialogue: 'dlg.road.water',
        speaker: 'Shipti',
        text: 'You go on with full skins.',
        leaveLabel: 'Leave Shipti',
        local: false,
      },
    })
    const html = render('scene')
    const text = visibleText(html)
    expect(text).not.toContain('Scene result')
    expect(text).toContain('Shipti')
    expect(text).toContain('You go on with full skins.')
    expect(text).toContain('Leave Shipti')
    expect(text).toContain('Act I is complete; the roads stay open.')
    expect(html).not.toContain('aria-modal')
    expect(html).not.toContain('scene-exit-backdrop')
  })

  it('keeps carried grain as cargo and explains its last-resort use', () => {
    const state = seeded()
    state.player.location = 'dest.knossos'
    state.player.food = 2
    state.player.inventory.push({ item: 'good.grain', quantity: 2 })
    useGameStore.setState({ state })
    Object.assign(useGameStore.getInitialState(), useGameStore.getState())

    const html = renderToStaticMarkup(<Market onClose={() => {}} />)
    expect(html).not.toContain('Open a measure of grain')
    expect(visibleText(html)).toContain('Grain stays cargo')
    expect(visibleText(html)).toContain('until your Food runs out')
  })

  it('shows the authored crimes and their costs at the port and in a wild scene', () => {
    const state = seeded()
    state.player.location = 'dest.ugarit'
    state.player.flags['market.busy'] = false
    state.player.flags['road.watched'] = false
    state.player.flags['road.empty'] = true
    state.narrative.wild = null
    useGameStore.setState({
      state,
      screen: 'map',
      placeId: 'act.ugarit.market',
      readPassages: ['place:dest.ugarit'],
    })

    const portHtml = render('map')
    const port = visibleText(portHtml)
    expect(port).toContain('Take from the stall')
    expect(portHtml).toContain('Requires: The market must still stand, before the collapse.')
    expect(portHtml).toContain('Risk: If the market is busy, the brokers see you')
    expect(portHtml).toContain('Payoff: 3 shekels.')
    expect(port).not.toContain('The night in the high city')

    state.narrative.wild = {
      place: 'wild.forest',
      variant: 'variant.wild.forest.day',
      taken: 0,
    }
    const wild = visibleText(render('scene'))
    expect(wild).toContain('The cedar wood')
    expect(wild).toContain('Take the grain from the cart')
    expect(wild).toContain('Risk: If anyone is watching')
    expect(wild).toContain('Payoff: 1 measure of grain.')
    expect(wild).not.toContain('Take from the stall')
  })

  it('offers the fight menu and the ground it depends on', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    const def = index.conflicts.get('conflict.road.bandits')
    if (!def) throw new Error('the bandit encounter is missing')
    const variant = def.variants[0]
    if (!variant) throw new Error('the bandit encounter has no variant')
    state.narrative.wild = {
      place: 'wild.forest',
      variant: 'variant.wild.forest.day',
      taken: 0,
    }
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
    useGameStore.setState({ state, screen: 'scene' })

    const html = render('scene')
    const text = visibleText(html)
    expect(text).toContain('Fighting')
    expect(text).toContain('They will not hear you now.')
    expect(text).toContain('At arm’s length')
    expect(text).toContain('At any distance')
    expect(text).toContain('Leave the fight')
    expect(text).toContain('Trip your opponent')
    expect(text).toContain('Grapple')
    expect(text).toContain('Use the ground')
    expect(text).toContain('You hook a low branch and pull your opponent off balance.')
    expect(text).not.toContain('Before violence')
    expect(text).not.toContain('Offer silver')
    expect(text).not.toContain('Persuade')
    expect(text).not.toContain('too close for a ranged move')
    expect(text).not.toContain('no room to drive it back')
    expect(html).not.toMatch(/conflict-action[^>]*disabled/)
    expect(html).toContain('conflict-bandits-fight.jpg')
    expect(html).toContain('conflict-bandits-portrait.jpg')
    expect(html).not.toContain('conflict-bandits-parley.jpg')
  })

  it('shows the road watch before violence with stance, groups and a parley plate', () => {
    const state = seeded()
    const index = useGameStore.getState().index
    const def = index.conflicts.get('conflict.road.bandits')
    if (!def) throw new Error('the bandit encounter is missing')
    const variant = def.variants[0]
    if (!variant) throw new Error('the bandit encounter has no variant')
    state.narrative.conflict = {
      encounter: def.id,
      variant: variant.id,
      phase: 'parley',
      round: 0,
      distance: 2,
      morale: 4,
      condition: 4,
      fledFailed: false,
      ended: null,
      log: [],
    }
    useGameStore.setState({ state, screen: 'scene' })

    const html = render('scene')
    const text = visibleText(html)
    expect(text).toContain('Wary')
    expect(text).toContain('They can still be reasoned with.')
    expect(text).toContain('Talk and pay')
    expect(text).toContain('Leave the road')
    expect(text).toContain('Draw on them')
    expect(text).toContain('Talk and pay end here.')
    expect(text).toContain('Offer silver')
    expect(text).toContain('Persuade')
    expect(text).toContain('Flee')
    expect(text).not.toContain('Before violence')
    expect(html).not.toMatch(/conflict-action[^>]*disabled/)
    expect(html).toContain('conflict-bandits-parley.jpg')
    expect(html).toContain('conflict-bandits-portrait.jpg')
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
    [
      'dlg.ugarit.archive.baskets',
      'The new archive smells of straw and dust',
      'Read the two names aloud.',
    ],
    ['dlg.ugarit.archive.lamp', 'The archive door is sealed', 'Hold the lamp steady.'],
    [
      'dlg.ugarit.temple.hymn-short',
      'The temple is empty except for the lamps',
      'Ask her to sing both.',
    ],
    ['dlg.cyprus.yard.pouring', 'The blade lies on the bench', 'Ask who promised it.'],
    [
      'dlg.ugarit.market.weighing',
      'Amnit stands at the beam scale',
      'Hold the beam and call it level when it is.',
    ],
    [
      'dlg.cyprus.harbour.net',
      'A net lies spread on the shingle',
      'Hold the edge of the net while she works the knot.',
    ],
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

  it('renders the road learned confirmation from the answer that grants it', () => {
    seeded()
    const state = createInitialState({ seed: 'render-route', location: 'dest.ugarit' })
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'price',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })

    useGameStore.getState().dispatch({
      type: 'chooseChoice',
      choiceId: 'i-will-think-on',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'price',
    })

    const html = render('map')
    expect(html).toContain('role="status"')
    expect(visibleText(html)).toContain(
      'Road learned — The Cyprus crossing is open. It is on the Roads sheet.',
    )
  })

  it('renders the missed passage, its date and the fare it took', () => {
    seeded()
    const state = createInitialState({
      seed: 'render-booking',
      location: 'dest.ugarit',
      money: 100,
    })
    state.narrative.booking = {
      route: 'route.ugarit-cyprus',
      service: 'service.ugarit.merchant-sailing',
      mode: 'mode.coastal',
      owner: 'char.ugarit.tiro',
      departureDay: 1,
      farePaid: 8,
    }
    useGameStore.setState({ state, screen: 'map', feedback: null })

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 2 })

    const html = render('map')
    expect(html).toContain('role="status"')
    const text = visibleText(html)
    expect(text).toContain('The Cyprus crossing left without you on')
    expect(text).toContain('The 8-shekel fare is lost.')
  })

  it('renders the generated days and the bookable fare on the opened road', () => {
    const state = seeded()
    if (!state.knowledge.knownRoutes.includes('route.ugarit-emar')) {
      state.knowledge.knownRoutes.push('route.ugarit-emar')
    }
    useGameStore.setState({ state, screen: 'map', travelRoute: 'route.ugarit-emar' })

    const text = visibleText(render('map'))
    expect(text).toContain('The inland road')
    expect(text).toContain('16 days at your own pace')
    expect(text).toContain('fares from 4 shekels')
  })

  it('gives the sound two channels on the settings screen, each with its own label', () => {
    const html = render('settings')
    const sliders = html.match(/<input[^>]*type="range"[^>]*>/g) ?? []
    expect(sliders).toHaveLength(2)
    expect(visibleText(html)).toContain('Music volume')
    expect(visibleText(html)).toContain('Ambience volume')
    // The readout is part of the control, so a player can see the level he set.
    expect(html).toContain('70%')
    expect(html).toContain('35%')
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
    const storylet = selectEncounter(ctx, storyletCandidates(index, 'dest.ugarit', ['temple']))
    if (storylet) applyEvent(ctx, storylet)
    useGameStore.setState({ state: ctx.state, screen: 'scene' })

    const anchors: Record<string, string> = {
      characters: 'Promises',
      journal: 'Journal',
      map: 'Map',
      cargo: 'Cargo',
      settings: 'Settings',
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

describe('the content-failure panel', () => {
  it('names the failed fetch, the autosave, and one action instead of drawing an empty title', () => {
    const html = renderToStaticMarkup(
      <App failure="The content index could not be loaded (404)." />,
    )
    const text = visibleText(html)
    expect(text).toContain('The story could not be loaded')
    expect(text).toContain('The content index could not be loaded (404).')
    expect(text).toContain('Your journey is saved after every action.')
    expect(text).toContain('Reload the game')
    expect(html).toContain('<main class="crash">')
    expect(text).not.toContain('Begin a journey')
  })
})
