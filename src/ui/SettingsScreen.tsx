import { useState } from 'react'

import { placeName } from '@engine/content'
import { formatDisplayDate } from '@engine/time'
import { useGameStore } from '@store/gameStore'
import { NameToneControl, TextSizeControl, VolumeControl } from './ComfortControls'
import { shekels } from './units'

// --- settings surface ---

export function Settings() {
  return (
    <section className="panel">
      <h2>Settings</h2>
      <p className="note">
        Comfort preferences stay on this device. They are not part of your saved game and do not
        change the world.
      </p>

      <h3>Reading</h3>
      <TextSizeControl />
      <NameToneControl />
      <p className="note">
        Color names sets places in bronze and people in ink-blue wherever they are named in the
        prose. Turn it off for plain text.
      </p>

      <h3>Sound</h3>
      <VolumeControl channel="music" />
      <VolumeControl channel="ambience" />
      <p className="note">
        Music belongs to the place and the hour: every stop and every night has its own named piece.
        Ambience is the room you stand in. Set them apart if you would rather hear one than the
        other. The sound toggle at the corner mutes both.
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
        {/* The seed is the one string a player may want to copy: it is how a run is
            shared. The page takes no text selection, so this line opts back in
            (ADR-0091). */}
        <div>
          <dt>Seed</dt>
          <dd className="selectable">{state.meta.seed}</dd>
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

// --- end settings surface ---
