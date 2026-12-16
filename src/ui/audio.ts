/**
 * Exploratory audio catalog.
 *
 * Content and screens name `audio.*` IDs; this table resolves them to files. The
 * licensing ledger is `assets/audio/manifest.json`, which is also the source of this
 * catalog, so a shipped file cannot lose its provenance by being copied into code.
 *
 * The slice uses field recordings for place and weather, and original procedural music
 * and effects. Nothing here claims to reproduce a surviving Bronze Age melody.
 */

import manifest from '../../assets/audio/manifest.json'

export type AudioKind = 'ambience' | 'music' | 'sfx'
export type AudioLicense = 'public-domain' | 'cc0' | 'mixed'

export interface AudioSource {
  name: string
  url: string | null
  author: string
  license: AudioLicense
  modification: string
}

export interface AudioAsset {
  id: string
  kind: AudioKind
  file: string
  src: string
  title: string
  loop: boolean
  duration: number
  volume: number
  environment: string | null
  layers: string[]
  source: string
  sources: AudioSource[]
  license: AudioLicense
  use: string
  reviewStatus: string
  note: string
}

interface Manifest {
  assets: Omit<AudioAsset, 'src'>[]
}

const manifestAssets = (manifest as Manifest).assets
const base = import.meta.env.BASE_URL

/** Public files are served under `public/audio/`; the manifest names the file only. */
function sourcePath(file: string): string {
  return `${base}audio/${file}`
}

export const AUDIO: Record<string, AudioAsset> = Object.fromEntries(
  manifestAssets.map((asset) => [asset.id, { ...asset, src: sourcePath(asset.file) }]),
)

export function audioAsset(id: string | null | undefined): AudioAsset | null {
  if (!id) return null
  return AUDIO[id] ?? null
}

/** Which ambient bed belongs to each authored place. */
const PLACE_AMBIENCE: Record<string, string> = {
  'act.ugarit.market': 'audio.ambient.ugarit.market',
  'act.ugarit.harbour': 'audio.ambient.ugarit.harbour',
  'act.ugarit.palace-gate': 'audio.ambient.ugarit.market',
  'act.ugarit.temple': 'audio.ambient.ugarit.temple',
  'act.ugarit.workshops': 'audio.ambient.ugarit.workshops',
  'act.cyprus.market': 'audio.ambient.cyprus.yard',
  'act.cyprus.harbour': 'audio.ambient.cyprus.yard',
  'act.cyprus.smithy': 'audio.ambient.cyprus.smithy',
  'act.cyprus.inn': 'audio.ambient.cyprus.inn',
  'act.carchemish.gate': 'audio.ambient.carchemish.gate',
  'act.carchemish.landing': 'audio.ambient.carchemish.gate',
  'act.carchemish.market': 'audio.ambient.carchemish.market',
  'act.carchemish.citadel': 'audio.ambient.carchemish.gate',
  'act.carchemish.temple': 'audio.ambient.carchemish.temple',
  'act.tarsus.gate': 'audio.ambient.tarsus.gate',
  'act.tarsus.market': 'audio.ambient.tarsus.market',
  'act.tarsus.temple': 'audio.ambient.tarsus.temple',
  'act.tarsus.harbour': 'audio.ambient.tarsus.gate',
  'act.tarsus.caravan-yard': 'audio.ambient.tarsus.market',
  'act.miletus.landing': 'audio.ambient.miletus.gate',
  'act.miletus.market': 'audio.ambient.miletus.market',
  'act.miletus.shrine': 'audio.ambient.miletus.temple',
  'act.miletus.workshop': 'audio.ambient.miletus.market',
  'act.miletus.court': 'audio.ambient.miletus.gate',
  'act.wilusa.gate': 'audio.ambient.wilusa.gate',
  'act.wilusa.market': 'audio.ambient.wilusa.market',
  'act.wilusa.shrine': 'audio.ambient.wilusa.temple',
  'act.wilusa.citadel': 'audio.ambient.wilusa.gate',
  'act.wilusa.landing': 'audio.ambient.wilusa.gate',
  'act.aleppo.gate': 'audio.ambient.aleppo.gate',
  'act.aleppo.caravan-yard': 'audio.ambient.aleppo.gate',
  'act.aleppo.market': 'audio.ambient.aleppo.market',
  'act.aleppo.citadel': 'audio.ambient.aleppo.gate',
  'act.aleppo.temple': 'audio.ambient.aleppo.temple',
}

/** The bed a port uses when no finer place sound applies. */
const DESTINATION_AMBIENCE: Record<string, string> = {
  'dest.ugarit': 'audio.ambient.ugarit.harbour',
  'dest.cyprus': 'audio.ambient.cyprus.yard',
  'dest.carchemish': 'audio.ambient.carchemish.gate',
  'dest.tarsus': 'audio.ambient.tarsus.gate',
  'dest.miletus': 'audio.ambient.miletus.gate',
  'dest.wilusa': 'audio.ambient.wilusa.gate',
  'dest.aleppo': 'audio.ambient.aleppo.gate',
}

const NIGHT_AMBIENCE: Record<string, string> = {
  'dest.ugarit': 'audio.ambient.ugarit.night',
  'dest.cyprus': 'audio.ambient.cyprus.night',
  'dest.carchemish': 'audio.ambient.carchemish.night',
  'dest.tarsus': 'audio.ambient.tarsus.night',
  'dest.miletus': 'audio.ambient.miletus.night',
  'dest.wilusa': 'audio.ambient.wilusa.night',
  'dest.aleppo': 'audio.ambient.aleppo.night',
}

const PREGAME_SCREENS = new Set(['title', 'new', 'prologue', 'world', 'credits'])

/**
 * Which named piece belongs to each place, which to each city, and which to each arc.
 *
 * This table is the whole routing. A place that is not here plays its city's piece, and a
 * city that is not here plays nothing, so a new place is always a deliberate entry rather
 * than a guess; `audio.routing.test.ts` walks the content index and fails on either gap.
 *
 * The matching is by what the place is for, not by what sounds nice: a market haggles, a
 * temple answers a call, a smithy or a ropewalk works, an archive writes a name down, a
 * harbour or a ford is the road, and a house or a quarter is the hearth.
 */
const PLACE_MUSIC: Record<string, string> = {
  // Byblos: a cedar port with a debt in it.
  'act.byblos.harbour': 'audio.music.road',
  'act.byblos.market': 'audio.music.market',
  'act.byblos.temple': 'audio.music.temple',
  'act.byblos.quarter': 'audio.music.hearth',

  // Carchemish: the river gate, the register and the crossing toll.
  'act.carchemish.gate': 'audio.music.road',
  'act.carchemish.landing': 'audio.music.road',
  'act.carchemish.market': 'audio.music.market',
  'act.carchemish.citadel': 'audio.music.register',
  'act.carchemish.temple': 'audio.music.temple',

  // Tarsus: a gate that counts, a plain market, a temple and a weighing yard.
  'act.tarsus.gate': 'audio.music.road',
  'act.tarsus.market': 'audio.music.market',
  'act.tarsus.temple': 'audio.music.temple',
  'act.tarsus.harbour': 'audio.music.road',
  'act.tarsus.caravan-yard': 'audio.music.register',

  // Cyprus: copper, the smithy and the inn.
  'act.cyprus.market': 'audio.music.market',
  'act.cyprus.harbour': 'audio.music.road',
  'act.cyprus.smithy': 'audio.music.smithy',
  'act.cyprus.inn': 'audio.music.hearth',

  // Emar: the river crossing and the elders' court.
  'act.emar.gate': 'audio.music.road',
  'act.emar.market': 'audio.music.market',
  'act.emar.landing': 'audio.music.road',
  'act.emar.temple': 'audio.music.temple',
  'act.emar.elders-court': 'audio.music.register',

  // Hattusa: the Hittite court, its archive and its temple.
  'act.hattusa.palace': 'audio.music.register',
  'act.hattusa.market': 'audio.music.market',
  'act.hattusa.archive': 'audio.music.register',
  'act.hattusa.temple': 'audio.music.temple',

  // Kadesh: the ford, the oath and the barracks.
  'act.kadesh.gate': 'audio.music.road',
  'act.kadesh.market': 'audio.music.market',
  'act.kadesh.ford': 'audio.music.road',
  'act.kadesh.barracks': 'audio.music.smithy',

  // Knossos: a town around a ruin.
  'act.knossos.palace': 'audio.music.hearth',
  'act.knossos.market': 'audio.music.market',
  'act.knossos.workshop': 'audio.music.smithy',
  'act.knossos.shrine': 'audio.music.temple',

  // Mycenae: the gate, the houses and the graves.
  'act.mycena.gate': 'audio.music.road',
  'act.mycena.house': 'audio.music.hearth',
  'act.mycena.market': 'audio.music.market',
  'act.mycena.grave': 'audio.music.temple',
  'act.mycena.workshop': 'audio.music.smithy',

  // Pylos: the palace archive and the harbour.
  'act.pylos.palace': 'audio.music.register',
  'act.pylos.harbour': 'audio.music.road',
  'act.pylos.archive': 'audio.music.register',
  'act.pylos.temple': 'audio.music.temple',

  // Rhodes: a harbour, a market and a ropewalk.
  'act.rhodes.harbour': 'audio.music.road',
  'act.rhodes.market': 'audio.music.market',
  'act.rhodes.shrine': 'audio.music.temple',
  'act.rhodes.ropewalk': 'audio.music.smithy',

  // Ugarit: the market, the gate, the archive and the high city.
  'act.ugarit.market': 'audio.music.market',
  'act.ugarit.harbour': 'audio.music.road',
  'act.ugarit.palace-gate': 'audio.music.register',
  'act.ugarit.temple': 'audio.music.temple',
  'act.ugarit.workshops': 'audio.music.smithy',
  'act.ugarit.archive': 'audio.music.register',
  'act.ugarit.high-city': 'audio.music.hearth',

  // Miletus: the Lion Harbour, the court's list and the shrine on the hill.
  'act.miletus.landing': 'audio.music.road',
  'act.miletus.market': 'audio.music.market',
  'act.miletus.shrine': 'audio.music.temple',
  'act.miletus.workshop': 'audio.music.smithy',
  'act.miletus.court': 'audio.music.register',

  // Wilusa: the west gate, the wool market, the shrine and the citadel.
  'act.wilusa.gate': 'audio.music.road',
  'act.wilusa.market': 'audio.music.market',
  'act.wilusa.shrine': 'audio.music.temple',
  'act.wilusa.citadel': 'audio.music.register',
  'act.wilusa.landing': 'audio.music.road',

  // Aleppo: the gate, the caravan yard, the market, the citadel and the temple.
  'act.aleppo.gate': 'audio.music.road',
  'act.aleppo.caravan-yard': 'audio.music.register',
  'act.aleppo.market': 'audio.music.market',
  'act.aleppo.citadel': 'audio.music.register',
  'act.aleppo.temple': 'audio.music.temple',
}

/** The piece a whole city carries on the map or at no named place. */
const DESTINATION_MUSIC: Record<string, string> = {
  'dest.byblos': 'audio.music.market',
  'dest.carchemish': 'audio.music.register',
  'dest.tarsus': 'audio.music.register',
  'dest.cyprus': 'audio.music.market',
  'dest.emar': 'audio.music.temple',
  'dest.hattusa': 'audio.music.register',
  'dest.kadesh': 'audio.music.road',
  'dest.knossos': 'audio.music.hearth',
  'dest.mycena': 'audio.music.hearth',
  'dest.pylos': 'audio.music.register',
  'dest.rhodes': 'audio.music.market',
  'dest.ugarit': 'audio.music.title',
  'dest.miletus': 'audio.music.market',
  'dest.wilusa': 'audio.music.road',
  'dest.aleppo': 'audio.music.register',
}

/**
 * The arc moments that deserve their own cue. The register is the name in the clay, a
 * household is the loom and the lamp, a copper share is the yard, a vow at the ford is the
 * road, and a count at the temple is the hymn. No arc plays a piece its name does not fit.
 */
const ARC_MUSIC: Record<string, string> = {
  'arc.amnit.ledger': 'audio.music.hearth',
  'arc.byblos.cedar-debt': 'audio.music.market',
  'arc.carchemish.ferry-count': 'audio.music.register',
  'arc.carchemish.register': 'audio.music.register',
  'arc.cyprus.kinyras-share': 'audio.music.smithy',
  'arc.emar.temple-count': 'audio.music.temple',
  'arc.kadesh.oath': 'audio.music.road',
  'arc.ugarit.belet-votive': 'audio.music.temple',
  'arc.ugarit.hannu-gate': 'audio.music.register',
  'arc.ugarit.sibtu-house': 'audio.music.hearth',
  'arc.miletus.spring': 'audio.music.temple',
  'arc.wilusa.oath': 'audio.music.road',
}

/** The road has its own cue: water's falling fifth under the traveler's walk. */
export const ROAD_MUSIC = 'audio.music.road'
/** After dark, everywhere: no drum, no close. */
export const NIGHT_MUSIC = 'audio.music.night'
/** A run that has not started: the main theme states the traveler's cell in full. */
export const TITLE_MUSIC = 'audio.music.title'

/** The three tables, exported so a check can enumerate them against the content. */
export const MUSIC_ROUTING = { place: PLACE_MUSIC, destination: DESTINATION_MUSIC, arc: ARC_MUSIC }

export interface GameAudioInput {
  screen: string
  destinationId?: string | null | undefined
  placeId?: string | null | undefined
  /** The arc whose moment is on screen or live in this city, if one is. */
  arcId?: string | null | undefined
  /** A scene opened by a night encounter is still after dark. */
  atNight?: boolean | undefined
  /** Between one coast and the next: the sea bed belongs to the crossing, not the port. */
  travelling?: boolean | undefined
}

export interface GameAudio {
  ambience: AudioAsset | null
  music: AudioAsset | null
}

function firstAudio(...ids: (string | null | undefined)[]): AudioAsset | null {
  for (const id of ids) {
    const asset = audioAsset(id)
    if (asset) return asset
  }
  return null
}

/**
 * The arc that owns the current moment, if any: the arc whose beat is the open scene, or else
 * the arc that advanced most recently and belongs to someone in this city. Reading it here
 * keeps the player component free of the rule.
 */
export function liveArcFor(
  state: {
    player: { location: string }
    narrative: {
      pending: { dialogue: string } | null
      arcStates: Record<
        string,
        {
          arc: string
          owner: string
          current: string
          lastAdvanced: number
          stranded: boolean
          visibility?: string
        }
      >
    }
  },
  index: {
    arcs: Map<string, { id: string; beats: { id: string; scene: string }[] }>
    characters: Map<string, { home?: string | undefined }>
  },
): string | null {
  const dialogue = state.narrative.pending?.dialogue ?? null
  let best: { arc: string; day: number } | null = null
  for (const runtime of Object.values(state.narrative.arcStates)) {
    const arc = index.arcs.get(runtime.arc)
    if (!arc) continue
    const beat = arc.beats.find((entry) => entry.id === runtime.current)
    if (dialogue && beat?.scene === dialogue) return arc.id
    if (runtime.stranded) continue
    const home = index.characters.get(runtime.owner)?.home
    if (home && home !== state.player.location) continue
    if (!best || runtime.lastAdvanced > best.day) best = { arc: arc.id, day: runtime.lastAdvanced }
  }
  return best?.arc ?? null
}

/**
 * Pick the looping beds and the piece for the current screen.
 *
 * Order, and why: pregame screens are the title; the road outranks everything on it; night
 * outranks the place, because after dark every room sounds like night; an arc moment outranks
 * the place it happens in, because the thread is the more specific event; then the place, then
 * the city. Nothing here is random.
 */
export function gameAudioFor(input: GameAudioInput): GameAudio {
  const destination = input.destinationId ?? null
  const placeAmbience = input.placeId ? PLACE_AMBIENCE[input.placeId] : undefined
  const destinationAmbience = destination ? DESTINATION_AMBIENCE[destination] : undefined
  const nightAmbience = destination ? NIGHT_AMBIENCE[destination] : undefined
  const placeMusic = input.placeId ? PLACE_MUSIC[input.placeId] : undefined
  const destinationMusic = destination ? DESTINATION_MUSIC[destination] : undefined
  const arcMusic = input.arcId ? ARC_MUSIC[input.arcId] : undefined

  let ambience: string | null | undefined
  if (PREGAME_SCREENS.has(input.screen)) {
    ambience = 'audio.ambient.sea'
  } else if (input.travelling) {
    ambience = 'audio.ambient.sea'
  } else if (input.atNight) {
    ambience = nightAmbience ?? destinationAmbience ?? 'audio.ambient.sea'
  } else if (input.placeId) {
    ambience = placeAmbience ?? destinationAmbience
  } else {
    ambience = destinationAmbience ?? placeAmbience
  }

  let music: string | null | undefined
  if (PREGAME_SCREENS.has(input.screen)) music = TITLE_MUSIC
  else if (input.travelling) music = ROAD_MUSIC
  else if (input.atNight) music = NIGHT_MUSIC
  else music = arcMusic ?? placeMusic ?? destinationMusic

  return {
    ambience: firstAudio(ambience),
    music: firstAudio(music),
  }
}

/** A handful of actions have a diegetic one-shot; everything else is silent. */
export function sfxForCommand(type: string): AudioAsset | null {
  if (type === 'buy' || type === 'sell') return audioAsset('audio.sfx.balance')
  if (type === 'travel') return audioAsset('audio.sfx.oar')
  return null
}

/** The smithy's first ambience is accompanied by one hammer, not a looped clang. */
export function entrySfxFor(asset: AudioAsset | null): AudioAsset | null {
  if (asset?.id === 'audio.ambient.cyprus.smithy') return audioAsset('audio.sfx.hammer')
  return null
}
