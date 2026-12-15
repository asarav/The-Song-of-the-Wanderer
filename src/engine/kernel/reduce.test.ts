import { describe, expect, it } from 'vitest'

import { deriveScene } from '../narrative'
import { ContractSchema, createDslContent, type ContentIndex } from '../content'
import { createInitialState } from '../state'
import { deepFreeze } from '../state'
import { commandNames, commandTypeOf, type Command, type CommandType } from './commands'
import { COMMAND_REGISTRY, reduce, type CommandResult } from './reduce'
import { testContent } from '../testing'
import type { GameState } from '../state'
import { ConflictEntitySchema, type ConflictEntity } from '../content'
import { CrimeSchema, type CrimeEntity } from '../crime'
import { WildPlaceEntitySchema, type WildPlaceEntity } from '../wild'
import { HonorEntrySchema, type HonorEntry } from '../honor'
import { project } from '../geo'

const conflictDef: ConflictEntity = ConflictEntitySchema.parse({
  id: 'conflict.test',
  title: 'A test encounter',
  enemy: {
    id: 'enemy.test',
    name: 'A road watch',
    kind: 'person' as const,
    body: 3,
    wits: 2,
    presence: 3,
    morale: 4,
    condition: 4,
  },
  variants: [{ id: 'variant.test', weight: 1, title: 'At the narrows', text: 'Two men wait.' }],
  loot: [],
  bribe: { silver: 5, standing: 0, line: 'Take this and let us pass.' },
  provenance: { confidence: 'fictional', sources: [] },
})
const index = testContent()
index.contracts.set(
  'contract.test',
  ContractSchema.parse({
    id: 'contract.test',
    pack: 'pack.test',
    contentVersion: 1,
    name: 'A test contract',
    issuer: { kind: 'faction', id: 'faction.test' },
    kind: 'delivery',
    summary: 'Carry one measure of grain.',
    goal: {
      goods: [{ item: 'good.grain', quantity: 1 }],
      destination: 'dest.ugarit',
      recipient: 'char.test',
    },
    terms: [{ reward: 1, deadlineDays: 3 }],
    provenance: { confidence: 'fictional', sources: [] },
  }),
)
index.conflicts.set('conflict.test', conflictDef)
const crimeDef: CrimeEntity = CrimeSchema.parse({
  id: 'crime.test',
  title: 'A test theft',
  text: 'A test theft.',
  kind: 'steal',
  faction: 'faction.test',
  destinations: ['dest.ugarit'],
  witnessed: { flag: 'market.busy' },
  offer: { risk: 'A test risk.', payoff: '1 shekel.' },
  response: { encounter: 'conflict.test' },
  provenance: { confidence: 'fictional', sources: [] },
})
index.crimes.set('crime.test', crimeDef)
const wildDef: WildPlaceEntity = WildPlaceEntitySchema.parse({
  id: 'wild.test',
  name: 'The test place',
  geo: { lon: 35.6, lat: 35.6 },
  at: 'dest.ugarit',
  localPosition: { x: 40, y: 40 },
  title: 'A test wood',
  kind: 'forest',
  actions: ['forage'],
  variants: [
    { id: 'variant.test', weight: 1, title: 'Under the pines', text: 'Quiet.' },
    // A gate that never holds: the picker must read it and skip it, so the command's
    // condition reader is exercised without changing which variant is chosen.
    {
      id: 'variant.gated',
      weight: 1,
      when: { flag: 'test.never.set' },
      title: 'Behind the pines',
      text: 'Not here.',
    },
  ],
  provenance: { confidence: 'fictional', sources: [] },
})
index.wilds.set('wild.test', wildDef)
const honorDeedEntry: HonorEntry = HonorEntrySchema.parse({
  id: 'honor.test.deed',
  kind: 'deed',
  title: 'A test hand',
  text: 'A test hand.',
  deed: 'helped',
  provenance: { confidence: 'fictional', sources: [] },
})
const honorGateEntry: HonorEntry = HonorEntrySchema.parse({
  id: 'honor.test.gate',
  kind: 'gate',
  title: 'A test gate',
  text: 'A test gate.',
  requires: 10,
  escapes: [
    {
      id: 'honor.test.gate.restitution',
      kind: 'restitution',
      title: 'Pay the wall',
      text: 'Pay the wall.',
      silver: 4,
    },
  ],
  provenance: { confidence: 'fictional', sources: [] },
})
index.honors.set('honor.test.deed', honorDeedEntry)
index.honors.set('honor.test.gate', honorGateEntry)

function start(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({
    seed: 'reduce-001',
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus', 'route.ugarit-inland'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    ...overrides,
  })
}

function run(state: GameState, command: Command, content: ContentIndex = index): CommandResult {
  return reduce(state, command, content)
}

/** A content index with placed coasts, for the command table's `explore` row. */
function withPlacedCoasts(): ContentIndex {
  const content = testContent()
  const ugarit = content.destinations.get('dest.ugarit')
  const cyprus = content.destinations.get('dest.cyprus')
  if (!ugarit || !cyprus) throw new Error('test destinations missing')
  const ugaritGeo = { lon: 35.6, lat: 35.6 }
  const cyprusGeo = { lon: 32.8, lat: 34.8 }
  content.destinations.set(ugarit.id, {
    ...ugarit,
    geo: ugaritGeo,
    mapPosition: project(ugaritGeo),
  })
  content.destinations.set(cyprus.id, {
    ...cyprus,
    geo: cyprusGeo,
    mapPosition: project(cyprusGeo),
  })
  return content
}

/** A content index with one scheduled service, for the command table's `book` row. */
function withFerry(): ContentIndex {
  const content = testContent()
  const route = content.routes.get('route.ugarit-cyprus')
  if (!route) throw new Error('test route missing')
  content.routes.set(route.id, {
    ...route,
    services: [
      {
        id: 'service.test-ferry',
        name: 'The morning ferry',
        mode: 'mode.coastal',
        owner: { kind: 'faction', id: 'faction.ugarit.palace' },
        capacity: 20,
        every: 7,
        offset: 2,
      },
    ],
  })
  return content
}

function apply(state: GameState, command: Command): GameState {
  const result = run(state, command)
  if (result.rejected) throw new Error(`unexpected rejection: ${result.rejected.reason}`)
  return result.state
}

describe('buy', () => {
  it('takes money, adds cargo, and emits sequenced events', () => {
    const state = start()
    const result = run(state, { type: 'buy', item: 'good.grain', quantity: 2 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.money).toBe(92)
    expect(result.state.player.inventory).toEqual([
      { item: 'good.grain', quantity: 2, costBasis: 8 },
    ])
    expect(result.events.map((entry) => entry.event.type)).toEqual(['MoneyChanged', 'ItemChanged'])
    expect(result.events.map((entry) => entry.sequence)).toEqual([1, 2])
  })

  it('rejects what the player cannot afford, carry, or find', () => {
    const poor = start({ money: 1 })
    expect(run(poor, { type: 'buy', item: 'good.grain', quantity: 1 }).rejected?.reason).toBe(
      'You cannot afford that.',
    )

    const loaded = start({ capacity: 2 })
    expect(
      run(loaded, { type: 'buy', item: 'good.grain', quantity: 2 }).rejected?.reason,
    ).toContain('cannot hold')

    expect(run(start(), { type: 'buy', item: 'good.nothing', quantity: 1 }).rejected?.reason).toBe(
      'This market does not sell that.',
    )
    expect(run(start(), { type: 'buy', item: 'good.grain', quantity: 0 }).rejected?.reason).toBe(
      'Choose a whole number of goods to buy.',
    )
    expect(run(start(), { type: 'buy', item: 'good.grain', quantity: 999 }).rejected?.reason).toBe(
      'There is not that much on offer.',
    )
  })

  it('computes a haggled price from the local language', () => {
    const fluent = start({ languages: { 'lang.akkadian': { xp: 200, tier: 'fluent' } } })
    const conversation = run(fluent, { type: 'buy', item: 'good.grain', quantity: 1 })
    expect(conversation.state.player.money).toBe(96)
  })

  it('records what the purchase cost and releases it as the cargo is sold', () => {
    const bought = apply(start(), { type: 'buy', item: 'good.grain', quantity: 2 })
    expect(bought.player.inventory).toEqual([{ item: 'good.grain', quantity: 2, costBasis: 8 }])

    const sold = apply(bought, { type: 'sell', item: 'good.grain', quantity: 1 })
    expect(sold.player.inventory).toEqual([{ item: 'good.grain', quantity: 1, costBasis: 4 }])
    expect(sold.player.money).toBe(95)
  })
})

describe('provision', () => {
  it('buys a day of food or water at the market and keeps within the skin', () => {
    const food = run(start({ food: 3, water: 3, money: 10 }), {
      type: 'provision',
      supply: 'food',
      quantity: 2,
    })
    expect(food.rejected).toBeUndefined()
    expect(food.state.player.food).toBe(5)
    expect(food.state.player.money).toBe(6)

    // The first water of the day is drawn free from the town's well or river.
    const water = run(start({ food: 3, water: 3, money: 10 }), {
      type: 'provision',
      supply: 'water',
      quantity: 2,
    })
    expect(water.rejected).toBeUndefined()
    expect(water.state.player.water).toBe(5)
    expect(water.state.player.money).toBe(9)
  })

  it('draws one free waterskin a day, then pays a seller for more', () => {
    const first = run(start({ water: 3, money: 10 }), {
      type: 'provision',
      supply: 'water',
      quantity: 1,
    })
    expect(first.rejected).toBeUndefined()
    expect(first.state.player.money).toBe(10)

    const second = run(first.state, { type: 'provision', supply: 'water', quantity: 1 })
    expect(second.rejected).toBeUndefined()
    expect(second.state.player.money).toBe(9)

    const tomorrow = run(second.state, { type: 'advanceTime', days: 1 })
    const next = run(tomorrow.state, { type: 'provision', supply: 'water', quantity: 1 })
    expect(next.rejected).toBeUndefined()
    expect(next.state.player.money).toBe(9)
  })

  it('charges every skin at a dry stop, even the first of the day', () => {
    const dry = testContent()
    const ugarit = dry.destinations.get('dest.ugarit')
    if (!ugarit) throw new Error('the test port is missing')
    dry.destinations.set('dest.ugarit', {
      ...ugarit,
      waterAccess: { kind: 'dry', note: 'The cisterns are shut to strangers.' },
    })

    const first = run(
      start({ water: 3, money: 10 }),
      { type: 'provision', supply: 'water', quantity: 1 },
      dry,
    )
    expect(first.rejected).toBeUndefined()
    expect(first.state.player.money).toBe(9)

    const second = run(first.state, { type: 'provision', supply: 'water', quantity: 1 }, dry)
    expect(second.rejected).toBeUndefined()
    expect(second.state.player.money).toBe(8)
  })

  it('caps supplies by the caravan and refuses the day past the number', () => {
    const small = start({ capacity: 10, water: 4, money: 10 })
    const filled = run(small, { type: 'provision', supply: 'water', quantity: 2 })
    expect(filled.rejected).toBeUndefined()
    expect(filled.state.player.water).toBe(6)
    expect(filled.state.player.money).toBe(9)

    expect(
      run(filled.state, { type: 'provision', supply: 'water', quantity: 1 }).rejected?.reason,
    ).toBe('You cannot carry more than 6 days.')
  })

  it('opens carried grain only when a rest runs out of Food', () => {
    const result = run(
      start({ health: 1, food: 0, water: 4, inventory: [{ item: 'good.grain', quantity: 2 }] }),
      { type: 'rest', days: 3 },
    )

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.health).toBe(7)
    expect(result.state.player.food).toBe(0)
    expect(result.state.player.inventory).toEqual([])
    expect(result.events.map((entry) => entry.event.type)).toContain('GrainOpened')
  })

  it('refuses a full skin or a purse that cannot cover it', () => {
    expect(
      run(start({ food: 12 }), { type: 'provision', supply: 'food', quantity: 1 }).rejected?.reason,
    ).toBe('You cannot carry more than 12 days.')
    expect(
      run(start({ money: 1 }), { type: 'provision', supply: 'food', quantity: 1 }).rejected?.reason,
    ).toBe('You cannot pay for that much food.')
  })
})

describe('rest', () => {
  it('draws on supplies and heals a measured amount', () => {
    const result = run(start({ health: 1, food: 4, water: 4 }), { type: 'rest', days: 3 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.health).toBe(7)
    expect(result.state.player.food).toBe(2)
    expect(result.state.player.water).toBe(2)
    expect(result.state.calendar.day).toBe(3)
  })

  it('refuses a rest the traveller cannot provision', () => {
    expect(run(start({ food: 1, water: 1 }), { type: 'rest', days: 3 }).rejected?.reason).toBe(
      'You do not have the provisions to rest that long.',
    )
  })
})

describe('buy', () => {
  it('leaves bought grain as cargo', () => {
    const result = run(start({ food: 2, water: 5 }), {
      type: 'buy',
      item: 'good.grain',
      quantity: 1,
    })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.food).toBe(2)
    expect(result.state.player.inventory).toEqual([
      { item: 'good.grain', quantity: 1, costBasis: 4 },
    ])
  })
})

describe('sell', () => {
  it('removes cargo and pays for it', () => {
    const state = start({ inventory: [{ item: 'good.copper', quantity: 2 }] })
    const result = run(state, { type: 'sell', item: 'good.copper', quantity: 1 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.inventory).toEqual([{ item: 'good.copper', quantity: 1 }])
    expect(result.state.player.money).toBeGreaterThan(100)
  })

  it('releases a proportional share of cost when only part of a stack is sold', () => {
    const state = start({
      inventory: [{ item: 'good.copper', quantity: 3, costBasis: 10 }],
    })
    const result = run(state, { type: 'sell', item: 'good.copper', quantity: 1 })

    expect(result.state.player.inventory).toEqual([
      { item: 'good.copper', quantity: 2, costBasis: 7 },
    ])
  })

  it('refuses to sell what is not carried, or what is protected', () => {
    expect(run(start(), { type: 'sell', item: 'good.copper', quantity: 1 }).rejected?.reason).toBe(
      'You are not carrying that much.',
    )
    const protectedState = start({
      inventory: [{ item: 'good.copper', quantity: 1, protected: true }],
    })
    expect(
      run(protectedState, { type: 'sell', item: 'good.copper', quantity: 1 }).rejected?.reason,
    ).toBe('You are not carrying that much.')
  })
})

describe('talkTo and dialogue', () => {
  it('opens a conversation and records the meeting in the index', () => {
    const result = run(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.pending).toMatchObject({
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.amnit.meeting',
      node: 'greet',
    })
    expect(result.state.knowledge.characterIndex['char.ugarit.amnit']?.name).toBe('Amnit')
  })

  it('refuses to talk to someone who is not here', () => {
    expect(
      run(start(), { type: 'talkTo', character: 'char.cyprus.kinyras' }).rejected?.reason,
    ).toBe('Kinyras is not here.')
    expect(run(start(), { type: 'talkTo', character: 'char.nobody' }).rejected?.reason).toBe(
      'There is no one of that name here.',
    )
  })

  it('names the speaker when the traveller tries to talk over an open scene', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    expect(run(opened, { type: 'talkTo', character: 'char.ugarit.amnit' }).rejected?.reason).toBe(
      'Amnit is still speaking. Answer the scene first.',
    )
  })

  it('applies a choice effect and advances the node', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    const chosen = run(opened, { type: 'chooseDialogue', choice: 0 })

    expect(chosen.rejected).toBeUndefined()
    expect(chosen.state.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)
    expect(chosen.state.narrative.pending).toMatchObject({ node: 'laughs' })
  })

  it('ends the scene when a choice has no next node', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    const ended = run(opened, { type: 'chooseDialogue', choice: 1 })

    expect(ended.state.narrative.pending).toBeNull()
    expect(ended.events.map((entry) => entry.event.type)).toContain('DialogueEnded')
  })

  it('hides a choice whose conditions fail and rejects it when forced', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    const laughs = apply(opened, { type: 'chooseDialogue', choice: 0 })
    const scene = deriveScene(laughs, index, createDslContent(index))

    expect(scene?.choices.map((choice) => choice.available)).toEqual([false, true])
    expect(run(laughs, { type: 'chooseDialogue', choice: 0 }).rejected?.reason).toBe(
      'You cannot follow where this would lead.',
    )
  })

  it('shows a language variant once the player can read it', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    const laughs = apply(opened, { type: 'chooseDialogue', choice: 0 })
    const scene = deriveScene(laughs, index, createDslContent(index))
    expect(scene?.text).toBe('Then sit where the light is.')

    const fluent = apply(start({ languages: { 'lang.akkadian': { xp: 300, tier: 'deep' } } }), {
      type: 'talkTo',
      character: 'char.ugarit.amnit',
    })
    const fluentLaughs = apply(fluent, { type: 'chooseDialogue', choice: 0 })
    expect(deriveScene(fluentLaughs, index, createDslContent(index))?.text).toBe(
      'Then you will want the good end of the table.',
    )
  })

  it('rejects a nonsense answer', () => {
    const opened = apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' })
    expect(run(opened, { type: 'chooseDialogue', choice: 9 }).rejected?.reason).toBe(
      'That is not one of the answers available.',
    )
    expect(run(start(), { type: 'chooseDialogue', choice: 0 }).rejected?.reason).toBe(
      'There is nothing to answer.',
    )
  })
})

describe('travel', () => {
  it('rejects an unknown or unheard-of route', () => {
    expect(
      run(start(), { type: 'travel', route: 'route.none', mode: 'mode.coastal' }).rejected?.reason,
    ).toBe('There is no such crossing.')
    const unknowing = start({ knownRoutes: [] })
    expect(
      run(unknowing, { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' })
        .rejected?.reason,
    ).toBe('You have not heard of this crossing.')
  })

  it('rejects a mode that does not exist or cannot be paid for', () => {
    expect(
      run(start(), { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.flying' }).rejected
        ?.reason,
    ).toBe('There is no such way to travel.')

    const poor = start({ money: 1 })
    expect(
      run(poor, { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open' }).rejected
        ?.reason,
    ).toBe('You cannot pay the passage.')
  })

  it('rejects cargo heavier than the passage allows', () => {
    const heavy = start({ inventory: [{ item: 'good.copper', quantity: 6 }], capacity: 40 })
    expect(
      run(heavy, { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' }).rejected
        ?.reason,
    ).toBe('Your cargo is too heavy for this passage.')
  })

  it('departs without buying a place when the chosen way is not the service', () => {
    const result = run(
      start(),
      { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open' },
      withFerry(),
    )

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.journey?.mode).toBe('mode.open')
  })

  it('still requires a booking for the scheduled service itself', () => {
    const result = run(
      start(),
      { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' },
      withFerry(),
    )

    expect(result.rejected?.reason).toBe('Take a place aboard before you travel.')
  })

  it('departs, pays the fare, and puts the player on the route', () => {
    const result = run(start(), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.coastal',
    })
    expect(result.rejected).toBeUndefined()
    expect(result.state.player.money).toBe(92)
    expect(result.state.player.location).toBe('route.ugarit-cyprus')
    expect(result.state.narrative.journey).not.toBeNull()
    expect(result.events.map((entry) => entry.event.type)).toContain('JourneyStarted')
  })

  it('pays an open toll once, on top of the fare, and reports it', () => {
    const tolled = testContent()
    const route = tolled.routes.get('route.ugarit-cyprus')
    if (!route) throw new Error('test route missing')
    tolled.routes.set(route.id, {
      ...route,
      gates: [
        {
          id: 'gate.test.toll',
          kind: 'toll',
          when: { all: [] },
          note: 'The harbour toll is unpaid.',
          fee: 3,
        },
      ],
    })

    const charged = reduce(
      start(),
      { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' },
      tolled,
    )
    const baseline = run(start(), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.coastal',
    })

    expect(charged.rejected).toBeUndefined()
    expect(charged.state.player.money).toBe(baseline.state.player.money - 3)
    const paid = charged.events.filter((entry) => entry.event.type === 'TollPaid')
    expect(paid).toHaveLength(1)
    expect(paid[0]?.event).toMatchObject({
      type: 'TollPaid',
      route: 'route.ugarit-cyprus',
      gate: 'gate.test.toll',
      amount: 3,
    })
  })

  it('resolves every encounter and arrives at the destination', () => {
    let state = apply(start(), { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open' })

    for (let guard = 0; guard < 10 && state.narrative.pending; guard += 1) {
      state = apply(state, { type: 'resolveEncounter', choice: 0 })
    }

    expect(state.player.location).toBe('dest.cyprus')
    expect(state.narrative.journey).toBeNull()
    expect(state.knowledge.knownDestinations).toContain('dest.cyprus')
    expect(state.player.deeds.some((deed) => deed.kind === 'travelled')).toBe(true)
  })

  it('sails the corridor home from its far end', () => {
    let state = apply(start({ location: 'dest.cyprus' }), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.open',
    })

    expect(state.narrative.journey?.origin).toBe('dest.cyprus')
    expect(state.narrative.journey?.destination).toBe('dest.ugarit')

    for (let guard = 0; guard < 10 && state.narrative.pending; guard += 1) {
      state = apply(state, { type: 'resolveEncounter', choice: 0 })
    }

    expect(state.player.location).toBe('dest.ugarit')
    expect(state.narrative.journey).toBeNull()

    const deed = state.player.deeds.at(-1)
    expect(deed?.place).toBe('dest.ugarit')
    expect(deed?.subject).toBe('route.ugarit-cyprus')
  })

  it('resumes identically when the save is taken mid-crossing', () => {
    const departed = apply(start(), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.open',
    })
    const snapshot = JSON.parse(JSON.stringify(departed)) as GameState

    let direct = departed
    let resumed = snapshot
    for (let guard = 0; guard < 10 && direct.narrative.pending; guard += 1) {
      direct = apply(direct, { type: 'resolveEncounter', choice: 0 })
      resumed = apply(resumed, { type: 'resolveEncounter', choice: 0 })
    }

    expect(JSON.stringify(resumed)).toBe(JSON.stringify(direct))
  })

  it('refuses a second departure while already travelling', () => {
    const departed = apply(start(), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.open',
    })
    expect(
      run(departed, { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open' }).rejected
        ?.reason,
    ).toBe('You are already on the road.')
  })
})

describe('time', () => {
  it('advances the calendar and fires scheduled events', () => {
    const state = start()
    state.world.scheduled.push({ event: 'evt.test.letter', dueDay: 2 })

    const result = run(state, { type: 'advanceTime', days: 3 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.calendar.day).toBe(3)
    expect(result.state.knowledge.journalEntries).toContain('journal.test.letter')
    expect(result.events.map((entry) => entry.event.type)).toContain('EventFired')
    expect(result.state.world.scheduled).toHaveLength(0)
  })

  it('fires a once-only event only once', () => {
    const state = start()
    state.world.scheduled.push({ event: 'evt.test.letter', dueDay: 1 })
    const first = apply(state, { type: 'advanceTime', days: 1 })

    first.world.scheduled.push({ event: 'evt.test.letter', dueDay: 5 })
    const second = apply(first, { type: 'advanceTime', days: 5 })
    expect(
      second.knowledge.journalEntries.filter((id) => id === 'journal.test.letter'),
    ).toHaveLength(1)
  })

  it('does not fire an event whose scope excludes the player', () => {
    const state = start({ location: 'dest.cyprus' })
    state.world.scheduled.push({ event: 'evt.test.letter', dueDay: 1 })
    const result = apply(state, { type: 'advanceTime', days: 1 })
    expect(result.knowledge.journalEntries).not.toContain('journal.test.letter')
  })

  it('rejects impossible time jumps and a montage on the road', () => {
    expect(run(start(), { type: 'advanceTime', days: -1 }).rejected?.reason).toBe(
      'Time cannot pass that way.',
    )
    expect(run(start(), { type: 'advanceTime', days: 400 }).rejected?.reason).toBe(
      'Time cannot pass that way.',
    )
    const departed = apply(start(), {
      type: 'travel',
      route: 'route.ugarit-cyprus',
      mode: 'mode.open',
    })
    // One day on the crossing is the crossing's own control (ADR-0088). A jump over the
    // day an authored beat belongs to is not, and neither is a rest off the road.
    expect(run(departed, { type: 'advanceTime', days: 1 }).rejected).toBeUndefined()
    expect(run(departed, { type: 'advanceTime', days: 2 }).rejected?.reason).toBe(
      'One day at a time on the crossing.',
    )
    expect(run(departed, { type: 'rest', days: 3 }).rejected?.reason).toBe(
      'You are already on the road.',
    )
  })

  it('rests for a bounded number of days', () => {
    expect(apply(start(), { type: 'rest', days: 3 }).calendar.day).toBe(3)
    const tired = start()
    tired.player.health = 1
    expect(apply(tired, { type: 'rest', days: 3 }).player.health).toBe(7)
    expect(run(start(), { type: 'rest', days: 0 }).rejected?.reason).toBe(
      'You can rest for between one and thirty days.',
    )
  })

  it('lets one authored daytime event fire before the night', () => {
    const state = start()
    state.player.flags['test.day'] = true
    const result = run(state, { type: 'advanceTime', days: 1 })

    expect(result.state.knowledge.journalEntries).toContain('journal.test.day')
    expect(
      result.events
        .map((entry) => entry.event)
        .filter((event) => event.type === 'EventFired')
        .map((event) => (event as { event: string }).event),
    ).toContain('evt.test.day')
  })

  it('lets one authored night event fire after a day at a place', () => {
    const state = start()
    state.player.flags['test.night'] = true
    const result = run(state, { type: 'advanceTime', days: 1 })

    expect(result.state.knowledge.journalEntries).toContain('journal.test.night')
    expect(
      result.events
        .map((entry) => entry.event)
        .filter((event) => event.type === 'EventFired')
        .map((event) => (event as { event: string }).event),
    ).toContain('evt.test.night')
  })

  it('does not draw a night event when no day has passed', () => {
    const state = start()
    state.player.flags['test.night'] = true
    const result = apply(state, { type: 'advanceTime', days: 0 })
    expect(result.knowledge.journalEntries).not.toContain('journal.test.night')
  })

  it('keeps a fired night event on cooldown for the next night', () => {
    const state = start()
    state.player.flags['test.night'] = true
    const first = run(state, { type: 'advanceTime', days: 1 })
    const second = run(first.state, { type: 'advanceTime', days: 1 })
    const fired = (result: CommandResult) =>
      result.events.filter(
        (entry) => entry.event.type === 'EventFired' && entry.event.event === 'evt.test.night',
      ).length

    expect(fired(first)).toBe(1)
    expect(fired(second)).toBe(0)
  })

  it('leaves the morning after a night with no eligible event', () => {
    const state = start({ location: 'dest.cyprus' })
    state.player.flags['test.night'] = true
    const morning = apply(state, { type: 'rest', days: 1 })

    expect(morning.calendar.day).toBe(1)
    expect(morning.narrative.pending).toBeNull()
    expect(morning.knowledge.journalEntries).not.toContain('journal.test.night')
  })
})

describe('reducer guarantees', () => {
  it('never mutates its input state', () => {
    const state = deepFreeze(start({ inventory: [{ item: 'good.copper', quantity: 1 }] }))
    expect(() =>
      reduce(state, { type: 'buy', item: 'good.grain', quantity: 1 }, index),
    ).not.toThrow()
    expect(() =>
      reduce(state, { type: 'talkTo', character: 'char.ugarit.amnit' }, index),
    ).not.toThrow()
    expect(state.player.money).toBe(100)
  })

  it('returns the original state and no events on rejection', () => {
    const state = start()
    const result = run(state, { type: 'buy', item: 'good.nothing', quantity: 1 })
    expect(result.state).toBe(state)
    expect(result.events).toEqual([])
    expect(result.rejected).toBeDefined()
  })

  it('numbers events monotonically across commands', () => {
    const first = run(start(), { type: 'buy', item: 'good.grain', quantity: 1 })
    const second = run(first.state, { type: 'buy', item: 'good.grain', quantity: 1 })

    expect(first.state.meta.eventSequence).toBe(2)
    expect(second.events[0]?.sequence).toBe(3)
  })

  it('is deterministic for the same state and commands', () => {
    const commands: Command[] = [
      { type: 'buy', item: 'good.grain', quantity: 1 },
      { type: 'talkTo', character: 'char.ugarit.amnit' },
      { type: 'chooseDialogue', choice: 0 },
      { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' },
    ]

    const runAll = () => {
      let state = start()
      for (const command of commands) {
        const result = reduce(state, command, index)
        if (!result.rejected) state = result.state
      }
      return JSON.stringify(state)
    }

    expect(runAll()).toBe(runAll())
  })

  it('rejects resolving an encounter when nothing is waiting', () => {
    expect(run(start(), { type: 'resolveEncounter', choice: 0 }).rejected?.reason).toBe(
      'There is nothing to answer.',
    )
  })

  it('rejects an unknown command without throwing', () => {
    const result = reduce(start(), { type: 'teleport' } as unknown as Command, index)
    expect(result.rejected?.reason).toBe('That is not something you can do.')
  })
})

/**
 * One row per command: the intent that succeeds on a fresh state, the intent that must be
 * refused, and the exact reason. `state` is a factory because two commands need a scene or
 * a journey already open.
 */
const commandTable: {
  type: CommandType
  /** A command may need its own content index, as `book` needs an authored service. */
  index?: ContentIndex
  state: () => GameState
  accepted: Command
  rejected: Command
  reason: string
}[] = [
  {
    type: 'chooseChoice',
    state: () => {
      const state = start()
      state.narrative.pending = {
        kind: 'dialogue',
        dialogue: 'dlg.test.arrival',
        node: 'gate',
      }
      return state
    },
    accepted: { type: 'chooseChoice', choiceId: 'declare' },
    rejected: { type: 'chooseChoice', choiceId: 'missing' },
    reason: 'There is nothing to answer.',
  },
  {
    type: 'advanceTime',
    state: () => start(),
    accepted: { type: 'advanceTime', days: 2 },
    rejected: { type: 'advanceTime', days: 400 },
    reason: 'Time cannot pass that way.',
  },
  {
    type: 'book',
    index: withFerry(),
    state: () => start(),
    accepted: { type: 'book', route: 'route.ugarit-cyprus', service: 'service.test-ferry' },
    rejected: { type: 'book', route: 'route.none', service: 'service.test-ferry' },
    reason: 'There is no such crossing.',
  },
  {
    type: 'abandonContract',
    state: () => {
      const state = start()
      state.narrative.contracts.push({
        contract: 'contract.test',
        status: 'open',
        acceptedDay: 0,
        dueDay: 3,
        reward: 1,
      })
      return state
    },
    accepted: { type: 'abandonContract', contract: 'contract.test' },
    rejected: { type: 'abandonContract', contract: 'contract.test' },
    reason: 'That contract is not open.',
  },
  {
    type: 'giveUpBooking',
    state: () => {
      const state = start()
      state.narrative.booking = {
        service: 'service.test-ferry',
        route: 'route.ugarit-cyprus',
        mode: 'mode.coastal',
        owner: 'faction.ugarit.palace',
        departureDay: 2,
        farePaid: 8,
      }
      return state
    },
    accepted: { type: 'giveUpBooking' },
    rejected: { type: 'giveUpBooking' },
    reason: 'You have not taken a place aboard.',
  },
  {
    type: 'rest',
    state: () => start(),
    accepted: { type: 'rest', days: 2 },
    rejected: { type: 'rest', days: 0 },
    reason: 'You can rest for between one and thirty days.',
  },
  {
    type: 'travel',
    state: () => start(),
    accepted: { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.coastal' },
    rejected: { type: 'travel', route: 'route.none', mode: 'mode.coastal' },
    reason: 'There is no such crossing.',
  },
  {
    type: 'survivalAction',
    state: () => {
      const state = apply(start(), {
        type: 'travel',
        route: 'route.ugarit-cyprus',
        mode: 'mode.coastal',
      })
      state.narrative.pending = null
      return state
    },
    accepted: { type: 'survivalAction', action: 'camp' },
    rejected: { type: 'survivalAction', action: 'camp' },
    reason: 'You are not on the road.',
  },
  {
    type: 'work',
    state: () => start(),
    accepted: { type: 'work', days: 1 },
    rejected: { type: 'work', days: 0 },
    reason: 'You can work between one and seven days.',
  },
  {
    type: 'explore',
    index: withPlacedCoasts(),
    state: () => start(),
    accepted: {
      type: 'explore',
      ...project({ lon: 33.1, lat: 34.4 }),
      mode: 'boat',
    },
    rejected: {
      type: 'explore',
      ...project({ lon: 45, lat: 25 }),
      mode: 'foot',
    },
    // A mark deep in Arabia has no landfall on its side of the ground: the leg cannot even
    // start toward it. The reason names the direction rather than refusing all far marks.
    reason: 'No landfall lies between Ugarit and that mark. Mark another point.',
  },
  {
    type: 'buy',
    state: () => start(),
    accepted: { type: 'buy', item: 'good.grain', quantity: 1 },
    rejected: { type: 'buy', item: 'good.nothing', quantity: 1 },
    reason: 'This market does not sell that.',
  },
  {
    type: 'provision',
    state: () => start({ food: 3, water: 3 }),
    accepted: { type: 'provision', supply: 'food', quantity: 1 },
    rejected: { type: 'provision', supply: 'food', quantity: 0 },
    reason: 'That is not something you can do.',
  },
  {
    type: 'sell',
    state: () => start({ inventory: [{ item: 'good.copper', quantity: 1 }] }),
    accepted: { type: 'sell', item: 'good.copper', quantity: 1 },
    rejected: { type: 'sell', item: 'good.copper', quantity: 1 },
    reason: 'You are not carrying that much.',
  },
  {
    type: 'talkTo',
    state: () => start(),
    accepted: { type: 'talkTo', character: 'char.ugarit.amnit' },
    rejected: { type: 'talkTo', character: 'char.nobody' },
    reason: 'There is no one of that name here.',
  },
  {
    type: 'resolveEncounter',
    state: () =>
      apply(start(), { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open' }),
    accepted: { type: 'resolveEncounter', choice: 0 },
    rejected: { type: 'resolveEncounter', choice: 0 },
    reason: 'There is nothing to answer.',
  },
  {
    type: 'chooseDialogue',
    state: () => apply(start(), { type: 'talkTo', character: 'char.ugarit.amnit' }),
    accepted: { type: 'chooseDialogue', choice: 0 },
    rejected: { type: 'chooseDialogue', choice: 0 },
    reason: 'There is nothing to answer.',
  },
  {
    type: 'conflictMove',
    state: () => {
      const state = start()
      state.player.money = 50
      state.narrative.conflict = {
        encounter: 'conflict.test',
        variant: 'variant.test',
        phase: 'parley',
        round: 0,
        distance: 2,
        morale: 4,
        condition: 4,
        fledFailed: false,
        ended: null,
        log: [],
      }
      return state
    },
    accepted: { type: 'conflictMove', move: 'bribe' },
    rejected: { type: 'conflictMove', move: 'fight' },
    reason: 'There is nothing in front of you.',
  },
  {
    type: 'leaveConflict',
    state: () => {
      const state = start()
      state.narrative.conflict = {
        encounter: 'conflict.test',
        variant: 'variant.test',
        phase: 'fight',
        round: 1,
        distance: 0,
        morale: 1,
        condition: 3,
        fledFailed: false,
        ended: { kind: 'routed', peace: false, loot: false },
        log: ['fight'],
      }
      return state
    },
    accepted: { type: 'leaveConflict' },
    rejected: { type: 'leaveConflict' },
    reason: 'There is nothing in front of you.',
  },
  {
    type: 'wildAction',
    state: () => {
      const state = start()
      state.narrative.wild = { place: 'wild.test', variant: 'variant.test', taken: 0 }
      return state
    },
    accepted: { type: 'wildAction', action: 'forage' },
    rejected: { type: 'wildAction', action: 'forage' },
    reason: 'You are not out in the wild.',
  },
  {
    type: 'enterWild',
    state: () => start(),
    accepted: { type: 'enterWild', place: 'wild.test' },
    rejected: { type: 'enterWild', place: 'wild.missing' },
    reason: 'That place is not in the content.',
  },
  {
    type: 'visitPlace',
    state: () => start(),
    accepted: { type: 'visitPlace', place: 'act.ugarit.market' },
    rejected: { type: 'visitPlace', place: 'act.cyprus.market' },
    reason: 'That place is not in this town.',
  },
  {
    type: 'honorDeed',
    state: () => start(),
    accepted: { type: 'honorDeed', entry: 'honor.test.deed', caught: false },
    rejected: { type: 'honorDeed', entry: 'honor.missing', caught: false },
    reason: 'That deed is not in the content.',
  },
  {
    type: 'honorGate',
    state: () => start(),
    accepted: { type: 'honorGate', gate: 'honor.test.gate' },
    rejected: { type: 'honorGate', gate: 'honor.missing' },
    reason: 'That gate is not in the content.',
  },
  {
    type: 'crime',
    state: () => start(),
    accepted: { type: 'crime', entry: 'crime.test' },
    rejected: { type: 'crime', entry: 'crime.missing' },
    reason: 'That is not a crime anyone here has heard of.',
  },
  {
    type: 'leaveWild',
    state: () => {
      const state = start()
      state.narrative.wild = { place: 'wild.test', variant: 'variant.test', taken: 1 }
      return state
    },
    accepted: { type: 'leaveWild' },
    rejected: { type: 'leaveWild' },
    reason: 'You are not out in the wild.',
  },
]

describe('every command', () => {
  it('covers every name in the registry', () => {
    expect(commandTable.map((entry) => entry.type).sort()).toEqual(commandNames())
  })

  it.each(commandTable)(
    'applies $type and numbers its events',
    ({ state, accepted, index: content }) => {
      const before = state()
      const base = before.meta.eventSequence
      const result = run(before, accepted, content)

      expect(result.rejected).toBeUndefined()
      expect(result.events.length).toBeGreaterThan(0)
      expect(result.events.map((entry) => entry.sequence)).toEqual(
        result.events.map((_, offset) => base + offset + 1),
      )
      expect(result.state.meta.eventSequence).toBe(base + result.events.length)
    },
  )

  it.each(commandTable)(
    'refuses $type with its reason and no side effects',
    ({ rejected, reason, index: content }) => {
      // Every refusal in the table is one a fresh state produces, so the accepted path's
      // extra setup (a scene, a journey) cannot make the rejected intent legal.
      const before = start({ inventory: [] })
      const result = run(before, rejected, content)

      expect(result.rejected?.reason).toBe(reason)
      expect(result.events).toEqual([])
      expect(result.state).toBe(before)
    },
  )

  it.each(commandTable)(
    'runs $type identically twice from one state',
    ({ state, accepted, index: content }) => {
      expect(JSON.stringify(run(state(), accepted, content))).toBe(
        JSON.stringify(run(state(), accepted, content)),
      )
    },
  )

  it.each(commandTable)(
    'leaves a deep-frozen state untouched for $type',
    ({ state, accepted, rejected, index: content }) => {
      const frozen = deepFreeze(state())
      const before = JSON.stringify(frozen)
      const active = content ?? index

      expect(() => reduce(frozen, accepted, active)).not.toThrow()
      expect(() => reduce(frozen, rejected, active)).not.toThrow()
      expect(JSON.stringify(frozen)).toBe(before)
    },
  )
})

describe('a day of harbor work', () => {
  it('pays three shekels, spends one day and one reserve', () => {
    const before = start()
    const result = run(before, { type: 'work', days: 1 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.money).toBe(before.player.money + 3)
    expect(result.state.player.health).toBe(before.player.health - 1)
    expect(result.state.calendar.day).toBe(before.calendar.day + 1)
  })

  it('refuses work where there is no harbour, market or workshop', () => {
    const result = run(start({ location: 'dest.nowhere' }), { type: 'work', days: 1 })

    expect(result.rejected?.reason).toBe('There is no work here.')
    expect(result.events).toEqual([])
  })

  it('hires an inland traveller at a market, not only at a quay', () => {
    const before = start({ location: 'dest.cyprus', money: 0, health: 1 })
    const result = run(before, { type: 'work', days: 1 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.money).toBe(3)
  })

  it('still spends a reserve above the last one', () => {
    const result = run(start({ location: 'dest.cyprus', money: 0, health: 2 }), {
      type: 'work',
      days: 1,
    })

    expect(result.state.player.health).toBe(1)
  })

  it('never spends the last reserve of health', () => {
    const result = run(start({ location: 'dest.cyprus', money: 0, health: 1 }), {
      type: 'work',
      days: 1,
    })

    expect(result.state.player.health).toBe(1)
  })
})

describe('a traveller who has collapsed in a settlement', () => {
  it('rests a day without provisions and comes back with one reserve', () => {
    const before = start({ location: 'dest.cyprus', health: 0, food: 0, water: 0 })
    const result = run(before, { type: 'rest', days: 1 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.health).toBe(1)
    expect(result.state.calendar.day).toBe(before.calendar.day + 1)
  })

  it('cannot lie up for several free days', () => {
    const result = run(start({ health: 0, food: 0, water: 0 }), { type: 'rest', days: 2 })

    expect(result.rejected?.reason).toBe('You can only lie up a day at a time.')
  })
})

describe('settled time and treatment', () => {
  it('clears thirst on an ordinary day in port, but not a fever', () => {
    const before = start({
      afflictions: [
        { id: 'aff.thirst', sinceDay: 0 },
        { id: 'aff.fever', sinceDay: 0 },
      ],
    })
    const result = run(before, { type: 'advanceTime', days: 1 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.afflictions.map((entry) => entry.id)).toEqual(['aff.fever'])
  })

  it('rest clears a fever as well as thirst', () => {
    const before = start({
      afflictions: [
        { id: 'aff.thirst', sinceDay: 0 },
        { id: 'aff.fever', sinceDay: 0 },
      ],
    })
    const result = run(before, { type: 'rest', days: 3 })

    expect(result.rejected).toBeUndefined()
    expect(result.state.player.afflictions).toEqual([])
  })
})

describe('the command registry', () => {
  it('registers every command with a schema and a handler', () => {
    expect(commandNames()).toEqual([
      'abandonContract',
      'advanceTime',
      'book',
      'buy',
      'chooseChoice',
      'chooseDialogue',
      'conflictMove',
      'crime',
      'enterWild',
      'explore',
      'giveUpBooking',
      'honorDeed',
      'honorGate',
      'leaveConflict',
      'leaveWild',
      'provision',
      'resolveEncounter',
      'rest',
      'sell',
      'survivalAction',
      'talkTo',
      'travel',
      'visitPlace',
      'wildAction',
      'work',
    ])

    for (const name of commandNames()) {
      expect(typeof COMMAND_REGISTRY[name].schema.safeParse).toBe('function')
      expect(typeof COMMAND_REGISTRY[name].run).toBe('function')
      expect(
        COMMAND_REGISTRY[name].schema.safeParse(
          commandTable.find((entry) => entry.type === name)?.accepted,
        ).success,
      ).toBe(true)
    }
  })

  it('reads a command name from the registry, not a switch', () => {
    for (const name of commandNames()) expect(commandTypeOf({ type: name })).toBe(name)
    expect(commandTypeOf({ type: 'teleport' })).toBeNull()
    expect(commandTypeOf({ type: '' })).toBeNull()
    expect(commandTypeOf({ type: 'toString' })).toBeNull()
  })

  it('refuses a malformed intent before any handler runs', () => {
    const broken = [
      { type: 'advanceTime' },
      { type: 'buy', item: '', quantity: 1 },
      { type: 'buy', item: 'good.grain', quantity: 1.5 },
      { type: 'talkTo', character: 5 },
      { type: 'travel', route: 'route.ugarit-cyprus', mode: 'mode.open', extra: true },
    ] as unknown as Command[]

    for (const command of broken) {
      const result = run(start(), command)
      expect(result.rejected?.reason).toBe('That is not something you can do.')
      expect(result.events).toEqual([])
    }
  })
})
