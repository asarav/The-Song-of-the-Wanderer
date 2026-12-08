import { useEffect, useState } from 'react'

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

// --- device comfort controls ---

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

/** Renders the tablet spelling with its subscript reading as a subscript in every font. */

// --- end device comfort controls ---
