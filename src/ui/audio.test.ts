/**
 * Audio catalog is presentation data: a screen or command names an `audio.*` ID and this
 * table resolves it to a served file. The test also keeps the licensing ledger honest:
 * every shipped file must have a source and a permissive license, and every catalog
 * entry must be reachable from a real screen or cue.
 */

import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import { AUDIO, audioAsset, entrySfxFor, gameAudioFor, sfxForCommand } from './audio'

const index = loadContentIndex()
const base = import.meta.env.BASE_URL

function publicPath(src: string): string {
  const relative = src.startsWith(base) ? src.slice(base.length) : src.replace(/^\/+/, '')
  return join(process.cwd(), 'public', relative)
}

const places = [...index.destinations.values()].flatMap((destination) =>
  destination.places.map((place) => ({ destination: destination.id, place: place.id })),
)

describe('audio catalog', () => {
  it('serves every track from a real file with a permissive license', () => {
    for (const asset of Object.values(AUDIO)) {
      expect(asset.title.trim().length, `${asset.id} has no title`).toBeGreaterThan(2)
      expect(asset.note.trim().length, `${asset.id} has no note`).toBeGreaterThan(20)
      expect(asset.src.startsWith(base), `${asset.id} is not under the public base`).toBe(true)
      expect(existsSync(publicPath(asset.src)), `${asset.src} is missing`).toBe(true)
      expect(asset.volume).toBeGreaterThan(0)
      expect(asset.volume).toBeLessThanOrEqual(1)
      expect(asset.duration, `${asset.id} duration`).toBeGreaterThan(0)
      expect(['ambience', 'music', 'sfx']).toContain(asset.kind)
      expect(['cc0', 'public-domain']).toContain(asset.license)
      expect(asset.sources.length).toBeGreaterThan(0)
      for (const source of asset.sources) {
        expect(['cc0', 'public-domain']).toContain(source.license)
        expect(source.author.length).toBeGreaterThan(2)
        expect(source.modification.length).toBeGreaterThan(10)
      }
    }
  })

  it('loops only the beds and plays only the effects once', () => {
    for (const asset of Object.values(AUDIO)) {
      expect(asset.loop, `${asset.id} loop flag`).toBe(asset.kind !== 'sfx')
    }
  })

  it('does not ship short loop beds', () => {
    for (const asset of Object.values(AUDIO)) {
      if (asset.kind === 'sfx') continue
      expect(asset.duration, `${asset.id} is too short to loop`).toBeGreaterThanOrEqual(90)
    }
  })

  it('resolves nothing for an unknown or absent ID', () => {
    expect(audioAsset('audio.nowhere')).toBeNull()
    expect(audioAsset(undefined)).toBeNull()
  })

  it('dates the title and every pregame screen to open water and the title theme', () => {
    for (const screen of ['title', 'new', 'prologue', 'world', 'credits']) {
      const audio = gameAudioFor({ screen })
      expect(audio.ambience?.id, screen).toBe('audio.ambient.sea')
      expect(audio.music?.id, screen).toBe('audio.music.title')
    }
  })

  it('puts the crossing on open water with the road piece, never a port bed', () => {
    const audio = gameAudioFor({ screen: 'map', travelling: true })
    expect(audio.ambience?.id).toBe('audio.ambient.sea')
    // The road is a place in the story, so it has a piece: water's falling fifth under the
    // traveler's walk. It is not a port's bed and not a random cue.
    expect(audio.music?.id).toBe('audio.music.road')
    expect(audio.music?.title).toBe('The River Gate')
  })

  it('routes each place, market and night to the matching bed', () => {
    expect(
      gameAudioFor({ screen: 'scene', destinationId: 'dest.ugarit', placeId: 'act.ugarit.temple' })
        .ambience?.id,
    ).toBe('audio.ambient.ugarit.temple')
    expect(
      gameAudioFor({ screen: 'scene', destinationId: 'dest.ugarit', placeId: 'act.ugarit.temple' })
        .music?.id,
    ).toBe('audio.music.temple')
    expect(
      gameAudioFor({ screen: 'scene', destinationId: 'dest.cyprus', placeId: 'act.cyprus.smithy' })
        .ambience?.id,
    ).toBe('audio.ambient.cyprus.smithy')
    expect(
      gameAudioFor({
        screen: 'map',
        destinationId: 'dest.ugarit',
        placeId: 'act.ugarit.market',
      }).ambience?.id,
    ).toBe('audio.ambient.ugarit.market')
    expect(gameAudioFor({ screen: 'map', destinationId: 'dest.cyprus' }).ambience?.id).toBe(
      'audio.ambient.cyprus.yard',
    )
    expect(
      gameAudioFor({ screen: 'map', destinationId: 'dest.ugarit', atNight: true }).ambience?.id,
    ).toBe('audio.ambient.ugarit.night')
    expect(
      gameAudioFor({ screen: 'map', destinationId: 'dest.cyprus', atNight: true }).ambience?.id,
    ).toBe('audio.ambient.cyprus.night')
  })

  it('keeps a night scene after dark and a place scene in its room', () => {
    expect(
      gameAudioFor({
        screen: 'scene',
        destinationId: 'dest.cyprus',
        placeId: 'act.cyprus.smithy',
        atNight: true,
      }).ambience?.id,
    ).toBe('audio.ambient.cyprus.night')
    expect(
      gameAudioFor({
        screen: 'scene',
        destinationId: 'dest.cyprus',
        placeId: 'act.cyprus.smithy',
      }).ambience?.id,
    ).toBe('audio.ambient.cyprus.smithy')
  })

  it('falls back to silence when there is no place or destination', () => {
    expect(gameAudioFor({ screen: 'map' }).ambience).toBeNull()
    expect(gameAudioFor({ screen: 'map' }).music).toBeNull()
  })

  it('gives every stop its own named piece, chosen by what the place is for', () => {
    const piece = (placeId: string, destinationId = 'dest.ugarit') =>
      gameAudioFor({ screen: 'scene', destinationId, placeId }).music
    expect(piece('act.ugarit.market')?.title).toBe('Salt and Cedar')
    expect(piece('act.ugarit.temple')?.title).toBe('A Hymn Practiced')
    expect(piece('act.ugarit.workshops')?.title).toBe('The Copper Yard')
    expect(piece('act.cyprus.smithy', 'dest.cyprus')?.title).toBe('The Copper Yard')
    expect(piece('act.cyprus.market', 'dest.cyprus')?.title).toBe('Salt and Cedar')
    expect(piece('act.cyprus.inn', 'dest.cyprus')?.title).toBe('The Loom and the Lamp')
    // A city carries one piece when no finer place applies, and Carchemish carries the
    // register: the side thread's own motif, not a borrowed mood.
    expect(gameAudioFor({ screen: 'map', destinationId: 'dest.ugarit' }).music?.title).toBe(
      'The Wanderer’s Road',
    )
    expect(gameAudioFor({ screen: 'map', destinationId: 'dest.carchemish' }).music?.title).toBe(
      'The Name in the Clay',
    )
  })

  it('changes the piece at night, everywhere, and never at random', () => {
    for (const destination of ['dest.ugarit', 'dest.cyprus', 'dest.carchemish']) {
      expect(
        gameAudioFor({ screen: 'map', destinationId: destination, atNight: true }).music?.title,
      ).toBe('Night Water')
    }
    // Night beats place: the temple after dark is not the hymn.
    expect(
      gameAudioFor({
        screen: 'scene',
        destinationId: 'dest.ugarit',
        placeId: 'act.ugarit.temple',
        atNight: true,
      }).music?.title,
    ).toBe('Night Water')
  })

  it('names every piece and states the motifs each one is built from', () => {
    const motifs = ['wanderer', 'road', 'water', 'name', 'hearth', 'seal']
    const pieces = Object.values(AUDIO).filter((asset) => asset.kind === 'music')
    expect(pieces.length).toBeGreaterThanOrEqual(8)
    expect(new Set(pieces.map((asset) => asset.title)).size).toBe(pieces.length)
    for (const piece of pieces) {
      // A name, not an internal id, and never one word that could mean anything.
      expect(piece.title.split(' ').length, `${piece.id} title`).toBeGreaterThan(1)
      expect(piece.title.trim().length, `${piece.id} title`).toBeGreaterThan(8)
      expect(piece.note, `${piece.id} purpose`).toMatch(/Form:/)
      expect(piece.note, `${piece.id} purpose`).toMatch(/Motifs:/)
      const named = motifs.some((motif) => piece.note.includes(motif))
      expect(named, `${piece.id} names no leitmotif`).toBe(true)
    }
  })

  it('maps the action one-shots and the smithy entry', () => {
    expect(sfxForCommand('buy')?.id).toBe('audio.sfx.balance')
    expect(sfxForCommand('sell')?.id).toBe('audio.sfx.balance')
    expect(sfxForCommand('travel')?.id).toBe('audio.sfx.oar')
    expect(sfxForCommand('talkTo')).toBeNull()
    expect(entrySfxFor(audioAsset('audio.ambient.cyprus.smithy'))?.id).toBe('audio.sfx.hammer')
    expect(entrySfxFor(audioAsset('audio.ambient.ugarit.market'))).toBeNull()
  })

  it('has no catalog entry that no screen or cue can reach', () => {
    const used = new Set<string>()
    for (const screen of ['title', 'new', 'prologue', 'world', 'credits']) {
      used.add(gameAudioFor({ screen }).ambience?.id ?? '')
      used.add(gameAudioFor({ screen }).music?.id ?? '')
    }
    const road = gameAudioFor({ screen: 'map', travelling: true })
    used.add(road.ambience?.id ?? '')
    used.add(road.music?.id ?? '')
    for (const destination of index.destinations.values()) {
      used.add(gameAudioFor({ screen: 'map', destinationId: destination.id }).ambience?.id ?? '')
      const night = gameAudioFor({
        screen: 'map',
        destinationId: destination.id,
        atNight: true,
      })
      used.add(night.ambience?.id ?? '')
      used.add(night.music?.id ?? '')
      const selection = gameAudioFor({ screen: 'scene', destinationId: destination.id })
      used.add(selection.ambience?.id ?? '')
      used.add(selection.music?.id ?? '')
    }
    for (const entry of places) {
      const selection = gameAudioFor({
        screen: 'scene',
        destinationId: entry.destination,
        placeId: entry.place,
      })
      used.add(selection.ambience?.id ?? '')
      used.add(selection.music?.id ?? '')
    }
    for (const type of ['buy', 'sell', 'travel']) {
      used.add(sfxForCommand(type)?.id ?? '')
    }
    used.add(entrySfxFor(audioAsset('audio.ambient.cyprus.smithy'))?.id ?? '')
    used.add('audio.sfx.gate')

    const orphans = Object.keys(AUDIO).filter((id) => !used.has(id))
    expect(orphans).toEqual([])
  })
})
