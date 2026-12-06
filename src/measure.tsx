/**
 * Render the real screens for the layout preflight.
 *
 * This page is not part of the game. It builds one deterministic state, sets the store to
 * the requested screen, and renders the ordinary `<App>` so a browser can measure what a
 * player actually sees. The measurement runner only trusts the page after `__measureReady`
 * is set, which waits for fonts and one paint.
 */

import { createRoot } from 'react-dom/client'

import { createDslContent } from '@engine/content'
import { newGame } from '@engine/kernel'
import { startJourney } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import type { GameState } from '@engine/state'
import { useGameStore, type GameScreen } from '@store/gameStore'
import '@ui/theme.css'
import { App } from '@ui/App'

declare global {
  interface Window {
    __measureReady?: boolean
  }
}

const SCREENS: GameScreen[] = [
  'destination',
  'market',
  'cargo',
  'map',
  'routes',
  'journey',
  'characters',
  'status',
  'factions',
  'languages',
  'journal',
  'codex',
  'settings',
  'place',
  'scene',
]

const requested = new URLSearchParams(window.location.search).get('screen') ?? 'destination'
const screen: GameScreen = SCREENS.includes(requested as GameScreen)
  ? (requested as GameScreen)
  : 'destination'

const query = new URLSearchParams(window.location.search)
const day = Math.max(0, Number(query.get('day') ?? '0') || 0)
const index = useGameStore.getState().index
const started = newGame(
  {
    seed: 'ui-measure-2026-12-04',
    location: 'dest.ugarit',
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    inventory: [{ item: 'good.olive-oil', quantity: 2 }],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    knownRoutes: ['route.ugarit-cyprus'],
    contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
  },
  index,
).state

let state: GameState = started
// The opening arrival scene is the one scene the page measures; every other screen starts
// after it, so the nav and the screen itself are reachable.
if (screen !== 'scene') state.narrative.pending = null

if (screen === 'journey') {
  const route = index.routes.get('route.ugarit-cyprus')
  if (route) {
    const ctx = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    startJourney(ctx, route, 'mode.coastal', 5)
    ctx.state.calendar.day = day
    state = ctx.state
  }
}

const placeId =
  screen === 'place'
    ? (index.destinations.get('dest.ugarit')?.places.find((place) => place.kind === 'harbour')
        ?.id ??
      index.destinations.get('dest.ugarit')?.places[0]?.id ??
      null)
    : null

useGameStore.setState({
  state,
  screen,
  placeId,
  feedback: null,
  timePassed: null,
  sfx: null,
  sceneExit: null,
  nightPending: false,
  dialogueLog: [],
  readPassages: [],
  travelRoute: null,
  // The chosen place comes from the address, so the measurement page renders the card
  // under the sketch without a pointer landing on a mark.
  mapPlace: query.get('place'),
})

createRoot(document.getElementById('root')!).render(<App />)

void document.fonts.ready.then(() => {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__measureReady = true
    })
  })
})
