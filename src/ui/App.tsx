/**
 * Interface for the vertical slice.
 *
 * A changing illustrated world reached through five rail groups. Every number on screen
 * comes from an engine read model; presentation never computes a rule.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'

import { characterName, createDslContent, placeName, type ContentIndex } from '@engine/content'
import { formatDisplayDate } from '@engine/time'
import {
  bodyOf,
  DEFAULT_DIFFICULTY,
  DEFAULT_SELF_NAME,
  DIFFICULTIES,
  DIFFICULTY_CONFIG,
  HEALTH_MAX,
  type Difficulty,
  type GameState,
} from '@engine/state'
import { cargoWeight, itemWeight } from '@engine/economy'
import {
  actionClosedNote,
  deriveAmbient,
  deriveDayContextFor,
  deriveFogGrid,
  deriveJourney,
  deriveLocalMap,
  deriveMapScale,
  derivePlace,
  deriveSelf,
  deriveThreads,
  deriveTownBoard,
  deriveTravelMap,
  deriveWorldMap,
  presentCharacters,
  TOWN_BOARD_LIMIT,
  wildCrimeOffers,
  type AmbientView,
  type CrimeOfferView,
} from '@engine/views'
import type {
  LocalMapView,
  LocalMarkView,
  MapFeatureView,
  MapFogCellView,
  MapScaleView,
  MapPlaceView,
  ThreadView,
  TravelMapView,
} from '@engine/views'
import {
  deriveKnownPrices,
  deriveMarket,
  deriveMarketComparison,
  deriveTradeHint,
} from '@engine/economy'
import type { TradeHintView } from '@engine/economy'
import { addressFor, knackHeld } from '@engine/culture'
import {
  deriveKnownRoutes,
  exertionOf,
  journeyFare,
  legCost,
  plannedDays,
  roadActionOptions,
} from '@engine/world'
import { deriveScene } from '@engine/narrative'
import type { SceneChoiceCost } from '@engine/narrative'
import {
  deriveCharacterIndex,
  deriveCodex,
  deriveFactions,
  deriveJournal,
  deriveLanguages,
  type LanguageView,
} from '@engine/journal'
import {
  hasSavedJourney,
  useGameStore,
  type GameScreen,
  type TimePassed,
} from '@store/gameStore'
import { artFor, type ArtAsset } from './art'
import { ArtPlate } from './ArtPlate'
import { placeLabelLayout, regionLabelSize } from './mapLabels'
import { AudioPlayer, playGateSfx } from './audioPlayer'
import { Backdrop, TitleBackdrop, backdropFor } from './backdrop'
import { Dialog } from './Dialog'
import { InfoTip } from './InfoTip'
import { groupCodex } from './codex'
import { filterJournalEntries } from './journal'
import { filterLogLines, groupLogByDay, logDays } from './log'
import {
  cityPath,
  coastPath,
  localStreetPath,
  peakPath,
  polylinePath,
  polylinePoints,
} from './sketch'
import {
  BORDER_PATH,
  LAKE_PATH,
  LAND_PATH,
  RIVER_PATH,
  ROAD_PATH,
  TERRAIN_PATHS,
} from '../engine/geo'
import { gateNotes, placeActionFor } from './place'
import { deedKindLabel, placeKindLabel } from './labels'
import { beatAt, parseRuns, passageKey, splitBeats } from './story'
import { minas, shekels } from './units'
import { writtenFor, writtenForDisplay } from './written'
import { CREDITS, MENU, MENU_LANDS, PROLOGUE_BEATS, WORLD_WONDERS, prologueBeatAt } from './title'
import {
  DEFAULT_TEXT_SIZE,
  NAME_TONE_KEY,
  normalizeTextSize,
  readNameTone,
  readTextSize,
  TEXT_SIZE_KEY,
  TEXT_SIZES,
  type TextSize,
} from './comfort'
import { nameTerms } from './terms'
import {
  conflictLine,
  conflictOffers,
  enemyStatuses,
  fightOptions,
} from '@engine/conflict'

interface NavGroup {
  id: string
  label: string
  screens: { id: GameScreen; label: string }[]
}

/**
 * The chart is the world; the other four rail buttons are the things a traveller carries
 * with them on it. Places and roads are opened from the marks and their readings, not
 * from a second navigation row.
 */
const NAV_GROUPS: NavGroup[] = [
  {
    id: 'map',
    label: 'Map',
    screens: [{ id: 'map', label: 'Map' }],
  },
  {
    id: 'caravan',
    label: 'Caravan',
    screens: [{ id: 'cargo', label: 'Caravan' }],
  },
  {
    id: 'people',
    label: 'People',
    screens: [{ id: 'characters', label: 'People' }],
  },
  {
    id: 'journal',
    label: 'Journal',
    screens: [{ id: 'journal', label: 'Journal' }],
  },
  {
    id: 'settings',
    label: 'Settings',
    screens: [{ id: 'settings', label: 'Settings' }],
  },
]

function navGroupFor(screen: GameScreen): NavGroup | undefined {
  return NAV_GROUPS.find((group) => group.screens.some((item) => item.id === screen))
}

/** Screens stay visible but unavailable while a scene forbids them. */
function screenAvailable(state: GameState): boolean {
  return !state.narrative.pending
}

export function App() {
  const state = useGameStore((s) => s.state)
  const screen = useGameStore((s) => s.screen)
  const index = useGameStore((s) => s.index)
  const placeId = useGameStore((s) => s.placeId)
  const timePassed = useGameStore((s) => s.timePassed)
  // Comfort: the name tone applies from the first screen, not only once Settings is opened.
  useEffect(() => {
    document.documentElement.dataset.nameTone = readNameTone(window.localStorage) ? 'on' : 'off'
  }, [])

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
        ) : (
          <Menu />
        )}
      </div>
    )
  }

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
      <a className="skip-link" href="#main">
        Skip to the story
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
        <SceneExitCard />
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
          <DedicatedScreen label="Caravan">
            <Cargo />
          </DedicatedScreen>
        ) : null}
        {screen === 'settings' ? (
          <DedicatedScreen label="Settings">
            <Settings />
          </DedicatedScreen>
        ) : null}
      </main>
      <Feedback />
      <DayNote change={timePassed} />
    </div>
  )
}

/**
 * The main menu: the name, the two ways in, and one deliberate door to the world gallery.
 * No places are listed on the way into the journey.
 */
function Menu() {
  const setScreen = useGameStore((s) => s.setScreen)
  const load = useGameStore((s) => s.load)
  const [canContinue] = useState(() => hasSavedJourney())

  return (
    <main className="menu title-menu">
      <header className="menu-head">
        <p className="eyebrow">{MENU.eyebrow}</p>
        <h1>{MENU.name}</h1>
        <p className="tagline">{MENU.tagline}</p>

        <div className="actions menu-actions title-actions">
          <button type="button" className="btn primary" onClick={() => setScreen('prologue')}>
            {MENU.begin}
          </button>
          <button
            type="button"
            className="btn"
            disabled={!canContinue}
            aria-describedby={canContinue ? undefined : 'continue-unavailable'}
            onClick={load}
          >
            Continue a saved journey
          </button>
          <button type="button" className="btn small" onClick={() => setScreen('world')}>
            {MENU.world}
          </button>
          <button type="button" className="btn small" onClick={() => setScreen('credits')}>
            {CREDITS.label}
          </button>
        </div>
        {!canContinue ? (
          <p id="continue-unavailable" className="note continue-note">
            No saved journey to continue on this device yet. Begin one, and it will wait here.
          </p>
        ) : null}
      </header>

      <TextSizeControl />
    </main>
  )
}

/**
 * The world gallery, kept off the title screen: the menu offers a journey, this page
 * offers context. It is the only place before play that lists places, and it is reached
 * deliberately rather than shown on the way in.
 */
function World() {
  const setScreen = useGameStore((s) => s.setScreen)
  const index = useGameStore((s) => s.index)

  return (
    <main className="menu world-page">
      <header className="menu-head">
        <p className="eyebrow">{MENU.eyebrow}</p>
        <h1>{MENU.world}</h1>
        <p className="tagline">{MENU.worldNote}</p>
        <div className="actions menu-actions">
          <button type="button" className="btn" onClick={() => setScreen('title')}>
            Back to the title
          </button>
        </div>
      </header>

      <section className="lands" aria-labelledby="lands-heading">
        <h2 id="lands-heading">{MENU.lands}</h2>
        <p className="lands-note">{MENU.landsNote}</p>
        <ul className="land-grid">
          {MENU_LANDS.map((land) => {
            const art = artFor(land.art)
            return (
              <li key={land.region} className="land-card">
                {art ? <ArtPlate art={art} /> : null}
                <div className="land-body">
                  <p className="land-where">{land.where}</p>
                  <h3>{index.regions.get(land.region)?.name}</h3>
                  <p>{land.line}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="world" aria-labelledby="world-heading">
        <h2 id="world-heading">{MENU.worldPlaces}</h2>
        <ul className="wonder-grid">
          {WORLD_WONDERS.map((wonder) => {
            const art = artFor(wonder.art)
            return (
              <li key={wonder.name} className="land-card wonder-card">
                {art ? <ArtPlate art={art} /> : null}
                <div className="land-body">
                  <p className="land-where">{wonder.where}</p>
                  <h3>{wonder.name}</h3>
                  <p>{wonder.line}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <TextSizeControl />
    </main>
  )
}

/**
 * The credits, reached from the title and deliberately outside the journey. The game has
 * one maker to name here; do not invent roles for people who have not been asked.
 */
function Credits({ sound }: { sound?: ReactNode }) {
  const setScreen = useGameStore((s) => s.setScreen)

  return (
    <main className="menu credits-page">
      <header className="menu-head">
        <p className="eyebrow">{CREDITS.eyebrow}</p>
        <h1>{MENU.name}</h1>
        <p className="tagline">{MENU.tagline}</p>
      </header>

      <section className="credits-card" aria-label="Game credits">
        <p className="eyebrow">{CREDITS.role}</p>
        <p className="credit-name">{CREDITS.creator}</p>
        <p className="credit-line">{CREDITS.line}</p>
      </section>

      <section className="credits-attributions" aria-labelledby="credits-attribution">
        <h2 id="credits-attribution">Attributions</h2>
        <div className="credit-sections">
          {CREDITS.attributions.map((entry) => (
            <section key={entry.title} className="credit-section">
              <h3>{entry.title}</h3>
              {entry.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {entry.link ? (
                <a className="credit-link" href={entry.link.href} target="_blank" rel="noreferrer">
                  {entry.link.label}
                </a>
              ) : null}
            </section>
          ))}
        </div>
      </section>

      <div className="actions menu-actions">
        <button type="button" className="btn" onClick={() => setScreen('title')}>
          Back to the title
        </button>
      </div>

      <div className="credits-tools">
        {sound}
        <TextSizeControl />
      </div>
    </main>
  )
}

/**
 * The prologue: the world as it stands before the traveler, one beat beside its own
 * picture, then the name and the seed. It is the only passage read outside a save.
 */
function Prologue() {
  const setScreen = useGameStore((s) => s.setScreen)
  const [step, setStep] = useState(0)
  const beat = prologueBeatAt(step)
  const art = artFor(beat.art)
  const last = step >= PROLOGUE_BEATS.length - 1

  return (
    <main className="shell title-shell prologue-shell">
      <header className="masthead">
        <p className="eyebrow">{MENU.prologueEyebrow}</p>
        <h1>{MENU.prologueTitle}</h1>
      </header>

      <article className="panel prologue-panel">
        {art ? (
          <figure className="prologue-art">
            <ArtPlate art={art} />
          </figure>
        ) : null}
        <p className="prologue-beat" aria-live="polite">
          <Rich text={beat.text} />
        </p>
        <div className="actions prologue-actions">
          <button
            type="button"
            className="btn primary"
            onClick={() => (last ? setScreen('new') : setStep(step + 1))}
          >
            {last ? 'Step ashore' : 'Continue'}
          </button>
          <span className="beat-dots" aria-hidden="true">
            {PROLOGUE_BEATS.map((entry, position) => (
              <span key={entry.art} className={position <= step ? 'dot on' : 'dot'} />
            ))}
          </span>
        </div>
      </article>
    </main>
  )
}

function TextSizeControl() {
  const [size, setSize] = useState<TextSize>(() => {
    try {
      return readTextSize(typeof window === 'undefined' ? null : window.localStorage)
    } catch {
      return DEFAULT_TEXT_SIZE
    }
  })

  useEffect(() => {
    document.documentElement.dataset.textSize = size
    try {
      window.localStorage.setItem(TEXT_SIZE_KEY, size)
    } catch {
      // A blocked store must not break the control.
    }
  }, [size])

  return (
    <label className="comfort">
      <span>Text size</span>
      <select value={size} onChange={(event) => setSize(normalizeTextSize(event.target.value))}>
        {TEXT_SIZES.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/**
 * The name tone: whether places and people are coloured in the prose. Stored on the device
 * beside the text size, and applied as an attribute the stylesheet reads.
 */
function NameToneControl() {
  const [coloured, setColoured] = useState<boolean>(() => {
    try {
      return readNameTone(typeof window === 'undefined' ? null : window.localStorage)
    } catch {
      return true
    }
  })

  useEffect(() => {
    document.documentElement.dataset.nameTone = coloured ? 'on' : 'off'
    try {
      window.localStorage.setItem(NAME_TONE_KEY, coloured ? 'on' : 'off')
    } catch {
      // A blocked store must not break the control.
    }
  }, [coloured])

  return (
    <label className="comfort">
      <span>Color names</span>
      <input
        type="checkbox"
        checked={coloured}
        onChange={(event) => setColoured(event.target.checked)}
      />
    </label>
  )
}

/** Renders the tablet spelling with its subscript reading as a subscript in every font. */
function Subscripted({ text }: { text: string }) {
  const hasSubscript = text.endsWith('₂')
  return (
    <>
      {hasSubscript ? text.slice(0, -1) : text}
      {hasSubscript ? <span className="tablet-sub">₂</span> : null}
    </>
  )
}

/**
 * The name as the tablet writes it, with the spelling in parentheses. The reconstruction
 * (Ermahas) stays a codex gloss: no character says it and nothing here asserts it.
 */
function TabletName({ name }: { name: string }) {
  const written = writtenForDisplay(name) ?? writtenFor(name)
  if (!written) return <span className="tablet-name">{name}</span>

  return (
    <span className="tablet-name written">
      <span className="written-script" aria-hidden="true">
        {written.script}
      </span>{' '}
      <span className="written-reading">
        (<Subscripted text={name} />)
      </span>
    </span>
  )
}

/** One Health track and two day-counts, drawn with pips, not an inline picture size. */
function SurvivalStrip({
  health,
  healthMax,
  food,
  water,
}: {
  health: number
  healthMax: number
  food: number
  water: number
}) {
  return (
    <div className="survival-strip">
      <div className="health-block">
        <span className="survival-label">Health</span>
        <div
          className="health-bar"
          role="meter"
          aria-label="Health"
          aria-valuemin={0}
          aria-valuemax={healthMax}
          aria-valuenow={health}
        >
          {Array.from({ length: healthMax }, (_, index) => (
            <span key={index} className={index < health ? 'health-pip on' : 'health-pip'} />
          ))}
        </div>
        <span className="survival-number">
          {health}/{healthMax}
        </span>
      </div>
      <p className="supply-pair">
        <span className="survival-label">Food</span> <span className="supply-day">{food}</span> days
        · <span className="survival-label">Water</span> <span className="supply-day">{water}</span>{' '}
        days
      </p>
      {(food === 0 || water === 0) && (
        <p className="survival-condition" role="status" aria-live="polite">
          {food === 0 && <span>Hungry</span>}
          {water === 0 && <span>Thirsty</span>}
        </p>
      )}
    </div>
  )
}

function NewGame() {
  const start = useGameStore((s) => s.start)
  const setScreen = useGameStore((s) => s.setScreen)
  const [seed, setSeed] = useState('wanderer-1')
  const [difficulty, setDifficulty] = useState<Difficulty>(DEFAULT_DIFFICULTY)

  return (
    <main className="shell title-shell">
      <header className="masthead">
        <p className="eyebrow">A new journey</p>
        <h1>
          <TabletName name={DEFAULT_SELF_NAME} />
        </h1>
        <p className="tagline">
          The name the tablet gives you. The harbor, the temple and the island may each call you
          something else.
        </p>
      </header>

      <form
        className="panel form"
        onSubmit={(event) => {
          event.preventDefault()
          playGateSfx()
          start({ seed: seed.trim() || 'wanderer-1', difficulty })
        }}
      >
        <p className="note">
          The name is already written. You come ashore at Ugarit with two jars of oil and a past
          that people will read for themselves. <strong>Health</strong> is your one bar: sleep and
          nerve in one number. A passage spends it, and rest restores it. Food and Water are
          day-counts spent at each leg boundary, not meters.
        </p>

        <label>
          <span>Seed</span>
          <input value={seed} onChange={(event) => setSeed(event.target.value)} />
          <small>The same seed and the same choices tell the same story.</small>
        </label>

        <fieldset className="difficulty">
          <legend>Choose the road</legend>
          <p className="note">
            The story is the same. The purse you land with, your health and the odds the road asks
            of you are not.
          </p>
          <div className="difficulty-grid">
            {DIFFICULTIES.map((id) => {
              const mode = DIFFICULTY_CONFIG[id]
              return (
                <label
                  key={id}
                  className={`difficulty-option${difficulty === id ? ' selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={id}
                    checked={difficulty === id}
                    onChange={() => setDifficulty(id)}
                  />
                  <span className="difficulty-name">{mode.name}</span>
                  <span className="difficulty-start">
                    {mode.startingMoney} shekels · {mode.startingHealth} of 8 health
                  </span>
                  <small>{mode.note}</small>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="actions">
          <button type="submit" className="btn primary">
            Step ashore
          </button>
          <button type="button" className="btn" onClick={() => setScreen('title')}>
            Back
          </button>
        </div>
        <TextSizeControl />
      </form>
    </main>
  )
}

/**
 * A ledger is a place of its own. The chart is not dimmed underneath it and there is no
 * close control: the rail's Map group is the way back. The screen scrolls inside the
 * viewport, never the page.
 */
function DedicatedScreen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="ledger-screen" aria-label={label}>
      {children}
    </section>
  )
}

function Sidebar({
  timePassed,
  children,
}: {
  timePassed: TimePassed | null
  children?: ReactNode
}) {
  const screen = useGameStore((s) => s.screen)
  const setScreen = useGameStore((s) => s.setScreen)
  const setMapDepth = useGameStore((s) => s.setMapDepth)
  const setMapPlace = useGameStore((s) => s.setMapPlace)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)

  if (!state) return null

  const place = placeName(index, state.player.location)
  const weather = deriveDayContextFor(state, index).weather

  const pending = state.narrative.pending
  const pendingSpeakerId = pending ? index.dialogues.get(pending.dialogue)?.speaker : undefined
  const pendingSpeaker = pendingSpeakerId ? characterName(index, pendingSpeakerId) : null
  const activeGroup = navGroupFor(screen)

  return (
    <aside className="sidebar">
      <div className="where">
        {/* A new day remounts the clock, so the change is visible where the date lives. */}
        <p key={timePassed?.id ?? 'clock'} className={timePassed ? 'eyebrow day-tick' : 'eyebrow'}>
          {formatDisplayDate(state.calendar.day)}
        </p>
        {/* A scene holds the floor, exactly as it does for the nav buttons below. */}
        <button
          type="button"
          className="place place-link"
          title={`Open ${place} on the local map`}
          aria-label={`Open ${place} on the local map`}
          disabled={!screenAvailable(state)}
          onClick={() => {
            setMapDepth('local')
            setMapPlace(null)
            visitPlace(null)
          }}
        >
          {place}
        </button>
        <p className="purse">{shekels(state.player.money)}</p>
        {weather ? (
          <p className="weather" data-kind={weather.kind}>
            <span className="weather-kind">Weather</span> {weather.text}
          </p>
        ) : null}
        <p className="vitals" aria-label="Health, Food and Water">
          Health {state.player.health}/{HEALTH_MAX} · Food {state.player.food} days · Water{' '}
          {state.player.water} days
        </p>
        {(state.player.food === 0 || state.player.water === 0) && (
          <p className="survival-condition" role="status" aria-live="polite">
            {state.player.food === 0 && <span>Hungry</span>}
            {state.player.water === 0 && <span>Thirsty</span>}
          </p>
        )}
        {pending ? (
          <p className="flag scene-waiting">
            {pendingSpeaker ? `${pendingSpeaker} is waiting for an answer.` : 'A scene is waiting.'}{' '}
            Answer to use the other screens.
          </p>
        ) : null}
      </div>

      <nav className="nav" aria-label="Screens">
        {NAV_GROUPS.map((group) => {
          // A scene holds the floor: the store already refuses to leave it, so say so
          // with the control rather than letting a click look like it worked.
          const firstOpen = group.screens.find(() => screenAvailable(state))
          return (
            <button
              key={group.id}
              type="button"
              aria-pressed={group === activeGroup}
              disabled={!firstOpen}
              onClick={() => {
                if (!firstOpen) return
                // A reading belongs to the chart. Leaving the chart closes it rather
                // than opening it again when the player comes back.
                if (firstOpen.id !== 'map') {
                  setMapPlace(null)
                  visitPlace(null)
                }
                setScreen(firstOpen.id)
              }}
            >
              {group.label}
            </button>
          )
        })}
      </nav>
      <div className="sidebar-tools">
        {children}
        <TextSizeControl />
      </div>
    </aside>
  )
}

function Feedback() {
  const feedback = useGameStore((s) => s.feedback)
  if (!feedback) return null
  return (
    <p className="feedback" role="status">
      {feedback}
    </p>
  )
}

/**
 * The breath after a scene: a named speaker, their last line, and a deliberate choice to
 * go on. It sits in the reading column above whatever the reducer opened next, so no
 * authored transition is a cut — and, because it covers nothing, it cannot eat the click
 * the player meant for the screen underneath it.
 */
function SceneExitCard() {
  const exit = useGameStore((s) => s.sceneExit)
  const onRoad = useGameStore((s) => Boolean(s.state?.narrative.journey))
  const dismiss = useGameStore((s) => s.dismissSceneExit)
  if (!exit) return null

  return (
    <aside className="scene-exit" aria-label="The moment closes">
      <p className="eyebrow">The moment closes</p>
      <h2>{exit.speaker ?? 'The road'}</h2>
      <p className="scene-exit-line">“{exit.line}”</p>
      {exit.outcome ? <p className="scene-exit-outcome">{exit.outcome}</p> : null}
      {exit.destination ? (
        <p className="note scene-exit-next">
          {onRoad ? 'Next' : 'Now'}: {exit.destination}
        </p>
      ) : null}
      {exit.night ? (
        <p className="note scene-exit-night">
          Night has fallen. The day is not lost; it waits beyond this card.
        </p>
      ) : null}
      <button type="button" className="btn small" onClick={dismiss}>
        Continue
      </button>
    </aside>
  )
}

/** How long a passing day stays on screen; the CSS fade runs for the same window. */
const DAY_NOTE_MS = 2600
/** A day report has more to read than a date, so it stays long enough to finish. */
const DAY_REPORT_MS = 8000

/**
 * The day that just passed, said once over the stage: how many days, and the date now.
 * The engine decided that time moved; this only reads the two days it reported.
 */
function DayNote({ change }: { change: TimePassed | null }) {
  const [dismissed, setDismissed] = useState<number | null>(null)

  useEffect(() => {
    if (!change) return
    const timer = window.setTimeout(
      () => setDismissed(change.id),
      change.report ? DAY_REPORT_MS : DAY_NOTE_MS,
    )
    return () => window.clearTimeout(timer)
  }, [change])

  if (!change || dismissed === change.id) return null

  const days = change.to - change.from
  const report = change.report
  return (
    <div key={change.id} className={`day-note${report ? ' day-note-report' : ''}`} role="status">
      <span className="day-note-summary">{days === 1 ? 'A day passes' : `${days} days pass`}</span>
      <span className="day-note-date">{formatDisplayDate(change.to)}</span>
      {report ? (
        <>
          <span className="day-note-headline">{report.headline}</span>
          {report.conditions.slice(0, 4).map((condition) => (
            <span key={condition.id} className="day-note-condition">
              <strong>{condition.name}</strong> {condition.text}
            </span>
          ))}
          {report.conditions.length > 4 ? (
            <span className="day-note-more">And {report.conditions.length - 4} more.</span>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

/**
 * One run of prose. `**key words**` are set in bold instead of shown as markers, and the
 * proper names the slice uses are toned: places in the bronze of the maps, people in the
 * cool of the ink. The tone is a comfort preference, not content.
 */
function Rich({ text }: { text: string }) {
  const index = useGameStore((s) => s.index)
  const runs = useMemo(() => parseRuns(text, nameTerms(index)), [text, index])

  return (
    <>
      {runs.map((run, key) =>
        run.bold ? (
          <strong key={key}>{run.text}</strong>
        ) : run.tone ? (
          <span key={key} className={`name name-${run.tone}`}>
            {run.text}
          </span>
        ) : (
          run.text
        ),
      )}
    </>
  )
}

/**
 * A journal entry is a ledger passage, not a scene: read it whole, with no Continue
 * control and no beat dots. The scene remains the only surface that paces prose.
 */
function JournalPassage({ text, beatArt }: { text: string; beatArt?: readonly string[] }) {
  const art = artFor(beatArt?.[0])
  return (
    <div className="story journal-passage">
      {art ? (
        <figure className="passage-art journal-passage-art">
          <ArtPlate art={art} />
        </figure>
      ) : null}
      {text.split(/\n{2,}/).map((paragraph, index) => (
        <p key={index}>
          <Rich text={paragraph} />
        </p>
      ))}
    </div>
  )
}

/** A passage that paces itself: a codex entry, a log line. */
function PacedPassage({
  text,
  passage,
  beatArt,
}: {
  text: string
  passage: string
  beatArt?: readonly string[]
}) {
  const read = useGameStore((s) => s.readPassages.includes(passage))
  const markRead = useGameStore((s) => s.markPassageRead)
  const story = useBeats(text, read)

  return (
    <Story
      story={story}
      beatArts={beatArt}
      doneArt={artFor(beatArt?.at(-1))}
      onDone={() => markRead(passage)}
    />
  )
}

/**
 * Reveal a passage one beat at a time. Pacing is presentation state, never a save field:
 * entering a scene again starts at its first beat.
 */
function useBeats(text: string, startAtEnd = false) {
  const beats = useMemo(() => splitBeats(text), [text])
  const [shown, setShown] = useState(startAtEnd ? beats.length : 1)
  const [tracked, setTracked] = useState(text)

  // A new node or a new place resets the pacing. This is the sanctioned
  // "adjust state when a prop changes" pattern, not an effect.
  if (tracked !== text) {
    setTracked(text)
    setShown(startAtEnd ? splitBeats(text).length : 1)
  }

  const frame = beatAt(beats, shown)

  return {
    beats,
    current: frame.current,
    index: frame.index,
    total: frame.total,
    done: frame.done,
    next: () => setShown((value) => Math.min(value + 1, beats.length)),
  }
}

/**
 * The paced passage itself: one beat beside its picture, then the whole passage at once
 * with a different picture when the caller has one.
 */
function Story({
  story,
  onDone,
  nextFocus,
  beatArt,
  beatArts,
  doneArt,
  paused = false,
}: {
  story: ReturnType<typeof useBeats>
  onDone?: () => void
  /** Where focus should land when the passage ends; defaults to the passage itself. */
  nextFocus?: RefObject<HTMLElement | null>
  /** A fallback picture for the passage, when a beat has no plate of its own. */
  beatArt?: ArtAsset | null
  /** One authored plate per beat, in the order the beats are read. */
  beatArts?: readonly string[]
  /** A different picture for the finished passage, when one exists. */
  doneArt?: ArtAsset | null
  /** The scene-exit card owns the only Continue while it is up. */
  paused?: boolean
}) {
  const passage = useRef<HTMLDivElement>(null)
  const finishing = story.index + 1 >= story.total
  const moveFocus = useRef(false)
  const shownArt = artFor(beatArts?.[story.index - 1]) ?? beatArt

  // The control unmounts with the last beat, which would drop focus onto <body>. An
  // effect runs after that commit; a frame callback would not run in a hidden tab.
  useEffect(() => {
    if (!story.done || !moveFocus.current) return
    moveFocus.current = false
    const target = nextFocus?.current ?? passage.current
    target?.focus()
  }, [story.done, nextFocus])

  const advance = () => {
    moveFocus.current = finishing
    story.next()
    if (finishing) onDone?.()
  }

  return (
    <>
      <div className="story" aria-live="polite" ref={passage} tabIndex={-1}>
        {story.done ? (
          <div className="story-complete">
            {doneArt ? (
              <figure className="passage-art">
                <ArtPlate art={doneArt} />
              </figure>
            ) : null}
            {story.beats.map((beat, index) => (
              <p key={index}>
                <Rich text={beat} />
              </p>
            ))}
          </div>
        ) : (
          <div className={shownArt ? 'story-beat' : 'story-beat story-beat-text'}>
            {shownArt ? (
              <figure className={`beat-art beat-art-${shownArt.kind}`}>
                <ArtPlate art={shownArt} />
              </figure>
            ) : null}
            <p className="beat">
              <Rich text={story.current} />
            </p>
          </div>
        )}
      </div>
      {story.done || paused ? null : (
        <div className="story-next">
          <button type="button" className="btn primary" onClick={advance}>
            Continue
          </button>
          <span className="beat-dots" aria-hidden="true">
            {Array.from({ length: story.total }, (_, index) => (
              <span key={index} className={index < story.index ? 'dot on' : 'dot'} />
            ))}
          </span>
        </div>
      )}
    </>
  )
}

/** What an answer asks for, said beside it: silver, goods, cargo, days. */
function choiceCostLabel(cost: SceneChoiceCost): string {
  const parts: string[] = []
  if (cost.money) parts.push(shekels(cost.money))
  for (const item of cost.items ?? []) {
    parts.push(`${item.quantity} ${item.name.toLowerCase()}`)
  }
  if (cost.cargo) {
    parts.push(`${cost.cargo} cargo ${cost.cargo === 1 ? 'item' : 'items'}`)
  }
  if (cost.days) parts.push(`${cost.days} ${cost.days === 1 ? 'day' : 'days'}`)
  if (cost.health) parts.push(`${cost.health} health`)
  return `Costs ${parts.join(' · ')}`
}

const CONFLICT_LABELS: Record<string, string> = {
  bribe: 'Offer silver', persuade: 'Persuade', intimidate: 'Intimidate', flee: 'Flee',
  fight: 'Fight', feint: 'Feint', strike: 'Strike', sand: 'Throw sand',
  ranged: 'Throw from a distance', guard: 'Guard', trip: 'Trip it', grapple: 'Grapple',
  disarm: 'Disarm it', distract: 'Distract it', shove: 'Drive it back',
  terrain: 'Use the ground', around: 'Go around (days)', across: 'Cross the ford',
}

/** One conflict, one screen, one decision (ADR-0057). */
function ConflictPanel() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  if (!state) return null
  const conflict = state.narrative.conflict
  if (!conflict) return null
  const def = index.conflicts.get(conflict.encounter)
  if (!def) return <p className="empty">The encounter has gone missing.</p>
  const variant = def.variants.find((v) => v.id === conflict.variant) ?? def.variants[0]
  const wild = state.narrative.wild?.place ?? null
  const body = bodyOf(state)
  const options = fightOptions({ state }, def, wild)
  const statuses = enemyStatuses(conflict)
  return (
    <section className="scene conflict" tabIndex={-1} aria-label="A conflict">
      <h2 className="scene-title">{variant?.title ?? def.title}</h2>
      <p className="scene-text">{variant?.text ?? ''}</p>
      <p className="conflict-line">{conflictLine(conflict, def)}</p>
      <p className="conflict-state">
        {conflict.phase === 'fight' ? 'A fight' : 'Before violence'} · distance {conflict.distance} ·
        enemy morale {conflict.morale} · its condition {conflict.condition}
        {statuses.length > 0 ? ` · it is ${statuses.join(', ')}` : ''}
      </p>
      {conflict.ended ? (
        <button className="choice" onClick={() => dispatch({ type: 'leaveConflict' })}>
          Step back
        </button>
      ) : (
        <div className="scene-choices">
          {conflictOffers(conflict, def, body, wild).map((move) => {
            const option = options.find((entry) => entry.move === move)
            return (
              <button
                key={move}
                className="choice"
                title={option ? `${option.line} ${Math.round(option.chance * 100)}%` : undefined}
                onClick={() => dispatch({ type: 'conflictMove', move })}
              >
                {CONFLICT_LABELS[move] ?? move}
              </button>
            )
          })}
        </div>
      )}
      {conflict.phase === 'fight' && !conflict.ended ? (
        <details className="conflict-ground">
          <summary>What the ground offers</summary>
          <ul>
            {options.map((option) => (
              <li key={option.move}>
                <strong>{option.label}</strong> {option.line}{' '}
                {option.available
                  ? `${Math.round(option.chance * 100)}%`
                  : option.reason}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  )
}

/**
 * The wild scene the traveller is standing in. It is the Scene screen, not a second one:
 * the authored crime offers are shown here, with their requirement, risk and payoff.
 * Gathering is not wired here; this surface exists so crime in the wild can be taken.
 */
function WildPanel() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)

  if (!state) return null
  const wild = state.narrative.wild
  if (!wild) return null
  const place = index.wilds.get(wild.place)
  const variant = place?.variants.find((entry) => entry.id === wild.variant)
  const offers = wildCrimeOffers(state, index)

  return (
    <section className="scene wild-scene">
      <p className="eyebrow">Out in the wild</p>
      <h2>{place?.title ?? 'The wild'}</h2>
      {variant?.text ? <p className="beat">{variant.text}</p> : null}
      {offers.length > 0 ? (
        <>
          <h3>Crimes here</h3>
          <CrimeOffers offers={offers} />
        </>
      ) : null}
      <div className="actions">
        <button
          type="button"
          className="btn"
          onClick={() => dispatch({ type: 'leaveWild' })}
        >
          Back to the road
        </button>
      </div>
    </section>
  )
}

/**
 * The authored crime offers at a place. Each names its requirement, its risk and its
 * payoff in authored sentences, and the act runs through the ordinary reducer command.
 */
function CrimeOffers({ offers }: { offers: readonly CrimeOfferView[] }) {
  const dispatch = useGameStore((s) => s.dispatch)

  return (
    <ul className="list crime-offers">
      {offers.map((crime) => (
        <li key={crime.id} className="crime-offer">
          <strong>{crime.title}</strong>
          <span className="note">
            {crime.requirement ? `Requires: ${crime.requirement}. ` : ''}
            Risk: {crime.risk} Payoff: {crime.payoff}
          </span>
          <button
            type="button"
            className="btn small"
            title={crime.text}
            onClick={() => dispatch({ type: 'crime', entry: crime.id })}
          >
            Attempt it
          </button>
        </li>
      ))}
    </ul>
  )
}

function Scene() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const markPassageRead = useGameStore((s) => s.markPassageRead)
  const choices = useRef<HTMLDivElement>(null)
  const sceneSection = useRef<HTMLElement>(null)

  const scene = state ? deriveScene(state, index, createDslContent(index)) : null
  const story = useBeats(scene?.text ?? '')
  const sceneId = scene ? `${scene.dialogue}:${scene.node}` : null
  const hasSceneExit = useGameStore((s) => Boolean(s.sceneExit))

  // A new scene node replaces the control the reader just used, so put focus on the
  // scene itself rather than letting it fall to the body. If a scene-exit card is up,
  // leave focus on the card: focusing the scene would scroll the transition out of view
  // and make the next scene feel like a cut.
  useEffect(() => {
    if (sceneId && !hasSceneExit) sceneSection.current?.focus()
  }, [sceneId, hasSceneExit])

  if (!state) return null
  if (state.narrative.conflict) return <ConflictPanel />
  if (state.narrative.wild && !state.narrative.pending) return <WildPanel />
  if (!scene) return <p className="empty">Nothing is waiting.</p>

  const command = (choice: number) =>
    dispatch(
      scene.event ? { type: 'resolveEncounter', choice } : { type: 'chooseDialogue', choice },
    )

  const speakerArt = artFor(scene.speaker ? index.characters.get(scene.speaker)?.art : undefined)
  // Only the form that means something. A stranger is not told how strangers are greeted;
  // the guest line appears when the traveller is actually received — by this person's
  // regard, or by the customs knack — so it reads as a small welcome, never a caption.
  // The stranger form stays authored, for the reading that carries the forms (knack.customs).
  const speakerId = scene.speaker
  const received =
    (speakerId ? (state.narrative.relationships[speakerId]?.trust ?? 0) : 0) >= 2 ||
    knackHeld(state, 'knack.customs')
  const addressLine = speakerId && received ? addressFor(state, index, speakerId, 'guest') : null
  // The beat's own picture, then the speaker's portrait. The stage never borrows the
  // place's hero, because the world behind this scene already shows that place.
  const sceneArt = artFor(scene.art)
  const beatArt = sceneArt ?? speakerArt
  const finalBeatArt = artFor(scene.beatArt?.at(-1))

  return (
    <section className="scene" ref={sceneSection} tabIndex={-1}>
      <DialogueRecorder
        dialogue={scene.dialogue}
        node={scene.node}
        speaker={scene.speakerName}
        text={scene.text}
        day={state.calendar.day}
        date={formatDisplayDate(state.calendar.day)}
      />
      {scene.speakerName ? (
        <div className="scene-head">
          {speakerArt && story.done ? (
            <img className="portrait speaker-portrait" src={speakerArt.src} alt={speakerArt.alt} />
          ) : null}
          <p className="speaker">{scene.speakerName}</p>
          {addressLine ? <p className="note address-line">{addressLine}</p> : null}
        </div>
      ) : null}
      <Story
        story={story}
        nextFocus={choices}
        beatArt={beatArt}
        beatArts={scene.beatArt}
        doneArt={finalBeatArt ?? sceneArt}
        paused={hasSceneExit}
        onDone={() => {
          if (scene) markPassageRead(passageKey.scene(scene.dialogue, scene.node))
        }}
      />
      {story.done ? (
        <div className="choices" ref={choices} tabIndex={-1}>
          {scene.choices.map((choice) => {
            /*
             * A locked answer's reason is the narrator, not the traveler. Kept inside
             * the button it read as part of the line, so "I have tin." was followed by
             * "You have no tin" in the same breath. It sits under the answer instead.
             */
            const noteId = `choice-note-${choice.index}`
            const note = choice.available ? undefined : choice.reason
            return (
              <div key={choice.index} className="choice-row">
                <button
                  type="button"
                  className="choice"
                  disabled={!choice.available}
                  title={note}
                  aria-describedby={note ? noteId : undefined}
                  onClick={() => command(choice.index)}
                >
                  {choice.text}
                  {choice.cost ? (
                    <small className="choice-cost">{choiceCostLabel(choice.cost)}</small>
                  ) : null}
                </button>
                {note ? (
                  <small id={noteId} className="locked">
                    {note}
                  </small>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}
    </section>
  )
}

/** Records the line actually shown, once per node, for the Journal's conversation log. */
function DialogueRecorder({
  dialogue,
  node,
  speaker,
  text,
  day,
  date,
}: {
  dialogue: string
  node: string
  speaker: string | null
  text: string
  day: number
  date: string
}) {
  const noteDialogue = useGameStore((s) => s.noteDialogue)

  useEffect(() => {
    noteDialogue({ key: `${dialogue}:${node}`, dialogue, node, speaker, text, day, date })
  }, [dialogue, node, speaker, text, day, date, noteDialogue])

  return null
}

/**
 * One first-voyage hint at a time, chosen by where the traveler is standing. The old
 * onboarding panel listed every lesson at once; this follows the actual first errands and
 * disappears once the first crossing is a deed.
 */
function FirstSteps() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const screen = useGameStore((s) => s.screen)
  const placeId = useGameStore((s) => s.placeId)
  const mapDepth = useGameStore((s) => s.mapDepth)

  if (!state || state.narrative.pending) return null
  if (state.player.deeds.some((deed) => deed.kind === 'travelled')) return null
  if (screen === 'scene' || state.narrative.journey) return null

  const destination = index.destinations.get(state.player.location)
  const place = placeId ? destination?.places.find((entry) => entry.id === placeId) : undefined

  let hint: string | null = null
  if (screen === 'map' && !placeId) {
    hint =
      mapDepth === 'world'
        ? 'Hover a known mark to read it. An open road is a door; a known place with no road is a reading; the rest is fog.'
        : 'The quarter is your base. Choose a building to read it; switch to the World tab to plan a crossing. Days pass only when you spend them.'
  } else if (screen === 'map' && place?.kind === 'market') {
    hint =
      'Buy here, sell there. Gain compares the sale with what you paid; language changes the bargain, not whether you can trade.'
  } else if (screen === 'map' && place?.kind === 'harbour') {
    hint = state.knowledge.knownRoutes.length
      ? 'Choose a crossing from the harbor card. The fare and the first leg’s health are spent when you sail; food and water are spent at each leg boundary.'
      : 'Ask the harbor master about a crossing. You need to know a route before the map offers it.'
  } else if (screen === 'map' && place) {
    hint =
      'This reading is the whole place: its work, its people and its prices. Close the reading to choose another building.'
  } else if (screen === 'cargo') {
    hint =
      'Cargo is what you carry. The hold has a weight limit. Health is your strength for the road; Food and Water are the day-counts each leg spends.'
  }

  if (!hint) return null
  return (
    <aside className="first-step-hint" aria-label="First step">
      <strong>First step.</strong> {hint}
    </aside>
  )
}

/**
 * One place, read over the chart rather than appended below it. The description is the
 * lead; actions sit beside it; the day's passage is folded away until it is wanted. The
 * rail already carries health, food and water, so the reading does not repeat them.
 */
function PlaceCard({
  onTrade,
  onRoad,
  onClose,
}: {
  onTrade: () => void
  onRoad: () => void
  onClose: () => void
}) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const placeId = useGameStore((s) => s.placeId)
  const dispatch = useGameStore((s) => s.dispatch)

  if (!state) return null
  const destination = index.destinations.get(state.player.location)
  const view = placeId ? derivePlace(state, state.player.location, placeId, index) : null
  if (!destination || !view) return null

  const hero = artFor(view.art ?? destination.art)
  const shutGates = gateNotes(view.gates)
  const ambient = deriveAmbient(state, index, 'day')

  return (
    <aside className="map-card place-card">
      <header className="place-card-head">
        <div>
          <p className="place-context">
            {destination.name} · {placeKindLabel(view.kind)}
          </p>
          <h2 id="place-card-title">{view.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>

      <div className="place-card-body">
        <div className="place-card-main">
          <p className="place-lead">{view.description}</p>

          {/* One paragraph per shut gate, directly under the description, so a refusal is
              read where the closed action or audience would be. */}
          {shutGates.map((gate) => (
            <p key={gate.id} className="note" data-gate={gate.id}>
              {gate.note}
            </p>
          ))}

          {view.actions.length > 0 ? (
            <section className="place-actions-block" aria-label="What you can do here">
              <h3>What you can do</h3>
              <div className="actions place-actions">
                {view.actions.map((action) => {
                  const target = placeActionFor(action)
                  return (
                    <button
                      key={action}
                      type="button"
                      className="btn"
                      onClick={target.kind === 'trade' ? onTrade : onRoad}
                    >
                      {target.label}
                    </button>
                  )
                })}
              </div>
            </section>
          ) : null}

          {view.kind === 'harbour' ? (
            <button
              type="button"
              className="btn small"
              title="Three shekels for a day's labor, and one health spent."
              onClick={() => dispatch({ type: 'work', days: 1 })}
            >
              Work a day on the quay
            </button>
          ) : null}

          <section className="place-people" aria-label="People here">
            <h3>Who is here</h3>
            <ul className="list">
              {view.cast.length === 0 ? (
                <li>
                  <span>Nobody you know is here just now.</span>
                </li>
              ) : null}
              {view.cast.map((person) => {
                const art = artFor(index.characters.get(person.id)?.art)
                return (
                  <li key={person.id} className="person">
                    {art ? (
                      <img className="portrait" src={art.src} alt={art.alt} loading="lazy" />
                    ) : null}
                    <strong>{person.name}</strong>
                    <span>{person.roles.join(' · ')}</span>
                    {interpreterLine(index, person.id) ? (
                      <span className="note">{interpreterLine(index, person.id)}</span>
                    ) : null}
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => dispatch({ type: 'talkTo', character: person.id })}
                    >
                      Speak
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="place-card-side">
          {hero ? (
            <figure className="place-hero">
              <ArtPlate art={hero} />
            </figure>
          ) : null}

          {ambient ? (
            <details className="place-day-fold">
              <summary>Today at {view.name}</summary>
              <AmbientPassage entry={ambient} label="Today" showArt={false} />
            </details>
          ) : null}

          {view.crimes.length > 0 ? (
            <section className="place-crimes" aria-label="Other work here">
              <h3>Other work</h3>
              <div className="actions place-actions">
                {view.crimes.map((crime) => (
                  <button
                    key={crime.id}
                    type="button"
                    className="btn small"
                    title={`${crime.text} ${crime.requirement ? `Requires: ${crime.requirement}. ` : ''}Risk: ${crime.risk} Payoff: ${crime.payoff}`}
                    onClick={() => dispatch({ type: 'crime', entry: crime.id })}
                  >
                    {crime.title}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </aside>
  )
}

/**
 * The place after dark, shown when a day ends without a scene. It is not a second place
 * screen: a picture, the night passage authored for this location, and morning.
 */
function AmbientPassage({
  entry,
  label,
  showArt = true,
}: {
  entry: AmbientView | null
  label: string
  showArt?: boolean
}) {
  if (!entry) return null
  const art = showArt ? artFor(entry.beatArt[0]) : null

  return (
    <aside className="ambient-passage" aria-label={label}>
      <p className="eyebrow">{label}</p>
      {art ? (
        <figure className="ambient-art">
          <ArtPlate art={art} />
        </figure>
      ) : null}
      <div className="ambient-copy">
        {entry.text.split(/\n\s*\n/).map((beat, index) => (
          <p key={index}>
            <Rich text={beat} />
          </p>
        ))}
      </div>
    </aside>
  )
}

interface SketchPlace {
  id: string
  name: string
  kind: string
  x: number
  y: number
  current: boolean
}

interface SketchRoute {
  id: string
  name: string
  from: string
  to: string
  path: { x: number; y: number }[]
  open: boolean
  reason?: string
  days: number
  drawn: boolean
}

interface SketchRegion {
  id: string
  name?: string
  known: boolean
  x: number
  y: number
  radius: number
}

/**
 * Regional and world sketches: region shapes, terrain, borders, crossings, places. Only
 * what the view hands over; the sketch never draws a feature the protagonist has not
 * learned of.
 */
function Sketch({
  regions,
  places,
  routes,
  features,
  label,
  viewBox = '0 0 100 100',
  preserveAspectRatio = 'xMidYMid meet',
  travel,
  placeTips,
  onSelect,
  onHover,
  selectable,
  selectedId,
  fog,
  markedPoint,
  onMark,
  scale,
}: {
  regions: SketchRegion[]
  places: SketchPlace[]
  routes: SketchRoute[]
  features: MapFeatureView[]
  label: string
  fog?: MapFogCellView[]
  markedPoint?: { x: number; y: number }
  onMark?: (point: { x: number; y: number }) => void
  scale?: MapScaleView
  viewBox?: string
  preserveAspectRatio?: string
  /** One journey on the same atlas: its route, stops and day marker. */
  travel?: TravelMapView
  /** Prices already seen or told for a place; hovered, never a route into it. */
  placeTips?: Map<string, string>
  /** A place mark that can be chosen; the mark itself is the control. */
  onSelect?: (place: SketchPlace) => void
  /** A place mark under the pointer or keyboard focus, for the chart's readout. */
  onHover?: (place: SketchPlace | null) => void
  selectable?: Set<string>
  selectedId?: string
}) {
  const labels = placeLabelLayout(places)
  const travelStart = travel?.points[0]
  const travelEnd = travel?.points.at(-1)
  const markPoint = (event: ReactMouseEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix || !onMark) return
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(matrix.inverse())
    if (local.x < 0 || local.x > 100 || local.y < 0 || local.y > 100) return
    onMark({ x: local.x, y: local.y })
  }
  return (
    <div className="map-frame">
      <div className="map-frame-label">
        <span>{travel ? 'Coast and route' : 'Known ground'}</span>
        <span>
          {travel
            ? 'Natural Earth · road schematic'
            : scale
              ? `${scale.barUnits} units ≈ ${scale.leagues} leagues · ${scale.days} days`
              : 'Not to scale'}
        </span>
      </div>
      <svg
        viewBox={viewBox}
        preserveAspectRatio={preserveAspectRatio}
        role="img"
        aria-label={label}
      >
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" className="map-grid-line" />
          </pattern>
          <pattern id="map-fog" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" className="map-fog-ground" />
            <path
              d="M -3 3 L 3 -3 M 0 6 L 6 0 M 3 9 L 9 3 M 6 12 L 12 6"
              className="map-fog-line"
            />
            <path d="M -3 9 L 3 15 M 3 3 L 9 9 M 9 0 L 15 6" className="map-fog-line" />
            <path d="M 0 0 L 12 12 M -6 6 L 6 18 M 6 -6 L 18 6" className="map-fog-line" />
          </pattern>
          <pattern id="map-water" width="14" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 3.5 2.8 7 5 T 14 5" className="map-sea-line" />
          </pattern>
          <pattern id="map-land-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M -2 8 L 8 -2 M 2 10 L 10 2" className="map-land-hatch-line" />
          </pattern>
          <linearGradient id="map-sea-depth" x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#1b3f4a" />
            <stop offset="0.52" stopColor="#2f6466" />
            <stop offset="1" stopColor="#5d7f7c" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" className="map-sea" />
        <rect width="100" height="100" fill="url(#map-water)" />
        <rect width="100" height="100" fill="url(#map-grid)" />

        <path d={LAND_PATH} className="map-land" fillRule="evenodd" />
        {TERRAIN_PATHS.map((patch) => (
          <path
            key={`${patch.kind}:${patch.path.slice(0, 36)}`}
            d={patch.path}
            className={`map-terrain map-terrain-${patch.kind}`}
          />
        ))}
        <path d={LAKE_PATH} className="map-lake-natural" />
        <path d={ROAD_PATH} className="map-road-natural" />
        <path d={BORDER_PATH} className="map-border-natural" />
        <path d={RIVER_PATH} className="map-river-natural" />

        {regions.map((region, regionIndex) => {
          const coast = coastPath(
            region.x,
            region.y,
            region.radius,
            region.radius * 0.72,
            regionIndex,
          )
          if (!region.known) {
            return (
              <g key={region.id}>
                <path d={coast} className="map-region fog" />
                <path d={coast} fill="url(#map-fog)" className="map-fog-hatch" />
              </g>
            )
          }
          const name = region.name ?? 'Known ground'
          return (
            <text
              key={region.id}
              x={region.x}
              y={region.y - region.radius * 0.72 - 2.5}
              className="map-region-label"
              fontSize={regionLabelSize(name, region.radius)}
            >
              {name}
            </text>
          )
        })}

        {features.map((feature) => {
          if (feature.kind === 'mountains') {
            return (
              <g key={feature.id}>
                <path d={peakPath(feature.points, 7, 4.8)} className="map-mountains-back" />
                <path d={peakPath(feature.points)} className="map-mountains" />
              </g>
            )
          }

          return (
            <g key={feature.id}>
              {feature.kind === 'river' ? (
                <path d={polylinePath(feature.points)} className="map-river-bank" />
              ) : null}
              <path
                d={polylinePath(feature.points)}
                className={feature.kind === 'river' ? 'map-river' : 'map-border'}
              />
            </g>
          )
        })}

        {fog?.map((cell) => (
          <rect
            key={`fog:${cell.x}:${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={cell.size}
            height={cell.size}
            className="map-fog-cell"
          />
        ))}
        {onMark ? (
          <rect
            width="100"
            height="100"
            fill="transparent"
            className="map-mark-target"
            role="button"
            tabIndex={0}
            aria-label="Mark a point in the fog"
            onClick={markPoint}
          />
        ) : null}
        {markedPoint ? (
          <g className="map-mark-point" transform={`translate(${markedPoint.x} ${markedPoint.y})`}>
            <path d="M 0 -3.2 L 0 -1.5 M 0 1.5 L 0 3.2 M -3.2 0 L -1.5 0 M 1.5 0 L 3.2 0" />
            <circle r="1.5" />
          </g>
        ) : null}

        {routes.map((route) => {
          if (!route.drawn || route.path.length < 2) return null
          const middle = route.path[Math.floor(route.path.length / 2)]
          if (!middle) return null
          const points = polylinePoints(route.path)
          return (
            <g key={route.id}>
              <polyline points={points} className="map-route-casing" />
              <polyline points={points} className={route.open ? 'map-route' : 'map-route closed'} />
              <text x={middle.x} y={middle.y - 2} className="map-route-label" textAnchor="middle">
                {route.open ? `${route.days} days` : 'closed'}
              </text>
            </g>
          )
        })}

        {travel ? (
          <g className="map-travel">
            <polyline points={polylinePoints(travel.points)} className="map-travel-route-casing" />
            <polyline points={polylinePoints(travel.points)} className="map-travel-route" />
            {travel.stops.map((stop) => (
              <g
                key={stop.id}
                className={
                  stop.reached
                    ? 'map-travel-stop passed'
                    : stop.current
                      ? 'map-travel-stop next'
                      : 'map-travel-stop'
                }
              >
                {stop.current ? (
                  <circle cx={stop.x} cy={stop.y} r="0.22" className="map-travel-next-ring" />
                ) : null}
                <circle cx={stop.x} cy={stop.y} r="0.1" />
                <title>{`${stop.name}, day ${stop.day}`}</title>
              </g>
            ))}
            {travelStart ? (
              <circle
                cx={travelStart.x}
                cy={travelStart.y}
                r="0.22"
                className="map-travel-origin"
              />
            ) : null}
            {travelEnd ? (
              <>
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r="0.34"
                  className="map-travel-destination-ring"
                />
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r="0.12"
                  className="map-travel-destination"
                />
              </>
            ) : null}
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r="0.35"
              className="map-travel-halo"
            />
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r="0.14"
              className="map-travel-marker"
            />
          </g>
        ) : null}

        {places.map((place) => {
          const canChoose = Boolean(onSelect && selectable?.has(place.id))
          return (
            <g
              key={place.id}
              className={
                canChoose ? 'map-place-mark is-choice' : 'map-place-mark is-out-of-reach'
              }
              role={canChoose ? 'button' : undefined}
              tabIndex={canChoose ? 0 : undefined}
              aria-label={
                canChoose
                  ? `Show ${place.name} on the map`
                  : `${place.name}, known but no open road from here`
              }
              aria-pressed={canChoose ? selectedId === place.id : undefined}
              onMouseEnter={() => onHover?.(place)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => onHover?.(place)}
              onBlur={() => onHover?.(null)}
              onClick={canChoose ? () => onSelect?.(place) : undefined}
              onKeyDown={
                canChoose
                  ? (event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      onSelect?.(place)
                    }
                  : undefined
              }
            >
              {placeTips?.get(place.id) ? <title>{placeTips.get(place.id)}</title> : null}
              {canChoose ? (
                <circle
                  cx={place.x}
                  cy={place.y}
                  r="6.4"
                  className={
                    selectedId === place.id ? 'map-place-target selected' : 'map-place-target'
                  }
                />
              ) : null}
              {place.current ? (
                <circle cx={place.x} cy={place.y} r="7" className="map-place-halo" />
              ) : null}
              {place.kind === 'city' || place.kind === 'port' ? (
                <>
                  <path
                    d={cityPath(place.x, place.y, place.current ? 1.25 : 1)}
                    className="map-city-shadow"
                    transform="translate(0 0.6)"
                  />
                  <path
                    d={cityPath(place.x, place.y, place.current ? 1.25 : 1)}
                    className={place.current ? 'map-city current' : 'map-city'}
                  />
                </>
              ) : (
                <>
                  <circle
                    cx={place.x}
                    cy={place.y + 0.6}
                    r={place.current ? 3.4 : 2.4}
                    className="map-place-shadow"
                  />
                  <circle
                    cx={place.x}
                    cy={place.y}
                    r={place.current ? 3.4 : 2.4}
                    className={place.current ? 'map-place current' : 'map-place'}
                  />
                </>
              )}
              {place.current ? (
                <text
                  x={place.x}
                  y={place.y - 5}
                  className="map-you"
                  textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
                >
                  you are here
                </text>
              ) : null}
              <text
                x={place.x}
                y={labels.get(place.id)?.nameY ?? place.y + 7}
                className="map-label"
                textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
              >
                {place.name}
              </text>
              <text
                x={place.x}
                y={labels.get(place.id)?.kindY ?? place.y + 11}
                className="map-kind"
                textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
              >
                {placeKindLabel(place.kind)}
              </text>
            </g>
          )
        })}
        {travel ? null : <MapCompass />}
      </svg>
    </div>
  )
}

/** The compass rose shared by every sketch. */
function MapCompass() {
  return (
    <g className="map-compass" aria-hidden="true" transform="translate(88 66)">
      <circle r="6.6" className="map-compass-ring" />
      <circle r="4.9" className="map-compass-inner-ring" />
      <path d="M 0 -4.8 L 1.1 0 L 0 4.8 L -1.1 0 Z" className="map-compass-rose" />
      <path d="M -4.8 0 L 0 1.1 L 4.8 0 L 0 -1.1 Z" className="map-compass-cross" />
      <path d="M 0 -4.8 L 1.1 0 L 0 1.3 L -1.1 0 Z" className="map-compass-needle" />
      <circle r="0.65" className="map-compass-pin" />
      <text y="-7.9" className="map-compass-north">
        N
      </text>
    </g>
  )
}

/**
 * The authored place kinds collapse two distinct quarters into `quarter`: the workshop
 * quarter and the high city. The map names them, so the drawing can distinguish them
 * without adding a new content kind (and without pretending the data says more than it
 * does).
 */
type LocalGlyph = LocalMarkView['kind'] | 'high-city'

function localGlyph(mark: LocalMarkView): LocalGlyph {
  if (mark.kind !== 'quarter') return mark.kind
  if (/workshop/i.test(mark.name) || /workshop/i.test(mark.id)) return 'workshop'
  if (/high city|upper city|acropolis|citadel/i.test(mark.name)) return 'high-city'
  return 'quarter'
}

/** A place mark on the quarter sketch, clickable by pointer and keyboard. */
function LocalBuildingGlyph({
  kind,
  x,
  y,
  width,
  height,
}: {
  kind: LocalGlyph
  x: number
  y: number
  width: number
  height: number
}) {
  const left = x - width / 2
  const right = x + width / 2
  const top = y - height / 2
  const bottom = top + height
  const className = `map-building ${kind}`

  switch (kind) {
    case 'market':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.4} L ${left + 1.2} ${top} L ${right - 1.2} ${top} L ${right} ${top + 3.4} Z`}
          />
          <line
            x1={left + 1}
            y1={top + 3.4}
            x2={left + 1}
            y2={bottom}
            className="map-building-line"
          />
          <line
            x1={right - 1}
            y1={top + 3.4}
            x2={right - 1}
            y2={bottom}
            className="map-building-line"
          />
          <path
            d={`M ${left + 2.6} ${bottom - 2.4} L ${right - 2.6} ${bottom - 2.4} L ${right - 2.6} ${bottom} L ${left + 2.6} ${bottom} Z`}
          />
        </g>
      )
    case 'harbour':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.4} L ${right} ${top + 1.4} L ${right - 2.4} ${bottom} L ${left + 2.4} ${bottom} Z`}
          />
          <line x1={left + 3} y1={top} x2={left + 3} y2={top + 4.5} className="map-building-line" />
          <line
            x1={right - 3}
            y1={top}
            x2={right - 3}
            y2={top + 4.5}
            className="map-building-line"
          />
          <path
            d={`M ${left + 5} ${bottom - 2.2} Q ${x} ${bottom - 4.2} ${right - 5} ${bottom - 2.2}`}
            className="map-building-line"
          />
        </g>
      )
    case 'palace':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 4} L ${right} ${top + 4} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + width * 0.28} ${top} L ${right - width * 0.28} ${top} L ${right - width * 0.28} ${top + 4} L ${left + width * 0.28} ${top + 4} Z`}
          />
          <path
            d={`M ${left + width * 0.22} ${top + 4} L ${left + width * 0.32} ${top + 4} L ${left + width * 0.32} ${top + 6.2} L ${left + width * 0.22} ${top + 6.2} Z M ${right - width * 0.32} ${top + 4} L ${right - width * 0.22} ${top + 4} L ${right - width * 0.22} ${top + 6.2} L ${right - width * 0.32} ${top + 6.2} Z`}
          />
          <path
            d={`M ${x - 1.4} ${bottom} L ${x - 1.4} ${bottom - 3} L ${x + 1.4} ${bottom - 3} L ${x + 1.4} ${bottom} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'temple':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 2.4} L ${left + 3} ${top + 2.4} L ${left + 3} ${bottom} L ${left} ${bottom} Z M ${right - 3} ${top + 2.4} L ${right} ${top + 2.4} L ${right} ${bottom} L ${right - 3} ${bottom} Z`}
          />
          <path
            d={`M ${left + 4} ${bottom - 3} L ${right - 4} ${bottom - 3} L ${right - 4} ${bottom} L ${left + 4} ${bottom} Z`}
          />
          <line x1={x} y1={top + 3.6} x2={x} y2={bottom - 4.5} className="map-building-line" />
        </g>
      )
    case 'archive':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.6} L ${right} ${top + 1.6} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 2} ${top + 4} L ${right - 2} ${top + 4} M ${left + 2} ${top + 6.6} L ${right - 2} ${top + 6.6}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 1} ${bottom} L ${x - 1} ${bottom - 2.2} L ${x + 1} ${bottom - 2.2} L ${x + 1} ${bottom} Z`}
          />
        </g>
      )
    case 'workshop':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3} L ${x - 2} ${top} L ${right - 1} ${top + 3} L ${right - 1} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${right - 4} ${top - 2} L ${right - 4} ${top + 1.2} L ${right - 2.2} ${top + 1.2} L ${right - 2.2} ${top - 2} Z`}
          />
          <path
            d={`M ${x - 1.2} ${bottom} L ${x - 1.2} ${bottom - 2.5} L ${x + 1.2} ${bottom - 2.5} L ${x + 1.2} ${bottom} Z`}
          />
          {/* The chimney and its two curls are the workshop's own silhouette. */}
          <path
            d={`M ${right - 3.3} ${top - 3.6} C ${right - 5} ${top - 5.2} ${right - 1.8} ${top - 5.8} ${right - 3.4} ${top - 7.2} M ${right - 1.5} ${top - 4.3} C ${right - 0.2} ${top - 6} ${right - 3.2} ${top - 6.4} ${right - 1.8} ${top - 8}`}
            className="map-building-smoke"
          />
        </g>
      )
    case 'high-city':
      return (
        <g className={className}>
          {/* A stepped acropolis with retaining walls, towers and one central tower. */}
          <path
            d={`M ${left - 1} ${bottom} L ${left + 1.4} ${top + 4.8} L ${left + 4.6} ${top + 4.8} L ${left + 6.2} ${bottom} Z`}
          />
          <path
            d={`M ${left + 5.4} ${top + 4.8} L ${left + 7.2} ${top + 1.6} L ${x + 2.4} ${top + 1.6} L ${x + 4.2} ${top + 4.8} Z`}
          />
          <path
            d={`M ${x + 2.4} ${top + 1.6} L ${right - 4.4} ${top + 1.6} L ${right - 2.2} ${top + 4.8} L ${x + 4.2} ${top + 4.8} Z`}
          />
          <path
            d={`M ${left + 3.2} ${top + 4.8} L ${right - 3.2} ${top + 4.8} L ${right - 3.2} ${bottom} L ${left + 3.2} ${bottom} Z`}
          />
          <path
            d={`M ${x - 2.4} ${top + 1.6} L ${x + 2.4} ${top + 1.6} L ${x + 2.4} ${bottom - 2.2} L ${x - 2.4} ${bottom - 2.2} Z`}
          />
          <path
            d={`M ${left + 1.6} ${top + 4.8} L ${left + 1.6} ${top + 7.2} M ${right - 1.6} ${top + 4.8} L ${right - 1.6} ${top + 7.2}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 1.2} ${bottom} L ${x - 1.2} ${bottom - 3.2} L ${x + 1.2} ${bottom - 3.2} L ${x + 1.2} ${bottom} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'quarter':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.5} L ${left + 5.2} ${top + 3.5} L ${left + 5.2} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 6} ${top + 1.5} L ${x + 2} ${top + 1.5} L ${x + 2} ${bottom - 1.5} L ${left + 6} ${bottom - 1.5} Z`}
          />
          <path
            d={`M ${x + 3} ${top + 4.5} L ${right} ${top + 4.5} L ${right} ${bottom} L ${x + 3} ${bottom} Z`}
          />
        </g>
      )
    default:
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top} L ${right} ${top} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
        </g>
      )
  }
}

/** A place mark on the quarter sketch, clickable by pointer and keyboard. */
function LocalBuilding({
  mark,
  building,
  index,
  selected,
  onVisit,
  onHover,
}: {
  mark: LocalMarkView
  building: LocalMapView['buildings'][number]
  index: number
  selected: boolean
  onVisit: (mark: LocalMarkView) => void
  onHover: (mark: LocalMarkView | null) => void
}) {
  const { width, height } = building
  const glyph = localGlyph(mark)
  const top = mark.y - height / 2
  const nearCentre = Math.hypot(mark.x - 50, mark.y - 50) < 18
  const labelY = nearCentre ? top - 1.7 : mark.y + height / 2 + 3.1

  return (
    <g
      className={selected ? 'map-building-group selected' : 'map-building-group'}
      role="button"
      tabIndex={0}
      aria-label={mark.name}
      aria-pressed={selected}
      onMouseEnter={() => onHover(mark)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(mark)}
      onBlur={() => onHover(null)}
      onClick={() => onVisit(mark)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onVisit(mark)
      }}
    >
      <title>{mark.name}</title>
      <rect
        x={mark.x - width / 2 + 0.35}
        y={top + 0.75}
        width={width}
        height={height}
        rx="0.9"
        className="map-building-shadow"
      />
      <LocalBuildingGlyph kind={glyph} x={mark.x} y={mark.y} width={width} height={height} />
      <circle cx={mark.x} cy={mark.y} r="3" className="map-mark-badge" />
      <text x={mark.x} y={mark.y + 1} className="map-mark-index" textAnchor="middle">
        {index + 1}
      </text>
      <text x={mark.x} y={labelY} className="map-building-label" textAnchor="middle">
        {mark.name}
      </text>
    </g>
  )
}

/** Decorative, unnamed ground for the quarter sketch. Every named shape remains a mark. */
const LOCAL_FIELDS: { d: string; tone: string }[] = [
  { d: 'M -4 7 L 22 3 L 29 22 L 3 30 Z', tone: 'a' },
  { d: 'M 126 5 L 153 9 L 153 28 L 128 24 Z', tone: 'b' },
  { d: 'M -4 36 L 17 34 L 19 55 L 1 58 Z', tone: 'b' },
  { d: 'M 132 34 L 153 30 L 153 53 L 134 55 Z', tone: 'a' },
  { d: 'M 2 66 L 21 69 L 18 91 L -2 86 Z', tone: 'c' },
  { d: 'M 129 67 L 153 63 L 153 88 L 131 90 Z', tone: 'c' },
]

const LOCAL_BLOCKS: [number, number, number, number, number][] = [
  [8, 12, 8, 4, 0],
  [18, 18, 5, 8, 0],
  [132, 13, 7, 6, 0],
  [140, 27, 8, 4, 0],
  [6, 48, 6, 9, 0],
  [13, 58, 5, 5, 0],
  [134, 58, 7, 5, 0],
  [141, 69, 6, 8, 0],
  [16, 78, 8, 5, 0],
  [24, 84, 5, 6, 0],
  [124, 89, 9, 5, 0],
  [114, 94, 6, 4, 0],
  [4, 22, 5, 5, 0],
  [146, 44, 5, 7, 0],
  [58, 92, 8, 4, 0],
  [77, 95, 6, 4, 0],
]

const LOCAL_TREES: [number, number][] = [
  [14, 27], [21, 32], [27, 11], [129, 20], [137, 18], [145, 36],
  [10, 63], [15, 73], [133, 78], [142, 82], [120, 94], [31, 89],
]

const LOCAL_WALL_TOWERS: [number, number][] = [
  [15, 55], [19, 29], [35, 11], [63, 6], [87, 14],
  [99, 34], [97, 60], [84, 82], [57, 91], [31, 83],
]

/** The quarter around the player: authored marks, with a map's grain around them. */
function LocalSketch({
  view,
  selectedId,
  onVisit,
  onHover,
}: {
  view: LocalMapView
  /** The one mark chosen on the sketch; the reading above it carries the choice. */
  selectedId?: string
  onVisit: (mark: LocalMarkView) => void
  onHover: (mark: LocalMarkView | null) => void
}) {
  const isPort = view.destination.kind === 'port'
  const highCity = view.marks.find((mark) => /high city|upper city|acropolis|citadel/i.test(mark.name))

  return (
    <div className="map-frame map-frame-local">
      <div className="map-frame-label">
        <span>{view.destination.name}</span>
        <span>What people here would name</span>
      </div>
      <svg
        viewBox="0 0 150 100"
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-label={`Sketch of the places people name around ${view.destination.name}`}
      >
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" className="map-grid-line" />
          </pattern>
          <pattern id="map-local-grain" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="1.4" cy="2.1" r="0.16" className="map-local-grain-dot" />
            <circle cx="5.2" cy="5.6" r="0.11" className="map-local-grain-dot" />
          </pattern>
          <pattern id="map-local-hatch" width="9" height="9" patternUnits="userSpaceOnUse">
            <path d="M -2 9 L 9 -2 M 2 11 L 11 2" className="map-local-hatch-line" />
          </pattern>
          <pattern id="map-local-furrow" width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M 0 4 L 4 0" className="map-local-furrow-line" />
          </pattern>
          <linearGradient id="map-local-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2d5c6b" />
            <stop offset="1" stopColor="#4e8592" />
          </linearGradient>
          <radialGradient id="map-local-wash" cx="42%" cy="36%" r="74%">
            <stop offset="0" stopColor="#c7b99e" />
            <stop offset="0.62" stopColor="#b9ac90" />
            <stop offset="1" stopColor="#a99b7f" />
          </radialGradient>
        </defs>
        <rect width="150" height="100" className="map-ground" />

        {isPort ? (
          <g className="map-local-sea" aria-hidden="true">
            <path d="M 0 84 C 17 79 27 88 45 83 C 62 79 74 89 91 84 L 91 100 L 0 100 Z" />
            <path d="M 4 90 C 19 86 31 93 48 89 C 63 86 73 94 88 90" className="map-local-wave" />
            <path d="M 12 95 C 24 92 34 97 49 94 C 61 91 70 97 82 94" className="map-local-wave" />
          </g>
        ) : null}

        <g className="map-local-country" aria-hidden="true">
          {LOCAL_FIELDS.map((field) => (
            <g key={field.d}>
              <path d={field.d} className={`map-local-field map-local-field-${field.tone}`} />
              <path d={field.d} className="map-local-field-furrows" />
            </g>
          ))}
          {LOCAL_TREES.map(([x, y]) => (
            <g key={`tree:${x}:${y}`} className="map-local-tree" transform={`translate(${x} ${y})`}>
              <path d="M 0 2 L 0 -2" />
              <circle cx="-1.2" cy="-3" r="1.7" />
              <circle cx="1.1" cy="-3.7" r="2" />
              <circle cx="0.7" cy="-1.3" r="1.5" />
            </g>
          ))}
          {LOCAL_BLOCKS.map(([x, y, width, height]) => (
            <rect
              key={`block:${x}:${y}`}
              x={x}
              y={y}
              width={width}
              height={height}
              rx="0.6"
              className="map-local-block"
            />
          ))}
        </g>

        <rect width="150" height="100" fill="url(#map-local-grain)" />
        <rect width="150" height="100" fill="url(#map-local-hatch)" />
        <rect width="150" height="100" fill="url(#map-grid)" />

        <g transform="translate(25 0)" className="map-local-core">
          <path
            d="M 18 52 L 22 30 L 36 14 L 62 9 L 84 16 L 96 34 L 94 58 L 82 78 L 58 88 L 34 80 Z"
            className="map-local-boundary"
          />
          <path
            d="M 15 55 L 19 29 L 35 11 L 63 6 L 87 14 L 99 34 L 97 60 L 84 82 L 57 91 L 31 83 Z"
            className="map-local-wall"
          />
          {LOCAL_WALL_TOWERS.map(([x, y]) => (
            <rect
              key={`tower:${x}:${y}`}
              x={x - 1.3}
              y={y - 1.3}
              width="2.6"
              height="2.6"
              className="map-local-tower"
            />
          ))}

          <path
            d="M -24 62 C 2 57 20 53 50 50 C 76 47 100 49 124 42"
            className="map-local-road-edge"
          />
          <path
            d="M -24 62 C 2 57 20 53 50 50 C 76 47 100 49 124 42"
            className="map-local-road"
          />
          <path d="M 50 -12 L 48 22 L 50 50 L 46 78 L 50 112" className="map-local-road-edge" />
          <path d="M 50 -12 L 48 22 L 50 50 L 46 78 L 50 112" className="map-local-road" />

          {highCity ? (
            <g className="map-local-high-city-ground" aria-hidden="true">
              <ellipse cx={highCity.x} cy={highCity.y + 3} rx="22" ry="15" />
              <ellipse cx={highCity.x} cy={highCity.y + 2} rx="16" ry="10" />
              <ellipse cx={highCity.x} cy={highCity.y + 1} rx="10" ry="6" />
            </g>
          ) : null}

          <circle cx="50" cy="50" r="27" className="map-ring-road" />
          <circle cx="50" cy="50" r="27" className="map-ring-road-edge" />
          <circle cx="50" cy="50" r="4.2" className="map-local-plaza" />

          {view.marks.map((mark, position) => (
            <g key={`street-${mark.id}`}>
              <path
                d={localStreetPath(mark.x, mark.y, position % 2 === 0 ? 1 : -1)}
                className="map-street"
              />
              <path
                d={localStreetPath(mark.x, mark.y, position % 2 === 0 ? 1 : -1)}
                className="map-street-line"
              />
            </g>
          ))}

          {view.marks.map((mark, position) => {
            const building = view.buildings.find((entry) => entry.id === mark.id)
            return building ? (
              <LocalBuilding
                key={mark.id}
                mark={mark}
                building={building}
                index={position}
                selected={selectedId === mark.id}
                onVisit={onVisit}
                onHover={onHover}
              />
            ) : null
          })}

          <g className="map-you-mark" aria-hidden="true">
            <circle cx="50" cy="50" r="7" className="map-you-ring" />
            <circle cx="50" cy="50" r="4.4" className="map-place current" />
            <circle cx="50" cy="50" r="1.5" className="map-you-dot" />
            <text x="43.5" y="51" textAnchor="end" className="map-local-you">
              you
            </text>
          </g>
        </g>
        <MapCompass />
      </svg>
    </div>
  )
}

function Map({ active }: { active: boolean }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const focusTravelRoute = useGameStore((s) => s.focusTravelRoute)
  const travelRoute = useGameStore((s) => s.travelRoute)
  const scale = useGameStore((s) => s.mapDepth)
  const setScale = useGameStore((s) => s.setMapDepth)
  const [markMode, setMarkMode] = useState<'foot' | 'boat' | null>(null)
  const [markedPoint, setMarkedPoint] = useState<{ x: number; y: number } | null>(null)
  const [marketOpen, setMarketOpen] = useState(false)
  const [roadsOpen, setRoadsOpen] = useState(false)
  const [hoveredMark, setHoveredMark] = useState<LocalMarkView | null>(null)
  const [hoveredPlace, setHoveredPlace] = useState<SketchPlace | null>(null)
  const [worldZoom, setWorldZoom] = useState(1)
  // The one place chosen on the world sketch and the one building chosen in the quarter.
  // Both are presentation only and neither is saved; `placeId` is also the seam a card
  // check uses, so the card can be read without a pointer landing on a mark.
  const chosenPlace = useGameStore((s) => s.mapPlace)
  const setChosenPlace = useGameStore((s) => s.setMapPlace)
  const placeId = useGameStore((s) => s.placeId)
  const sceneExit = useGameStore((s) => s.sceneExit)

  // Opening a place closes the other reading surface; the mark itself is the control.
  useEffect(() => {
    setMarketOpen(false)
    setRoadsOpen(false)
  }, [placeId])

  if (!state) return null
  // The crossing is the map's first face while it is under way; when it ends the
  // traveller is returned to the quarter, not to a separate page.
  if (state.narrative.journey) {
    return (
      <section className="map-world map-journey" aria-label="The crossing">
        <Journey />
      </section>
    )
  }
  const local = deriveLocalMap(state, index)
  const world = deriveWorldMap(state, index)
  const fog = deriveFogGrid(state, index)
  const mapScaleView = deriveMapScale(state, index)
  const savedMark = state.player.flags['map.markedPoint']
  const savedPoint =
    typeof savedMark === 'string' ? savedMark.split(',').map((value) => Number(value)) : []
  const readingMark =
    markedPoint ??
    (savedPoint.length === 2 &&
    Number.isFinite(savedPoint[0]) &&
    Number.isFinite(savedPoint[1])
      ? { x: savedPoint[0] as number, y: savedPoint[1] as number }
      : null)
  const here = index.destinations.get(state.player.location)?.name ?? 'here'
  // Travel choices are measured from the ground you are standing on, not from the
  // sketch's current crop: a sea road must stay choosable on the world view.
  const directRoutes = world.routes.filter(
    (route) => route.from === state.player.location && route.drawn,
  )
  const routeTo = new globalThis.Map(directRoutes.map((route) => [route.to, route]))
  // A mark is a control only when there is an open road to it (or it is the ground
  // underfoot). A known place with no open road still reads on hover, but cannot be
  // chosen as if walking there were possible.
  const reachable = new Set([
    state.player.location,
    ...directRoutes.filter((route) => route.open).map((route) => route.to),
  ])

  const scaleTabs: { id: 'local' | 'world'; label: string }[] = [
    { id: 'local', label: here },
    { id: 'world', label: 'The world' },
  ]
  const features = world.features
  const places = world.places
  const chosen = chosenPlace ? places.find((place) => place.id === chosenPlace) : undefined
  const chosenRoute = chosen ? routeTo.get(chosen.id) : undefined
  // A price at a port the traveller has never traded in is knowledge they do not have;
  // the hint says so instead of reading the market's truth.
  const hint =
    chosen && chosen.id !== state.player.location ? deriveTradeHint(state, index, chosen.id) : null
  const returning = chosen
    ? deriveThreads(state, index).filter(
        (thread) =>
          thread.returnPlace === chosen.id &&
          (thread.state === 'open' || thread.state === 'waiting'),
      )
    : []
  // A road chosen from the Roads sheet still highlights its far end on the sketch.
  const roadTarget = directRoutes.find((route) => route.id === travelRoute)?.to
  const selectedId = chosen?.id ?? roadTarget
  // A convenience once earned: hovering a mark names the prices the traveller knows
  // there for goods already in the hold — stood in, or told, and nothing else.
  const carried = new Set(
    state.player.inventory.filter((entry) => entry.quantity > 0).map((entry) => entry.item),
  )
  const placeTips = new globalThis.Map<string, string>()
  for (const place of places) {
    const known = deriveKnownPrices(state, index, place.id).filter((entry) =>
      carried.has(entry.item),
    )
    if (known.length === 0) continue
    placeTips.set(
      place.id,
      [
        place.name,
        ...known.map(
          (entry) =>
            `${entry.name}: ${shekels(entry.sell)}${
              entry.told ? ` told on day ${entry.day ?? '?'}` : ''
            }`,
        ),
      ].join('\n'),
    )
  }

  // Hover and focus feed one quiet readout in the chart's margin. The map itself stays
  // uncluttered; a mark is a control, and the reading is a sentence or two, not a page.
  const localSelected = local?.marks.find((mark) => mark.id === placeId)
  const readMark = hoveredMark ?? localSelected
  const readPlace = hoveredPlace
  const readRoute = readPlace ? routeTo.get(readPlace.id) : undefined
  const readCurrent = readPlace?.id === state.player.location
  const inspection = readPlace
    ? {
        name: readPlace.name,
        kind: placeKindLabel(readPlace.kind),
        text: readCurrent
          ? 'You are standing here.'
          : readRoute
            ? readRoute.open
              ? `${readRoute.name} · ${readRoute.days} ${readRoute.days === 1 ? 'day' : 'days'} from ${here}.`
              : (readRoute.reason ?? 'This road is closed.')
            : `A known place. Ask in ${here} for the road.`,
        note: readPlace.current ? 'You are here' : undefined,
      }
    : readMark
      ? {
          name: readMark.name,
          kind: placeKindLabel(readMark.kind),
          text: readMark.description,
          note: undefined,
        }
      : null

  // The mark carries its own picture. If it has none, the readout says so rather than
  // borrowing a picture of somewhere else.
  const inspectionArt = readPlace
    ? index.destinations.get(readPlace.id)?.art
    : readMark?.art
  const inspectionImage = artFor(inspectionArt)

  // Zoom keeps the place underfoot in the middle of the crop, but never lets the crop
  // leave the authored 0–100 sketch. It is presentation only; no save field changes.
  const zoomFocus = world.places.find((place) => place.current) ?? world.places[0]
  const half = 50 / worldZoom
  const zoomX = Math.min(100 - half, Math.max(half, zoomFocus?.x ?? 50))
  const zoomY = Math.min(100 - half, Math.max(half, zoomFocus?.y ?? 50))
  const worldViewBox = `${zoomX - half} ${zoomY - half} ${half * 2} ${half * 2}`
  // The readout floats on the side away from the mark, so it never covers the thing
  // being read. The chart itself never reflows when the pointer moves.
  const inspectorSide =
    readPlace && readPlace.x > 65 ? 'left' : readMark && readMark.x > 62 ? 'left' : 'right'

  return (
    <section
      className={`${active ? 'map-world' : 'map-world map-world-passive'}${inspection ? ' has-reading' : ''}`}
      style={{ '--world-label-inverse': 1 / worldZoom } as CSSProperties}
      aria-label="The map"
    >
      <h1 className="sr-only">Map of {here}</h1>

      <header className="map-hud">
        <div className="map-cartouche">
          <p className="map-context">{scale === 'local' ? 'Here' : 'The known world'}</p>
          <h2>{scale === 'local' ? here : 'The world'}</h2>
          <p className="map-date">{formatDisplayDate(state.calendar.day)}</p>
        </div>

        <div className="map-controls">
          <div className="map-tabs" role="group" aria-label="Map scale">
            {scaleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={scale === tab.id ? 'map-tab active' : 'map-tab'}
                aria-pressed={scale === tab.id}
                onClick={() => {
                  setScale(tab.id)
                  setHoveredMark(null)
                  setHoveredPlace(null)
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="map-days" role="group" aria-label="Time">
            <button
              type="button"
              className="map-day-action"
              title="Pass a day (errands, no recovery)"
              onClick={() => dispatch({ type: 'advanceTime', days: 1 })}
            >
              Pass a day
            </button>
            <button
              type="button"
              className="map-day-action"
              title="Rest three days (restores health)"
              onClick={() => dispatch({ type: 'rest', days: 3 })}
            >
              Rest three days
            </button>
          </div>

          {scale === 'world' ? (
            <div className="map-zoom" role="group" aria-label="World zoom">
              <button
                type="button"
                className="map-tool"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={worldZoom <= 1}
                onClick={() => setWorldZoom((value) => Math.max(1, value - 0.25))}
              >
                −
              </button>
              <span className="map-zoom-value" aria-live="polite">
                {Math.round(worldZoom * 100)}%
              </span>
              <button
                type="button"
                className="map-tool"
                aria-label="Zoom in"
                title="Zoom in"
                disabled={worldZoom >= 2.5}
                onClick={() => setWorldZoom((value) => Math.min(2.5, value + 0.25))}
              >
                +
              </button>
            </div>
          ) : null}

          {scale === 'world' ? (
            <div className="map-mark-tools" role="group" aria-label="Travel into the fog">
              <button
                type="button"
                className={markMode === 'foot' ? 'map-tool active' : 'map-tool'}
                aria-pressed={markMode === 'foot'}
                onClick={() => setMarkMode(markMode === 'foot' ? null : 'foot')}
              >
                On foot
              </button>
              <button
                type="button"
                className={markMode === 'boat' ? 'map-tool active' : 'map-tool'}
                aria-pressed={markMode === 'boat'}
                onClick={() => setMarkMode(markMode === 'boat' ? null : 'boat')}
              >
                By boat
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {scale === 'local' ? (
        local ? (
          <div className="map-canvas map-canvas-local">
            <LocalSketch
              view={local}
              selectedId={placeId ?? undefined}
              onVisit={(entry) => {
                setChosenPlace(null)
                visitPlace(entry.id)
              }}
              onHover={setHoveredMark}
            />
          </div>
        ) : (
          <p className="map-empty">There is no quarter to walk until you land.</p>
        )
      ) : null}

      {scale === 'world' ? (
        <div className="map-canvas map-canvas-world">
          <Sketch
            regions={world.regions}
            places={world.places}
            routes={world.routes}
            features={features}
            label="Sketch of the regions and places you know"
            onSelect={(place) => {
              visitPlace(null)
              setChosenPlace(place.id)
            }}
            selectable={reachable}
            selectedId={selectedId}
            placeTips={placeTips}
            viewBox={worldViewBox}
            preserveAspectRatio="xMidYMid slice"
            scale={mapScaleView}
            fog={fog}
            markedPoint={readingMark ?? undefined}
            onHover={setHoveredPlace}
            onMark={
              markMode
                ? (point) => {
                    setMarkedPoint(point)
                    dispatch({ type: 'explore', x: point.x, y: point.y, mode: markMode })
                  }
                : undefined
            }
          />
        </div>
      ) : null}

      {markMode ? (
        <p className="map-mode" role="status">
          Click the chart to mark the point.
        </p>
      ) : null}

      <footer className="map-footer">
        <div className="map-key" aria-label="Map key">
          <span>
            <i className="map-key-you" /> you are here
          </span>
          <span>
            <i className="map-key-place" /> a place you know
          </span>
          <span>
            <i className="map-key-route" /> a crossing
          </span>
          {scale === 'world' && features.some((feature) => feature.kind === 'mountains') ? (
            <span>
              <i className="map-key-ridge" /> a ridge
            </span>
          ) : null}
          {scale === 'world' && features.some((feature) => feature.kind === 'river') ? (
            <span>
              <i className="map-key-river" /> a river
            </span>
          ) : null}
          {scale === 'world' && features.some((feature) => feature.kind === 'border') ? (
            <span>
              <i className="map-key-border" /> a border of knowledge
            </span>
          ) : null}
          {scale === 'world' ? (
            <span>
              <i className="map-key-fog" /> unexplored
            </span>
          ) : null}
          {scale === 'local' ? (
            <span className="map-kind-legend">
              Market canopy · harbor mole · palace tower · temple pair · archive shelves ·
              workshop chimney · high-city terraces · quarter cluster
            </span>
          ) : null}
        </div>
        <p className="map-caption">
          {scale === 'local'
            ? 'Every named shape is a place. Choose one to read it.'
            : 'A fogged point is marked, never measured.'}
        </p>
      </footer>

      {inspection ? (
        <aside
          className={`map-inspector side-${inspectorSide}`}
          aria-live="polite"
          aria-label="Chart reading"
        >
          <div className="map-inspector-head">
            <p className="map-inspector-kind">{inspection.kind}</p>
            {inspection.note ? <p className="map-inspector-note">{inspection.note}</p> : null}
          </div>
          <h3>{inspection.name}</h3>
          <figure className="map-inspector-figure" aria-hidden="true">
            {inspectionImage ? (
              <ArtPlate art={inspectionImage} />
            ) : (
              <span className="map-inspector-fallback">{inspection.name.slice(0, 1)}</span>
            )}
            <figcaption>{inspectionImage ? inspection.name : 'No view recorded'}</figcaption>
          </figure>
          <p className="map-inspector-text">
            <Rich text={inspection.text} />
          </p>
          <p className="map-inspector-hint">
            {scale === 'local' ? 'Choose a mark to enter it.' : 'Choose a mark to read its roads.'}
          </p>
        </aside>
      ) : null}

      {active && placeId && !chosen && !sceneExit && !marketOpen && !roadsOpen && !travelRoute ? (
        <Dialog labelledBy="place-card-title" onClose={() => visitPlace(null)}>
          <PlaceCard
            onTrade={() => setMarketOpen(true)}
            onRoad={() => setRoadsOpen(true)}
            onClose={() => visitPlace(null)}
          />
        </Dialog>
      ) : null}

      {active && marketOpen ? (
        <Dialog
          labelledBy="market-title"
          className="dialog-wide"
          onClose={() => setMarketOpen(false)}
        >
          <Market onClose={() => setMarketOpen(false)} />
        </Dialog>
      ) : null}

      {active && (roadsOpen || travelRoute) ? (
        <Dialog
          labelledBy="roads-title"
          className="dialog-wide"
          onClose={() => {
            setRoadsOpen(false)
            focusTravelRoute(null)
          }}
        >
          <Roads
            onClose={() => {
              setRoadsOpen(false)
              focusTravelRoute(null)
            }}
          />
        </Dialog>
      ) : null}

      {active && chosen && !sceneExit && !marketOpen && !roadsOpen ? (
        <Dialog labelledBy="map-place-title" onClose={() => setChosenPlace(null)}>
          <MapPlaceCard
            place={chosen}
            here={here}
            current={chosen.id === state.player.location}
            route={chosenRoute}
            hint={hint}
            threads={returning.slice(0, TOWN_BOARD_LIMIT)}
            hiddenThreads={Math.max(0, returning.length - TOWN_BOARD_LIMIT)}
            onPassage={() => {
              if (!chosenRoute) return
              setRoadsOpen(true)
              focusTravelRoute(chosenRoute.id)
            }}
            onQuarter={() => {
              setChosenPlace(null)
              setScale('local')
            }}
            onClose={() => setChosenPlace(null)}
          />
        </Dialog>
      ) : null}
    </section>
  )
}

/**
 * One place on the chart, read over it: the road to it, the prices the traveller has
 * actually seen, and the threads that answer there. The chart stays the centre of the
 * screen; this reading is laid on it, not appended below it.
 */
function MapPlaceCard({
  place,
  here,
  current,
  route,
  hint,
  threads,
  hiddenThreads,
  onPassage,
  onQuarter,
  onClose,
}: {
  place: MapPlaceView
  here: string
  current: boolean
  route?: SketchRoute
  hint: TradeHintView | null
  threads: ThreadView[]
  hiddenThreads: number
  onPassage: () => void
  onQuarter: () => void
  onClose: () => void
}) {
  return (
    <aside className="map-card map-place-card" aria-label={`${place.name} on the map`}>
      <header className="place-card-head">
        <div>
          <p className="place-context">{placeKindLabel(place.kind)}</p>
          <h2 id="map-place-title">{place.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>

      <div className="map-place-grid">
        <div className="map-place-main">
          {current ? (
            <p className="place-lead">
              You are standing here. Its roads, its market and its people are the ground under
              you.
            </p>
          ) : route ? (
            <p className="map-card-road">
              <strong>{route.name}</strong> ·{' '}
              {route.open
                ? `${route.days} ${route.days === 1 ? 'day' : 'days'} from ${here}`
                : (route.reason ?? 'This road is closed')}
            </p>
          ) : (
            <p className="note">
              No road you know runs from {here} to {place.name}. Ask at the harbor and among
              travelers.
            </p>
          )}

          {hint ? (
            <section
              className="map-card-section"
              aria-label={`Prices from ${here} to ${place.name}`}
            >
              <h4>
                Buy in {here} · sell in {place.name}
              </h4>
              {hint.lines.length > 0 ? (
                <ul className="map-card-prices">
                  {hint.lines.map((line) => (
                    <li key={line.item}>
                      <strong>{line.name}</strong>
                      <span>
                        {line.buyHere === null
                          ? 'no price here'
                          : `${shekels(line.buyHere)} here`}{' '}
                        ·{' '}
                        {line.sellThere === null
                          ? 'nobody there buys it'
                          : line.heard
                            ? `${shekels(line.sellThere)} there, told on day ${line.heard.day}`
                            : `${shekels(line.sellThere)} there`}
                      </span>
                      <span className="map-card-margin">
                        {line.margin === null ? 'no margin' : `+${line.margin} on a unit`} ·{' '}
                        {line.quantity} fit your hold
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="note">{hint.note}</p>
              )}
            </section>
          ) : null}

          {hint && hint.tips.length > 0 ? (
            <section
              className="map-card-section"
              aria-label={`What you were told of ${place.name}`}
            >
              <h4>Told to you there</h4>
              <ul className="map-card-prices map-card-tips">
                {hint.tips.map((tip) => (
                  <li key={tip.item}>
                    <strong>{tip.name}</strong>
                    <span>
                      {shekels(tip.price)} there, told on day {tip.day}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="note">A told price is not a promise.</p>
            </section>
          ) : null}
        </div>

        <aside className="map-place-side">
          <section
            className="map-card-section"
            aria-label={`Threads that answer in ${place.name}`}
          >
            <h4>Work waiting here</h4>
            {threads.length > 0 ? (
              <ul className="map-card-threads">
                {threads.map((thread) => (
                  <li key={thread.id}>
                    <strong>{thread.title}</strong>
                    <span>{thread.next}</span>
                    <small>
                      {thread.giverName} · {thread.lastChange}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note">No thread you hold answers in {place.name}.</p>
            )}
            {hiddenThreads > 0 ? (
              <p className="note">
                And {hiddenThreads} more {hiddenThreads === 1 ? 'thread' : 'threads'} for this
                port, folded into the Journal.
              </p>
            ) : null}
          </section>

          <div className="actions map-place-actions">
            {current ? (
              <button type="button" className="btn small" onClick={onQuarter}>
                Walk this place
              </button>
            ) : null}
            {route?.open ? (
              <button type="button" className="btn small" onClick={onPassage}>
                Choose a passage
              </button>
            ) : null}
          </div>
        </aside>
      </div>
    </aside>
  )
}

/** A signed count for a gain or loss, without repeating the unit on every row. */
function signedShekels(amount: number): string {
  const rounded = Math.round(amount)
  if (rounded === 0) return '0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded)}`
}

/** A paid price per unit, to one decimal when the stack's average is fractional. */
function averageShekels(amount: number): string {
  return `${Math.round(amount * 10) / 10}`
}

function Market({ onClose }: { onClose: () => void }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  // One chosen quantity per good, shared by its Buy and Sell buttons. Presentation only.
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  if (!state) return null
  const view = deriveMarket(state, state.player.location, index)
  if (!view) return <p className="empty">There is no market here.</p>

  // Trade is a sheet inside the cockpit, opened from the building's own card. A market
  // the palace has shut must refuse here too, with the gate's own sentence.
  const shut = actionClosedNote(state, state.player.location, 'trade', index)
  if (shut)
    return (
      <section className="map-sheet" aria-label="Market">
        <header className="map-card-head">
          <h3 id="market-title">The market at {view.destinationName}</h3>
          <button type="button" className="btn small" onClick={onClose}>
            Close
          </button>
        </header>
        <p className="note">{shut}</p>
      </section>
    )

  return (
    <section className="map-sheet" aria-label="Market">
      <header className="map-card-head">
        <h3 id="market-title">The market at {view.destinationName}</h3>
        <button type="button" className="btn small" onClick={onClose}>
          Close
        </button>
      </header>
      <p className="note">
        {view.hagglingTier === 'unfamiliar'
          ? 'You have no language for this market, so you cannot bargain: you pay the buying price and take the selling price shown.'
          : `Your bargaining gets you ${Math.round(view.hagglingDiscount * 100)}% off what you buy and ${Math.round(view.hagglingDiscount * 100)}% more for what you sell.`}{' '}
        Prices are in shekels of silver, per unit. Your purse is silver by weight, so it spends at
        every harbor; only the asking price changes. {view.currencyNote ?? ''}
        {view.estimated
          ? ' You can count the silver, but not yet judge whether the price is fair.'
          : ''}
      </p>

      <table className="table market-table">
        <thead>
          <tr>
            <th>Good</th>
            <th>Buy</th>
            <th>Sell</th>
            <th>Gain / loss</th>
            <th>Stock</th>
            <th>Carried</th>
            <th>Quantity</th>
          </tr>
        </thead>
        <tbody>
          {view.offers
            .filter((offer) => offer.stock > 0 || offer.owned > 0)
            .map((offer) => {
              const thumb = artFor(offer.art)
              const cap = Math.max(1, offer.maxBuy, offer.maxSell)
              const quantity = Math.min(Math.max(quantities[offer.item] ?? 1, 1), cap)
              const setQuantity = (value: number) =>
                setQuantities((current) => ({ ...current, [offer.item]: value }))
              return (
                <tr key={offer.item}>
                  <td className="goods-cell" data-label="Good">
                    {thumb ? (
                      <img className="good-thumb" src={thumb.src} alt={thumb.alt} loading="lazy" />
                    ) : null}
                    <div>
                      <strong>{offer.name}</strong>
                      <small>
                        {offer.category} · {minas(offer.weight)}
                        {offer.substituteFor ? ` · taken as ${offer.substituteFor}` : ''}
                        {offer.stock <= 0
                          ? ' · none left to buy'
                          : offer.maxBuy <= 0
                            ? ' · nothing your purse or hold could buy'
                            : ''}
                      </small>
                    </div>
                  </td>
                  <td data-label="Buy">{offer.substituteFor ? '—' : shekels(offer.unitPrice)}</td>
                  <td data-label="Sell">{shekels(offer.sellUnitPrice)}</td>
                  <td className="market-gain" data-label="Gain / loss">
                    {offer.owned <= 0 ? (
                      <span className="note">—</span>
                    ) : offer.profit === null || offer.costBasis === null ? (
                      <span className="unknown">unknown</span>
                    ) : (
                      <>
                        <strong className={offer.profit >= 0 ? 'gain' : 'loss'}>
                          {signedShekels(offer.profit)}
                        </strong>
                        <small>
                          on {offer.owned} carried ·{' '}
                          {offer.costBasis === 0
                            ? 'no purchase cost'
                            : `paid ${averageShekels(offer.costBasis / offer.owned)} each`}
                        </small>
                      </>
                    )}
                  </td>
                  <td data-label="Stock">{offer.stock}</td>
                  <td data-label="Carried">{offer.owned}</td>
                  <td className="row-actions" data-label="Quantity">
                    <div className="trade-controls">
                      <input
                        className="trade-qty"
                        type="number"
                        min={1}
                        max={cap}
                        step={1}
                        value={quantity}
                        aria-label={`Quantity of ${offer.name}`}
                        onChange={(event) =>
                          setQuantity(Math.min(cap, Math.max(1, Number(event.target.value) || 1)))
                        }
                      />
                      <button
                        type="button"
                        className="btn small"
                        disabled={offer.maxBuy < 1 || quantity > offer.maxBuy}
                        title={
                          offer.substituteFor
                            ? `This stall takes ${offer.name} as ${offer.substituteFor}; it does not sell it.`
                            : quantity > offer.maxBuy
                              ? `Your purse or hold allows only ${offer.maxBuy}.`
                              : undefined
                        }
                        onClick={() => dispatch({ type: 'buy', item: offer.item, quantity })}
                      >
                        Buy
                      </button>
                      <button
                        type="button"
                        className="btn small"
                        disabled={offer.maxSell < 1 || quantity > offer.maxSell}
                        title={
                          quantity > offer.maxSell ? `You carry only ${offer.maxSell}.` : undefined
                        }
                        onClick={() => dispatch({ type: 'sell', item: offer.item, quantity })}
                      >
                        Sell
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
        </tbody>
      </table>
      <p className="note market-gain-note">
        <InfoTip label="gain and loss">
          Gain compares the sale price for one unit with the average price you paid for the goods
          you still carry. Cargo from a gift has no purchase cost. A save from before cost tracking
          says “unknown” rather than pretending the goods were free.
        </InfoTip>{' '}
        Gain is a comparison with what you paid, not a promise about the next sale. Set a quantity,
        then buy or sell that many; the row updates with the cost of what remains.
      </p>
    </section>
  )
}

function Roads({ onClose }: { onClose: () => void }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const focusTravelRoute = useGameStore((s) => s.focusTravelRoute)
  const travelRoute = useGameStore((s) => s.travelRoute)

  if (!state) return null
  const routes = deriveKnownRoutes(state, index)
  const here = index.destinations.get(state.player.location)?.name ?? 'here'
  // A road is only a choice from the ground you stand on. A crossing known between two
  // other ports belongs to the map, not to a list of things you can do today.
  const hereRoutes = routes.filter((route) => route.from === state.player.location)
  const focused = travelRoute ? routes.find((route) => route.id === travelRoute) : undefined
  const booking = state.narrative.booking
  const bookedRoute = booking ? routes.find((route) => route.id === booking.route) : undefined
  const bookedService = booking
    ? bookedRoute?.services.find((service) => service.id === booking.service)
    : undefined

  const cheapestFare = (route: (typeof routes)[number]) => {
    // A route with scheduled services offers those places, not the authored modes: quote
    // the fare the player can actually pay rather than a cheaper mode kept for fallback.
    const offered = route.services.filter((service) => service.available && !service.cancelled)
    const services = offered.length > 0 ? offered : route.services
    const fares =
      services.length > 0
        ? services.map((service) => service.fare)
        : route.modes.map((mode) => journeyFare(state, mode))
    return fares.length > 0 ? Math.min(...fares) : null
  }
  const quickestDays = (route: (typeof routes)[number]) => {
    const offered = route.services.filter((service) => service.available && !service.cancelled)
    const services = offered.length > 0 ? offered : route.services
    if (services.length === 0) return Number.isFinite(route.days) ? route.days : null
    const authored = index.routes.get(route.id)
    if (!authored) return Number.isFinite(route.days) ? route.days : null
    const days = services.map((service) => {
      const mode = authored.modes.find((entry) => entry.id === service.mode)
      return mode ? plannedDays(state, authored, mode) : route.days
    })
    return Math.min(...days)
  }

  if (routes.length === 0) {
    return (
      <section className="map-sheet" aria-label="Roads">
        <h2 id="roads-title">Roads you know</h2>
        <p className="empty">
          You know of no crossings yet. A master at the harbor keeps the passage lists, and
          travelers will tell you where they came from.
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              const harbour = index.destinations
                .get(state.player.location)
                ?.places.find((place) => place.kind === 'harbour')
              if (harbour) visitPlace(harbour.id)
              else onClose()
            }}
          >
            Go down to the harbor
          </button>
        </div>
      </section>
    )
  }

  if (!focused) {
    return (
      <section className="map-sheet" aria-label="Roads">
        <h2 id="roads-title">Roads you know</h2>
        <p className="note">Choose a road from {here}. It opens that crossing’s ways to go.</p>
        <div className="actions">
          <button type="button" className="btn small" onClick={onClose}>
            Close
          </button>
        </div>
        {hereRoutes.length > 0 ? (
          <ul className="road-board" aria-label={`Roads from ${here}`}>
            {hereRoutes.map((route) => {
              const fare = cheapestFare(route)
              const days = quickestDays(route)
              return (
                <li key={route.id}>
                  <button
                    type="button"
                    className={route.usable ? 'road-board-choice' : 'road-board-choice is-shut'}
                    onClick={() => focusTravelRoute(route.id)}
                  >
                    <strong>{route.toName}</strong>
                    <span className="road-board-route">{route.name}</span>
                    <span className="road-board-terms">
                      {route.usable ? (
                        <>
                          {days !== null
                            ? `${days} ${days === 1 ? 'day' : 'days'} fastest`
                            : 'Scheduled'}
                          {fare !== null ? ` · fares from ${shekels(fare)}` : ''}
                        </>
                      ) : (
                        'Closed'
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="empty">
            No road you know begins in {here}. Open the map to see where they run.
          </p>
        )}
      </section>
    )
  }

  const focusedDays = quickestDays(focused)
  const focusedFare = cheapestFare(focused)
  const options = focused.services.length > 0 ? 'scheduled' : 'modes'
  const serviceEntries = focused.services.map((service) => {
    const bookedHere = booking?.service === service.id
    const tooHeavy = cargoWeight(state, index) > service.capacity
    const shortFare = state.player.money < service.fare
    const inDays = service.nextDeparture - state.calendar.day
    const sails = inDays <= 0 ? 'today' : inDays === 1 ? 'tomorrow' : `in ${inDays} days`
    const blocked = !focused.usable
      ? (focused.reason ?? 'This crossing is not open.')
      : booking && !bookedHere
        ? 'You already hold a place aboard. Give it up before booking another.'
        : service.cancelled
          ? (service.cancelNote ?? 'The carrier has cancelled this sailing.')
          : !service.available
            ? (service.unavailableNote ?? 'This passage is not open to you yet.')
            : shortFare
              ? 'You cannot pay this fare yet.'
              : tooHeavy
                ? `Your cargo is too heavy; it takes ${service.capacity} minas.`
                : null
    return {
      service,
      bookedHere,
      sails,
      blocked,
      disabled: Boolean(
        booking ||
        !focused.usable ||
        service.cancelled ||
        !service.available ||
        shortFare ||
        tooHeavy,
      ),
    }
  })
  const firstServices = serviceEntries.filter((entry) => entry.blocked === null)
  const otherServices = firstServices.length > 0 ? serviceEntries.filter((e) => e.blocked) : []
  const shownServices = firstServices.length > 0 ? firstServices : serviceEntries
  const serviceCard = (entry: (typeof serviceEntries)[number]) => {
    const { service, bookedHere, sails, blocked, disabled } = entry
    return (
      <article key={service.id} className="service-card">
        <header className="service-head">
          <strong>{service.name}</strong>
          <span className="service-owner">{service.ownerName}</span>
        </header>
        <dl className="option-facts">
          <div>
            <dt>Departs</dt>
            <dd>{sails}</dd>
          </div>
          <div>
            <dt>Fare</dt>
            <dd>{shekels(service.fare)}</dd>
          </div>
          <div>
            <dt>Cargo</dt>
            <dd>{service.capacity} minas</dd>
          </div>
        </dl>
        {service.delayDays > 0 ? (
          <p className="note">
            {service.delayNote ?? `This sailing is ${service.delayDays} day late.`}
          </p>
        ) : null}
        {blocked ? <p className="note">{blocked}</p> : null}
        {service.description ? (
          <details className="option-more">
            <summary>About this passage</summary>
            <p>{service.description}</p>
          </details>
        ) : null}
        <button
          type="button"
          className="btn small"
          disabled={disabled}
          onClick={() => dispatch({ type: 'book', route: focused.id, service: service.id })}
        >
          {bookedHere ? 'Your place is booked' : 'Book a place'}
        </button>
      </article>
    )
  }

  return (
    <section className="map-sheet route-panel" aria-label="Roads">
      <h2 id="roads-title">{focused.toName}</h2>
      <p className="eyebrow">
        From {focused.fromName} · {focused.name}
      </p>
      <div className="actions">
        <button type="button" className="btn small" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn small" onClick={() => focusTravelRoute(null)}>
          Other roads
        </button>
      </div>
      <p className={focused.usable ? 'route-summary' : 'route-summary is-shut'}>
        {routeKindLabel(focused.kind)}
        {focused.risk ? ` · ${focused.risk} risk` : ''}
        {focused.usable ? '' : ` · ${focused.reason ?? 'Not open'}`}
      </p>
      <p className="route-terms">
        {focusedDays !== null
          ? `${focusedDays} ${focusedDays === 1 ? 'day' : 'days'} fastest`
          : 'Scheduled'}
        {focusedFare !== null ? ` · fares from ${shekels(focusedFare)}` : ''}
      </p>

      {booking && booking.route === focused.id ? (
        <aside className="passage-booking" aria-label="Booked passage">
          <h3>Your place aboard</h3>
          <p className="booking-line">
            {bookedService?.name ?? 'A scheduled passage'} · {focused.fromName} → {focused.toName}.
          </p>
          <p className="option-line">
            Departs {formatDisplayDate(booking.departureDay)} · fare paid{' '}
            {shekels(booking.farePaid)}
          </p>
          <div className="actions">
            {state.calendar.day < booking.departureDay ? (
              <button
                type="button"
                className="btn small"
                onClick={() => dispatch({ type: 'advanceTime', days: 1 })}
              >
                Wait one day
              </button>
            ) : (
              <button
                type="button"
                className="btn small"
                onClick={() =>
                  dispatch({ type: 'travel', route: booking.route, mode: booking.mode })
                }
              >
                Board the boat
              </button>
            )}
            <button
              type="button"
              className="btn small"
              onClick={() => dispatch({ type: 'giveUpBooking' })}
            >
              Give up your place
            </button>
          </div>
          <p className="note">Giving up a place forfeits the fare.</p>
        </aside>
      ) : null}
      {booking && booking.route !== focused.id ? (
        <aside className="passage-booking" aria-label="Booked passage elsewhere">
          <h3>Your place is on another road</h3>
          <p className="booking-line">
            {bookedService?.name ?? 'A scheduled passage'} · {bookedRoute?.fromName ?? 'this port'}{' '}
            → {bookedRoute?.toName ?? 'the far end'}.
          </p>
          <div className="actions">
            <button
              type="button"
              className="btn small"
              onClick={() => focusTravelRoute(booking.route)}
            >
              See your booked road
            </button>
          </div>
        </aside>
      ) : null}

      <section className="route-options">
        <h3>{options === 'scheduled' ? 'Scheduled passages' : 'Ways to go'}</h3>
        {options === 'scheduled' ? (
          <>
            <div className="route-option-list">{shownServices.map(serviceCard)}</div>
            {otherServices.length > 0 ? (
              <details className="route-alternatives">
                <summary>Other passages ({otherServices.length})</summary>
                <div className="route-option-list">{otherServices.map(serviceCard)}</div>
              </details>
            ) : null}
          </>
        ) : (
          <ul className="route-mode-list">
            {focused.modes.map((mode) => {
              const route = index.routes.get(focused.id)
              const days = route ? plannedDays(state, route, mode) : mode.days
              const exertion = exertionOf(mode)
              const supplies = legCost(state, mode)
              const tooWeary = state.player.health < exertion
              const tooHeavy = cargoWeight(state, index) > mode.capacity
              const fare = journeyFare(state, mode)
              const shortFare = state.player.money < fare
              const hazard = focused.hazards[mode.id]
              const blocked = !focused.usable
                ? null
                : tooWeary
                  ? `This way asks ${exertion} health; you have ${state.player.health}.`
                  : tooHeavy
                    ? `This way takes ${mode.capacity} minas of cargo.`
                    : shortFare
                      ? 'You cannot pay this fare yet.'
                      : null
              return (
                <li key={mode.id} className="route-mode">
                  <div className="route-mode-head">
                    <strong>{mode.name}</strong>
                    <button
                      type="button"
                      className="btn small"
                      disabled={!focused.usable || shortFare || tooWeary || tooHeavy}
                      onClick={() => dispatch({ type: 'travel', route: focused.id, mode: mode.id })}
                    >
                      Take passage to {focused.toName}
                    </button>
                  </div>
                  <dl className="option-facts">
                    <div>
                      <dt>Days</dt>
                      <dd>{days}</dd>
                    </div>
                    <div>
                      <dt>Fare</dt>
                      <dd>{shekels(fare)}</dd>
                    </div>
                    <div>
                      <dt>Cargo</dt>
                      <dd>{mode.capacity} minas</dd>
                    </div>
                    <div>
                      <dt>Health</dt>
                      <dd>{exertion}</dd>
                    </div>
                    <div>
                      <dt>Food / Water each leg</dt>
                      <dd>
                        {supplies.food} / {supplies.water} days
                      </dd>
                    </div>
                    <div>
                      <dt>Risk</dt>
                      <dd>{hazard ? `${hazard.chance}% ${hazard.band}` : 'none known'}</dd>
                    </div>
                  </dl>
                  {blocked ? <p className="note">{blocked}</p> : null}
                  {mode.description ? (
                    <details className="option-more">
                      <summary>About this way</summary>
                      <p>{mode.description}</p>
                    </details>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <details className="route-way">
        <summary>The way there</summary>
        {focused.segments.length > 0 ? (
          <p className="note">
            Legs: {focused.segments.map((segment) => segment.name).join(' → ')}
          </p>
        ) : null}
        {focused.waypoints.length > 0 ? (
          <p className="note">
            Stops: {focused.waypoints.map((waypoint) => waypoint.name).join(' · ')}
          </p>
        ) : null}
      </details>
      <details className="route-legend">
        <summary>What a passage asks</summary>
        <p>
          A passage spends its fare and the health the departure asks. Food and Water are spent at
          each leg boundary; they are day-counts, not cargo for sale. <strong>Health</strong> is
          sleep and nerve in one number; your health is {state.player.health} of {HEALTH_MAX} now,
          and Rest restores it.
        </p>
      </details>
    </section>
  )
}

function routeKindLabel(kind: string): string {
  switch (kind) {
    case 'sea':
      return 'By sea'
    case 'river':
      return 'By river'
    case 'road':
      return 'By road'
    case 'pass':
      return 'Through the pass'
    case 'canyon':
      return 'Through the canyon'
    case 'desert':
      return 'Across the desert'
    case 'steppe':
      return 'Across the steppe'
    case 'coastal':
      return 'Along the coast'
    default:
      return kind
  }
}
function TravelMap({ view }: { view: TravelMapView }) {
  const percent = Math.round(view.progress * 100)
  const stopsLeft = view.stops.filter((stop) => !stop.reached).length
  const next = view.nextStop ? `Next: ${view.nextStop}` : 'The destination is in sight.'

  return (
    <figure
      className="travel-map"
      aria-label={`The crossing from ${view.origin.name} to ${view.destination.name}`}
    >
      <div className="travel-map-head">
        <p className="eyebrow">The crossing</p>
        <p className="travel-map-ends">
          {view.origin.name} to {view.destination.name}
        </p>
      </div>
      <Sketch
        regions={[]}
        places={[]}
        routes={[]}
        features={[]}
        label={`The crossing from ${view.origin.name} to ${view.destination.name}, day ${view.day.current} of ${view.day.total}`}
        viewBox={view.viewBox}
        travel={view}
      />
      <figcaption className="travel-map-note">
        <span>
          Day {view.day.current} of {view.day.total} · {view.daysRemaining}{' '}
          {view.daysRemaining === 1 ? 'day' : 'days'} remaining
        </span>
        <span>
          {next}
          {stopsLeft > 0 ? ` · ${stopsLeft} ${stopsLeft === 1 ? 'stop' : 'stops'} left` : ''}
        </span>
      </figcaption>
      <progress
        className="travel-progress"
        max={100}
        value={percent}
        aria-label={`Progress: ${percent}% of the crossing`}
      >
        {percent}%
      </progress>
    </figure>
  )
}

function Journey() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)

  if (!state) return null
  const view = deriveJourney(state, index)
  if (!view) return <p className="empty">You are not traveling.</p>
  const map = deriveTravelMap(state, index)

  return (
    <section className="panel journey-panel">
      <header className="journey-head">
        <div>
          <p className="eyebrow">On the road</p>
          <h2>{view.routeName}</h2>
          <p className="journey-route">
            {view.modeName}, from {view.origin} to {view.destination}. Due {view.arrivesAt}.
          </p>
        </div>
      </header>

      <div className="journey-overview">
        {map ? <TravelMap view={map} /> : null}
        <div className="journey-brief">
          <SurvivalStrip
            health={view.health}
            healthMax={view.healthMax}
            food={view.food}
            water={view.water}
          />
          <p className="note">
            The crossing pauses when something happens. Answer the scene and the boat goes on.
          </p>
        </div>
      </div>

      <details className="status-fold">
        <summary>
          <h3>Stops, water and road work ({view.stops.length})</h3>
        </summary>
        <AmbientPassage
          entry={deriveAmbient(state, index, 'travel')}
          label="On the water"
          showArt={false}
        />
        {view.stops.length > 0 ? (
          <ul className="list">
            {view.stops.map((stop) => (
              <li key={stop.id}>
                <strong>{stop.name}</strong>
                <span>
                  {stop.kind} · {stop.date}
                  {stop.reached ? ' · passed' : ''}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <RoadActions />
      </details>
    </section>
  )
}

/**
 * The road's authored work, kept behind the one fold so the default crossing stays
 * within its layout budget. Each button states its day cost and its visible risk.
 */
function RoadActions() {
  const state = useGameStore((s) => s.state)
  const dispatch = useGameStore((s) => s.dispatch)
  if (!state) return null
  const options = roadActionOptions(state)

  return (
    <div className="road-actions">
      <p className="note">
        A day of road work is a choice, not a turn. A failed hunt or a dry well makes the next leg
        dearer; it does not end the run.
      </p>
      <div className="road-action-grid">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="btn"
            disabled={!option.available}
            title={option.reason ?? `${option.cost} · ${option.risk}`}
            onClick={() => dispatch({ type: 'survivalAction', action: option.id })}
          >
            {option.label}
            <small>
              {option.cost} · {option.reason ?? option.risk}
            </small>
          </button>
        ))}
      </div>
    </div>
  )
}

function ThreadRows({ rows, empty }: { rows: ThreadView[]; empty: string }) {
  if (rows.length === 0) return <p className="empty">{empty}</p>
  return (
    <ul className="list thread-list">
      {rows.map((thread) => (
        <li key={thread.id}>
          <strong>{thread.title}</strong>
          <span className="note"> · {thread.state}</span>
          <div>{thread.next}</div>
          <p className="note">
            {thread.giverName} · return to {thread.returnName} · {thread.lastChange}
          </p>
        </li>
      ))}
    </ul>
  )
}

/**
 * What the traveller has learned of the world, as one index. It lives in the Journal
 * because a learned thing is written down, not kept on a screen of its own.
 */
function CodexIndex() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const [selected, setSelected] = useState<string | null>(null)

  if (!state) return null
  const entries = deriveCodex(state, index)
  const shelves = groupCodex(entries)
  // The index reads by shelf, so open on the first entry of the first shelf rather than
  // on whatever the pack happened to load first.
  const active = entries.find((entry) => entry.id === selected) ?? shelves[0]?.entries[0]

  if (entries.length === 0) {
    return <p className="empty">Nothing has been entered in the codex yet.</p>
  }

  return (
    <div className="codex-layout">
      <nav className="codex-nav" aria-label="Codex entries">
        <p className="codex-count">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </p>
        {shelves.map((shelf) => (
          <div key={shelf.id} className="codex-group">
            <h4 className="codex-group-title">{shelf.label}</h4>
            <ul>
              {shelf.entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className={entry.id === active?.id ? 'codex-link active' : 'codex-link'}
                    aria-current={entry.id === active?.id ? 'true' : undefined}
                    onClick={() => setSelected(entry.id)}
                  >
                    {entry.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {active ? (
        <article className="entry codex-entry" aria-live="polite">
          <h3>{active.title}</h3>
          <PacedPassage
            key={active.id}
            text={active.text}
            passage={passageKey.codex(active.id)}
            beatArt={active.beatArt}
          />
        </article>
      ) : null}
    </div>
  )
}

function Journal() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const log = useGameStore((s) => s.dialogueLog)
  const [tab, setTab] = useState<'threads' | 'entries' | 'codex' | 'log'>('entries')
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [logQuery, setLogQuery] = useState('')
  const [logDay, setLogDay] = useState('all')

  if (!state) return null

  const entries = deriveJournal(state, index)
  const threads = deriveThreads(state, index)
  const board = deriveTownBoard(state, index)
  const shown = filterJournalEntries(entries, query)
  // Keep the open entry if the filter still holds it; otherwise fall back to the newest.
  const active = shown.find((entry) => entry.id === selected) ?? shown[0]

  const said = filterLogLines(log, logQuery)
  const dates = logDays(log)
  const days = groupLogByDay(said).filter((day) => logDay === 'all' || day.date === logDay)

  return (
    <section className="panel">
      <h2>Journal</h2>
      <p className="note">
        What is open, what the traveler wrote, and everything said since coming ashore.
      </p>

      <div className="tabs" role="group" aria-label="Journal views">
        <button type="button" aria-pressed={tab === 'threads'} onClick={() => setTab('threads')}>
          Threads <span className="tab-count">{threads.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'entries'} onClick={() => setTab('entries')}>
          Entries <span className="tab-count">{entries.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'codex'} onClick={() => setTab('codex')}>
          Codex
        </button>
        <button type="button" aria-pressed={tab === 'log'} onClick={() => setTab('log')}>
          Conversation log <span className="tab-count">{log.length}</span>
        </button>
      </div>

      {tab === 'threads' ? (
        <div className="thread-ledger">
          <p className="note">
            What is open, for whom, and where to return. Read from contracts, promises and stories;
            nothing here is kept as a separate quest record.
          </p>
          {threads.length === 0 ? (
            <p className="empty">Nothing is open. Ask at the gate or in the market.</p>
          ) : (
            <>
              <section
                className="town-board"
                aria-label={`Threads answerable at ${board.placeName}`}
              >
                <h3>At this port</h3>
                <p className="note">
                  Only what can be answered here, and never more than five. The rest wait in the
                  full ledger.
                </p>
                <ThreadRows rows={board.threads} empty="No thread waits at this port." />
                {board.hidden > 0 ? (
                  <p className="note">
                    {board.hidden} more
                    {board.hidden === 1 ? ' thread waits' : ' threads wait'} at this port; the board
                    keeps five.
                  </p>
                ) : null}
              </section>
              <details className="thread-ledger-all">
                <summary>All threads ({threads.length})</summary>
                <p className="note">
                  Every open thread, wherever it returns. This is the full ledger, not the board.
                </p>
                <ThreadRows
                  rows={threads}
                  empty="Nothing is open. Ask at the gate or in the market."
                />
              </details>
            </>
          )}
        </div>
      ) : tab === 'entries' ? (
        entries.length === 0 ? (
          <p className="empty">Nothing written yet.</p>
        ) : (
          <div className="codex-layout journal-layout">
            <nav className="codex-nav" aria-label="Journal entries">
              <p className="codex-count">
                {shown.length === entries.length
                  ? `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`
                  : `${shown.length} of ${entries.length} entries`}
              </p>
              <label className="index-filter">
                <span className="index-filter-label">Find an entry</span>
                <input
                  type="search"
                  value={query}
                  aria-label="Filter journal entries"
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              {shown.length === 0 ? (
                <p className="empty">No entry matches that.</p>
              ) : (
                <ul>
                  {shown.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        className={entry.id === active?.id ? 'codex-link active' : 'codex-link'}
                        aria-current={entry.id === active?.id ? 'true' : undefined}
                        onClick={() => setSelected(entry.id)}
                      >
                        {entry.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </nav>

            {active ? (
              <article key={active.id} className="entry codex-entry" aria-live="polite">
                <h3>{active.title}</h3>
                <JournalPassage text={active.text} beatArt={active.beatArt} />
              </article>
            ) : null}
          </div>
        )
      ) : tab === 'codex' ? (
        <CodexIndex />
      ) : (
        <div className="journal-log-panel">
          <div className="log-controls">
            <label className="index-filter">
              <span className="index-filter-label">Find a line</span>
              <input
                type="search"
                value={logQuery}
                aria-label="Find in the conversation log"
                onChange={(event) => setLogQuery(event.target.value)}
              />
            </label>
            <label className="log-day-select">
              <span>Day</span>
              <select value={logDay} onChange={(event) => setLogDay(event.target.value)}>
                <option value="all">All days</option>
                {dates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
            </label>
            <p className="note">
              {said.length} {said.length === 1 ? 'line' : 'lines'} over {dates.length}{' '}
              {dates.length === 1 ? 'day' : 'days'}
            </p>
          </div>

          <p className="note">
            Oldest first. It clears when you leave the page and is not kept in your saved journey.
          </p>

          {log.length === 0 ? (
            <p className="empty">Nothing has been said yet.</p>
          ) : days.length === 0 ? (
            <p className="empty">Nothing said in this log matches that.</p>
          ) : (
            days.map((day) => (
              <section key={`${day.date}-${day.lines[0]?.key ?? ''}`} className="log-day-group">
                <h3 className="log-day">{day.date}</h3>
                <ul className="list log">
                  {day.lines.map((line, lineIndex) => (
                    <li key={`${lineIndex}-${line.key}`}>
                      <strong>{line.speaker ?? 'Narration'}</strong>
                      <div className="log-text">
                        {splitBeats(line.text).map((beat, beatIndex) => (
                          <p key={beatIndex}>
                            <Rich text={beat} />
                          </p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </section>
  )
}

/**
 * The traveller's own record: what is working on them, what they owe, what they
 * promised, and what the road has taught them. It lives under People because every one
 * of those things is a relation to a person or an institution.
 */
function ConditionsPanel({ view }: { view: ReturnType<typeof deriveSelf> }) {
  return (
    <div className="record-panel">
      <h3>Your own account</h3>
      <p>
        <strong>{view.understanding.label}.</strong> {view.understanding.text}
      </p>
      <p className="note">
        {view.understanding.reason} · since {view.understanding.since}
      </p>
      <p className="note">
        Road: {view.difficulty.name}
        {view.difficulty.hazardShift === 0
          ? ''
          : ` · ${view.difficulty.hazardShift > 0 ? '+' : ''}${view.difficulty.hazardShift}% road risk`}
        . {view.difficulty.note} This choice is fixed for the journey.
      </p>

      <h3>Conditions</h3>
      {view.afflictions.length === 0 ? (
        <p className="empty">Nothing is working on you just now.</p>
      ) : (
        <ul className="list">
          {view.afflictions.map((affliction) => (
            <li key={affliction.id}>
              <strong>{affliction.name}</strong>
              <span>
                {affliction.severity} · since day {affliction.sinceDay + 1}
              </span>
              <span className="note">{affliction.description}</span>
              {affliction.remedy ? <span className="note">{affliction.remedy}</span> : null}
            </li>
          ))}
        </ul>
      )}

      <h3>Obligations</h3>
      {view.obligations.length === 0 ? (
        <p className="empty">Nothing outstanding.</p>
      ) : (
        <ul className="list">
          {view.obligations.map((obligation) => (
            <li key={`${obligation.kind}-${obligation.id}`}>
              <strong>{obligation.name}</strong>
              <span>
                {obligation.direction === 'owes-you'
                  ? `Owes you ${obligation.amount}`
                  : obligation.direction === 'you-owe'
                    ? `You owe ${Math.abs(obligation.amount)}`
                    : obligation.direction === 'faction-owes-you'
                      ? `Faction obligation to you ${obligation.amount}`
                      : `Faction obligation ${Math.abs(obligation.amount)}`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Promises and debts</h3>
      <p className="note">
        A promise is something you said you would do. A debt is a fixed amount or thing you owe.
        Open records stay here until they are settled or broken.
      </p>
      {view.promises.length === 0 ? (
        <p className="empty">No promises or debts stand open.</p>
      ) : (
        <ul className="list">
          {view.promises.map((promise) => (
            <li key={promise.id}>
              <strong>{promise.text}</strong>
              <span>
                {promise.kind === 'debt' ? 'Debt' : 'Promise'} ·{' '}
                {promise.owedBy === 'player'
                  ? promise.kind === 'debt'
                    ? 'You owe'
                    : 'You promised'
                  : 'Promised to you'}{' '}
                · {promise.name} · {promise.band}
              </span>
              <span className="note">
                {promise.status === 'open'
                  ? promise.due
                    ? `Due ${promise.due}.`
                    : 'No day was named.'
                  : promise.status === 'broken'
                    ? `Broken; it was due ${promise.due ?? 'with no day named'}.`
                    : `Settled, from ${promise.opened}.`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Contracts</h3>
      {view.contracts.length === 0 ? (
        <p className="empty">No contract binds you.</p>
      ) : (
        <ul className="list">
          {view.contracts.map((contract) => (
            <li key={contract.id}>
              <strong>{contract.name}</strong>
              <span>
                {contract.issuerName} · {contract.kind} ·{' '}
                {contract.overdue ? 'overdue' : contract.status}
              </span>
              <span className="note">
                {contract.summary}. {contract.reward} shekels
                {contract.status === 'open'
                  ? contract.overdue
                    ? `, due ${contract.due}; the day has passed.`
                    : `, due ${contract.due}.`
                  : contract.status === 'completed'
                    ? `, paid ${contract.closed ?? contract.due}.`
                    : `; closed ${contract.closed ?? contract.due}.`}
              </span>
              {contract.penalty !== undefined ? (
                <span className="note">Penalty {contract.penalty} shekels.</span>
              ) : contract.penaltyUnreadable ? (
                <span className="note">
                  A penalty clause is written here in a hand you cannot read.
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <h3>What the road has taught you</h3>
      {view.knacks.length === 0 ? (
        <p className="empty">Nothing yet that a stranger would not also know.</p>
      ) : (
        <ul className="list">
          {view.knacks.map((knack) => (
            <li key={knack.id}>
              <strong>{knack.name}</strong>
              <span>{knack.text}</span>
              <span className="note">
                {knack.reason} · since {knack.since}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Deeds</h3>
      {view.deeds.length === 0 ? (
        <p className="empty">Nothing yet that anyone would remember.</p>
      ) : (
        <ul className="list">
          {view.deeds.map((deed) => (
            <li key={deed.id}>
              <strong>
                {deedKindLabel(deed.kind)} · {deed.subjectName}
              </strong>
              <span>
                {deed.placeName}, {deed.date}
              </span>
              {deed.consequence ? <span className="note">{deed.consequence}</span> : null}
            </li>
          ))}
        </ul>
      )}

      {view.reputation.length > 0 ? (
        <>
          <h3>Reputation</h3>
          <ul className="list">
            {view.reputation.map((entry) => (
              <li key={`reputation-${entry.id}`}>
                <strong>{entry.name}</strong>
                <span>{entry.band} reputation</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <details className="status-fold">
        <summary>
          <h3>Stories in motion ({view.arcs.length})</h3>
        </summary>
        {view.arcs.length === 0 ? (
          <p className="empty">Nothing is moving out of your sight.</p>
        ) : (
          <ul className="list">
            {view.arcs.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.title}</strong>
                <span>
                  {entry.beatTitle} · {entry.ownerName} · {entry.band}
                  {entry.stranded ? ' · stalled' : ''}
                </span>
                <span className="note">
                  {entry.visibility === 'player-present'
                    ? 'Waiting for you to be there.'
                    : 'Moving where you are not.'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </details>
    </div>
  )
}

function People() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const [tab, setTab] = useState<'people' | 'languages' | 'factions' | 'record'>('people')

  if (!state) return null
  const people = deriveCharacterIndex(state, index, formatDisplayDate)
  const here = presentCharacters(state, state.player.location, index)
  const hereIds = new Set(here.map((person) => person.id))
  const languages = deriveLanguages(state, index)
  const factions = deriveFactions(state, index)
  const self = deriveSelf(state, index)

  return (
    <section className="panel">
      <h2>People</h2>
      <p className="note">
        Faces you have met, what you speak, who has noticed you, and what is working on you.
      </p>

      <div className="tabs" role="group" aria-label="People views">
        <button type="button" aria-pressed={tab === 'people'} onClick={() => setTab('people')}>
          People <span className="tab-count">{people.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'languages'} onClick={() => setTab('languages')}>
          Languages <span className="tab-count">{languages.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'factions'} onClick={() => setTab('factions')}>
          Factions <span className="tab-count">{factions.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'record'} onClick={() => setTab('record')}>
          Record
        </button>
      </div>

      <div hidden={tab !== 'people'}>
        {people.length === 0 ? (
          <p className="empty">You have not met anyone worth remembering.</p>
        ) : (
          <ul className="list">
            {people.map((person) => {
              const art = artFor(index.characters.get(person.id)?.art)
              return (
                <li key={person.id} className="person">
                  {art ? (
                    <img className="portrait" src={art.src} alt={art.alt} loading="lazy" />
                  ) : null}
                  <strong>
                    {person.name}
                    {hereIds.has(person.id) ? ' · here now' : ''}
                  </strong>
                  <span>
                    {person.lastSeen
                      ? `Last seen: ${person.lastSeen.placeName}, ${person.lastSeen.date}`
                      : 'Not placed'}
                  </span>
                  <span className="note">Regard: {person.band}</span>
                  {person.notes.map((note) => (
                    <span key={note} className="note">
                      {note}
                    </span>
                  ))}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div hidden={tab !== 'languages'}>
          {languages.length === 0 ? <p className="empty">You speak nothing yet.</p> : null}
          <ul className="list">
            {languages.map((language) => (
              <LanguageRow key={language.id} language={language} showProgress />
            ))}
          </ul>
          <p className="note">
            Language never unlocks trade; it changes what you understand and how well you bargain.
          </p>
      </div>
      <div hidden={tab !== 'factions'}>
          {factions.length === 0 ? <p className="empty">No faction has noticed you yet.</p> : null}
          <table className="table">
            <thead>
              <tr>
                <th>Faction</th>
                <th>Kind</th>
                <th>Standing</th>
              </tr>
            </thead>
            <tbody>
              {factions.map((faction) => (
                <tr key={faction.id}>
                  <td>{faction.name}</td>
                  <td>{faction.type}</td>
                  <td>{faction.band}</td>
                </tr>
              ))}
            </tbody>
          </table>
      </div>
      <div hidden={tab !== 'record'}>
        <ConditionsPanel view={self} />
      </div>
    </section>
  )
}

/** One line for a character who will speak for the traveller, or null. */
function interpreterLine(index: ContentIndex, id: string): string | null {
  const interpreter = index.characters.get(id)?.interpreter
  if (!interpreter) return null
  const names = [
    ...new Set(
      interpreter.pairs.flatMap((pair) => [
        index.languages.get(pair.from)?.name ?? pair.from,
        index.languages.get(pair.to)?.name ?? pair.to,
      ]),
    ),
  ]
  return `Interpreter: ${names.join(' ↔ ')} · ${shekels(interpreter.fee)}`
}

function LanguageRow({
  language,
  showProgress = false,
}: {
  language: LanguageView
  /** The Languages screen adds the distance to the next tier; Status stays compact. */
  showProgress?: boolean
}) {
  return (
    <li>
      <strong>{language.name}</strong>
      <span>
        {showProgress && language.family ? `${language.family} · ` : ''}
        {showProgress && language.script ? `${language.script} · ` : ''}
        {language.tier}
        {showProgress && language.through ? ` (through ${language.through})` : ''}
        {' · '}
        {language.xp} xp
        {showProgress && language.studied
          ? language.nextTier
            ? ` · ${language.xpToNext ?? 0} to ${language.nextTier}`
            : ' · no further tier'
          : null}
        {showProgress && !language.studied ? ' · not studied' : null}
      </span>
    </li>
  )
}

function Cargo() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)

  if (!state) return null
  const used = state.player.inventory.reduce(
    (total, entry) => total + entry.quantity * itemWeight(index, entry.item),
    0,
  )
  const comparisons = deriveMarketComparison(state, index)

  return (
    <section className="panel">
      <h2>Cargo</h2>
      <p className="note">
        {used} of {state.player.capacity} minas used{' '}
        <InfoTip label="cargo weight">
          Minas measure weight, not count. A light, valuable cargo can leave room for a heavier one;
          the capacity line is the load you can still carry.
        </InfoTip>{' '}
        · {deriveSelf(state, index).transport}
      </p>
      {state.player.inventory.length === 0 ? <p className="empty">You carry nothing.</p> : null}
      <ul className="list">
        {state.player.inventory.map((entry) => {
          const good = index.goods.get(entry.item)
          const thumb = artFor(good?.art)
          return (
            <li key={entry.item} className="cargo-entry">
              {thumb ? (
                <img className="good-thumb" src={thumb.src} alt={thumb.alt} loading="lazy" />
              ) : null}
              <div className="cargo-body">
                <strong>
                  {good?.name ?? entry.item} × {entry.quantity}
                </strong>
                <span>
                  {good?.category ?? 'unknown'} ·{' '}
                  {minas(itemWeight(index, entry.item) * entry.quantity)}
                </span>
                {entry.protected ? <span className="tag">not for sale</span> : null}
              </div>
            </li>
          )
        })}
      </ul>

      <h3>What this cargo could fetch</h3>
      <p className="note">
        Only markets you have actually visited. “Here asks” is what this harbor charges for a unit;
        “here pays” is what it gives. The difference compares the best known sale with the better of
        those two local prices, so it is a likely unit gain, not a promise.
      </p>
      {comparisons.length === 0 ? (
        <p className="empty">There is no market here to compare.</p>
      ) : (
        <ul className="list cargo-comparison">
          {comparisons.map((entry) => (
            <li key={entry.item}>
              <strong>
                {entry.name} × {entry.quantity}
              </strong>
              <span>
                {entry.currentBuy === null
                  ? 'This market does not sell it'
                  : `Here asks ${entry.currentBuy}`}
                {entry.currentSell === null ? '' : ` · here pays ${entry.currentSell}`}
              </span>
              {entry.bestSale === null || entry.bestMarket === null ? (
                <span className="note">No visited market has offered a price for it yet.</span>
              ) : (
                <span className="note">
                  Best known sale: {entry.bestMarket} at {entry.bestSale}
                  {entry.difference === null
                    ? ''
                    : ` · ${entry.difference > 0 ? '+' : ''}${entry.difference} a unit against the local price`}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Settings() {
  return (
    <section className="panel">
      <h2>Settings</h2>
      <p className="note">
        Comfort preferences stay on this device. They are not part of your saved game and do not
        change the world.
      </p>

      <TextSizeControl />
      <NameToneControl />
      <p className="note">
        Color names sets places in bronze and people in ink-blue wherever they are named in the
        prose. Turn it off for plain text.
      </p>

      <h3>Play</h3>
      <dl className="facts">
        <div>
          <dt>Autosave</dt>
          <dd>after every action</dd>
        </div>
        <div>
          <dt>Conversation log</dt>
          <dd>on the Journal, for this sitting</dd>
        </div>
        <div>
          <dt>Motion</dt>
          <dd>follows your device's reduced-motion setting</dd>
        </div>
      </dl>

      <h3>Journey</h3>
      <JourneyControls />
    </section>
  )
}

/**
 * Save, load and abandon act on the run the player is in, so they belong where the run's
 * settings are changed rather than on a screen of their own.
 */
function JourneyControls() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const save = useGameStore((s) => s.save)
  const load = useGameStore((s) => s.load)
  const reset = useGameStore((s) => s.reset)
  const [confirmAbandon, setConfirmAbandon] = useState(false)

  if (!state) return null
  const place = placeName(index, state.player.location)
  const deeds = state.player.deeds.length
  const journal = state.knowledge.journalEntries.length

  return (
    <div className="journey-controls">
      <dl className="facts">
        <div>
          <dt>Day</dt>
          <dd>{formatDisplayDate(state.calendar.day)}</dd>
        </div>
        <div>
          <dt>Place</dt>
          <dd>{place}</dd>
        </div>
        <div>
          <dt>Money</dt>
          <dd>{shekels(state.player.money)}</dd>
        </div>
        <div>
          <dt>Journal</dt>
          <dd>{journal} entries</dd>
        </div>
        <div>
          <dt>Deeds</dt>
          <dd>{deeds}</dd>
        </div>
        <div>
          <dt>Autosave</dt>
          <dd>after every action</dd>
        </div>
      </dl>
      <div className="actions">
        <button type="button" className="btn primary" onClick={save}>
          Save here
        </button>
        <button type="button" className="btn" onClick={load}>
          Load
        </button>
        <button
          type="button"
          className={confirmAbandon ? 'btn danger' : 'btn'}
          onClick={() => {
            if (confirmAbandon) reset()
            else setConfirmAbandon(true)
          }}
        >
          {confirmAbandon ? 'Yes, abandon it' : 'Abandon this journey'}
        </button>
        {confirmAbandon ? (
          <button type="button" className="btn" onClick={() => setConfirmAbandon(false)}>
            Keep playing
          </button>
        ) : null}
      </div>
      {confirmAbandon ? (
        <p className="note">Abandoning clears this journey and returns to the title.</p>
      ) : null}
    </div>
  )
}
