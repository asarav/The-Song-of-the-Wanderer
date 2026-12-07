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
import { newGame, type KernelContext } from '@engine/kernel'
import { startJourney } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import type { GameState } from '@engine/state'
import { STARTING_PLACES, useGameStore } from '@store/gameStore'
import '@ui/theme.css'
import { App } from '@ui/App'
import { MEASURE_SCREENS } from '@ui/measureScreens'

declare global {
  interface Window {
    __measureReady?: boolean
    __measureScreen?: (screen: string, place?: string) => Promise<void>
  }
}

type MeasureScreen = (typeof MEASURE_SCREENS)[number]

const index = useGameStore.getState().index
const opening = {
  ...STARTING_PLACES,
  languages: { ...STARTING_PLACES.languages },
  inventory: STARTING_PLACES.inventory.map((entry) => ({ ...entry })),
  knownDestinations: [...STARTING_PLACES.knownDestinations],
  knownRoutes: [...STARTING_PLACES.knownRoutes],
}

/** The real opening: the cockpit is measured as a new player first meets it. */
const fresh = newGame(
  { seed: 'ui-measure-2026-12-04', ...opening, contentVersions: { 'pack.core': 1, 'pack.slice': 1 } },
  index,
).state

/**
 * The chart reading check reads a port the opening has not learned yet. The extra knowledge
 * belongs to that card read only; no screen height is measured from this state.
 */
const readingSeed = newGame(
  {
    seed: 'ui-measure-card-2026-12-06',
    ...opening,
    knownDestinations: [...opening.knownDestinations, 'dest.cyprus'],
    knownRoutes: ['route.ugarit-cyprus'],
    contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
  },
  index,
).state

function isMeasureScreen(value: string): value is MeasureScreen {
  return (MEASURE_SCREENS as readonly string[]).includes(value)
}

/**
 * Build the deterministic state for one screen. The base state is cloned for every
 * measurement, so a journey or a cleared scene cannot leak into the next screen.
 */
function stateFor(screen: MeasureScreen, card: boolean): GameState {
  const state = structuredClone(card ? readingSeed : fresh)
  // The opening arrival scene is the one scene the page measures; every other screen
  // starts after it, so the nav and the screen itself are reachable.
  if (screen !== 'scene') state.narrative.pending = null
  if (screen === 'crossing') {
    const route = index.routes.get('route.ugarit-cyprus')
    const mode = route?.modes[0]
    if (!route || !mode) throw new Error('the measured crossing is missing from the content index')
    const ctx: KernelContext = {
      state,
      index,
      content: createDslContent(index),
      rng: new RngCursor(state.rng),
      events: [],
    }
    startJourney(ctx, route, mode.id)
  }
  return state
}

function applyMeasurement(screen: MeasureScreen, place: string | null): void {
  useGameStore.setState({
    state: stateFor(screen, Boolean(place)),
    screen: screen === 'crossing' ? 'map' : screen,
    placeId: null,
    feedback: null,
    timePassed: null,
    sfx: null,
    sceneExit: null,
    nightPending: false,
    dialogueLog: [],
    readPassages: [],
    travelRoute: null,
    mapPlace: screen === 'map' ? place : null,
    mapDepth: 'local',
  })
}

function afterPaint(): Promise<void> {
  return new Promise((resolve) => {
    void document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo(0, 0)
          window.__measureReady = true
          resolve()
        })
      })
    })
  })
}

const query = new URLSearchParams(window.location.search)
const requested = query.get('screen') ?? 'map'
const screen: MeasureScreen = isMeasureScreen(requested) ? requested : 'map'

applyMeasurement(screen, query.get('place'))
createRoot(document.getElementById('root')!).render(<App />)

window.__measureScreen = async (next, place = ''): Promise<void> => {
  if (!isMeasureScreen(next)) throw new Error(`unknown measure screen ${next}`)
  window.__measureReady = false
  applyMeasurement(next, place || null)
  await afterPaint()
}

void afterPaint()
