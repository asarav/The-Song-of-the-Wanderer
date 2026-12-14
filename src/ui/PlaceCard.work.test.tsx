/**
 * A broke traveller inland must be able to earn a meal where they stand.
 *
 * G33 in the 2026-12-13 pass: a run reached Kadesh with no purse, no water and one
 * health, and every way onward read "Fare short". The engine has always hired a day's
 * work at a market or a workshop, but the place card offered the button on a harbour
 * only, so an inland market showed no way to earn. These cases read the produced markup.
 */

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'

import { PlaceCard } from './PlaceCard'

function cardAt(destination: string, kind: string): string {
  const store = useGameStore.getState()
  store.start({ seed: 'place-card-work' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the store did not start a run')
  const places = useGameStore.getState().index.destinations.get(destination)?.places ?? []
  const place = places.find((entry) => entry.kind === kind)
  if (!place) throw new Error(`${destination} has no ${kind}`)
  useGameStore.setState({
    state: {
      ...state,
      player: { ...state.player, location: destination },
      knowledge: {
        ...state.knowledge,
        knownDestinations: state.knowledge.knownDestinations.includes(destination)
          ? state.knowledge.knownDestinations
          : [...state.knowledge.knownDestinations, destination],
      },
    },
    placeId: place.id,
    screen: 'map',
  })
  // Server rendering reads the store's initial snapshot, so the staged state has to be
  // copied onto it or every card renders as nothing.
  Object.assign(useGameStore.getInitialState(), useGameStore.getState())
  return renderToStaticMarkup(<PlaceCard onTrade={() => {}} onRoad={() => {}} onClose={() => {}} />)
}

describe('a place card where a day of work is legal', () => {
  it('offers work at the Kadesh market, not only at a harbour', () => {
    const html = cardAt('dest.kadesh', 'market')
    expect(html).toContain('Work a day here')
  })

  it('keeps the quay wording on a harbour', () => {
    const html = cardAt('dest.ugarit', 'harbour')
    expect(html).toContain('Work a day on the quay')
  })

  it('offers no work at a place the engine will refuse', () => {
    const html = cardAt('dest.kadesh', 'quarter')
    expect(html).not.toContain('Work a day')
  })
})
