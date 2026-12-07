import { describe, expect, it } from 'vitest'

import { createInitialState, type ContractState, type GameState, type PromiseRecord } from './index'
import { collapseCame } from './collapse'

const REGION = 'region.levant'

function base(): GameState {
  const state = createInitialState({ seed: 'collapse', location: 'dest.ugarit' })
  state.calendar.day = 1200
  return state
}

function contract(id: string, fate?: 'kept' | 'lost' | 'changed'): ContractState {
  return {
    contract: id,
    status: 'open',
    acceptedDay: 1190,
    dueDay: 1210,
    reward: 5,
    ...(fate === undefined ? {} : { fate }),
  }
}

function promise(id: string, fate?: 'kept' | 'lost' | 'changed'): PromiseRecord {
  return {
    id,
    character: 'char.ugarit.amnit',
    kind: 'debt',
    owedBy: 'player',
    text: 'Five shekels, by the new moon.',
    openedDay: 1190,
    status: 'open',
    ...(fate === undefined ? {} : { fate }),
  }
}

function threads(fate?: 'kept' | 'lost' | 'changed'): GameState {
  const state = base()
  state.narrative.promises.push(promise('promise.fate', fate))
  state.narrative.contracts.push(contract('contract.fate', fate))
  return state
}

describe('the collapse', () => {
  it('records the day and the region the first time', () => {
    const state = base()
    collapseCame({ state, events: [] }, REGION)

    expect(state.narrative.collapse).toEqual({
      day: 1200,
      region: REGION,
      closed: [],
      opened: [],
      scattered: [],
      reformed: [],
      lostSilver: 0,
      lostGoods: [],
    })
  })

  it('keeps threads that declare they are kept', () => {
    const state = threads('kept')
    const plan = collapseCame({ state, events: [] }, REGION)

    if (!plan) throw new Error('the first collapse must come')
    expect(plan.lost).toEqual([])
    expect(plan.changed).toEqual([])
    expect(plan.undeclared).toEqual([])
    expect(state.narrative.promises[0]?.status).toBe('open')
    expect(state.narrative.contracts[0]?.status).toBe('open')
  })

  it('fails threads that declare they are lost, and only those', () => {
    const state = threads('lost')
    const plan = collapseCame({ state, events: [] }, REGION)

    if (!plan) throw new Error('the first collapse must come')
    expect(plan.lost).toEqual(['promise.fate', 'contract.fate'])
    expect(state.narrative.promises[0]).toMatchObject({ status: 'broken', closedDay: 1200 })
    expect(state.narrative.contracts[0]).toMatchObject({ status: 'failed', closedDay: 1200 })
  })

  it('flags changed threads for content to offer again, keeping them open', () => {
    const state = threads('changed')
    const plan = collapseCame({ state, events: [] }, REGION)

    if (!plan) throw new Error('the first collapse must come')
    expect(plan.changed).toEqual(['promise.fate', 'contract.fate'])
    expect(state.player.flags['collapse.changed:promise.fate']).toBe(true)
    expect(state.player.flags['collapse.changed:contract.fate']).toBe(true)
    expect(state.narrative.promises[0]?.status).toBe('open')
    expect(state.narrative.contracts[0]?.status).toBe('open')
  })

  it('reports an undeclared thread instead of inventing its fate', () => {
    const state = threads(undefined)
    const plan = collapseCame({ state, events: [] }, REGION)

    if (!plan) throw new Error('the first collapse must come')
    expect(plan.lost).toEqual([])
    expect(plan.changed).toEqual([])
    expect(plan.undeclared).toEqual(['promise.fate', 'contract.fate'])
    expect(state.narrative.promises[0]?.status).toBe('open')
    expect(state.narrative.contracts[0]?.status).toBe('open')
  })

  it('reports the lost and changed threads in one event', () => {
    const state = base()
    state.narrative.promises.push(promise('promise.lost', 'lost'))
    state.narrative.promises.push(promise('promise.changed', 'changed'))
    state.narrative.contracts.push(contract('contract.lost', 'lost'))
    const events: Parameters<typeof collapseCame>[0]['events'] = []

    collapseCame({ state, events }, REGION)

    expect(events).toEqual([
      {
        type: 'CollapseCame',
        day: 1200,
        region: REGION,
        lost: ['promise.lost', 'contract.lost'],
        changed: ['promise.changed'],
      },
    ])
  })

  it('happens once: a second call changes nothing and says so', () => {
    const state = threads('lost')
    const events: Parameters<typeof collapseCame>[0]['events'] = []

    expect(collapseCame({ state, events }, REGION)).not.toBeNull()
    events.length = 0
    expect(collapseCame({ state, events }, REGION)).toBeNull()
    expect(events).toEqual([
      { type: 'EffectSkipped', effect: 'collapse', reason: 'the collapse already came' },
    ])
    expect(state.narrative.collapse).toEqual({
      day: 1200,
      region: REGION,
      closed: [],
      opened: [],
      scattered: [],
      reformed: [],
      lostSilver: 0,
      lostGoods: [],
    })
  })

  it('leaves settled threads alone', () => {
    const state = base()
    state.narrative.promises.push({ ...promise('promise.settled', 'lost'), status: 'settled' })

    const plan = collapseCame({ state, events: [] }, REGION)

    if (!plan) throw new Error('the first collapse must come')
    expect(plan.lost).toEqual([])
    expect(state.narrative.promises[0]?.status).toBe('settled')
  })
})
