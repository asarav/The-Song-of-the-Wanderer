import { describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type RawEntityFile, type RawPack } from './registry'
import { FactionSchema, type EntityFolder } from './schema'

const fiction = { confidence: 'fictional' as const, sources: [] }

function manifest(id: string, requires: string[] = [], ids: Record<string, string[]> = {}) {
  return { id, contentVersion: 1, requires, entities: ids }
}

function file(folder: EntityFolder, name: string, data: unknown): RawEntityFile {
  return { folder, file: `${name}.json`, data }
}

function baseEntities(): RawEntityFile[] {
  return [
    file('climates', 'levant', {
      id: 'climate.levant',
      name: 'Levantine coast',
      provenance: { confidence: 'plausible', sources: ['general Mediterranean climate'] },
    }),
    file('cultures', 'coastal', {
      id: 'culture.levant.coastal',
      name: 'Coastal Levantine',
      provenance: fiction,
    }),
    file('languages', 'akkadian', {
      id: 'lang.akkadian',
      name: 'Akkadian',
      trade: true,
      provenance: { confidence: 'documented', sources: ['RS 20.238'] },
    }),
    file('factions', 'palace', {
      id: 'faction.ugarit.palace',
      name: 'The palace at Ugarit',
      type: 'court',
      interests: ['control of the harbour'],
      provenance: fiction,
    }),
    file('regions', 'levant', {
      id: 'region.levant',
      name: 'The Levantine coast',
      climate: 'climate.levant',
      cultures: ['culture.levant.coastal'],
      languages: ['lang.akkadian'],
      tradeLanguage: 'lang.akkadian',
      provenance: fiction,
    }),
    file('goods', 'copper', {
      id: 'good.copper',
      name: 'Copper',
      art: 'art.good.copper',
      category: 'metal',
      weight: 4,
      provenance: { confidence: 'documented', sources: ['Late Bronze Age metal trade'] },
    }),
    file('goods', 'grain', {
      id: 'good.grain',
      name: 'Grain',
      art: 'art.good.grain',
      category: 'food',
      weight: 2,
      provenance: fiction,
    }),
    file('characters', 'amnit', {
      id: 'char.ugarit.amnit',
      name: 'Amnit',
      languages: ['lang.akkadian'],
      home: 'dest.ugarit',
      tier: 'recurring',
      roles: ['merchant'],
      dialogue: 'dlg.ugarit.amnit.meeting',
      provenance: fiction,
    }),
    file('destinations', 'ugarit', {
      id: 'dest.ugarit',
      name: 'Ugarit',
      kind: 'port',
      size: 'large',
      region: 'region.levant',
      waterAccess: { kind: 'well', name: 'the town wells' },
      intro: 'A harbour city of merchants and scribes.',
      cultures: ['culture.levant.coastal'],
      languages: ['lang.akkadian'],
      institutions: ['faction.ugarit.palace'],
      cast: ['char.ugarit.amnit'],
      places: [
        {
          id: 'act.ugarit.market',
          name: 'The market',
          kind: 'market',
          description: 'Goods on mats.',
          cast: ['char.ugarit.amnit'],
          actions: ['trade'],
        },
      ],
      market: {
        priceModifier: 1,
        goods: [
          { item: 'good.copper', basePrice: 12, stock: 4 },
          { item: 'good.grain', basePrice: 3, stock: 20 },
        ],
      },
      routes: ['route.ugarit-cyprus'],
      provenance: fiction,
    }),
    file('destinations', 'cyprus', {
      id: 'dest.cyprus',
      name: 'The Cypriot harbour',
      kind: 'port',
      size: 'small',
      region: 'region.levant',
      waterAccess: { kind: 'coast', name: 'the landing' },
      intro: 'A copper-working harbour.',
      cast: [],
      places: [
        {
          id: 'act.cyprus.market',
          name: 'The market',
          kind: 'market',
          description: 'Copper in ingots.',
          actions: ['trade'],
        },
      ],
      market: { priceModifier: 1.1, goods: [{ item: 'good.copper', basePrice: 9, stock: 10 }] },
      routes: ['route.ugarit-cyprus'],
      provenance: fiction,
    }),
    file('routes', 'ugarit-cyprus', {
      id: 'route.ugarit-cyprus',
      name: 'Crossing to Cyprus',
      kind: 'sea',
      from: 'dest.ugarit',
      to: 'dest.cyprus',
      modes: [
        {
          id: 'mode.coastal',
          name: 'Coastal',
          days: 5,
          baseCost: 8,
          capacity: 20,
          description: 'Close to shore.',
        },
        {
          id: 'mode.open',
          name: 'Open water',
          days: 3,
          baseCost: 14,
          capacity: 20,
          description: 'Faster.',
        },
      ],
      closedWhen: { flag: 'route.closed' },
      encounters: [{ event: 'evt.slice.storm', weight: 1 }],
      encountersPerJourney: { min: 0, max: 1 },
      provenance: fiction,
    }),
    file('events', 'storm', {
      id: 'evt.slice.storm',
      kind: 'storylet',
      title: 'A squall',
      conditions: { all: [] },
      priority: 10,
      major: false,
      pool: 'road',
      tags: ['weather'],
      effects: [],
      provenance: fiction,
    }),
    file('dialogues', 'amnit-meeting', {
      id: 'dlg.ugarit.amnit.meeting',
      speaker: 'char.ugarit.amnit',
      start: 'greet',
      nodes: {
        greet: {
          text: 'You have the look of someone who slept on a boat.',
          choices: [{ text: 'Only the last three nights.', next: null }],
        },
      },
      provenance: fiction,
    }),
  ]
}

function pack(
  entities: RawEntityFile[],
  overrides: Partial<{ id: string; requires: string[] }> = {},
): RawPack {
  const ids: Record<string, string[]> = {}
  for (const entity of entities) {
    const record = entity.data as { id: string }
    ids[entity.folder] = [...(ids[entity.folder] ?? []), record.id]
  }
  return {
    manifest: manifest(overrides.id ?? 'pack.levant', overrides.requires ?? [], ids),
    files: entities,
  }
}

describe('buildContentIndex', () => {
  it('loads a valid pack with no issues', () => {
    const result = buildContentIndex([pack(baseEntities())])
    expect(result.issues).toEqual([])
    expect(result.counts.entities).toBe(13)
    expect(result.index.destinations.get('dest.ugarit')?.name).toBe('Ugarit')
    expect(result.index.packs).toEqual(['pack.levant'])
  })

  it('exposes exactly the read-only view the DSL needs', () => {
    const { index } = buildContentIndex([pack(baseEntities())])
    const lookup = createDslContent(index)
    expect(lookup.hasCharacter('char.ugarit.amnit')).toBe(true)
    expect(lookup.hasCharacter('char.nowhere')).toBe(false)
    expect(lookup.characterHome('char.ugarit.amnit')).toBe('dest.ugarit')
    expect(lookup.routeExists('route.ugarit-cyprus')).toBe(true)
    expect(lookup.routeClosedWhen('route.ugarit-cyprus')).toEqual({ flag: 'route.closed' })
    expect(lookup.itemWeight('good.copper')).toBe(4)
    expect(lookup.itemWeight('good.unknown')).toBe(1)
  })

  it('rejects a dangling dialogue next node', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'dialogues'
        ? file('dialogues', 'amnit-meeting', {
            ...(entity.data as Record<string, unknown>),
            nodes: {
              greet: {
                text: 'Hello.',
                choices: [{ text: 'Leave', next: 'missing-node' }],
              },
            },
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    const messages = result.issues.map((entry) => entry.message)
    expect(messages).toContain('greet choice "next" points to missing node "missing-node"')
  })

  it('rejects a place cast outside the destination cast', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'destinations'
        ? file('destinations', 'ugarit', {
            ...(entity.data as Record<string, unknown>),
            places: [
              {
                id: 'act.ugarit.market',
                name: 'The market',
                kind: 'market',
                description: 'Goods on mats.',
                cast: ['char.nowhere'],
              },
            ],
          })
        : entity,
    )
    const messages = buildContentIndex([pack(entities)]).issues.map((entry) => entry.message)
    expect(messages).toContain('cast references unknown character "char.nowhere"')
    expect(messages).toContain('cast "char.nowhere" is not in the destination\'s cast')
  })

  it('rejects one character assigned to two places', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'destinations'
        ? file('destinations', 'ugarit', {
            ...(entity.data as Record<string, unknown>),
            places: [
              {
                id: 'act.ugarit.market',
                name: 'The market',
                kind: 'market',
                description: 'Goods on mats.',
                cast: ['char.ugarit.amnit'],
              },
              {
                id: 'act.ugarit.harbour',
                name: 'The harbor',
                kind: 'harbour',
                description: 'Ships and rope.',
                cast: ['char.ugarit.amnit'],
              },
            ],
          })
        : entity,
    )
    const messages = buildContentIndex([pack(entities)]).issues.map((entry) => entry.message)
    expect(messages).toContain(
      'cast "char.ugarit.amnit" is already assigned to place "act.ugarit.market"',
    )
  })

  it('rejects a waypoint after the longest crossing', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'routes'
        ? file('routes', 'ugarit-cyprus', {
            ...(entity.data as Record<string, unknown>),
            waypoints: [
              {
                id: 'way.late',
                name: 'Too far',
                kind: 'calm',
                afterDays: 99,
                description: 'Beyond the crossing.',
              },
            ],
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      'waypoint "way.late" falls after the longest crossing (5 days)',
    )
  })

  it('rejects duplicate waypoint ids and dangling waypoint events', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'routes'
        ? file('routes', 'ugarit-cyprus', {
            ...(entity.data as Record<string, unknown>),
            waypoints: [
              {
                id: 'way.same',
                name: 'One',
                kind: 'calm',
                afterDays: 1,
                description: 'First.',
              },
              {
                id: 'way.same',
                name: 'Two',
                kind: 'calm',
                afterDays: 2,
                description: 'Second.',
                event: 'evt.missing',
              },
            ],
          })
        : entity,
    )
    const messages = buildContentIndex([pack(entities)]).issues.map((entry) => entry.message)
    expect(messages).toContain('waypoint "way.same" is listed twice')
    expect(messages).toContain('waypoints.way.same.event references unknown event "evt.missing"')
  })

  it('rejects a route whose endpoint does not exist', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'routes'
        ? file('routes', 'ugarit-cyprus', {
            ...(entity.data as Record<string, unknown>),
            to: 'dest.atlantis',
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      'to references unknown destination "dest.atlantis"',
    )
  })

  it('rejects a region trade language that is not marked as one', () => {
    const entities = baseEntities().map((entity) => {
      if (entity.folder === 'languages') {
        return file('languages', 'akkadian', {
          id: 'lang.akkadian',
          name: 'Akkadian',
          provenance: { confidence: 'documented', sources: ['RS 20.238'] },
        })
      }
      return entity
    })
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      'trade language "lang.akkadian" is not marked as a trade language',
    )
  })

  it('rejects a region trade language the region does not list', () => {
    const entities = [
      ...baseEntities(),
      file('languages', 'cypriot', {
        id: 'lang.cypriot',
        name: 'Cypriot',
        provenance: fiction,
      }),
    ].map((entity) =>
      entity.folder === 'regions'
        ? file('regions', 'levant', {
            ...(entity.data as Record<string, unknown>),
            tradeLanguage: 'lang.cypriot',
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      'trade language "lang.cypriot" must also be one of the region\'s languages',
    )
  })

  it('rejects a reference that points at the wrong kind of entity', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'characters'
        ? file('characters', 'amnit', {
            ...(entity.data as Record<string, unknown>),
            home: 'route.ugarit-cyprus',
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      'home expects a destination but "route.ugarit-cyprus" is a route',
    )
  })

  it('rejects duplicate ids across packs', () => {
    const entities = baseEntities()
    const first = pack(entities, { id: 'pack.one' })
    const second = pack(entities, { id: 'pack.two' })
    const result = buildContentIndex([first, second])
    expect(
      result.issues.some((entry) => entry.message.includes('duplicate id "dest.ugarit"')),
    ).toBe(true)
  })

  it('rejects a pack requirement cycle', () => {
    const result = buildContentIndex([
      pack(baseEntities(), { id: 'pack.a', requires: ['pack.b'] }),
      { manifest: manifest('pack.b', ['pack.a']), files: [] },
    ])
    expect(result.issues.some((entry) => entry.message.includes('cycle'))).toBe(true)
  })

  it('rejects an unsourced documented claim', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'languages'
        ? file('languages', 'akkadian', {
            id: 'lang.akkadian',
            name: 'Akkadian',
            provenance: { confidence: 'documented', sources: [] },
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.map((entry) => entry.message)).toContain(
      '"documented" claims need at least one source',
    )
  })

  it('rejects an effect list beyond the structural limit', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'events'
        ? file('events', 'storm', {
            ...(entity.data as Record<string, unknown>),
            effects: Array.from({ length: 120 }, () => ({ money: 1 })),
          })
        : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.some((entry) => entry.message.startsWith('effects:'))).toBe(true)
  })

  it('accepts a fully authored faction with currents, relationships and obligations', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'factions'
        ? file('factions', 'palace', {
            ...(entity.data as Record<string, unknown>),
            goals: [{ id: 'goal.harbour', text: 'Keep the harbour dues' }],
            currents: ['faction.ugarit.harbour'],
          })
        : entity,
    )
    entities.push(
      file('factions', 'harbour', {
        id: 'faction.ugarit.harbour',
        name: 'The harbour office',
        type: 'guild',
        interests: ['pilots and moorings'],
        ideology: { id: 'ideology.service', text: 'The harbour belongs to those who keep it' },
        goals: [{ id: 'goal.pilots', text: 'Keep the pilots paid' }],
        resources: [{ id: 'resource.boats', text: 'Two pilot boats' }],
        hierarchy: [{ id: 'rank.harbourmaster', name: 'Harbourmaster', authority: 'moorings' }],
        members: ['char.ugarit.amnit'],
        territory: ['dest.ugarit'],
        relationships: [
          {
            faction: 'faction.ugarit.palace',
            trust: 1,
            favour: 0,
            obligation: 1,
            standing: 1,
            suspicion: 0,
          },
        ],
        obligations: [
          {
            id: 'obligation.harbour-palace',
            counterpart: { kind: 'faction', id: 'faction.ugarit.palace' },
            direction: 'owed',
            kind: 'favour',
            text: 'The palace owes the harbour office a pilot',
            dueInDays: 5,
          },
          {
            id: 'obligation.harbour-amnit',
            counterpart: { kind: 'character', id: 'char.ugarit.amnit' },
            direction: 'owes',
            kind: 'duty',
            text: 'The harbour office owes Amnit a mooring',
          },
        ],
        conflicts: [
          { faction: 'faction.ugarit.palace', goal: 'goal.harbour', text: 'Who sets the dues' },
        ],
        symbols: [{ id: 'symbol.pilot-mark', text: 'A blue mark on the prow' }],
        rituals: [{ id: 'ritual.opening', text: 'The harbour is opened at dawn' }],
        parent: 'faction.ugarit.palace',
        provenance: fiction,
      }),
    )

    const result = buildContentIndex([pack(entities)])
    expect(result.issues).toEqual([])
    expect(result.index.factions.get('faction.ugarit.harbour')?.parent).toBe(
      'faction.ugarit.palace',
    )
  })

  it('rejects a current whose parent does not agree and a dangling member', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'factions'
        ? file('factions', 'palace', {
            ...(entity.data as Record<string, unknown>),
            currents: ['faction.ugarit.harbour'],
          })
        : entity,
    )
    entities.push(
      file('factions', 'harbour', {
        id: 'faction.ugarit.harbour',
        name: 'The harbour office',
        type: 'guild',
        interests: ['pilots'],
        members: ['char.nowhere'],
        provenance: fiction,
      }),
    )
    const messages = buildContentIndex([pack(entities)]).issues.map((entry) => entry.message)
    expect(messages).toContain(
      'current "faction.ugarit.harbour" must name "faction.ugarit.palace" as parent',
    )
    expect(
      messages.some((message) => message.includes('members references unknown character')),
    ).toBe(true)
  })

  it('rejects a parent cycle', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'factions'
        ? file('factions', 'palace', {
            ...(entity.data as Record<string, unknown>),
            parent: 'faction.ugarit.harbour',
            currents: ['faction.ugarit.harbour'],
          })
        : entity,
    )
    entities.push(
      file('factions', 'harbour', {
        id: 'faction.ugarit.harbour',
        name: 'The harbour office',
        type: 'guild',
        interests: ['pilots'],
        parent: 'faction.ugarit.palace',
        currents: ['faction.ugarit.palace'],
        provenance: fiction,
      }),
    )
    const messages = buildContentIndex([pack(entities)]).issues.map((entry) => entry.message)
    expect(messages.some((message) => message.startsWith('parent cycle includes'))).toBe(true)
  })

  it('accepts the full faction schema including phase states', () => {
    const parsed = FactionSchema.safeParse({
      id: 'faction.test',
      name: 'A test court',
      type: 'court',
      interests: ['the harbour'],
      ideology: { id: 'ideology.test', text: 'Order is a debt' },
      goals: [{ id: 'goal.test', text: 'Hold the gate' }],
      resources: [{ id: 'resource.test', text: 'One gate' }],
      hierarchy: [{ id: 'rank.test', name: 'Keeper' }],
      members: ['char.test'],
      territory: ['dest.test'],
      relationships: [
        {
          faction: 'faction.other',
          trust: 1,
          favour: 2,
          obligation: 3,
          standing: 4,
          suspicion: 5,
        },
      ],
      obligations: [
        {
          id: 'obligation.test',
          counterpart: { kind: 'character', id: 'char.test' },
          direction: 'owes',
          kind: 'debt',
          text: 'A measure of grain',
        },
      ],
      conflicts: [{ faction: 'faction.other', goal: 'goal.other' }],
      symbols: [{ id: 'symbol.test', text: 'A sealed door' }],
      rituals: [{ id: 'ritual.test', text: 'The gate is closed at dusk' }],
      phaseStates: [{ phase: 'phase.test' }],
      parent: 'faction.root',
      currents: ['faction.child'],
      provenance: fiction,
    })
    expect(parsed.success).toBe(true)
  })

  it('warns when content is not declared in the manifest', () => {
    const entities = baseEntities()
    const ids: Record<string, string[]> = {}
    for (const entity of entities.slice(1)) {
      const record = entity.data as { id: string }
      ids[entity.folder] = [...(ids[entity.folder] ?? []), record.id]
    }
    const result = buildContentIndex([
      { manifest: manifest('pack.levant', [], ids), files: entities },
    ])
    expect(result.issues.some((entry) => entry.level === 'warning')).toBe(true)
  })

  it('reports a malformed entity with its schema path', () => {
    const entities = baseEntities().map((entity) =>
      entity.folder === 'goods' ? file('goods', 'grain', { id: 'good.grain' }) : entity,
    )
    const result = buildContentIndex([pack(entities)])
    expect(result.issues.some((entry) => entry.path.includes('goods/grain.json'))).toBe(true)
  })
})

describe('goods taxonomy and currency references', () => {
  const currency = {
    id: 'currency.silver',
    name: 'Silver by weight',
    basis: 'silver',
    units: [{ name: 'shekel', shekels: 1 }],
    coinage: false,
    acceptance: ['Silver by weight.'],
    note: 'Silver is weighed here.',
    provenance: fiction,
  }

  function withCurrency(
    overrides: Record<string, unknown> = {},
    reference = 'currency.silver',
  ): RawPack {
    const entities = baseEntities()
    const ugarit = entities.find(
      (entry) =>
        entry.folder === 'destinations' && (entry.data as { id: string }).id === 'dest.ugarit',
    )
    if (!ugarit) throw new Error('base destination missing')
    ugarit.data = { ...(ugarit.data as Record<string, unknown>), currency: reference }
    entities.push(file('currencies', 'silver', { ...currency, ...overrides }))
    return pack(entities)
  }

  function errors(pack: RawPack): string[] {
    return buildContentIndex([pack])
      .issues.filter((entry) => entry.level === 'error')
      .map((entry) => entry.message)
  }

  it('accepts a defined, unminted currency', () => {
    expect(errors(withCurrency())).toEqual([])
  })

  it('refuses a destination that names no defined currency', () => {
    expect(errors(withCurrency({}, 'currency.missing')).join(' ')).toMatch(/unknown currency/)
  })

  it('refuses coinage before the period has it', () => {
    expect(errors(withCurrency({ coinage: true })).join(' ')).toMatch(/no coinage/)
  })

  const bronze = {
    id: 'good.bronze',
    name: 'Bronze scrap',
    art: 'art.good.copper',
    category: 'metal',
    weight: 3,
    substitutes: [{ good: 'good.copper', ratio: 0.7 }],
    provenance: fiction,
  }

  function withBronze(overrides: Record<string, unknown> = {}): RawPack {
    return pack([...baseEntities(), file('goods', 'bronze', { ...bronze, ...overrides })])
  }

  it('accepts an authored substitute', () => {
    expect(errors(withBronze())).toEqual([])
  })

  it('refuses a substitute that names itself, an unknown good, or the same good twice', () => {
    expect(
      errors(withBronze({ substitutes: [{ good: 'good.bronze', ratio: 0.7 }] })).join(' '),
    ).toMatch(/cannot substitute for itself/)
    expect(
      errors(withBronze({ substitutes: [{ good: 'good.peat', ratio: 0.7 }] })).join(' '),
    ).toMatch(/unknown good/)
    expect(
      errors(
        withBronze({
          substitutes: [
            { good: 'good.copper', ratio: 0.7 },
            { good: 'good.copper', ratio: 0.5 },
          ],
        }),
      ).join(' '),
    ).toMatch(/twice/)
  })

  it('requires a perishable to say how long it keeps, and only a perishable', () => {
    expect(errors(withBronze({ perishable: true })).join(' ')).toMatch(/keepsDays/)
    expect(errors(withBronze({ keepsDays: 20 })).join(' ')).toMatch(/only meaningful/)
    expect(errors(withBronze({ perishable: true, keepsDays: 20 }))).toEqual([])
  })
})

describe('regional economies', () => {
  const fictionCurrency = {
    id: 'currency.silver',
    name: 'Silver by weight',
    basis: 'silver',
    units: [{ name: 'shekel', shekels: 1 }],
    coinage: false,
    acceptance: ['Silver by weight.'],
    note: 'Silver is weighed here.',
    provenance: fiction,
  }

  const economy = {
    id: 'economy.test',
    name: 'The test coast',
    region: 'region.levant',
    currency: 'currency.silver',
    produces: ['good.copper'],
    consumes: ['good.grain'],
    bands: [
      { good: 'good.copper', min: 10, max: 14 },
      { good: 'good.grain', min: 2, max: 5 },
    ],
    provenance: fiction,
  }

  function withEconomy(
    economyOverrides: Record<string, unknown> = {},
    destinationCurrency = 'currency.silver',
  ): RawPack {
    const entities = baseEntities()
    const region = entities.find(
      (entry) =>
        entry.folder === 'regions' && (entry.data as { id: string }).id === 'region.levant',
    )
    if (!region) throw new Error('base region missing')
    region.data = { ...(region.data as Record<string, unknown>), economy: 'economy.test' }
    const ugarit = entities.find(
      (entry) =>
        entry.folder === 'destinations' && (entry.data as { id: string }).id === 'dest.ugarit',
    )
    if (!ugarit) throw new Error('base destination missing')
    ugarit.data = { ...(ugarit.data as Record<string, unknown>), currency: destinationCurrency }
    entities.push(
      file('currencies', 'silver', fictionCurrency),
      file('economies', 'test', { ...economy, ...economyOverrides }),
    )
    return pack(entities)
  }

  function errors(pack: RawPack): string[] {
    return buildContentIndex([pack])
      .issues.filter((entry) => entry.level === 'error')
      .map((entry) => entry.message)
  }

  it('accepts a profile whose produced goods are stocked and prices are inside their bands', () => {
    expect(errors(withEconomy())).toEqual([])
  })

  it('refuses a market price outside its band and a good with no band', () => {
    expect(
      errors(withEconomy({ bands: [{ good: 'good.copper', min: 1, max: 2 }] })).join(' '),
    ).toMatch(/outside its band/)
    expect(
      errors(withEconomy({ bands: [{ good: 'good.copper', min: 10, max: 14 }] })).join(' '),
    ).toMatch(/no band covers "good.grain"/)
  })

  it('applies one band to a whole category when it names a category', () => {
    expect(
      errors(
        withEconomy({
          bands: [
            { category: 'metal', min: 10, max: 14 },
            { category: 'food', min: 2, max: 5 },
          ],
        }),
      ),
    ).toEqual([])
    expect(
      errors(
        withEconomy({
          bands: [
            { category: 'metal', min: 1, max: 2 },
            { category: 'food', min: 2, max: 5 },
          ],
        }),
      ).join(' '),
    ).toMatch(/outside its band/)
  })

  it('refuses a produced good no market stocks and a currency the destination does not use', () => {
    expect(errors(withEconomy({ produces: ['good.tin'] })).join(' ')).toMatch(
      /stocked by no market/,
    )
    expect(errors(withEconomy({}, 'currency.other')).join(' ')).toMatch(/but the economy names/)
  })
})

describe('contract definitions', () => {
  function errorsWith(contract: unknown): string[] {
    return buildContentIndex([pack([...baseEntities(), file('contracts', 'test', contract)])])
      .issues.filter((entry) => entry.level === 'error')
      .map((entry) => entry.message)
  }

  function delivery(overrides: Record<string, unknown> = {}) {
    return {
      id: 'contract.test.grain',
      name: 'Grain for the yard',
      issuer: { kind: 'character', id: 'char.ugarit.amnit' },
      kind: 'delivery',
      summary: 'Carry grain.',
      goal: {
        goods: [{ item: 'good.grain', quantity: 1 }],
        destination: 'dest.ugarit',
        recipient: 'char.ugarit.amnit',
      },
      terms: [{ reward: 10, deadlineDays: 7 }],
      provenance: fiction,
      ...overrides,
    }
  }

  it('accepts a contract whose refs and terms resolve', () => {
    expect(errorsWith(delivery())).toEqual([])
  })

  it('refuses a last term that still has a condition', () => {
    expect(
      errorsWith(
        delivery({
          terms: [
            { reward: 10, deadlineDays: 7 },
            { when: { flag: 'x' }, reward: 5, deadlineDays: 3 },
          ],
        }),
      ).join(' '),
    ).toMatch(/last contract term must be unconditional/)
  })

  it('refuses unknown goods, recipients and destinations', () => {
    const messages = errorsWith(
      delivery({
        goal: {
          goods: [{ item: 'good.unknown', quantity: 1 }],
          destination: 'dest.unknown',
          recipient: 'char.unknown',
        },
      }),
    ).join(' ')
    expect(messages).toMatch(/good\.unknown/)
    expect(messages).toMatch(/dest\.unknown/)
    expect(messages).toMatch(/char\.unknown/)
  })

  it('refuses a negative reward and a deadline outside its bound', () => {
    expect(
      errorsWith(delivery({ terms: [{ reward: -1, deadlineDays: 0 }] })).length,
    ).toBeGreaterThan(0)
  })

  it('refuses a goal that omits a field its kind requires', () => {
    const missingRecipient = delivery()
    delete (missingRecipient.goal as { recipient?: string }).recipient
    expect(errorsWith(missingRecipient).length).toBeGreaterThan(0)

    const missingPass = {
      ...delivery(),
      kind: 'letter',
      goal: { recipient: 'char.ugarit.amnit', destination: 'dest.ugarit' },
    }
    expect(errorsWith(missingPass).length).toBeGreaterThan(0)
  })
})
