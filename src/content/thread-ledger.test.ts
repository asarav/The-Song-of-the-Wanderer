/**
 * The Thread ledger (M9-T08b decision: a derived Journal view, not a saved quest).
 *
 * These tests read the real pack: an open contract, an open promise and a running arc
 * each produce a row with a title, a next line, who gave it, where to return and what
 * changed. A row whose source has no return address is left out rather than guessed,
 * and a thread's state is read from its source record.
 */

import { describe, expect, it } from 'vitest'

import { createInitialState, type GameState } from '@engine/state'
import { deriveThreads, deriveTownBoard } from '@engine/views'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const CONTRACT = 'contract.ugarit.grain-palace'
const PROMISE = 'promise.sibtu.cloth'
const ARC = 'arc.amnit.ledger'

function game(): GameState {
  return createInitialState({
    seed: 'thread-ledger',
    location: 'dest.ugarit',
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    knownRoutes: ['route.ugarit-emar', 'route.ugarit-cyprus'],
  })
}

function withContract(state: GameState, status: 'open' | 'completed' = 'open'): void {
  state.narrative.contracts.push({
    contract: CONTRACT,
    status,
    acceptedDay: 1,
    dueDay: 30,
    reward: 18,
    ...(status === 'completed' ? { closedDay: 12 } : {}),
  })
}

function withPromise(state: GameState, status: 'open' | 'broken' = 'open'): void {
  state.narrative.promises.push({
    id: PROMISE,
    character: 'char.ugarit.sibtu',
    kind: 'debt',
    owedBy: 'player',
    text: 'Five shekels for Sibtu’s cloth, once it is sold',
    openedDay: 2,
    dueDay: 9,
    status,
  })
}

function withArc(state: GameState, stranded = false, known = true): void {
  const arc = index.arcs.get(ARC)
  if (!arc) throw new Error('the pack is missing the ledger arc')
  state.narrative.arcStates[ARC] = {
    arc: ARC,
    owner: arc.owner,
    current: arc.beats[0]?.id ?? 'terms',
    flags: known ? { 'thread.known': true } : {},
    lastAdvanced: 4,
    visibility: 'player-present',
    stranded,
  }
}

describe('deriveThreads', () => {
  it('reads an open contract as a thread with a title, a next line and a return address', () => {
    const state = game()
    withContract(state)

    const thread = deriveThreads(state, index).find((row) => row.id === CONTRACT)
    const def = index.contracts.get(CONTRACT)
    const destination = def?.goal.destination ?? ''

    expect(thread).toBeDefined()
    expect(thread?.source).toBe('contract')
    expect(thread?.title).toBe(def?.name)
    expect(thread?.next.length).toBeGreaterThan(0)
    expect(thread?.giverName.length).toBeGreaterThan(0)
    expect(thread?.returnPlace).toBe(destination)
    expect(thread?.returnName).toBe(index.destinations.get(destination)?.name)
    expect(thread?.lastChange).toContain('Accepted')
    expect(thread?.state).toBe('open')
  })

  it('moves an overdue contract to waiting and a completed one to closed', () => {
    const overdue = game()
    withContract(overdue)
    overdue.narrative.contracts[0]!.dueDay = 0
    overdue.calendar.day = 5
    expect(deriveThreads(overdue, index).find((row) => row.id === CONTRACT)?.state).toBe('waiting')

    const completed = game()
    withContract(completed, 'completed')
    const thread = deriveThreads(completed, index).find((row) => row.id === CONTRACT)
    expect(thread?.state).toBe('closed')
    expect(thread?.lastChange).toContain('Completed')
  })

  it('reads a promise as a thread to return to the person who holds it', () => {
    const state = game()
    withPromise(state)

    const thread = deriveThreads(state, index).find((row) => row.id === PROMISE)
    expect(thread?.source).toBe('promise')
    expect(thread?.title).toBe('Five shekels for Sibtu’s cloth, once it is sold')
    expect(thread?.next).toBe('Settle it with Sibtu.')
    expect(thread?.giverName).toBe('Sibtu')
    expect(thread?.returnName).toBe('Ugarit')
    expect(thread?.state).toBe('open')
  })

  it('reads a broken promise as failed and a stranded arc as lost', () => {
    const broken = game()
    withPromise(broken, 'broken')
    broken.narrative.promises[0]!.closedDay = 7
    const brokenThread = deriveThreads(broken, index).find((row) => row.id === PROMISE)
    expect(brokenThread?.state).toBe('failed')
    expect(brokenThread?.next).toBe('Broken. The ledger remembers.')
    expect(brokenThread?.lastChange).toContain('Broken')

    const settled = game()
    withPromise(settled)
    settled.narrative.promises[0]!.status = 'settled'
    settled.narrative.promises[0]!.closedDay = 8
    const settledThread = deriveThreads(settled, index).find((row) => row.id === PROMISE)
    expect(settledThread?.state).toBe('closed')
    expect(settledThread?.next).toBe('Kept. Nothing more is owed.')
    expect(settledThread?.lastChange).toContain('Kept')

    const stranded = game()
    withArc(stranded, true)
    expect(deriveThreads(stranded, index).find((row) => row.id === ARC)?.state).toBe('lost')
  })

  it('reads the running arc by its current beat', () => {
    const state = game()
    withArc(state)

    const arc = index.arcs.get(ARC)
    const thread = deriveThreads(state, index).find((row) => row.id === ARC)
    expect(thread?.source).toBe('arc')
    expect(thread?.title).toBe(arc?.title)
    expect(thread?.next).toBe(arc?.beats[0]?.title)
    expect(thread?.giverName).toBe('Amnit')
    expect(thread?.returnName).toBe('Ugarit')
    expect(thread?.state).toBe('open')
  })

  it('leaves out an arc whose owner the traveller has never met', () => {
    const state = game()
    withArc(state, false, false)

    expect(deriveThreads(state, index).some((row) => row.id === ARC)).toBe(false)
  })

  it('closes a resolved arc and fails an arc that ended badly', () => {
    const resolved = game()
    withArc(resolved)
    const arc = index.arcs.get(ARC)
    if (!arc) throw new Error('the pack is missing the ledger arc')
    resolved.narrative.arcStates[ARC]!.current = 'settled'
    resolved.narrative.arcStates[ARC]!.visibility = 'offscreen'
    const closed = deriveThreads(resolved, index).find((row) => row.id === ARC)
    expect(closed?.state).toBe('closed')
    expect(closed?.lastChange).toContain('Resolved')
    expect(closed?.next).toBe(arc.resolutionStates[0]?.text)

    const failed = game()
    withArc(failed)
    failed.narrative.arcStates[ARC]!.current = 'bad-credit'
    failed.narrative.arcStates[ARC]!.visibility = 'offscreen'
    const lost = deriveThreads(failed, index).find((row) => row.id === ARC)
    expect(lost?.state).toBe('failed')
    expect(lost?.lastChange).toContain('Failed')
    expect(lost?.next).toBe(arc.failureStates[0]?.text)
  })

  it('leaves out a thread whose source has no return address', () => {
    const state = game()
    state.narrative.promises.push({
      id: 'promise.unknown.thread',
      character: 'char.unknown.person',
      kind: 'debt',
      owedBy: 'player',
      text: 'A debt with no place to answer it',
      openedDay: 2,
      status: 'open',
    })
    withArc(state)

    const threads = deriveThreads(state, index)
    expect(threads.some((row) => row.id === 'promise.unknown.thread')).toBe(false)
    expect(threads.every((row) => row.returnPlace.length > 0)).toBe(true)
    expect(threads.every((row) => row.returnName.length > 0)).toBe(true)
  })

  it('never prints a source id or an empty field in a row', () => {
    const state = game()
    withContract(state)
    withPromise(state)
    withArc(state)

    const threads = deriveThreads(state, index)
    expect(threads.length).toBe(3)
    for (const thread of threads) {
      for (const field of [
        thread.title,
        thread.next,
        thread.giverName,
        thread.returnName,
        thread.lastChange,
      ]) {
        expect(field.trim().length).toBeGreaterThan(0)
        expect(field).not.toMatch(/(arc|contract|promise|char|dest)\./)
      }
    }
  })
})

describe('deriveTownBoard', () => {
  it('shows only five open or waiting threads answerable at the current port', () => {
    const state = game()
    withPromise(state)
    for (let i = 1; i <= 5; i += 1) {
      state.narrative.promises.push({
        id: `promise.board.${i}`,
        character: 'char.ugarit.sibtu',
        kind: 'debt',
        owedBy: 'player',
        text: `A board debt ${i}`,
        openedDay: 2,
        status: 'open',
      })
    }

    const board = deriveTownBoard(state, index)
    expect(board.place).toBe('dest.ugarit')
    expect(board.threads).toHaveLength(5)
    expect(board.hidden).toBe(1)
    expect(board.threads.every((thread) => thread.returnPlace === 'dest.ugarit')).toBe(true)
    expect(
      board.threads.every((thread) => thread.state === 'open' || thread.state === 'waiting'),
    ).toBe(true)
  })

  it('leaves a closed thread off the board while keeping it in the ledger', () => {
    const state = game()
    withContract(state, 'completed')
    withPromise(state)

    expect(deriveThreads(state, index).some((thread) => thread.id === CONTRACT)).toBe(true)
    expect(deriveTownBoard(state, index).threads.some((thread) => thread.id === CONTRACT)).toBe(
      false,
    )
  })
})
