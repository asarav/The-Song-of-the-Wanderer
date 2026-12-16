/**
 * Routing is a table, and this check enumerates it: every place in the content, every city
 * and every arc must resolve to a named piece, and the piece must be the one the place is
 * for. A new place or a new arc that nobody routed fails here rather than falling silently
 * back to a city's cue.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import {
  AUDIO,
  MUSIC_ROUTING,
  gameAudioFor,
  liveArcFor,
  NIGHT_MUSIC,
  ROAD_MUSIC,
  TITLE_MUSIC,
} from './audio'

const index = loadContentIndex()

/**
 * What a place is for, written as a rule rather than a list, so the expectation does not
 * just restate the implementation: water and gates are the road, trade is the market,
 * worship is the hymn, writing and the court are the register, work is the yard, and a
 * house is the hearth.
 */
const PIECE_BY_KIND: { kind: string; match: RegExp; piece: string }[] = [
  // Knossos is a town living around a palace nobody rules from any more: a hearth, not a court.
  { kind: 'the hearth', match: /^act\.knossos\.palace$/, piece: 'audio.music.hearth' },
  { kind: 'the road', match: /\.(harbour|landing|gate|ford)$/, piece: 'audio.music.road' },
  { kind: 'trade', match: /\.(market)$/, piece: 'audio.music.market' },
  { kind: 'worship', match: /\.(temple|shrine|grave)$/, piece: 'audio.music.temple' },
  {
    kind: 'the register',
    // A weighing yard is the court's count kept under a shed, so it is the register and
    // not the forge: Tarsus is the first place whose work is counting rather than making.
    match: /\.(archive|palace|palace-gate|citadel|elders-court|court|caravan-yard|weighing-yard)$/,
    piece: 'audio.music.register',
  },
  {
    kind: 'work',
    match: /\.(smithy|workshops|workshop|barracks|ropewalk)$/,
    piece: 'audio.music.smithy',
  },
  {
    kind: 'the hearth',
    match: /\.(house|inn|high-city|quarter)$/,
    piece: 'audio.music.hearth',
  },
]

function pieceForPlace(placeId: string): string | null {
  for (const rule of PIECE_BY_KIND) if (rule.match.test(placeId)) return rule.piece
  return null
}

const places = [...index.destinations.values()].flatMap((destination) =>
  destination.places.map((place) => ({ destination: destination.id, place: place.id })),
)
const arcs = [...index.arcs.values()].map((arc) => arc.id)

describe('music routing follows the place', () => {
  it('routes every authored place to the piece its work calls for', () => {
    expect(places.length).toBeGreaterThan(40)
    const wrong: string[] = []
    for (const { destination, place } of places) {
      const expected = pieceForPlace(place)
      if (!expected) {
        wrong.push(`${place}: no rule for this kind of place`)
        continue
      }
      const chosen = gameAudioFor({
        screen: 'map',
        destinationId: destination,
        placeId: place,
      }).music
      if (chosen?.id !== expected) wrong.push(`${place}: ${chosen?.id ?? 'silence'} ≠ ${expected}`)
    }
    expect(wrong).toEqual([])
  })

  it('names the piece for every place, not just a city fallback', () => {
    const unnamed = places.filter(({ destination, place }) => {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      return !chosen.music || !AUDIO[chosen.music.id]
    })
    expect(unnamed).toEqual([])
  })

  it('gives every city a piece of its own for the map', () => {
    const cities = [...index.destinations.keys()]
    const missing = cities.filter((city) => !MUSIC_ROUTING.destination[city])
    expect(missing).toEqual([])
    for (const city of cities) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: city }).music
      expect(chosen?.id).toBe(MUSIC_ROUTING.destination[city])
      expect(AUDIO[chosen?.id ?? '']).toBeDefined()
    }
  })
})

describe('music routing follows the arc', () => {
  it('gives every arc a named piece and no arc lands on silence', () => {
    expect(arcs.length).toBeGreaterThan(8)
    const missing = arcs.filter((arc) => !MUSIC_ROUTING.arc[arc])
    expect(missing).toEqual([])
    for (const arc of arcs) {
      const chosen = gameAudioFor({
        screen: 'map',
        destinationId: 'dest.carchemish',
        arcId: arc,
      }).music
      expect(chosen?.title).toBeTruthy()
    }
  })

  it('lands the flagged arcs where their names say', () => {
    const carchemish = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      arcId: 'arc.carchemish.register',
    }).music
    expect(carchemish?.title).toBe('The Name in the Clay')

    const night = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      placeId: 'act.carchemish.temple',
      arcId: 'arc.carchemish.register',
      atNight: true,
    }).music
    expect(night?.id).toBe(NIGHT_MUSIC)
    expect(night?.title).toBe('Night Water')

    const road = gameAudioFor({
      screen: 'road',
      destinationId: 'dest.carchemish',
      travelling: true,
      arcId: 'arc.carchemish.register',
    }).music
    expect(road?.id).toBe(ROAD_MUSIC)
    expect(road?.title).toBe('The River Gate')
  })

  it('lets an arc outrank the place it happens in', () => {
    const atTemple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.emar',
      placeId: 'act.emar.temple',
    }).music
    const withArc = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.emar',
      placeId: 'act.emar.temple',
      arcId: 'arc.emar.temple-count',
    }).music
    expect(atTemple?.id).toBe('audio.music.temple')
    // The temple count is a hymn, so here the two agree; the Carchemish pair proves the order.
    expect(withArc?.id).toBe('audio.music.temple')
    const citadel = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      placeId: 'act.carchemish.market',
      arcId: 'arc.carchemish.register',
    }).music
    expect(citadel?.id).toBe('audio.music.register')
  })
})

describe('the live arc is the arc on the screen', () => {
  const arc = index.arcs.get('arc.carchemish.register')
  const firstBeat = arc?.beats[0]
  const owner = arc?.owner ?? 'char.carchemish.tabarna'

  it('picks the arc whose beat is the open scene', () => {
    const state = {
      player: { location: 'dest.carchemish' },
      narrative: {
        pending: { dialogue: firstBeat?.scene ?? '' },
        arcStates: {
          'arc.carchemish.register': {
            arc: 'arc.carchemish.register',
            owner,
            current: firstBeat?.id ?? '',
            lastAdvanced: 1,
            stranded: false,
          },
        },
      },
    }
    expect(liveArcFor(state, index)).toBe('arc.carchemish.register')
    const chosen = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      arcId: liveArcFor(state, index),
    }).music
    expect(chosen?.title).toBe('The Name in the Clay')
  })

  it('falls back to the arc that advanced here, and to nothing elsewhere', () => {
    const state = {
      player: { location: 'dest.carchemish' },
      narrative: {
        pending: null,
        arcStates: {
          'arc.carchemish.register': {
            arc: 'arc.carchemish.register',
            owner,
            current: firstBeat?.id ?? '',
            lastAdvanced: 4,
            stranded: false,
          },
        },
      },
    }
    expect(liveArcFor(state, index)).toBe('arc.carchemish.register')

    const elsewhere = { ...state, player: { location: 'dest.cyprus' } }
    expect(liveArcFor(elsewhere, index)).toBeNull()
  })

  it('keeps the title theme before a run begins', () => {
    for (const screen of ['title', 'new', 'prologue', 'world', 'credits']) {
      expect(gameAudioFor({ screen }).music?.id).toBe(TITLE_MUSIC)
    }
  })
})

describe('the Carchemish beds', () => {
  it('sounds the city with its own room, day and night', () => {
    const day = gameAudioFor({ screen: 'map', destinationId: 'dest.carchemish' })
    expect(day.ambience?.id).toBe('audio.ambient.carchemish.gate')
    const market = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      placeId: 'act.carchemish.market',
    })
    expect(market.ambience?.id).toBe('audio.ambient.carchemish.market')
    const temple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.carchemish',
      placeId: 'act.carchemish.temple',
    })
    expect(temple.ambience?.id).toBe('audio.ambient.carchemish.temple')
    const night = gameAudioFor({ screen: 'map', destinationId: 'dest.carchemish', atNight: true })
    expect(night.ambience?.id).toBe('audio.ambient.carchemish.night')
  })

  it('never borrows another port for a Carchemish place', () => {
    for (const { destination, place } of places) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      if (destination !== 'dest.carchemish') continue
      expect(chosen.ambience?.id?.startsWith('audio.ambient.carchemish.')).toBe(true)
    }
  })

  it('keeps the beds in the same loudness band as the others', () => {
    const beds = Object.values(AUDIO).filter(
      (asset) => asset.kind === 'ambience' && asset.id.startsWith('audio.ambient.carchemish.'),
    )
    expect(beds.length).toBe(4)
    for (const bed of beds) {
      expect(bed.volume).toBeGreaterThanOrEqual(0.2)
      expect(bed.volume).toBeLessThanOrEqual(0.3)
      expect(bed.loop).toBe(true)
      expect(bed.duration).toBeGreaterThanOrEqual(150)
    }
  })
})

describe('the Miletus beds', () => {
  it('sounds the town with its own room, day and night', () => {
    const day = gameAudioFor({ screen: 'map', destinationId: 'dest.miletus' })
    expect(day.ambience?.id).toBe('audio.ambient.miletus.gate')
    const market = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.miletus',
      placeId: 'act.miletus.market',
    })
    expect(market.ambience?.id).toBe('audio.ambient.miletus.market')
    const temple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.miletus',
      placeId: 'act.miletus.shrine',
    })
    expect(temple.ambience?.id).toBe('audio.ambient.miletus.temple')
    const night = gameAudioFor({ screen: 'map', destinationId: 'dest.miletus', atNight: true })
    expect(night.ambience?.id).toBe('audio.ambient.miletus.night')
  })

  it('never borrows another port for a Miletus place', () => {
    for (const { destination, place } of places) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      if (destination !== 'dest.miletus') continue
      expect(chosen.ambience?.id?.startsWith('audio.ambient.miletus.')).toBe(true)
    }
  })

  it('keeps the beds in the same loudness band as the others', () => {
    const beds = Object.values(AUDIO).filter(
      (asset) => asset.kind === 'ambience' && asset.id.startsWith('audio.ambient.miletus.'),
    )
    expect(beds.length).toBe(4)
    for (const bed of beds) {
      expect(bed.volume).toBeGreaterThanOrEqual(0.2)
      expect(bed.volume).toBeLessThanOrEqual(0.3)
      expect(bed.loop).toBe(true)
      expect(bed.duration).toBeGreaterThanOrEqual(150)
    }
  })
})

describe('the Wilusa beds', () => {
  it('sounds the town with its own room, day and night', () => {
    const day = gameAudioFor({ screen: 'map', destinationId: 'dest.wilusa' })
    expect(day.ambience?.id).toBe('audio.ambient.wilusa.gate')
    const market = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.wilusa',
      placeId: 'act.wilusa.market',
    })
    expect(market.ambience?.id).toBe('audio.ambient.wilusa.market')
    const temple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.wilusa',
      placeId: 'act.wilusa.shrine',
    })
    expect(temple.ambience?.id).toBe('audio.ambient.wilusa.temple')
    const night = gameAudioFor({ screen: 'map', destinationId: 'dest.wilusa', atNight: true })
    expect(night.ambience?.id).toBe('audio.ambient.wilusa.night')
  })

  it('never borrows another port for a Wilusa place', () => {
    for (const { destination, place } of places) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      if (destination !== 'dest.wilusa') continue
      expect(chosen.ambience?.id?.startsWith('audio.ambient.wilusa.')).toBe(true)
    }
  })

  it('keeps the beds in the same loudness band as the others', () => {
    const beds = Object.values(AUDIO).filter(
      (asset) => asset.kind === 'ambience' && asset.id.startsWith('audio.ambient.wilusa.'),
    )
    expect(beds.length).toBe(4)
    for (const bed of beds) {
      expect(bed.volume).toBeGreaterThanOrEqual(0.2)
      expect(bed.volume).toBeLessThanOrEqual(0.3)
      expect(bed.loop).toBe(true)
      expect(bed.duration).toBeGreaterThanOrEqual(150)
    }
  })
})

describe('the Aleppo beds', () => {
  it('sounds the town with its own room, day and night', () => {
    const day = gameAudioFor({ screen: 'map', destinationId: 'dest.aleppo' })
    expect(day.ambience?.id).toBe('audio.ambient.aleppo.gate')
    const market = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.aleppo',
      placeId: 'act.aleppo.market',
    })
    expect(market.ambience?.id).toBe('audio.ambient.aleppo.market')
    const temple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.aleppo',
      placeId: 'act.aleppo.temple',
    })
    expect(temple.ambience?.id).toBe('audio.ambient.aleppo.temple')
    const night = gameAudioFor({ screen: 'map', destinationId: 'dest.aleppo', atNight: true })
    expect(night.ambience?.id).toBe('audio.ambient.aleppo.night')
  })

  it('never borrows another port for an Aleppo place', () => {
    for (const { destination, place } of places) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      if (destination !== 'dest.aleppo') continue
      expect(chosen.ambience?.id?.startsWith('audio.ambient.aleppo.')).toBe(true)
    }
  })

  it('keeps the beds in the same loudness band as the others', () => {
    const beds = Object.values(AUDIO).filter(
      (asset) => asset.kind === 'ambience' && asset.id.startsWith('audio.ambient.aleppo.'),
    )
    expect(beds.length).toBe(4)
    for (const bed of beds) {
      expect(bed.volume).toBeGreaterThanOrEqual(0.2)
      expect(bed.volume).toBeLessThanOrEqual(0.3)
      expect(bed.loop).toBe(true)
      expect(bed.duration).toBeGreaterThanOrEqual(150)
    }
  })
})

describe('the Tarsus beds', () => {
  it('sounds the town with its own room, day and night', () => {
    const day = gameAudioFor({ screen: 'map', destinationId: 'dest.tarsus' })
    expect(day.ambience?.id).toBe('audio.ambient.tarsus.gate')
    const market = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.tarsus',
      placeId: 'act.tarsus.market',
    })
    expect(market.ambience?.id).toBe('audio.ambient.tarsus.market')
    const temple = gameAudioFor({
      screen: 'map',
      destinationId: 'dest.tarsus',
      placeId: 'act.tarsus.temple',
    })
    expect(temple.ambience?.id).toBe('audio.ambient.tarsus.temple')
    const night = gameAudioFor({ screen: 'map', destinationId: 'dest.tarsus', atNight: true })
    expect(night.ambience?.id).toBe('audio.ambient.tarsus.night')
  })

  it('never borrows another port for a Tarsus place', () => {
    for (const { destination, place } of places) {
      const chosen = gameAudioFor({ screen: 'map', destinationId: destination, placeId: place })
      if (destination !== 'dest.tarsus') continue
      expect(chosen.ambience?.id?.startsWith('audio.ambient.tarsus.')).toBe(true)
    }
  })

  it('keeps the beds in the same loudness band as the others', () => {
    const beds = Object.values(AUDIO).filter(
      (asset) => asset.kind === 'ambience' && asset.id.startsWith('audio.ambient.tarsus.'),
    )
    expect(beds.length).toBe(4)
    for (const bed of beds) {
      expect(bed.volume).toBeGreaterThanOrEqual(0.2)
      expect(bed.volume).toBeLessThanOrEqual(0.3)
      expect(bed.loop).toBe(true)
      expect(bed.duration).toBeGreaterThanOrEqual(150)
    }
  })
})
