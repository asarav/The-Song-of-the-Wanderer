import { describe, expect, it } from 'vitest'

import type {
  AstronomyLike,
  EraLike,
  ObservanceLike,
  PhaseLike,
  SeasonLike,
  TimelineSource,
} from './timeline'
import {
  activeObservancesAt,
  astronomicalAt,
  eraAt,
  phaseAt,
  seasonAt,
  validateTimeline,
} from './timeline'
import { dayToDate, tryParseDate } from './calendar'

function dateToDay(value: string): number {
  const day = tryParseDate(value)
  if (day === null) throw new Error(`unreadable date ${value}`)
  return day
}

function map<T extends { id: string }>(items: T[]): ReadonlyMap<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

function source(parts: {
  eras?: EraLike[]
  phases?: PhaseLike[]
  seasons?: SeasonLike[]
  observances?: ObservanceLike[]
  astronomy?: AstronomyLike[]
}): TimelineSource {
  return {
    eras: map(parts.eras ?? []),
    phases: map(parts.phases ?? []),
    seasons: map(parts.seasons ?? []),
    observances: map(parts.observances ?? []),
    astronomy: map(parts.astronomy ?? []),
  }
}

const era: EraLike = { id: 'era.test', from: '1230-01-01', to: '1200-01-01' }
const phase: PhaseLike = { id: 'phase.test', region: 'region.test', from: '1230-01-01' }
const seasons: SeasonLike[] = [
  { id: 'season.one', calendar: 'cal.test', fromDay: 0, toDay: 181 },
  { id: 'season.two', calendar: 'cal.test', fromDay: 182, toDay: 364 },
]

describe('eraAt', () => {
  it('includes both ends of the authored range and nothing outside it', () => {
    const index = source({ eras: [era] })
    const from = dateToDay('1230-01-01')
    const to = dateToDay('1200-01-01')

    expect(eraAt(index, from)?.id).toBe('era.test')
    expect(eraAt(index, to)?.id).toBe('era.test')
    expect(eraAt(index, from - 1)).toBeNull()
    expect(eraAt(index, to + 1)).toBeNull()
  })

  it('leaves an open-ended era open', () => {
    const index = source({ eras: [{ id: 'era.open', from: '1230-01-01' }] })
    expect(eraAt(index, dateToDay('1000-01-01'))?.id).toBe('era.open')
  })
})

describe('phaseAt', () => {
  it('is a function of the day and the region, never of the save', () => {
    const index = source({
      phases: [phase, { id: 'phase.other', region: 'region.other', from: '1230-01-01' }],
    })

    expect(phaseAt(index, 'region.test', 0)?.id).toBe('phase.test')
    expect(phaseAt(index, 'region.other', 0)?.id).toBe('phase.other')
    expect(phaseAt(index, 'region.absent', 0)).toBeNull()
  })
})

describe('seasonAt', () => {
  it('reads the day-of-year band, both ends included', () => {
    const index = source({ seasons })

    expect(seasonAt(index, 0)?.id).toBe('season.one')
    expect(seasonAt(index, 181)?.id).toBe('season.one')
    expect(seasonAt(index, 182)?.id).toBe('season.two')
    expect(seasonAt(index, 364)?.id).toBe('season.two')
  })

  it('selects by calendar when one is named', () => {
    const index = source({
      seasons: [...seasons, { id: 'season.other', calendar: 'cal.other', fromDay: 0, toDay: 364 }],
    })

    expect(seasonAt(index, 10)?.id).toBe('season.one')
    expect(seasonAt(index, 10, 'cal.other')?.id).toBe('season.other')
    expect(seasonAt(index, 10, 'cal.absent')).toBeNull()
  })
})

describe('activeObservancesAt', () => {
  const observance: ObservanceLike = {
    id: 'obs.test',
    month: 2,
    dayOfMonth: 3,
    days: 2,
    regions: ['region.test'],
  }

  it('covers every day of a multi-day observance', () => {
    const index = source({ observances: [observance] })
    const start = dateToDay('1230-02-03')

    expect(activeObservancesAt(index, start, { region: 'region.test' }).map((o) => o.id)).toEqual([
      'obs.test',
    ])
    expect(
      activeObservancesAt(index, start + 1, { region: 'region.test' }).map((o) => o.id),
    ).toEqual(['obs.test'])
    expect(activeObservancesAt(index, start + 2, { region: 'region.test' })).toEqual([])
  })

  it('is local: another region sees its own calendar', () => {
    const index = source({ observances: [observance] })
    const start = dateToDay('1230-02-03')
    expect(activeObservancesAt(index, start, { region: 'region.other' })).toEqual([])
  })
})

describe('astronomicalAt', () => {
  it('only reports a sign where it was visible', () => {
    const index = source({
      astronomy: [
        {
          id: 'astro.test',
          day: '1228-03-14',
          visibleRegions: ['region.test'],
        },
      ],
    })
    const day = dateToDay('1228-03-14')

    expect(astronomicalAt(index, day, 'region.test').map((entry) => entry.id)).toEqual([
      'astro.test',
    ])
    expect(astronomicalAt(index, day, 'region.other')).toEqual([])
  })
})

describe('validateTimeline', () => {
  const clean = source({ eras: [era], phases: [phase], seasons })

  it('passes a table that tiles the year and the region', () => {
    expect(validateTimeline(clean)).toEqual([])
  })

  it('rejects a phase gap', () => {
    const broken = source({
      phases: [
        phase,
        { id: 'phase.second', region: 'region.test', from: '1220-01-01', to: '1210-01-01' },
        { id: 'phase.third', region: 'region.test', from: '1205-01-01' },
      ],
    })
    expect(validateTimeline(broken).join('\n')).toMatch(/gap/)
  })

  it('rejects overlapping phases', () => {
    const broken = source({
      phases: [
        { id: 'phase.one', region: 'region.test', from: '1230-01-01', to: '1220-01-01' },
        { id: 'phase.two', region: 'region.test', from: '1221-01-01' },
      ],
    })
    expect(validateTimeline(broken).join('\n')).toMatch(/overlap/)
  })

  it('rejects a transition to a phase that does not exist', () => {
    const broken = source({
      phases: [{ ...phase, transitions: [{ to: 'phase.ghost' }] }],
    })
    expect(validateTimeline(broken).join('\n')).toMatch(/unknown phase/)
  })

  it('rejects a season table with a hole or an overlap', () => {
    const hole = source({
      seasons: [
        { id: 'season.one', calendar: 'cal.test', fromDay: 0, toDay: 99 },
        { id: 'season.two', calendar: 'cal.test', fromDay: 200, toDay: 364 },
      ],
    })
    expect(validateTimeline(hole).join('\n')).toMatch(/season gap/)

    const overlap = source({
      seasons: [
        { id: 'season.one', calendar: 'cal.test', fromDay: 0, toDay: 200 },
        { id: 'season.two', calendar: 'cal.test', fromDay: 200, toDay: 364 },
      ],
    })
    expect(validateTimeline(overlap).join('\n')).toMatch(/overlap/)
  })

  it('rejects an observance on a day the calendar does not have', () => {
    const broken = source({
      seasons,
      observances: [{ id: 'obs.test', month: 14, dayOfMonth: 40 }],
    })
    expect(validateTimeline(broken).join('\n')).toMatch(/no such day/)
  })

  it('rejects an astronomical event visible nowhere', () => {
    const broken = source({
      seasons,
      astronomy: [{ id: 'astro.test', day: '1228-03-14', visibleRegions: [] }],
    })
    expect(validateTimeline(broken).join('\n')).toMatch(/visible nowhere/)
  })

  it('is deterministic', () => {
    const broken = source({ phases: [{ ...phase, transitions: [{ to: 'phase.ghost' }] }] })
    expect(validateTimeline(broken)).toEqual(validateTimeline(broken))
  })
})

describe('the authored day', () => {
  it('has a year, a month and a day-of-year that agree', () => {
    const date = dayToDate(dateToDay('1230-03-02'))
    expect(date).toMatchObject({ year: 1230, month: 3, dayOfMonth: 2 })
  })
})
