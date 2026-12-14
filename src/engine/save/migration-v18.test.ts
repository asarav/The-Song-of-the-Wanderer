import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { migrateOnce } from './migrations'

describe('v17 → v18 survival', () => {
  it('folds the reserve into Health and opens the two day-counts', () => {
    const state = createInitialState({ seed: 'migrate-v18', location: 'dest.ugarit', day: 12 })
    const raw = {
      saveVersion: 17,
      state: JSON.parse(JSON.stringify(state)) as Record<string, unknown> & {
        player: Record<string, unknown>
      },
    }
    delete raw.state.player.health
    delete raw.state.player.food
    delete raw.state.player.water
    raw.state.player.stamina = 3

    const migrated = migrateOnce(raw, 17)
    expect(migrated?.saveVersion).toBe(18)

    const player = (migrated?.state as { player: Record<string, unknown> }).player
    expect(player.health).toBe(3)
    expect(player.food).toBe(5)
    expect(player.water).toBe(5)
    expect(player).not.toHaveProperty('stamina')
  })

  it('keeps a journey leg plan and an existing leg index', () => {
    const state = createInitialState({ seed: 'migrate-v18-road', location: 'dest.ugarit', day: 3 })
    const raw = {
      saveVersion: 17,
      state: JSON.parse(JSON.stringify(state)) as Record<string, unknown> & {
        narrative: { journey: Record<string, unknown> | null }
      },
    }
    raw.state.narrative.journey = {
      route: 'route.ugarit-cyprus',
      mode: 'mode.coastal',
      origin: 'dest.ugarit',
      destination: 'dest.cyprus',
      departedAt: 1,
      arrivesAt: 6,
      slots: [],
      nextSlot: 0,
      legs: [
        {
          id: 'leg.levant-coast',
          name: 'The Levantine coast',
          endsAt: 2,
          supplies: { food: 1, water: 1 },
        },
      ],
      leg: 0,
    }

    const migrated = migrateOnce(raw, 17)
    expect(migrated?.saveVersion).toBe(18)
    const journey = (
      migrated?.state as {
        narrative: { journey: { legs: unknown[]; leg: number } }
      }
    ).narrative.journey
    expect(journey.leg).toBe(0)
    expect(journey.legs).toHaveLength(1)
  })
})
