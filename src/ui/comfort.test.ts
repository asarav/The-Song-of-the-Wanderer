import { describe, expect, it } from 'vitest'

import {
  AMBIENCE_VOLUME_KEY,
  AUDIO_MUTED_KEY,
  DEFAULT_AMBIENCE_VOLUME,
  DEFAULT_AUDIO_MUTED,
  DEFAULT_MUSIC_VOLUME,
  DEFAULT_TEXT_SIZE,
  MUSIC_VOLUME_KEY,
  normalizeAudioMuted,
  normalizeTextSize,
  normalizeVolume,
  readAmbienceVolume,
  readAudioLevels,
  readAudioMuted,
  readMusicVolume,
  readTextSize,
  TEXT_SIZE_KEY,
} from './comfort'

function storage(value: string | null) {
  return { getItem: (key: string) => (key === TEXT_SIZE_KEY ? value : null) }
}

function audioStorage(value: string | null) {
  return { getItem: (key: string) => (key === AUDIO_MUTED_KEY ? value : null) }
}

describe('text size preference', () => {
  it.each([
    ['default', 'default'],
    ['large', 'large'],
    ['larger', 'larger'],
    ['huge', 'default'],
    [null, 'default'],
    ['', 'default'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizeTextSize(input)).toBe(expected)
  })

  it('reads a stored size and falls back when there is none', () => {
    expect(readTextSize(storage('large'))).toBe('large')
    expect(readTextSize(storage(null))).toBe(DEFAULT_TEXT_SIZE)
    expect(readTextSize(null)).toBe(DEFAULT_TEXT_SIZE)
  })

  it('survives a blocked storage', () => {
    expect(
      readTextSize({
        getItem: () => {
          throw new Error('blocked')
        },
      }),
    ).toBe(DEFAULT_TEXT_SIZE)
  })
})

describe('audio mute preference', () => {
  it.each([
    ['true', true],
    ['false', false],
    ['1', false],
    [null, false],
    ['', false],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizeAudioMuted(input)).toBe(expected)
  })

  it('reads a stored mute and falls back when there is none', () => {
    expect(readAudioMuted(audioStorage('true'))).toBe(true)
    expect(readAudioMuted(audioStorage('false'))).toBe(false)
    expect(readAudioMuted(audioStorage(null))).toBe(DEFAULT_AUDIO_MUTED)
    expect(readAudioMuted(null)).toBe(DEFAULT_AUDIO_MUTED)
  })

  it('survives a blocked storage', () => {
    expect(
      readAudioMuted({
        getItem: () => {
          throw new Error('blocked')
        },
      }),
    ).toBe(DEFAULT_AUDIO_MUTED)
  })
})

describe('volume preferences', () => {
  function levelStorage(entries: Record<string, string>) {
    return { getItem: (key: string) => entries[key] ?? null }
  }

  it.each([
    ['0.5', 0.5],
    ['0', 0],
    ['1', 1],
    ['1.4', 1],
    ['-2', 0],
    ['0.333', 0.33],
    ['', 0.7],
    ['loud', 0.7],
    [null, 0.7],
    [0.25, 0.25],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizeVolume(input, 0.7)).toBe(expected)
  })

  it('keeps the two channels apart and falls back per channel', () => {
    const storage = levelStorage({ [MUSIC_VOLUME_KEY]: '0.35', [AMBIENCE_VOLUME_KEY]: '0.9' })
    expect(readAudioLevels(storage)).toEqual({ music: 0.35, ambience: 0.9 })
    expect(readMusicVolume(levelStorage({ [AMBIENCE_VOLUME_KEY]: '0.2' }))).toBe(
      DEFAULT_MUSIC_VOLUME,
    )
    expect(readAmbienceVolume(levelStorage({ [MUSIC_VOLUME_KEY]: '0.2' }))).toBe(
      DEFAULT_AMBIENCE_VOLUME,
    )
    expect(readAudioLevels(null)).toEqual({
      music: DEFAULT_MUSIC_VOLUME,
      ambience: DEFAULT_AMBIENCE_VOLUME,
    })
  })

  it('keeps the score above the room at the default mix', () => {
    expect(DEFAULT_MUSIC_VOLUME).toBeGreaterThan(DEFAULT_AMBIENCE_VOLUME)
    expect(DEFAULT_AMBIENCE_VOLUME).toBeLessThanOrEqual(0.4)
    expect(readAudioLevels(null).music).toBeGreaterThan(readAudioLevels(null).ambience)
  })

  it('survives a blocked storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
    }
    expect(readAudioLevels(blocked)).toEqual({
      music: DEFAULT_MUSIC_VOLUME,
      ambience: DEFAULT_AMBIENCE_VOLUME,
    })
  })
})
