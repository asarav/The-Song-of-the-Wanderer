import { describe, expect, it } from 'vitest'

import { createDslContent, type ContractDef } from './content'
import { runEffects } from './dsl'
import { reduce } from './kernel'
import { RngCursor } from './rng'
import { createInitialState } from './state'
import { testContent } from './testing'
import { abandonContract, contractStatus, expireContracts, findContract } from './contracts'

const provenance = { confidence: 'fictional' as const, sources: [] }

const delivery: ContractDef = {
  id: 'contract.test.delivery',
  name: 'Carry the grain',
  issuer: { kind: 'character', id: 'char.ugarit.amnit' },
  kind: 'delivery',
  summary: 'Take two measures of grain to the test yard.',
  goal: {
    goods: [{ item: 'good.grain', quantity: 2 }],
    destination: 'dest.ugarit',
    recipient: 'char.ugarit.amnit',
  },
  terms: [
    { when: { moneyAtLeast: 50 }, reward: 30, deadlineDays: 20 },
    { reward: 20, deadlineDays: 10, penalty: 5 },
  ],
  onAccept: [{ items: { item: 'good.grain', quantity: 2 } }],
  onComplete: [{ relationship: { character: 'char.ugarit.amnit', delta: 1 } }],
  provenance,
}

const escort: ContractDef = {
  id: 'contract.test.escort',
  name: 'See her to the island',
  issuer: { kind: 'faction', id: 'faction.ugarit.merchants' },
  kind: 'escort',
  summary: 'Travel with Sibtu to the island.',
  goal: { character: 'char.ugarit.sibtu', destination: 'dest.cyprus' },
  terms: [{ reward: 25, deadlineDays: 12, penalty: 4 }],
  onAccept: [{ moveCharacter: { character: 'char.ugarit.sibtu', to: 'travelling' } }],
  onComplete: [{ moveCharacter: { character: 'char.ugarit.sibtu', to: 'dest.cyprus' } }],
  onFail: [
    { moveCharacter: { character: 'char.ugarit.sibtu', to: 'dest.ugarit' } },
    { relationship: { character: 'char.ugarit.sibtu', delta: -1 } },
  ],
  provenance,
}

const repeatableEscort: ContractDef = {
  ...escort,
  id: 'contract.test.repeatable-escort',
  name: 'See her home again',
  repeatable: true,
  onFail: [{ characterStatus: { character: 'char.ugarit.sibtu', status: 'missing' } }],
}

const letter: ContractDef = {
  id: 'contract.test.letter',
  name: 'Carry the sealed letter',
  issuer: { kind: 'character', id: 'char.ugarit.hannu' },
  kind: 'letter',
  summary: "Put the sealed letter in the recipient's hand.",
  goal: {
    pass: 'pass.test.letter',
    recipient: 'char.cyprus.shipti',
    destination: 'dest.cyprus',
  },
  terms: [{ reward: 12, deadlineDays: 14, penalty: 3 }],
  onAccept: [
    { grantPass: { id: 'pass.test.letter', kind: 'letter', text: 'A sealed test letter.' } },
  ],
  onFail: [{ revokePass: 'pass.test.letter' }],
  provenance,
}

const negotiated: ContractDef = {
  ...delivery,
  id: 'contract.test.negotiated',
  name: 'Grain on better terms',
  terms: [
    {
      when: { reputationBand: { key: 'dest.ugarit', band: 'noted' } },
      reward: 30,
      deadlineDays: 20,
    },
    {
      when: { languageAtLeast: { language: 'lang.akkadian', tier: 'conversational' } },
      reward: 25,
      deadlineDays: 15,
    },
    { reward: 15, deadlineDays: 10, penalty: 5 },
  ],
}

function index() {
  const index = testContent()
  index.contracts.set(delivery.id, delivery as never)
  index.contracts.set(escort.id, escort as never)
  index.contracts.set(letter.id, letter as never)
  index.contracts.set(repeatableEscort.id, repeatableEscort as never)
  index.contracts.set(negotiated.id, negotiated as never)
  return index
}

function content() {
  return createDslContent(index())
}

function state(money = 0) {
  const created = createInitialState({
    seed: 'contracts',
    location: 'dest.ugarit',
    money,
    capacity: 20,
  })
  created.narrative.characterStates['char.ugarit.sibtu'] = {
    status: 'alive',
    location: 'dest.ugarit',
    age: 'unknown',
    relationships: {},
    flags: {},
  }
  return created
}

function apply(effects: Parameters<typeof runEffects>[1], from: ReturnType<typeof state>) {
  return runEffects(from, effects, content(), new RngCursor(from.rng))
}

describe('contract terms', () => {
  it('takes the first matching authored term and leaves a signed deal alone', () => {
    const accepted = apply([{ acceptContract: { contract: delivery.id } }], state(100))
    expect(findContract(accepted.state, delivery.id)).toMatchObject({
      reward: 30,
      dueDay: 20,
      status: 'open',
    })
    accepted.state.player.money = 0
    expect(findContract(accepted.state, delivery.id)?.reward).toBe(30)

    const poor = apply([{ acceptContract: { contract: delivery.id } }], state(0))
    expect(findContract(poor.state, delivery.id)).toMatchObject({
      reward: 20,
      dueDay: 10,
      penalty: 5,
    })
  })

  it('selects terms by reputation and by language, in authored order', () => {
    const noted = state()
    noted.player.reputation['dest.ugarit'] = 'noted'
    expect(
      findContract(
        apply([{ acceptContract: { contract: negotiated.id } }], noted).state,
        negotiated.id,
      )?.reward,
    ).toBe(30)

    const speaker = state()
    speaker.player.languages['lang.akkadian'] = { xp: 70, tier: 'conversational' }
    expect(
      findContract(
        apply([{ acceptContract: { contract: negotiated.id } }], speaker).state,
        negotiated.id,
      )?.reward,
    ).toBe(25)

    expect(
      findContract(
        apply([{ acceptContract: { contract: negotiated.id } }], state()).state,
        negotiated.id,
      )?.reward,
    ).toBe(15)
  })
})

describe('contract lifecycle', () => {
  it('accepts once, pays once and consumes the goods at the destination', () => {
    const accepted = apply([{ acceptContract: { contract: delivery.id } }], state())
    expect(contractStatus(accepted.state, delivery.id, 'open')).toBe(true)
    expect(accepted.state.player.inventory).toEqual([{ item: 'good.grain', quantity: 2 }])
    expect(accepted.events[0]).toMatchObject({ type: 'ContractAccepted', reward: 20, dueDay: 10 })

    const duplicate = apply([{ acceptContract: { contract: delivery.id } }], accepted.state)
    expect(duplicate.events).toEqual([])

    const completed = apply([{ completeContract: { contract: delivery.id } }], accepted.state)
    expect(findContract(completed.state, delivery.id)).toMatchObject({
      status: 'completed',
      reward: 20,
      closedDay: 0,
    })
    expect(completed.state.player.money).toBe(20)
    expect(completed.state.player.inventory).toEqual([])
    expect(completed.state.narrative.relationships['char.ugarit.amnit']?.trust).toBe(1)
    expect(completed.events).toContainEqual({
      type: 'ContractCompleted',
      contract: delivery.id,
      reward: 20,
    })

    const again = apply([{ completeContract: { contract: delivery.id } }], completed.state)
    expect(again.state.player.money).toBe(20)
    expect(again.events).toEqual([])
  })

  it('refuses completion in the wrong place or without the goods', () => {
    const accepted = apply([{ acceptContract: { contract: delivery.id } }], state())
    const elsewhere = apply([{ completeContract: { contract: delivery.id } }], {
      ...accepted.state,
      player: { ...accepted.state.player, location: 'dest.cyprus' },
    })
    expect(elsewhere.events).toEqual([])
    expect(findContract(elsewhere.state, delivery.id)?.status).toBe('open')

    const missing = apply([{ completeContract: { contract: delivery.id } }], {
      ...accepted.state,
      player: { ...accepted.state.player, inventory: [] },
    })
    expect(missing.events).toEqual([])
    expect(findContract(missing.state, delivery.id)?.status).toBe('open')
  })

  it('moves an escorted character and returns them home on failure', () => {
    const accepted = apply([{ acceptContract: { contract: escort.id } }], state())
    expect(accepted.state.narrative.characterStates['char.ugarit.sibtu']?.location).toBe(
      'travelling',
    )
    const arrived = apply([{ completeContract: { contract: escort.id } }], {
      ...accepted.state,
      player: { ...accepted.state.player, location: 'dest.cyprus' },
    })
    expect(findContract(arrived.state, escort.id)?.status).toBe('completed')
    expect(arrived.state.narrative.characterStates['char.ugarit.sibtu']?.location).toBe(
      'dest.cyprus',
    )

    const started = apply([{ acceptContract: { contract: escort.id } }], state())
    const abandoned = apply([{ abandonContract: { contract: escort.id } }], started.state)
    expect(findContract(abandoned.state, escort.id)).toMatchObject({
      status: 'abandoned',
      closedDay: 0,
    })
    expect(abandoned.state.player.money).toBe(0)
    expect(abandoned.state.narrative.characterStates['char.ugarit.sibtu']?.location).toBe(
      'dest.ugarit',
    )
    expect(abandoned.state.narrative.relationships['char.ugarit.sibtu']?.trust).toBe(-1)
    expect(abandoned.events).toContainEqual({
      type: 'ContractFailed',
      contract: escort.id,
      reason: 'abandoned',
    })

    const again = apply([{ abandonContract: { contract: escort.id } }], abandoned.state)
    expect(again.events).toEqual([])
    expect(again.state.narrative.relationships['char.ugarit.sibtu']?.trust).toBe(-1)
  })

  it('signs a repeatable job again only once its row is closed, and keeps one row', () => {
    const id = repeatableEscort.id
    const accepted = apply([{ acceptContract: { contract: id } }], state())
    expect(contractStatus(accepted.state, id, 'open')).toBe(true)

    const twice = apply([{ acceptContract: { contract: id } }], accepted.state)
    expect(twice.events).toEqual([])
    expect(twice.state.narrative.contracts.filter((entry) => entry.contract === id)).toHaveLength(1)

    const arrived = apply([{ completeContract: { contract: id } }], {
      ...accepted.state,
      player: { ...accepted.state.player, location: 'dest.cyprus' },
    })
    expect(findContract(arrived.state, id)?.status).toBe('completed')

    const again = apply([{ acceptContract: { contract: id } }], arrived.state)
    expect(contractStatus(again.state, id, 'open')).toBe(true)
    expect(again.state.narrative.contracts.filter((entry) => entry.contract === id)).toHaveLength(1)
    expect(findContract(again.state, id)?.closedDay).toBeUndefined()
  })

  it('leaves the traveller missing when the road takes them, and finds them again', () => {
    const id = repeatableEscort.id
    const accepted = apply([{ acceptContract: { contract: id } }], state())
    const lost = apply([{ abandonContract: { contract: id } }], accepted.state)
    expect(lost.state.narrative.characterStates['char.ugarit.sibtu']?.status).toBe('missing')

    const found = apply([{ acceptContract: { contract: id } }], lost.state)
    expect(found.state.narrative.characterStates['char.ugarit.sibtu']).toMatchObject({
      status: 'alive',
      location: 'travelling',
    })
  })

  it('grants a letter on acceptance and revokes it on delivery or failure', () => {
    const accepted = apply([{ acceptContract: { contract: letter.id } }], state())
    expect(
      accepted.state.narrative.passes.find((pass) => pass.id === 'pass.test.letter')?.revokedDay,
    ).toBeUndefined()

    const delivered = apply([{ completeContract: { contract: letter.id } }], {
      ...accepted.state,
      player: { ...accepted.state.player, location: 'dest.cyprus' },
    })
    expect(findContract(delivered.state, letter.id)?.status).toBe('completed')
    expect(
      delivered.state.narrative.passes.find((pass) => pass.id === 'pass.test.letter')?.revokedDay,
    ).toBe(0)

    const failed = apply([{ abandonContract: { contract: letter.id } }], accepted.state)
    expect(findContract(failed.state, letter.id)?.status).toBe('abandoned')
    expect(
      failed.state.narrative.passes.find((pass) => pass.id === 'pass.test.letter')?.revokedDay,
    ).toBe(0)
  })

  it('fails an expired contract once, with its penalty', () => {
    const accepted = apply([{ acceptContract: { contract: escort.id } }], state(10))
    accepted.state.calendar.day = 13

    expect(expireContracts({ state: accepted.state, events: [] })).toEqual([escort.id])
    expect(findContract(accepted.state, escort.id)).toMatchObject({
      status: 'failed',
      closedDay: 13,
    })
    expect(accepted.state.player.money).toBe(6)
    expect(expireContracts({ state: accepted.state, events: [] })).toEqual([])
  })

  it('fails an open contract at its authored point, before the due day', () => {
    const accepted = apply([{ acceptContract: { contract: escort.id } }], state(10))
    const record = findContract(accepted.state, escort.id)
    if (!record) throw new Error('the contract must be open')
    record.pointOfNoReturnDay = 11
    accepted.state.calendar.day = 12

    expect(expireContracts({ state: accepted.state, events: [] })).toEqual([escort.id])
    expect(findContract(accepted.state, escort.id)).toMatchObject({
      status: 'failed',
      closedDay: 12,
    })
  })

  it('leaves an open contract alone on its point day', () => {
    const accepted = apply([{ acceptContract: { contract: escort.id } }], state(10))
    const record = findContract(accepted.state, escort.id)
    if (!record) throw new Error('the contract must be open')
    record.pointOfNoReturnDay = 12
    accepted.state.calendar.day = 12

    expect(expireContracts({ state: accepted.state, events: [] })).toEqual([])
    expect(findContract(accepted.state, escort.id)?.status).toBe('open')
  })

  it('applies onFail exactly once on expiry, even when time advances again', () => {
    const accepted = apply([{ acceptContract: { contract: escort.id } }], state(10))

    const expired = reduce(accepted.state, { type: 'advanceTime', days: 13 }, index())
    expect(expired.rejected).toBeUndefined()
    expect(findContract(expired.state, escort.id)?.status).toBe('failed')
    expect(expired.state.narrative.characterStates['char.ugarit.sibtu']?.location).toBe(
      'dest.ugarit',
    )
    expect(expired.state.narrative.relationships['char.ugarit.sibtu']?.trust).toBe(-1)
    expect(expired.state.player.money).toBe(6)

    const again = reduce(expired.state, { type: 'advanceTime', days: 10 }, index())
    expect(again.state.narrative.relationships['char.ugarit.sibtu']?.trust).toBe(-1)
    expect(again.state.player.money).toBe(6)
    expect(again.events.filter((entry) => entry.event.type === 'ContractFailed')).toEqual([])
  })

  it('is deterministic for the same save', () => {
    const start = state(100)
    const first = apply([{ acceptContract: { contract: delivery.id } }], start)
    const second = apply([{ acceptContract: { contract: delivery.id } }], start)
    expect(first.state).toEqual(second.state)
    expect(first.events).toEqual(second.events)
  })

  it('leaves an unknown contract untouched', () => {
    const ctx = { state: state(), content: content(), events: [] }
    const untouched = apply([{ acceptContract: { contract: 'contract.missing' } }], state())
    expect(untouched.state.narrative.contracts).toEqual([])
    expect(abandonContract(ctx, 'contract.missing')).toBe(false)
  })
})
