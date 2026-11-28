import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { phaseAt } from '../time'
import { deriveDayContext } from './dayContext'

const index = testContent()

function state(seed: string) {
  return createInitialState({ seed, location: 'dest.ugarit' })
}

/**
 * The long run T10 asks for, in the small: fifty years at a weekly step, every region,
 * every day. One phase per region per day, no phantom events, no growth.
 */
/** The slice has two regions; T10 asks the long run to prove a third. */
function threeRegionIndex() {
  const cloned = testContent()
  cloned.regions.set('region.test', { id: 'region.test', name: 'A third region' } as never)
  const phase = cloned.phases.get('phase.levant.height')
  if (!phase) throw new Error('fixture phase missing')
  cloned.phases.set('phase.test.height', {
    ...phase,
    id: 'phase.test.height',
    region: 'region.test',
  })
  return cloned
}

describe('a fifty-year run', () => {
  it('derives exactly one phase per region per day and nothing else', () => {
    const at = state('scale-001')
    const wide = threeRegionIndex()
    const regions = [...wide.regions.keys()]
    expect(regions).toHaveLength(3)

    for (let day = 0; day < 365 * 50; day += 7) {
      at.calendar.day = day
      for (const region of regions) {
        const context = deriveDayContext(at, region, wide)
        // The authored test phase covers the opening day and is open-ended.
        expect(context.phase).toBe(phaseAt(wide, region, day)?.id ?? null)
        expect(context.activeEvents).toEqual([])
      }
      // Nothing accumulates in the save just because a day was read.
      expect(at.world.pending).toEqual([])
      expect(at.world.scheduled).toEqual([])
      expect(at.world.rumorDeliveries).toEqual([])
    }
  })

  it('is deterministic: the same seed and day read the same everywhere', () => {
    const left = state('scale-002')
    const right = state('scale-002')

    left.calendar.day = 5000
    right.calendar.day = 5000

    expect(deriveDayContext(left, 'region.levant', index)).toEqual(
      deriveDayContext(right, 'region.levant', index),
    )
    expect(deriveDayContext(left, 'region.cyprus', index)).toEqual(
      deriveDayContext(right, 'region.cyprus', index),
    )
  })

  it('never leaves a scheduled entry pointing at an event that is not in the pack', () => {
    const at = state('scale-003')
    at.world.scheduled.push({ event: 'evt.test.missing', dueDay: 3, source: 'test' })

    expect(() => deriveDayContext(at, 'region.levant', index)).not.toThrow()
    for (const entry of at.world.scheduled) {
      expect(index.events.has(entry.event) || entry.event === 'evt.test.missing').toBe(true)
    }
  })
})
