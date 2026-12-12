import { join } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { loadPacks } from '../../tools/content-lint'
import { buildContentIndex, createDslContent, type ContentIndex } from './content'
import { clauseReadable, forfeitLine } from './forfeit'
import { deriveScene } from './narrative'
import { createInitialState } from './state'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function atUgarit(seed = 'forfeit') {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = {
    kind: 'dialogue',
    dialogue: 'dlg.ugarit.amnit.meeting',
    node: 'greet',
  }
  return state
}

function speak(state: ReturnType<typeof createInitialState>, tier: 'fluent' | 'basic'): void {
  state.player.languages['lang.akkadian'] = { xp: 50, tier }
}

describe('the forfeit sentence', () => {
  it('names the silver, names the unreadable hand, or says nothing', () => {
    expect(forfeitLine(4, true)).toBe('Decline it and forfeit 4 shekels.')
    expect(forfeitLine(4, false)).toBe('The forfeit is written in a hand you cannot read.')
    expect(forfeitLine(0, true)).toBeUndefined()
    expect(forfeitLine(undefined, true)).toBeUndefined()
  })

  it('reads a clause only at the destination speech', () => {
    const state = atUgarit()
    expect(clauseReadable(state, index, 'dest.ugarit')).toBe(false)
    speak(state, 'basic')
    expect(clauseReadable(state, index, 'dest.ugarit')).toBe(false)
    speak(state, 'fluent')
    expect(clauseReadable(state, index, 'dest.ugarit')).toBe(true)
    expect(clauseReadable(state, index, 'dest.nowhere')).toBe(false)
  })
})

describe('the contract offer', () => {
  it('carries the forfeit before the answer is taken, and drops it once taken', () => {
    const state = atUgarit('forfeit-offer')
    speak(state, 'fluent')
    const content = createDslContent(index)

    const before = deriveScene(state, index, content)
    const palace = before?.choices.find((choice) => choice.id === 'the-palace-is-buying')
    expect(palace?.forfeit).toBe('Decline it and forfeit 4 shekels.')
    const quiet = before?.choices.find((choice) => choice.id === 'ask-about-the-winter')
    expect(quiet?.forfeit).toBeUndefined()

    state.narrative.contracts.push({
      contract: 'contract.ugarit.grain-palace',
      status: 'open',
      acceptedDay: 1,
      dueDay: 13,
      reward: 18,
      penalty: 4,
    })
    const after = deriveScene(state, index, content)
    // The answer to a contract already taken changes nothing, so it prices nothing.
    expect(after?.choices.find((choice) => choice.id === 'the-palace-is-buying')?.forfeit).toBe(
      undefined,
    )
  })

  it('says the clause cannot be read when the speech is short of it', () => {
    const state = atUgarit('forfeit-unreadable')
    const scene = deriveScene(state, index, createDslContent(index))
    const palace = scene?.choices.find((choice) => choice.id === 'the-palace-is-buying')
    expect(palace?.forfeit).toBe('The forfeit is written in a hand you cannot read.')
  })
})
