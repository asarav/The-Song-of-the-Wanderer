import { useState, type ReactNode } from 'react'

import {
  DEFAULT_DIFFICULTY,
  DEFAULT_SELF_NAME,
  DIFFICULTIES,
  DIFFICULTY_CONFIG,
  type Difficulty,
} from '@engine/state'
import { hasSavedJourney, useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { playGateSfx } from './audioPlayer'
import { NameToneControl, TextSizeControl, VolumeControl } from './ComfortControls'
import { Rich } from './reading'
import {
  CREDITS,
  MENU,
  MENU_LANDS,
  PROLOGUE_BEATS,
  PROLOGUE_ARRIVAL_AT,
  PROLOGUE_CHOICE_AT,
  PROLOGUE_NOTICES,
  WORLD_WONDERS,
  prologueArrivalNote,
  prologueBeatAt,
  type PrologueNotice,
} from './title'
import { writtenFor, writtenForDisplay } from './written'

// --- title and pre-game surfaces ---

export function Menu() {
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
          <button type="button" className="btn small" onClick={() => setScreen('settings')}>
            {MENU.settings}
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
    </main>
  )
}

/**
 * Comfort settings before a journey starts: the same controls the in-run Settings screen
 * uses, on the title's own surface. Nothing here enters a save.
 */
export function TitleSettings() {
  const setScreen = useGameStore((s) => s.setScreen)

  return (
    <main className="shell title-shell title-settings">
      <header className="masthead">
        <p className="eyebrow">{MENU.settings}</p>
        <h1>{MENU.settings}</h1>
      </header>

      <section className="panel form" aria-label="Settings">
        <p className="note">
          Comfort preferences stay on this device. They are not part of your saved game and do not
          change the world.
        </p>

        <h3>Sound</h3>
        <VolumeControl channel="music" />
        <VolumeControl channel="ambience" />

        <h3>Reading</h3>
        <TextSizeControl />
        <NameToneControl />
        <p className="note">
          Color names sets places in bronze and people in ink-blue wherever they are named in the
          prose. Turn it off for plain text.
        </p>

        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setScreen('title')}>
            Back to the title
          </button>
        </div>
      </section>
    </main>
  )
}

/**
 * The world gallery, kept off the title screen: the menu offers a journey, this page
 * offers context. It is the only place before play that lists places, and it is reached
 * deliberately rather than shown on the way in.
 */
export function World() {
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
export function Credits({ sound }: { sound?: ReactNode }) {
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
export function Prologue() {
  const setScreen = useGameStore((s) => s.setScreen)
  const [step, setStep] = useState(0)
  // One early choice, made before the fourth minute, so the reader acts and not only
  // reads. It changes one line at the quay; it does not branch the prologue.
  const [notice, setNotice] = useState<PrologueNotice | null>(null)
  const beat = prologueBeatAt(step)
  const art = artFor(beat.art)
  const last = step >= PROLOGUE_BEATS.length - 1
  const choosing = step === PROLOGUE_CHOICE_AT
  const noticeLine = step === PROLOGUE_ARRIVAL_AT ? prologueArrivalNote(notice) : null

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
        {noticeLine ? (
          <p className="prologue-notice" aria-live="polite">
            {noticeLine}
          </p>
        ) : null}
        <div className="actions prologue-actions">
          {choosing ? (
            <div className="prologue-choice" role="group" aria-label="What do you notice first?">
              <p className="prologue-choice-prompt">What do you notice first?</p>
              {PROLOGUE_NOTICES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="btn primary"
                  onClick={() => {
                    setNotice(entry.id)
                    setStep(step + 1)
                  }}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              className="btn primary"
              onClick={() => (last ? setScreen('new') : setStep(step + 1))}
            >
              {last ? 'Step ashore' : 'Continue'}
            </button>
          )}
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

export function NewGame() {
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
          day-counts spent as each leg of the journey ends, not meters.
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

        <TextSizeControl />

        {/*
         * The way in sits last, pinned to the bottom of the form. At 1280 x 800 with the
         * largest text the form is taller than the window, so a sticky action row keeps
         * "Step ashore" and "Back" in reach (G13, 2026-12-14). On phones it is a fixed bar.
         */}
        <div className="actions">
          <button type="submit" className="btn primary">
            Step ashore
          </button>
          <button type="button" className="btn" onClick={() => setScreen('title')}>
            Back
          </button>
        </div>
      </form>
    </main>
  )
}

/**
 * A ledger is a place of its own. The chart is not dimmed underneath it and there is no
 * close control: the rail's Map group is the way back. The screen scrolls inside the
 * viewport, never the page.
 */

// --- end title and pre-game surfaces ---
