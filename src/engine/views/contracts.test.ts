import { describe, expect, it } from 'vitest'

import type { ContractDef } from '../content'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveSelf } from './self'

const provenance = { confidence: 'fictional' as const, sources: [] }

const delivery: ContractDef = {
  id: 'contract.test.grain',
  name: 'Grain for the yard',
  issuer: { kind: 'character', id: 'char.ugarit.amnit' },
  kind: 'delivery',
  summary: 'Carry grain to the yard.',
  goal: {
    goods: [{ item: 'good.grain', quantity: 2 }],
    destination: 'dest.ugarit',
    recipient: 'char.ugarit.amnit',
  },
  terms: [{ reward: 20, deadlineDays: 10, penalty: 5 }],
  provenance,
}

const completed: ContractDef = {
  ...delivery,
  id: 'contract.test.escort',
  name: 'See her to the harbour',
  issuer: { kind: 'faction', id: 'faction.ugarit.palace' },
  kind: 'escort',
  summary: 'Travel with her.',
  goal: { character: 'char.ugarit.sibtu', destination: 'dest.ugarit' },
  terms: [{ reward: 15, deadlineDays: 6 }],
}

function state() {
  const created = createInitialState({ seed: 'contract-view', location: 'dest.ugarit' })
  created.narrative.contracts = [
    {
      contract: delivery.id,
      status: 'open',
      acceptedDay: 1,
      dueDay: 11,
      reward: 20,
      penalty: 5,
    },
    {
      contract: completed.id,
      status: 'completed',
      acceptedDay: 2,
      dueDay: 8,
      reward: 15,
      closedDay: 5,
    },
  ]
  return created
}

describe('contract view', () => {
  it('names the parties and goal without raw ids', () => {
    const index = testContent()
    index.contracts.set(delivery.id, delivery)
    index.contracts.set(completed.id, completed)

    const view = deriveSelf(state(), index)
    const row = view.contracts[0]
    expect(row).toMatchObject({
      id: delivery.id,
      name: 'Grain for the yard',
      issuerName: 'Amnit',
      destinationName: 'Ugarit',
      reward: 20,
      status: 'open',
    })
    expect(row?.summary.toLowerCase()).toContain('grain')
    expect(row?.summary).not.toContain('good.')
  })

  it('shows an unreadable penalty clause at basic speech and the amount at conversational', () => {
    const index = testContent()
    index.contracts.set(delivery.id, delivery)
    const basic = state()
    basic.player.languages['lang.akkadian'] = { xp: 20, tier: 'basic' }
    const unreadable = deriveSelf(basic, index).contracts[0]
    expect(unreadable?.reward).toBe(20)
    expect(unreadable?.penalty).toBeUndefined()
    expect(unreadable?.penaltyUnreadable).toBe(true)

    const conversational = state()
    conversational.player.languages['lang.akkadian'] = { xp: 70, tier: 'conversational' }
    const readable = deriveSelf(conversational, index).contracts[0]
    expect(readable?.penalty).toBe(5)
    expect(readable?.penaltyUnreadable).toBe(false)
  })

  it('lists open contracts before closed ones and keeps terms snapshotted', () => {
    const index = testContent()
    index.contracts.set(delivery.id, delivery)
    index.contracts.set(completed.id, completed)
    const view = state()
    const rows = deriveSelf(view, index).contracts
    expect(rows.map((row) => row.status)).toEqual(['open', 'completed'])

    view.player.reputation['dest.ugarit'] = 'noted'
    expect(deriveSelf(view, index).contracts[0]?.reward).toBe(20)
  })

  it('marks an open contract as overdue once its due day has passed', () => {
    const index = testContent()
    index.contracts.set(delivery.id, delivery)
    const view = state()
    view.calendar.day = 12
    const row = deriveSelf(view, index).contracts[0]
    expect(row?.status).toBe('open')
    expect(row?.overdue).toBe(true)

    view.calendar.day = 11
    expect(deriveSelf(view, index).contracts[0]?.overdue).toBe(false)
  })

  it('omits a contract whose definition has left the content', () => {
    const view = state()
    expect(deriveSelf(view, testContent()).contracts).toEqual([])
  })
})
