/**
 * The audio layer. It is presentation only: the game state never learns whether a sound
 * played, and a blocked or muted browser cannot block play.
 *
 * Browsers refuse audible autoplay until the first gesture. The player therefore tries
 * quietly, then resumes on the first pointer or key event; the visible toggle is also the
 * honest answer to "why is it silent?".
 */

import { useEffect, useMemo, useRef, useState } from 'react'

import { useGameStore } from '@store/gameStore'
import { audioAsset, entrySfxFor, gameAudioFor, liveArcFor, sfxForCommand } from './audio'
import {
  AMBIENCE_VOLUME_KEY,
  AUDIO_LEVELS_EVENT,
  AUDIO_MUTED_KEY,
  DEFAULT_AUDIO_MUTED,
  DEFAULT_AMBIENCE_VOLUME,
  DEFAULT_MUSIC_VOLUME,
  MUSIC_VOLUME_KEY,
  readAudioLevels,
  readAudioMuted,
  type AudioLevels,
} from './comfort'

const FADE_MS = 900
const MUTE_FADE_MS = 450

let sfxMuted = false

/** Play a one-shot from the catalog. Used by the store cue and by the new-run gate. */
export function playSfx(id: string): void {
  if (sfxMuted || typeof window === 'undefined') return
  const asset = audioAsset(id)
  if (!asset) return
  const audio = new Audio(asset.src)
  audio.volume = Math.min(1, asset.volume)
  start(audio)
}

/**
 * Start a sound and swallow a refusal. A media element in some environments (a test DOM, an
 * older browser) returns nothing from `play()`, and a refusal must never reach the game.
 */
function start(audio: HTMLAudioElement): void {
  try {
    const started = audio.play() as Promise<void> | undefined
    if (started && typeof started.catch === 'function') started.catch(() => {})
  } catch {
    // A blocked or unsupported play is not worth interrupting the screen for.
  }
}

function fade(audio: HTMLAudioElement, target: number, duration: number): void {
  const start = performance.now()
  const from = audio.volume
  const step = (now: number) => {
    // A frame timestamp can land a hair before `start`; an unclamped progress would
    // push the volume just below zero and make the media element throw.
    const progress = Math.max(0, Math.min(1, (now - start) / duration))
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * progress))
    if (progress < 1) window.requestAnimationFrame(step)
  }
  window.requestAnimationFrame(step)
}

function pauseAfter(audio: HTMLAudioElement, delay: number): number {
  return window.setTimeout(() => {
    audio.pause()
  }, delay)
}

/**
 * A bed is long enough to enter at a different point each visit. Music always starts at
 * its opening phrase.
 */
function startAmbienceAtRandomPoint(audio: HTMLAudioElement): void {
  const seek = () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return
    audio.currentTime = audio.duration * (0.04 + Math.random() * 0.32)
  }
  if (audio.readyState >= 1) seek()
  else audio.addEventListener('loadedmetadata', seek, { once: true })
}

export function AudioPlayer({
  screen,
  destinationId,
  placeId,
  atNight,
  travelling,
}: {
  screen: string
  destinationId?: string | null
  placeId?: string | null
  atNight?: boolean
  travelling?: boolean
}) {
  const cue = useGameStore((s) => s.sfx)
  // The arc decides the piece before the place does: the thread is the more specific event.
  const gameState = useGameStore((s) => s.state)
  const contentIndex = useGameStore((s) => s.index)
  const arcId = useMemo(
    () => (gameState ? liveArcFor(gameState, contentIndex) : null),
    [gameState, contentIndex],
  )
  const [muted, setMuted] = useState(() => {
    try {
      return readAudioMuted(typeof window === 'undefined' ? null : window.localStorage)
    } catch {
      return DEFAULT_AUDIO_MUTED
    }
  })
  // The two channels carry the same weight in the mix and separate controls in the settings:
  // a player can lower the score and keep the room, or the reverse.
  const [levels, setLevels] = useState<AudioLevels>(() => {
    try {
      return readAudioLevels(typeof window === 'undefined' ? null : window.localStorage)
    } catch {
      return { music: DEFAULT_MUSIC_VOLUME, ambience: DEFAULT_AMBIENCE_VOLUME }
    }
  })
  // `gameAudioFor` is a pure lookup; memoising keeps the selection's identity stable so the
  // effects below can depend on the chosen assets rather than just their ids.
  const selection = useMemo(
    () => gameAudioFor({ screen, destinationId, placeId, arcId, atNight, travelling }),
    [screen, destinationId, placeId, arcId, atNight, travelling],
  )
  const channels = useRef<{
    ambience: HTMLAudioElement | null
    music: HTMLAudioElement | null
  }>({ ambience: null, music: null })
  const timers = useRef<number[]>([])
  const previousAmbience = useRef<string | null>(null)

  // A level change must be heard at once, not on the next visit to a place.
  useEffect(() => {
    const update = () => {
      try {
        setLevels(readAudioLevels(window.localStorage))
      } catch {
        setLevels({ music: DEFAULT_MUSIC_VOLUME, ambience: DEFAULT_AMBIENCE_VOLUME })
      }
    }
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === MUSIC_VOLUME_KEY || event.key === AMBIENCE_VOLUME_KEY) {
        update()
      }
    }
    window.addEventListener(AUDIO_LEVELS_EVENT, update)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(AUDIO_LEVELS_EVENT, update)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIO_MUTED_KEY, String(muted))
    } catch {
      // A blocked store must not break the control.
    }
    sfxMuted = muted
    if (!muted) return

    for (const audio of [channels.current.ambience, channels.current.music]) {
      if (!audio) continue
      fade(audio, 0, MUTE_FADE_MS)
      timers.current.push(pauseAfter(audio, MUTE_FADE_MS + 30))
    }
  }, [muted])

  useEffect(() => {
    const channel = 'ambience' as const
    const asset = selection.ambience
    const current = channels.current[channel]
    const target = asset ? Math.min(1, asset.volume * levels.ambience) : 0

    if (!asset || muted) {
      if (current) {
        fade(current, 0, FADE_MS)
        timers.current.push(pauseAfter(current, FADE_MS + 30))
        channels.current[channel] = null
      }
      return
    }

    if (current?.dataset.assetId === asset.id) {
      current.volume = target
      if (current.paused) {
        start(current)
      }
      return
    }

    const next = new Audio(asset.src)
    next.loop = asset.loop
    next.preload = 'auto'
    next.volume = 0
    next.dataset.assetId = asset.id
    channels.current[channel] = next
    startAmbienceAtRandomPoint(next)
    start(next)
    fade(next, target, FADE_MS)

    if (current) {
      fade(current, 0, FADE_MS)
      timers.current.push(pauseAfter(current, FADE_MS + 30))
    }
  }, [selection.ambience, muted, levels.ambience])

  useEffect(() => {
    const channel = 'music' as const
    const asset = selection.music
    const current = channels.current[channel]
    const target = asset ? Math.min(1, asset.volume * levels.music) : 0

    if (!asset || muted) {
      if (current) {
        fade(current, 0, FADE_MS)
        timers.current.push(pauseAfter(current, FADE_MS + 30))
        channels.current[channel] = null
      }
      return
    }

    if (current?.dataset.assetId === asset.id) {
      current.volume = target
      if (current.paused) {
        start(current)
      }
      return
    }

    const next = new Audio(asset.src)
    next.loop = asset.loop
    next.preload = 'auto'
    next.volume = 0
    next.dataset.assetId = asset.id
    channels.current[channel] = next
    start(next)
    fade(next, target, FADE_MS)

    if (current) {
      fade(current, 0, FADE_MS)
      timers.current.push(pauseAfter(current, FADE_MS + 30))
    }
  }, [selection.music, muted, levels.music])

  // One gesture is enough to let the already-created elements play. Keeping the listener
  // installed means a tab that was suspended can recover without a reload.
  useEffect(() => {
    const unlock = () => {
      for (const audio of [channels.current.ambience, channels.current.music]) {
        if (audio?.paused) {
          start(audio)
        }
      }
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    if (!cue) return
    const asset = sfxForCommand(cue.command)
    if (asset) playSfx(asset.id)
  }, [cue])

  useEffect(() => {
    const id = selection.ambience?.id ?? null
    const asset = entrySfxFor(selection.ambience)
    if (previousAmbience.current && id && previousAmbience.current !== id && asset) {
      playSfx(asset.id)
    }
    previousAmbience.current = id
  }, [selection.ambience])

  useEffect(
    () => () => {
      for (const audio of [channels.current.ambience, channels.current.music]) audio?.pause()
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    [],
  )

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={!muted}
      aria-label={muted ? 'Sound is off. Turn sound on.' : 'Sound is on. Mute sound.'}
      onClick={() => setMuted((value) => !value)}
    >
      {muted ? 'Sound off' : 'Sound on'}
    </button>
  )
}

/** Exposed for the new-game gate, which fires before a saved run exists. */
export function playGateSfx(): void {
  playSfx('audio.sfx.gate')
}
