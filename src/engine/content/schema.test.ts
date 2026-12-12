import { describe, expect, it } from 'vitest'

import { ENTITY_SCHEMAS, RouteSchema, type EntityFolder } from './schema'

const provenance = { confidence: 'fictional' as const, sources: [] }

const validRoute = {
  id: 'route.test',
  name: 'A test crossing',
  kind: 'sea',
  from: 'dest.a',
  to: 'dest.b',
  risk: 'moderate',
  segments: [{ id: 'leg.one', name: 'The coast', kind: 'coast', days: 2 }],
  waypoints: [
    {
      id: 'way.one',
      name: 'A calm bay',
      kind: 'calm',
      afterDays: 1,
      description: 'A place to wait out the dark.',
    },
  ],
  modes: [
    {
      id: 'mode.one',
      name: 'Coastal',
      days: 3,
      baseCost: 4,
      capacity: 10,
      description: 'Close to shore.',
    },
  ],
  encounters: [],
  encountersPerJourney: { min: 0, max: 0 },
  provenance,
}

const cases: { name: string; route: unknown; ok: boolean }[] = [
  { name: 'accepts segments, waypoints and risk', route: validRoute, ok: true },
  {
    name: 'rejects an empty segment list',
    route: { ...validRoute, segments: [] },
    ok: false,
  },
  {
    name: 'rejects a segment without a name',
    route: { ...validRoute, segments: [{ id: 'leg.one', kind: 'coast' }] },
    ok: false,
  },
  {
    name: 'rejects a waypoint on day zero',
    route: {
      ...validRoute,
      waypoints: [{ ...validRoute.waypoints[0], afterDays: 0 }],
    },
    ok: false,
  },
  {
    name: 'rejects an unknown risk band',
    route: { ...validRoute, risk: 'extreme' },
    ok: false,
  },
  {
    name: 'rejects an unknown field',
    route: { ...validRoute, waypoint: 'not-a-field' },
    ok: false,
  },
]

describe('RouteSchema', () => {
  it.each(cases)('$name', ({ route, ok }) => {
    expect(RouteSchema.safeParse(route).success).toBe(ok)
  })

  it('parses the same route to the same value', () => {
    expect(RouteSchema.parse(validRoute)).toEqual(RouteSchema.parse(validRoute))
  })
})

/**
 * One minimal entity per folder. The `Record<EntityFolder, …>` type makes the table
 * exhaustive: adding a folder to `ENTITY_SCHEMAS` fails to compile until a sample exists.
 */
const samples: Record<EntityFolder, Record<string, unknown>> = {
  wilds: {
    id: 'wild.test',
    name: 'The test place',
    geo: { lon: 35.6, lat: 35.6 },
    title: 'A test wood',
    kind: 'forest',
    actions: ['forage'],
    variants: [{ id: 'variant.test', weight: 1, title: 'Under the pines', text: 'Quiet.' }],
    provenance: { confidence: 'fictional', sources: [] },
  },
  honors: {
    id: 'honor.test',
    kind: 'deed',
    title: 'A test hand',
    text: 'A test hand.',
    deed: 'helped',
    provenance: { confidence: 'fictional', sources: [] },
  },
  epiloguePowers: {
    id: 'power.test.road',
    title: 'A test power',
    text: 'It costs a night.',
    costText: 'Costs 6 silver and 1 day.',
    act: 'epilogue',
    costs: { silver: 6, days: 1 },
    effects: [],
    review: { owner: 'narrative owner' },
    provenance: { confidence: 'fictional', sources: [] },
  },
  crimes: {
    id: 'crime.test',
    title: 'A test theft',
    text: 'A test theft.',
    kind: 'steal',
    faction: 'faction.ugarit.palace',
    destinations: ['dest.ugarit'],
    witnessed: { flag: 'market.busy' },
    offer: { risk: 'A test risk.', payoff: '1 shekel.' },
    response: { encounter: 'conflict.ugarit.guards' },
    provenance: { confidence: 'fictional', sources: [] },
  },
  collapses: {
    id: 'collapse.test',
    title: 'A test winter',
    text: 'The road closes.',
    region: 'region.levant',
    closes: ['route.ugarit-cyprus'],
    opens: ['route.ugarit-inland'],
    loses: {},
    scatters: [],
    reforms: [],
    threads: [{ thread: 'contract.test', fate: 'kept' }],
    provenance: { confidence: 'fictional', sources: [] },
  },
  conflicts: {
    id: 'conflict.test',
    title: 'A test encounter',
    enemy: {
      id: 'enemy.test',
      name: 'A road watch',
      kind: 'person',
      body: 3,
      wits: 2,
      presence: 3,
      morale: 4,
      condition: 4,
    },
    variants: [{ id: 'variant.test', weight: 1, title: 'At the narrows', text: 'Two men wait.' }],
    loot: [],
    provenance,
  },
  climates: { id: 'climate.test', name: 'Coastal Levant', provenance },
  religions: {
    id: 'religion.test',
    name: 'A test tradition',
    culture: 'culture.test',
    powers: [
      {
        id: 'power.test.storm',
        name: 'The storm',
        domains: ['weather'],
        character: 'Quick to anger, quick to forgive.',
        provenance,
      },
    ],
    secrecy: 'open',
    provenance,
  },
  cults: {
    id: 'cult.test',
    name: 'A test cult',
    religion: 'religion.test',
    place: 'act.test.temple',
    powers: ['power.test.storm'],
    provenance,
  },
  works: {
    id: 'work.test.hymn',
    name: 'A test hymn',
    kind: 'song',
    culture: 'culture.test',
    language: 'lang.test',
    medium: 'voice and drum',
    variants: [{ id: 'temple', text: 'One line, sung.' }],
    provenance,
  },
  arcs: {
    id: 'arc.test',
    owner: 'char.test',
    title: 'A test arc',
    premise: 'A premise under pressure.',
    stakes: 'What it costs to lose.',
    beats: [{ id: 'one', scene: 'dlg.test' }],
    resolutionStates: [{ id: 'resolved', beat: 'one', text: 'It holds.' }],
    failureStates: [{ id: 'failed', beat: 'one', text: 'It fails.' }],
    provenance,
  },
  families: {
    id: 'family.test',
    name: 'A test household',
    home: 'dest.test',
    generations: [{ index: 1, members: ['char.test'] }],
    provenance,
  },
  eras: { id: 'era.test', name: 'A test era', from: '1230-01-01', provenance },
  calendars: { id: 'cal.test', name: 'A test year', regions: ['region.test'], provenance },
  seasons: {
    id: 'season.test',
    name: 'A test season',
    calendar: 'cal.test',
    fromDay: 0,
    toDay: 364,
    provenance,
  },
  observances: {
    id: 'obs.test',
    name: 'A test feast',
    calendar: 'cal.test',
    month: 1,
    dayOfMonth: 2,
    text: 'People gather.',
    provenance,
  },
  astronomy: {
    id: 'astro.test',
    name: 'A reported sign',
    day: '1230-02-03',
    visibleRegions: ['region.test'],
    reported: true,
    text: 'Word comes of a sign.',
    provenance,
  },
  phases: {
    id: 'phase.test',
    name: 'A test phase',
    region: 'region.test',
    from: '1230-01-01',
    description: 'The region as it is.',
    provenance,
  },
  facts: {
    id: 'subject.test-predicate',
    subject: 'subject.test',
    predicate: 'holds',
    value: true,
    certainty: 'authored',
    provenance,
  },
  rumors: {
    id: 'rumor.test',
    aboutKind: 'fact',
    about: 'subject.test-predicate',
    variants: [{ text: 'They say so.', distortion: 0 }],
    baseDelayDays: 1,
    hops: [{ destination: 'dest.test', delayDays: 1 }],
    provenance,
  },
  cultures: { id: 'culture.test', name: 'Coastal Levantine', provenance },
  languages: { id: 'lang.test', name: 'A trade tongue', trade: true, provenance },
  factions: {
    id: 'faction.test',
    name: 'A house at the harbour',
    type: 'court',
    interests: ['control of the harbour'],
    provenance,
  },
  regions: {
    id: 'region.test',
    name: 'The test coast',
    climate: 'climate.test',
    cultures: ['culture.test'],
    languages: ['lang.test'],
    provenance,
  },
  destinations: {
    id: 'dest.test',
    name: 'A test port',
    kind: 'port',
    size: 'large',
    region: 'region.test',
    waterAccess: { kind: 'river', name: 'the test river' },
    intro: 'A harbour of merchants and scribes.',
    cast: [],
    places: [],
    market: { priceModifier: 1, goods: [] },
    routes: [],
    provenance,
  },
  routes: validRoute,
  goods: {
    id: 'good.test',
    name: 'Copper',
    art: 'art.good.copper',
    category: 'metal',
    weight: 4,
    provenance,
  },
  objects: {
    id: 'obj.test.letter',
    name: 'A test letter',
    description: 'A tablet under a seal.',
    kind: 'writing',
    location: 'dest.test',
    provenance,
  },
  currencies: {
    id: 'currency.test',
    name: 'Silver by weight',
    basis: 'silver',
    units: [{ name: 'shekel', shekels: 1 }],
    coinage: false,
    acceptance: ['Silver by weight.'],
    note: 'Silver is weighed here.',
    provenance,
  },
  economies: {
    id: 'economy.test',
    name: 'The coastal economy',
    region: 'region.test',
    currency: 'currency.test',
    bands: [{ category: 'metal', min: 1, max: 20 }],
    provenance,
  },
  contracts: {
    id: 'contract.test',
    name: 'Carry the copper',
    issuer: { kind: 'character', id: 'char.test' },
    kind: 'delivery',
    summary: 'Take one ingot to the test port.',
    goal: {
      goods: [{ item: 'good.test', quantity: 1 }],
      destination: 'dest.test',
      recipient: 'char.test',
    },
    terms: [{ reward: 10, deadlineDays: 10 }],
    provenance,
  },
  afflictions: {
    id: 'aff.test',
    name: 'A fever',
    kind: 'fever',
    severity: 'grave',
    description: 'A heat behind the eyes.',
    treatments: ['rest', 'healer'],
    provenance,
  },
  characters: {
    id: 'char.test',
    name: 'A merchant',
    languages: ['lang.test'],
    home: 'dest.test',
    tier: 'recurring',
    roles: ['merchant'],
    provenance,
  },
  events: {
    id: 'evt.test',
    kind: 'local',
    title: 'An event',
    conditions: { all: [] },
    priority: 1,
    major: false,
    effects: [],
    provenance,
  },
  ambient: {
    id: 'ambient.test.day',
    context: 'day',
    cultures: ['culture.test'],
    weight: 1,
    text: 'A porter crosses the yard.',
    beatArt: ['art.ugarit.market'],
    provenance,
  },
  dialogues: {
    id: 'dlg.test',
    speaker: 'char.test',
    start: 'only',
    nodes: { only: { text: 'A line.', choices: [{ text: 'Leave', next: null }] } },
    provenance,
  },
  journal: { id: 'journal.test', title: 'A title', text: 'A paragraph.', provenance },
  codex: {
    id: 'codex.test',
    title: 'A title',
    text: 'A paragraph.',
    category: 'place',
    provenance,
  },
}

const folders = Object.keys(ENTITY_SCHEMAS) as EntityFolder[]

describe('entity schemas', () => {
  it('registers exactly the folders the schemas define', () => {
    expect(folders.sort()).toEqual(Object.keys(samples).sort())
    expect(folders).toHaveLength(38)
  })

  it.each(folders)('accepts a minimal %s entity', (folder) => {
    const parsed = ENTITY_SCHEMAS[folder].safeParse(samples[folder])
    expect(parsed.success).toBe(true)
  })

  it.each(folders)('refuses a %s entity that is only an id, with a reason', (folder) => {
    const parsed = ENTITY_SCHEMAS[folder].safeParse({ id: samples[folder]['id'] })

    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues.length).toBeGreaterThan(0)
      expect(parsed.error.issues[0]?.message.length).toBeGreaterThan(0)
    }
  })

  it.each(folders)('refuses an unknown key on a %s entity', (folder) => {
    const parsed = ENTITY_SCHEMAS[folder].safeParse({ ...samples[folder], invented: true })
    expect(parsed.success).toBe(false)
  })

  it.each(folders)('parses %s deterministically', (folder) => {
    const once = ENTITY_SCHEMAS[folder].parse(samples[folder])
    expect(ENTITY_SCHEMAS[folder].parse(samples[folder])).toEqual(once)
  })

  it('refuses a codex entry with no shelf', () => {
    const { category, ...shelf } = samples.codex
    expect(category).toBe('place')
    expect(ENTITY_SCHEMAS.codex.safeParse(shelf).success).toBe(false)
  })

  it('refuses a codex entry on a shelf that does not exist', () => {
    const parsed = ENTITY_SCHEMAS.codex.safeParse({ ...samples.codex, category: 'weather' })
    expect(parsed.success).toBe(false)
  })

  it('keeps ambient copy short and gives every beat its own plate', () => {
    const long = ENTITY_SCHEMAS.ambient.safeParse({
      ...samples.ambient,
      text: 'One.\n\nTwo.\n\nThree.',
      beatArt: ['art.ugarit.market', 'art.ugarit.temple', 'art.ugarit.night'],
    })
    expect(long.success).toBe(false)

    const mismatched = ENTITY_SCHEMAS.ambient.safeParse({
      ...samples.ambient,
      beatArt: [],
    })
    expect(mismatched.success).toBe(false)
  })
})
