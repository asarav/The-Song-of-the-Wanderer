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
import { ErrorBoundary } from '@ui/ErrorBoundary'
import { MEASURE_SCREENS } from '@ui/measureScreens'

declare global {
  interface Window {
    __measureReady?: boolean
    __measureScreen?: (screen: string, place?: string, depth?: 'local' | 'world') => Promise<void>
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
  {
    seed: 'ui-measure-2026-12-04',
    ...opening,
    contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
  },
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
function stateFor(screen: MeasureScreen, card: boolean, destination: string | null): GameState {
  const state = structuredClone(card ? readingSeed : fresh)
  if (destination) {
    state.player.location = destination
    if (!state.knowledge.knownDestinations.includes(destination)) {
      state.knowledge.knownDestinations.push(destination)
    }
  }
  // The opening arrival scene is the one scene the page measures; every other screen
  // starts after it, so the nav and the screen itself are reachable.
  if (screen !== 'scene') state.narrative.pending = null
  if (screen === 'journal') {
    // The layout gate must measure Threads, not an empty Entries fallback. This state
    // carries live local work, a live away thread and a completed row, so the filter
    // counts, the two-pane index and the selected detail all have real content.
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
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
      {
        contract: 'contract.ugarit.escort-sibtu',
        status: 'completed',
        acceptedDay: 0,
        dueDay: 8,
        reward: 20,
        closedDay: 4,
      },
    )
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
    state.knowledge.characterIndex['char.ugarit.amnit'] = { name: 'Amnit' }
  }
  if (screen === 'roads') {
    // The two-section state needs the focused Byblos–Kadesh passage: own pace is the
    // direct way, and The cedar caravan is the resident scheduled service. Both are
    // derived by the engine; this page only stands the traveller at the right end.
    state.player.location = 'dest.byblos'
    state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
    state.knowledge.knownRoutes = ['route.byblos-kadesh']
  }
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

function applyMeasurement(
  screen: MeasureScreen,
  place: string | null,
  destination: string | null,
  depth: 'local' | 'world' = 'local',
): void {
  useGameStore.setState({
    state: stateFor(screen, Boolean(place), destination),
    screen: screen === 'crossing' || screen === 'roads' ? 'map' : screen,
    placeId: null,
    feedback: null,
    timePassed: null,
    sfx: null,
    sceneExit: null,
    nightPending: false,
    dialogueLog: [],
    readPassages: [],
    travelRoute: screen === 'roads' ? 'route.byblos-kadesh' : null,
    mapPlace: screen === 'map' ? place : null,
    // The map has two charts, drawn from different data: the quarter and the known world.
    // The gate and the state captures both ask for the depth they mean instead of assuming.
    mapDepth: depth,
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

/** A surface that throws, so the measured crash surface is the boundary's real output. */
function BrokenSurface(): never {
  throw new Error('measure: the surface failed to draw')
}

const query = new URLSearchParams(window.location.search)
const root = createRoot(document.getElementById('root')!)
const failureMode = query.get('failure')

if (failureMode === 'render' || failureMode === 'content') {
  /*
   * The two failure panels are shipped UI, not test doubles. The accessibility gate opens
   * them here: a render fault through the real boundary, and a content-load fault through
   * the real App reading an injected message.
   */
  root.render(
    failureMode === 'render' ? (
      <ErrorBoundary>
        <BrokenSurface />
      </ErrorBoundary>
    ) : (
      <App failure="The content index could not be loaded (404)." />
    ),
  )
  window.__measureScreen = async (): Promise<void> => {
    await afterPaint()
  }
  void afterPaint()
} else {
  const requested = query.get('screen') ?? 'map'
  const screen: MeasureScreen = isMeasureScreen(requested) ? requested : 'map'

  applyMeasurement(
    screen,
    query.get('place'),
    query.get('dest'),
    query.get('depth') === 'world' ? 'world' : 'local',
  )
  root.render(<App />)

  window.__measureScreen = async (next, place = '', depth = 'local'): Promise<void> => {
    if (!isMeasureScreen(next)) throw new Error(`unknown measure screen ${next}`)
    window.__measureReady = false
    applyMeasurement(next, place || null, null, depth === 'world' ? 'world' : 'local')
    await afterPaint()
  }

  void afterPaint()
}
