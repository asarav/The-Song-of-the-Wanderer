/**
 * Application shell.
 *
 * The shell owns the save's screen choice, the stage class and the one backdrop. Each
 * surface is its own module: title, map, scene, market, roads, people, cargo and settings.
 * This file must not grow a second copy of one of them.
 */

import { useEffect } from 'react'

// Design system first, then the surface sheets in their original cascade order. The
// surface rules live beside their owners but load once, here, so specificity is stable.
import './theme.css'
// Comfort loads before shell: `.comfort select` and `.sidebar select` have the same
// specificity, and in the single sheet the sidebar's rule came second. Keeping that
// order keeps the sidebar's text-size control on its dark panel background.
import './comfort.css'
import './shell.css'
import './title.css'
import './map.css'
import './scene.css'
import './market.css'
import './roads.css'
import './people.css'
import './cargo.css'
import './settings.css'
// Cross-surface ground last: its chart ground and reading ground override surface sheets,
// so it keeps the position those groups held near the end of the single stylesheet.
import './ground.css'

import { runOver } from '@engine/state'
import { contentFailure } from '@store/content'
import { useGameStore } from '@store/gameStore'
import { readNameTone } from './comfort'
import { AudioPlayer } from './audioPlayer'
import { InterfaceFailure } from './ErrorBoundary'
import { Backdrop, TitleBackdrop, backdropFor } from './backdrop'
import { Cargo } from './CargoScreen'
import { Journal } from './JournalScreen'
import { Map } from './MapScreen'
import { People } from './PeopleScreen'
import { RunOverScreen } from './RunOverScreen'
import { CrimeResultCard } from './CrimeResultCard'
import { Scene } from './SceneScreen'
import { Settings } from './SettingsScreen'
import { DayNote, DedicatedScreen, Feedback, FirstSteps, Sidebar } from './Shell'
import { Credits, Menu, NewGame, Prologue, TitleSettings, World } from './TitleScreens'

// Kept as a named export for the rendered-market fixtures and existing imports.
export { Market } from './MarketScreen'

/**
 * `failure` is the recorded content-load failure. It defaults to the module's own reading and
 * is injectable so the panel a failed production fetch shows can be rendered and tested.
 */
export function App({ failure = contentFailure() }: { failure?: string | null } = {}) {
  const state = useGameStore((s) => s.state)
  const screen = useGameStore((s) => s.screen)
  const crimeResult = useGameStore((s) => s.crimeResult)
  const index = useGameStore((s) => s.index)
  const placeId = useGameStore((s) => s.placeId)
  const timePassed = useGameStore((s) => s.timePassed)
  // The Act I ending card is a card, not a toast: nothing may sit over it (G2).
  const actCardDismissed = useGameStore((s) => s.actCardDismissed)

  // Comfort: the name tone applies from the first screen, not only once Settings is opened.
  useEffect(() => {
    document.documentElement.dataset.nameTone = readNameTone(window.localStorage) ? 'on' : 'off'
  }, [])

  // The place you stand in sets the room's light: one token set per region, never a sheet
  // over the picture. The title has no region, so it keeps the default Levant light.
  const region = state ? (index.destinations.get(state.player.location)?.region ?? null) : null
  useEffect(() => {
    const root = document.documentElement
    if (!region) {
      delete root.dataset.region
      return
    }
    root.dataset.region = region
    return () => {
      delete root.dataset.region
    }
  }, [region])

  // A new screen starts at its heading, not wherever the last one was left.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  // A screen change replaces whatever control was focused. Keep keyboard users in the
  // new screen; a scene focuses itself when it changes node.
  useEffect(() => {
    if (screen === 'scene') return
    // Keep the deliberate scroll position above; focusing must not tuck the heading
    // under the sticky phone masthead.
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [screen])

  // A build that could not fetch its story shows what failed instead of an empty title.
  if (failure) {
    return (
      <InterfaceFailure
        title="The story could not be loaded"
        message={`${failure} Check the installation, then reload.`}
      />
    )
  }

  if (!state) {
    const sound = <AudioPlayer screen={screen} />

    return (
      <div className="title-frame">
        {screen === 'credits' ? null : sound}
        {screen === 'title' ? (
          <TitleBackdrop />
        ) : (
          <Backdrop art={backdropFor({ screen: 'title' })} />
        )}
        {screen === 'new' ? (
          <NewGame />
        ) : screen === 'prologue' ? (
          <Prologue />
        ) : screen === 'world' ? (
          <World />
        ) : screen === 'credits' ? (
          <Credits sound={sound} />
        ) : screen === 'settings' ? (
          <TitleSettings />
        ) : (
          <Menu />
        )}
      </div>
    )
  }

  // A perilous run at zero health accepts no commands. Replace the cockpit with the
  // closing card instead of leaving the player on a screen whose controls only refuse.
  if (runOver(state)) return <RunOverScreen />

  const pending = state.narrative.pending
  const pendingDialogue = pending ? index.dialogues.get(pending.dialogue) : undefined
  const pendingArt = pending ? pendingDialogue?.nodes[pending.node]?.art : undefined
  const pendingBeatArt = pending ? (pendingDialogue?.nodes[pending.node]?.beatArt ?? []) : []
  const speakerArt = pending ? index.characters.get(pendingDialogue?.speaker ?? '')?.art : undefined
  const destination = index.destinations.get(state.player.location)
  // A scene that names its place is staged there even though the day still belongs to
  // the destination; it never moves the traveller's location.
  const scenePlace = pending?.place
    ? destination?.places.find((place) => place.id === pending.place)
    : undefined
  const ledger =
    screen === 'journal' || screen === 'characters' || screen === 'cargo' || screen === 'settings'
  const stageClass =
    screen === 'scene' ? 'stage stage-scene' : ledger ? 'stage stage-ledger' : 'stage stage-map'
  const placeArtId = scenePlace?.art ?? destination?.art
  const nightArtId = destination?.night?.art
  // A scene opened by one of the place's night encounters is still that place after dark.
  const atNight = Boolean(
    pending?.event && destination?.night?.events.some((entry) => entry.event === pending.event),
  )
  const actCardOpen = Boolean(state.player.flags['act1.curtain']) && !actCardDismissed
  const backdrop = backdropFor({
    screen,
    placeArtId: atNight ? (nightArtId ?? placeArtId) : placeArtId,
    journeyArtId: state.narrative.journey
      ? index.destinations.get(state.narrative.journey.destination)?.art
      : undefined,
    speakerArtId: speakerArt,
    /*
     * One picture, one place on the screen. A scene shows its own beat art and the
     * speaker's portrait. The world behind yields rather than repeating either.
     */
    avoid: screen === 'scene' ? [pendingArt, speakerArt, ...pendingBeatArt] : [],
  })

  return (
    <div className={screen === 'scene' ? 'game game-scene' : 'game game-atlas'}>
      <Backdrop art={backdrop} />
      {/* The first tab stop, and the only one before the rail: it says what it skips to. */}
      <a className="skip-link" href="#main">
        Skip to the main screen
      </a>
      <Sidebar timePassed={timePassed}>
        <AudioPlayer
          screen={screen}
          destinationId={state.player.location}
          placeId={placeId}
          atNight={atNight}
          travelling={Boolean(state.narrative.journey)}
        />
      </Sidebar>
      <main id="main" className={stageClass} tabIndex={-1}>
        {crimeResult ? (
          <CrimeResultCard />
        ) : (
          <>
            <FirstSteps />
            {screen === 'scene' ? <Scene /> : null}
            {screen === 'map' ? <Map active /> : null}
            {screen === 'journal' ? (
              <DedicatedScreen label="Journal">
                <Journal />
              </DedicatedScreen>
            ) : null}
            {screen === 'characters' ? (
              <DedicatedScreen label="People">
                <People />
              </DedicatedScreen>
            ) : null}
            {screen === 'cargo' ? (
              <DedicatedScreen label="Cargo">
                <Cargo />
              </DedicatedScreen>
            ) : null}
            {screen === 'settings' ? (
              <DedicatedScreen label="Settings">
                <Settings />
              </DedicatedScreen>
            ) : null}
          </>
        )}
      </main>
      {actCardOpen ? null : <Feedback />}
      {actCardOpen ? null : <DayNote change={timePassed} />}
    </div>
  )
}
