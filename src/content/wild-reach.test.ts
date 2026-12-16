import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../engine/content'
import { runEffects } from '../engine/dsl'
import { reduce } from '../engine/kernel'
import { RngCursor } from '../engine/rng'
import { createInitialState } from '../engine/state'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function open(place: string, seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return runEffects(state, [{ wild: { place } }], createDslContent(index), new RngCursor(state.rng))
    .state
}

describe('crimes offered at a place', () => {
  it('never offers a crime the engine refuses as the wrong place', () => {
    const owner = new Map<string, string>()
    for (const destination of index.destinations.values()) {
      for (const place of destination.places) owner.set(place.id, destination.id)
    }
    const problems: string[] = []
    for (const crime of index.crimes.values()) {
      for (const place of crime.places ?? []) {
        const destination = owner.get(place)
        if (!destination) {
          problems.push(`${crime.id}: place ${place} belongs to no destination`)
          continue
        }
        const state = createInitialState({ seed: 'crime-place-reach', location: destination })
        state.narrative.pending = null
        const result = reduce(state, { type: 'crime', entry: crime.id }, index)
        const reason = result.rejected?.reason ?? ''
        if (reason.includes('not the place')) problems.push(`${crime.id} at ${place}: ${reason}`)
      }
    }

    expect(problems).toEqual([])
  })
})

describe('authored wild places in a run', () => {
  it('opens the forest through the wild effect and forces no conflict', () => {
    const state = open('wild.forest', 'wild-reach-1')

    expect(state.narrative.wild).toMatchObject({ place: 'wild.forest' })
    expect(state.narrative.wild?.taken).toBe(0)
    expect(state.narrative.conflict).toBeNull()
  })

  it('feeds through forage and sells through hunt, deterministically', () => {
    const opened = open('wild.forest', 'wild-reach-2')
    const beforeFood = opened.player.food
    const foraged = reduce(opened, { type: 'wildAction', action: 'forage' }, index)

    expect(foraged.rejected).toBeUndefined()
    expect(foraged.state.player.food).toBeGreaterThan(beforeFood)
    expect(foraged.state.narrative.conflict).toBeNull()

    // A place gives one day's gather: the forest's hunt belongs to the next day.
    const tomorrow = {
      ...foraged.state,
      calendar: { ...foraged.state.calendar, day: foraged.state.calendar.day + 1 },
    }
    const sold = reduce(tomorrow, { type: 'wildAction', action: 'hunt' }, index)

    expect(sold.rejected).toBeUndefined()
    expect(sold.state.player.money).toBeGreaterThan(foraged.state.player.money)

    const again = open('wild.forest', 'wild-reach-2')
    const againForaged = reduce(again, { type: 'wildAction', action: 'forage' }, index)

    expect(JSON.stringify(againForaged.state)).toBe(JSON.stringify(foraged.state))
  })

  it('gives one gather a day, and says so on the second press', () => {
    const opened = open('wild.forest', 'wild-reach-day')
    const first = reduce(opened, { type: 'wildAction', action: 'forage' }, index)
    expect(first.rejected).toBeUndefined()

    const again = reduce(first.state, { type: 'wildAction', action: 'forage' }, index)
    expect(again.rejected?.reason).toBe(
      'You have taken what this place gives today. Come back when the light changes.',
    )
    expect(again.state.player.food).toBe(first.state.player.food)

    first.state.calendar.day += 1
    const tomorrow = reduce(first.state, { type: 'wildAction', action: 'forage' }, index)
    expect(tomorrow.rejected).toBeUndefined()
  })

  it('gives a cave its knowledge once, and steps back out', () => {
    const opened = open('wild.cave', 'wild-reach-3')
    const before = opened.player.money
    const mined = reduce(opened, { type: 'wildAction', action: 'mine' }, index)

    expect(mined.rejected).toBeUndefined()
    expect(mined.state.player.money).toBeGreaterThan(before)
    expect(mined.state.knowledge.journalEntries).toContain('journal.slice.aim-letters')

    const left = reduce(mined.state, { type: 'leaveWild' }, index)

    expect(left.rejected).toBeUndefined()
    expect(left.state.narrative.wild).toBeNull()
  })
})

describe('wild places with a producer', () => {
  it('gives every authored wild place an event that enters it', () => {
    const missing = [...index.wilds.keys()].filter(
      (id) =>
        ![...index.events.values()].some((event) =>
          event.effects.some(
            (effect) => (effect as { wild?: { place?: string } }).wild?.place === id,
          ),
        ),
    )
    expect(missing).toEqual([])
  })
})

describe('wild loot and the tomb copy (E5)', () => {
  it('pays generic cloth from the tomb and ruin, not Sibtu’s own bundle', () => {
    expect(index.wilds.get('wild.tomb')?.goods).toBe('good.textile')
    expect(index.wilds.get('wild.ruin')?.goods).toBe('good.textile')
    for (const wild of index.wilds.values()) {
      expect(wild.goods, wild.id).not.toBe('good.sibtu-cloth')
    }
    for (const id of ['wild.canyon', 'wild.cave', 'wild.forest', 'wild.mountain']) {
      expect(index.wilds.get(id)?.goods, id).toBeUndefined()
    }
  })

  it('calls the robbed tomb’s silver pieces, and no wild place says coins', () => {
    const tomb = index.wilds.get('wild.tomb')
    const robbed = tomb?.variants.find((variant) => variant.id === 'variant.wild.tomb.robbed')
    expect(robbed?.text).toContain('loose pieces of silver')
    for (const wild of index.wilds.values()) {
      for (const variant of wild.variants) {
        expect(variant.text, variant.id).not.toMatch(/\bcoins?\b/i)
      }
    }
  })
})

describe('a wild place on a town’s ground', () => {
  it('walks into the bench tomb from the Cypriot harbor and gathers there', () => {
    const state = createInitialState({ seed: 'tomb-harbor', location: 'dest.cyprus' })
    state.narrative.pending = null

    const entered = reduce(state, { type: 'enterWild', place: 'wild.tomb' }, index)

    expect(entered.rejected).toBeUndefined()
    expect(entered.state.narrative.wild).toMatchObject({ place: 'wild.tomb' })
    expect(entered.state.knowledge.knownDestinations).toContain('wild.tomb')
    expect(entered.events.some((entry) => entry.event.type === 'WildEntered')).toBe(true)

    const gathered = reduce(entered.state, { type: 'wildAction', action: 'mine' }, index)
    expect(gathered.rejected).toBeUndefined()
    const event = gathered.events.find((entry) => entry.event.type === 'WildGathered')?.event
    expect(event).toMatchObject({ place: 'wild.tomb', action: 'mine' })
    expect((event as { silver?: number }).silver ?? 0).toBeGreaterThan(0)

    const left = reduce(gathered.state, { type: 'leaveWild' }, index)
    expect(left.state.narrative.wild).toBeNull()
    expect(left.state.player.location).toBe('dest.cyprus')
  })

  it('refuses the tomb from another town, and refuses a second place at once', () => {
    const elsewhere = createInitialState({ seed: 'tomb-elsewhere', location: 'dest.ugarit' })
    elsewhere.narrative.pending = null
    expect(
      reduce(elsewhere, { type: 'enterWild', place: 'wild.tomb' }, index).rejected?.reason,
    ).toBe('That place is not here.')

    const atCyprus = createInitialState({ seed: 'tomb-twice', location: 'dest.cyprus' })
    atCyprus.narrative.pending = null
    const once = reduce(atCyprus, { type: 'enterWild', place: 'wild.tomb' }, index)
    expect(
      reduce(once.state, { type: 'enterWild', place: 'wild.tomb' }, index).rejected?.reason,
    ).toBe('You are already out in the wild.')
  })
})
