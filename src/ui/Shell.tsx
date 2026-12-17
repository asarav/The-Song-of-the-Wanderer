import { useEffect, useState, type ReactNode } from 'react'

import { characterName, placeName } from '@engine/content'
import { formatDisplayDate } from '@engine/time'
import { deriveDayContextFor } from '@engine/views'
import { HEALTH_MAX, type GameState } from '@engine/state'
import { useGameStore, type GameScreen, type TimePassed } from '@store/gameStore'
import { TextSizeControl } from './ComfortControls'
import { shekels } from './units'

// --- application shell and shared chrome ---

interface NavGroup {
  id: string
  label: string
  screens: { id: GameScreen; label: string }[]
}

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

/** Screens stay visible but unavailable while a scene or closing step forbids them. */
function screenAvailable(state: GameState, closure = false): boolean {
  return !state.narrative.pending && !state.narrative.conflict && !closure
}

export function SurvivalStrip({
  health,
  healthMax,
  food,
  water,
  grain,
}: {
  health: number
  healthMax: number
  food: number
  water: number
  grain: number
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
        <span className="survival-label">Food</span> <span className="supply-day">{food}</span>{' '}
        {food === 1 ? 'day' : 'days'} · <span className="survival-label">Water</span>{' '}
        <span className="supply-day">{water}</span> {water === 1 ? 'day' : 'days'}
        {grain > 0 && (
          <>
            {' '}
            · <span className="survival-label">Grain</span>{' '}
            <span className="supply-day">{grain}</span> {grain === 1 ? 'measure' : 'measures'}
          </>
        )}
      </p>
      {(food === 0 || water === 0) && (
        <p className="survival-condition" role="status" aria-live="polite">
          {food === 0 &&
            (grain > 0 ? (
              <span>No prepared Food — grain in hold: {grain}</span>
            ) : (
              <span>No food and no grain left</span>
            ))}
          {water === 0 && <span>No water carried</span>}
        </p>
      )}
    </div>
  )
}

export function DedicatedScreen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="ledger-screen" aria-label={label}>
      {children}
    </section>
  )
}

export function Sidebar({
  timePassed,
  children,
}: {
  timePassed: TimePassed | null
  children?: ReactNode
}) {
  const screen = useGameStore((s) => s.screen)
  const setScreen = useGameStore((s) => s.setScreen)
  const openQuarter = useGameStore((s) => s.openQuarter)
  const setMapPlace = useGameStore((s) => s.setMapPlace)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const closure = useGameStore((s) => Boolean(s.sceneClosure))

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
          disabled={!screenAvailable(state, closure)}
          onClick={() => {
            openQuarter()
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
          Health {state.player.health}/{HEALTH_MAX} · Food {state.player.food}{' '}
          {state.player.food === 1 ? 'day' : 'days'} · Water {state.player.water}{' '}
          {state.player.water === 1 ? 'day' : 'days'}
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
          const firstOpen = group.screens.find(() => screenAvailable(state, closure))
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

export function Feedback() {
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

const DAY_NOTE_MS = 2600
/** A day report has more to read than a date, so it stays long enough to finish. */
const DAY_REPORT_MS = 8000

/**
 * The day that just passed, said once over the stage: how many days, and the date now.
 * The engine decided that time moved; this only reads the two days it reported.
 */
export function DayNote({ change }: { change: TimePassed | null }) {
  const [dismissed, setDismissed] = useState<number | null>(null)

  useEffect(() => {
    if (!change || change.sticky) return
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
    <div
      key={change.id}
      className={`day-note${report ? ' day-note-report' : ''}${change.sticky ? ' day-note-sticky' : ''}`}
      role="status"
    >
      <span className="day-note-summary">{days === 1 ? 'A day passes' : `${days} days pass`}</span>
      <span className="day-note-date">{formatDisplayDate(change.to)}</span>
      {change.note ? <span className="day-note-text">{change.note}</span> : null}
      {change.storylets?.map((storylet) => (
        <span key={storylet.id} className="day-note-storylet">
          <strong>{storylet.title}</strong>
          {storylet.description ? <> {storylet.description}</> : null}
        </span>
      ))}
      {change.sticky ? (
        <button
          type="button"
          className="btn small day-note-dismiss"
          onClick={() => setDismissed(change.id)}
        >
          Dismiss
        </button>
      ) : null}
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

/** What an answer asks for, said beside it: silver, goods, cargo, days. */

export function FirstSteps() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const screen = useGameStore((s) => s.screen)
  const placeId = useGameStore((s) => s.placeId)
  const mapDepth = useGameStore((s) => s.mapDepth)
  const dismissedHints = useGameStore((s) => s.dismissedHints)
  const dismissHint = useGameStore((s) => s.dismissHint)

  if (!state || state.narrative.pending) return null
  if (state.player.deeds.some((deed) => deed.kind === 'travelled')) return null
  if (screen === 'scene' || state.narrative.journey) return null

  const destination = index.destinations.get(state.player.location)
  const place = placeId ? destination?.places.find((entry) => entry.id === placeId) : undefined

  let hint: string | null = null
  let hintKey = ''
  if (screen === 'map' && !placeId) {
    hintKey = `map:${mapDepth}`
    hint =
      mapDepth === 'world'
        ? 'Choose a place mark to read it and plan a route. A mark with no open road is still a reading; the rest is fog. Arrow keys or W A S D move the chart.'
        : 'The quarter is your base. Choose a building to read it; switch to the World tab to plan a crossing. Days pass only when you spend them.'
  } else if (screen === 'map' && place?.kind === 'market') {
    hintKey = 'place:market'
    hint =
      'Buy here, sell there. Gain compares the sale with what you paid; language changes the bargain, not whether you can trade.'
  } else if (screen === 'map' && place?.kind === 'harbour') {
    hintKey = 'place:harbour'
    hint = state.knowledge.knownRoutes.length
      ? 'Open the roads you know and choose a crossing. The fare and the first leg’s health are spent when you sail; food and water are spent as each leg of the journey ends.'
      : 'Find Tiro on the mole and ask about the crossing to Cyprus. You need to know a route before the map offers it.'
  } else if (screen === 'map' && place) {
    hintKey = `place:${place.id}`
    hint =
      'This reading is the whole place: its work, its people and its prices. Close the reading to choose another building.'
  } else if (screen === 'cargo') {
    hintKey = 'cargo'
    hint =
      'Cargo is what you carry. The hold has a weight limit. Health is your strength for the road; Food and Water are the day-counts each leg spends.'
  }

  if (!hint) return null
  if (dismissedHints.includes(hintKey)) return null
  return (
    <aside className="first-step-hint" aria-label="Next step">
      <strong>Next step.</strong> {hint}
      <button
        type="button"
        className="hint-dismiss"
        aria-label="Dismiss hint"
        title="Dismiss hint"
        onClick={() => dismissHint(hintKey)}
      >
        ×
      </button>
    </aside>
  )
}

/**
 * One place, read over the chart rather than appended below it. The description is the
 * lead; actions sit beside it; the day's passage is folded away until it is wanted. The
 * rail already carries health, food and water, so the reading does not repeat them.
 */
/** The first letter of a description, in its own span so the cap is independent of the
 * punctuation or a leading quote. The rest of the paragraph keeps the exact same text. */

// --- end application shell and shared chrome ---
