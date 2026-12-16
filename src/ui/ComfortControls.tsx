import { useEffect, useState } from 'react'

import {
  AMBIENCE_VOLUME_KEY,
  AUDIO_LEVELS_EVENT,
  DEFAULT_AMBIENCE_VOLUME,
  DEFAULT_MUSIC_VOLUME,
  DEFAULT_TEXT_SIZE,
  MUSIC_VOLUME_KEY,
  NAME_TONE_KEY,
  normalizeTextSize,
  normalizeVolume,
  readAudioLevels,
  readNameTone,
  readTextSize,
  TEXT_SIZE_KEY,
  TEXT_SIZES,
  type TextSize,
} from './comfort'

// --- device comfort controls ---

const TEXT_SIZE_EVENT = 'sotw:text-size'

export function TextSizeControl() {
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

  // The control can stand both in the rail and on the Settings screen. Keep the two
  // selects on the same reading when either one changes.
  useEffect(() => {
    const sync = (): void => {
      try {
        setSize(readTextSize(window.localStorage))
      } catch {
        // A blocked store keeps the mounted value.
      }
    }
    window.addEventListener(TEXT_SIZE_EVENT, sync)
    return () => window.removeEventListener(TEXT_SIZE_EVENT, sync)
  }, [])

  const commit = (next: TextSize): void => {
    setSize(next)
    // Write before the event: the other mounted control reads the device value when it
    // syncs, and reading it after its own effect ran put the old size back.
    try {
      window.localStorage.setItem(TEXT_SIZE_KEY, next)
    } catch {
      // A blocked store must not break the control.
    }
    window.dispatchEvent(new CustomEvent(TEXT_SIZE_EVENT))
  }

  return (
    <label className="comfort">
      <span>Text size</span>
      <select value={size} onChange={(event) => commit(normalizeTextSize(event.target.value))}>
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
 * beside the text size, and applied as an attribute the stylesheet reads. Turning it off also
 * drops the hairline every tinted run carries, so the reading text returns to plain weight.
 */
export function NameToneControl() {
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

/**
 * One volume channel. Music and ambience are separate because they are different jobs: the
 * score is the game speaking, the bed is the room the traveler stands in.
 *
 * The control writes the device preference and raises one event; the player listens for it and
 * changes level at once, with no reload and no state in the save.
 */
export function VolumeControl({ channel }: { channel: 'music' | 'ambience' }) {
  const key = channel === 'music' ? MUSIC_VOLUME_KEY : AMBIENCE_VOLUME_KEY
  const fallback = channel === 'music' ? DEFAULT_MUSIC_VOLUME : DEFAULT_AMBIENCE_VOLUME
  const label = channel === 'music' ? 'Music volume' : 'Ambience volume'
  const [level, setLevel] = useState<number>(() => {
    try {
      return readAudioLevels(typeof window === 'undefined' ? null : window.localStorage)[channel]
    } catch {
      return fallback
    }
  })

  const commit = (next: number) => {
    setLevel(next)
    try {
      window.localStorage.setItem(key, String(next))
    } catch {
      // A blocked store must not break the control.
    }
    try {
      window.dispatchEvent(new CustomEvent(AUDIO_LEVELS_EVENT))
    } catch {
      // An old browser without CustomEvent keeps the stored value for the next load.
    }
  }

  return (
    <label className="comfort">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(level * 100)}
        aria-valuetext={`${Math.round(level * 100)} percent`}
        onChange={(event) => commit(normalizeVolume(Number(event.target.value) / 100, fallback))}
      />
      <output>{`${Math.round(level * 100)}%`}</output>
    </label>
  )
}

/** Renders the tablet spelling with its subscript reading as a subscript in every font. */

// --- end device comfort controls ---
