/**
 * Render the real screens for the layout preflight.
 *
 * This page is not part of the game. The fixture module builds one deterministic state,
 * this file sets the store to the requested screen and renders the ordinary `<App>` so a
 * browser can measure what a player actually sees. The measurement runner only trusts the
 * page after `__measureReady` is set, which waits for fonts and one paint.
 */

import { createRoot } from 'react-dom/client'

import { useGameStore } from '@store/gameStore'
import '@ui/theme.css'
import { App } from '@ui/App'
import { ErrorBoundary } from '@ui/ErrorBoundary'
import { MEASURE_SCREENS } from '@ui/measureScreens'
import { createMeasureFixture, type MeasureScreen } from './measureFixture'

declare global {
  interface Window {
    __measureReady?: boolean
    __measureScreen?: (screen: string, place?: string, depth?: 'local' | 'world') => Promise<void>
    __measureExtra?: (extra: string) => Promise<void>
  }
}

const index = useGameStore.getState().index
const fixture = createMeasureFixture(index)

function isMeasureScreen(value: string): value is MeasureScreen {
  return (MEASURE_SCREENS as readonly string[]).includes(value)
}

function applyMeasurement(
  screen: MeasureScreen,
  place: string | null,
  destination: string | null,
  depth: 'local' | 'world' = 'local',
): void {
  useGameStore.setState({
    state: fixture.stateFor(screen, Boolean(place), destination),
    screen: screen === 'crossing' || screen === 'roads' || screen === 'run-over' ? 'map' : screen,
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

  /**
   * The two surfaces the accessibility gate opens beyond the layout list: the People
   * Record tab with a contract to set down, and the Roads booking panel with a place held
   * today, so the boarding control is measured rather than inferred. Neither state is used
   * by a layout screen, so the height budgets keep measuring what they measured.
   */
  window.__measureExtra = async (extra: string): Promise<void> => {
    window.__measureReady = false
    if (extra === 'people-record') {
      useGameStore.setState({
        state: fixture.peopleRecord(),
        screen: 'characters',
        placeId: null,
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: null,
        mapPlace: null,
      })
    } else if (extra === 'place-card') {
      // The place reading surface, open on a quarter the opening can walk to. The extra
      // exists so the drop cap is looked at in a capture rather than inferred from CSS.
      useGameStore.setState({
        state: fixture.stateFor('map', false, null),
        screen: 'map',
        placeId: 'act.ugarit.market',
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: null,
        mapPlace: null,
      })
    } else if (extra === 'roads-booked') {
      const booked = fixture.roadsBooked()
      useGameStore.setState({
        state: booked.state,
        screen: 'map',
        placeId: null,
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: booked.travelRoute,
        mapPlace: null,
      })
    } else {
      throw new Error(`unknown measure extra ${extra}`)
    }
    await afterPaint()
  }

  void afterPaint()
}
