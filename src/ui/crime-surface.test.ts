/**
 * The crime surface, played through the app's own place/scene read models and store.
 *
 * These tests never call `commitCrime` directly: they take the offer the place or wild
 * scene shows, dispatch the ordinary `crime` command through the store, and read the
 * consequences an ordinary player would. Removing the surface entry stops the offer and
 * fails the test.
 */

import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, type ContentIndex } from '../engine/content'
import { createInitialState, runOver, type GameState } from '../engine/state'
import { deriveDestination, derivePlace, wildCrimeOffers } from '../engine/views'
import { useGameStore } from '../store/gameStore'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

const STEAL = 'crime.ugarit.market-steal'
const ROB = 'crime.levant.road-rob'
const MURDER = 'crime.levant.night-murder'

function seeded(
  busy: boolean,
  difficulty: 'wanderer' | 'perilous' = 'wanderer',
  seed = 'crime-surface-ui',
): GameState {
  const state = createInitialState({ seed, location: 'dest.ugarit', difficulty })
  state.narrative.pending = null
  state.calendar.day = 1200
  state.player.money = 20
  state.player.honor = 50
  state.player.reputation['faction.ugarit.merchants'] = 'trusted'
  state.player.flags['market.busy'] = busy
  state.player.flags['road.watched'] = busy
  state.player.flags['road.empty'] = !busy
  useGameStore.setState({
    state,
    index,
    screen: 'map',
    placeId: null,
    feedback: null,
    readPassages: [],
  })
  return state
}

function state(): GameState {
  const current = useGameStore.getState().state
  if (!current) throw new Error('the store has no state')
  return current
}

function dispatch(command: Parameters<ReturnType<typeof useGameStore.getState>['dispatch']>[0]) {
  useGameStore.getState().dispatch(command)
}

describe('the crime surface', () => {
  it('offers the authored market theft at the port, and unwitnessed it moves only honor', () => {
    const quiet = seeded(false)
    const offers = derivePlace(quiet, 'dest.ugarit', 'act.ugarit.market', index)?.crimes ?? []
    const offer = offers.find((entry) => entry.id === STEAL)
    expect(offer).toBeDefined()
    expect(offer?.requirement).toBe('The market must still stand, before the collapse.')
    expect(offer?.risk).toBe(
      'If the market is busy, the brokers see you; the merchants lose faith and the harbor watch answers.',
    )
    expect(offer?.payoff).toBe('3 shekels.')

    dispatch({ type: 'crime', entry: offer?.id ?? STEAL })
    const after = state()
    expect(after.player.honor).toBe(50 - 6)
    expect(after.player.reputation['faction.ugarit.merchants']).toBe('trusted')
    expect(after.narrative.witness).toBe(null)
    expect(after.narrative.conflict).toBe(null)
    expect(after.player.reputation['faction.hattusa.court']).toBe(undefined)
  })

  it('diverges from the surface when the same theft is witnessed', () => {
    const caught = seeded(true)
    const offer = derivePlace(caught, 'dest.ugarit', 'act.ugarit.market', index)?.crimes.find(
      (entry) => entry.id === STEAL,
    )
    expect(offer).toBeDefined()

    dispatch({ type: 'crime', entry: offer?.id ?? STEAL })
    const after = state()
    expect(after.player.honor).toBe(50 - 6)
    expect(after.player.reputation['faction.ugarit.merchants']).toBe('noted')
    expect(after.narrative.witness?.faction).toBe('faction.ugarit.merchants')
    expect(after.narrative.conflict?.encounter).toBe('conflict.ugarit.guards')
    expect(after.player.reputation['faction.hattusa.court']).toBe('noted')
    expect(after.player.flags['crime.rival-favour:faction.hattusa.court']).toBe(true)
  })

  it('answers a witnessed murder with honor, standing, a guard scene and a sentence', () => {
    const caught = seeded(true)
    caught.player.location = 'dest.ugarit'
    caught.player.reputation['faction.ugarit.palace'] = 'trusted'
    useGameStore.setState({ state: caught })
    const offer = derivePlace(caught, 'dest.ugarit', 'act.ugarit.high-city', index)?.crimes.find(
      (entry) => entry.id === MURDER,
    )
    expect(offer).toBeDefined()

    dispatch({ type: 'crime', entry: offer?.id ?? MURDER })
    const after = state()
    expect(after.player.honor).toBeLessThan(50)
    expect(after.player.reputation['faction.ugarit.palace']).toBe('noted')
    expect(after.narrative.conflict?.encounter).toBe('conflict.ugarit.guards')
    expect(after.player.flags['crime.rival-favour:faction.hattusa.court']).toBe(true)
    const card = useGameStore.getState().crimeResult
    expect(card?.title).toBe('The night in the high city')
    expect(card?.gains).toEqual(['2 shekels'])
    expect(card?.witnessed).toBe(true)
    expect(card?.watchName).toBe('The palace watch')
    expect(card?.witnessLine).toContain('Witnessed')
    expect(card?.standingLine).toContain('noted')
    expect(useGameStore.getState().feedback).toBeNull()
    useGameStore.getState().dismissCrimeResult()
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('offers the rod and murder only where their authored places hold', () => {
    const port = seeded(false)
    expect(
      derivePlace(port, 'dest.ugarit', 'act.ugarit.market', index)?.crimes.map((entry) => entry.id),
    ).toEqual([STEAL])
    expect(
      deriveDestination(port, 'dest.ugarit', index)?.places.find(
        (place) => place.id === 'act.ugarit.temple',
      )?.crimes,
    ).toEqual([])

    port.player.flags['road.watched'] = true
    port.narrative.wild = {
      place: 'wild.forest',
      variant: 'variant.wild.forest.day',
      taken: 0,
    }
    const wild = wildCrimeOffers(port, index).map((entry) => entry.id)
    expect(wild).toContain(ROB)
    expect(wild).toContain(MURDER)
    expect(wild).not.toContain(STEAL)

    const offer = wildCrimeOffers(port, index).find((entry) => entry.id === ROB)
    expect(offer?.payoff).toBe('1 measure of grain.')
    dispatch({ type: 'crime', entry: offer?.id ?? ROB })
    const after = state()
    expect(after.player.honor).toBe(50 - 10)
    expect(after.narrative.conflict?.encounter).toBe('conflict.ugarit.guards')
    expect(after.narrative.witness?.faction).toBe('faction.kadesh.chariots')
  })

  it('ends the run at 0 health on Perilous when the surface turns a theft into a fight', () => {
    const guard = index.conflicts.get('conflict.ugarit.guards')
    expect(guard).toBeDefined()
    if (!guard) return

    let found = false
    let fatal: GameState | null = null
    for (let seed = 1; seed <= 50 && !found; seed += 1) {
      const probe = seeded(true, 'perilous', `crime-surface-fatal-${seed}`)
      probe.player.health = 1
      useGameStore.setState({ state: probe })
      dispatch({ type: 'crime', entry: STEAL })
      if (!state().narrative.conflict) continue

      // The fight is entered and played through the Scene surface, move by move.
      for (let round = 0; round < 30 && state().player.health > 0; round += 1) {
        const scene = state().narrative.conflict
        if (!scene || scene.ended) break
        dispatch({ type: 'conflictMove', move: 'fight' })
      }
      if (state().player.health === 0) {
        found = true
        fatal = state()
      }
    }

    expect(found).toBe(true)
    expect(fatal).not.toBeNull()
    const run = fatal as GameState
    expect(run.player.health).toBe(0)
    expect(runOver(run)).toBe(true)
    expect(run.narrative.conflict?.encounter).toBe('conflict.ugarit.guards')

    dispatch({ type: 'advanceTime', days: 1 })
    expect(useGameStore.getState().feedback).toBe('The run is over.')
    expect(state().player.health).toBe(0)
    expect(state().player.honor).toBe(run.player.honor)
  })

  it('still gives a Wanderer a way back from 0 health through the scene surface', () => {
    const gentle = seeded(true)
    gentle.player.health = 0
    useGameStore.setState({ state: gentle })
    expect(runOver(gentle)).toBe(false)
  })
})
