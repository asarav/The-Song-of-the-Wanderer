import { describe, expect, it } from 'vitest'

import type { ThreadView } from '@engine/views'
import { filterJournalEntries, filterThreads } from './journal'

const entry = (id: string, title: string, text: string) => ({ id, title, text })

const entries = [
  entry('journal.a', 'A price agreed', 'Kinyras buys grain at the yard price and sells copper.'),
  entry('journal.b', "Sibtu's household", 'She weaves and has three more pairs of hands.'),
  entry('journal.c', 'The gate’s errand', 'The palace wants a seal carried to Cyprus.'),
]

describe('journal index filter', () => {
  it('keeps every entry in order when nothing is asked', () => {
    expect(filterJournalEntries(entries, '')).toEqual(entries)
    expect(filterJournalEntries(entries, '   ')).toEqual(entries)
  })

  it('finds an entry by its title', () => {
    expect(filterJournalEntries(entries, 'price').map((item) => item.id)).toEqual(['journal.a'])
  })

  it('finds an entry by a word inside it', () => {
    expect(filterJournalEntries(entries, 'hands').map((item) => item.id)).toEqual(['journal.b'])
  })

  it('ignores case and padding', () => {
    expect(filterJournalEntries(entries, '  CYPRUS ').map((item) => item.id)).toEqual(['journal.c'])
  })

  it('keeps the newest-first order the engine gave', () => {
    expect(filterJournalEntries(entries, 'e').map((item) => item.id)).toEqual([
      'journal.a',
      'journal.b',
      'journal.c',
    ])
  })

  it('has nothing to show when nothing matches', () => {
    expect(filterJournalEntries(entries, 'elephant')).toEqual([])
  })
})

function thread(
  id: string,
  state: ThreadView['state'],
  returnPlace: string,
  overrides: Partial<ThreadView> = {},
): ThreadView {
  return {
    id,
    title: id,
    next: `Next for ${id}`,
    giverName: 'A giver',
    returnPlace,
    returnName: returnPlace,
    lastChange: 'Opened today.',
    state,
    source: 'promise',
    ...overrides,
  }
}

describe('thread index filter', () => {
  const here = 'dest.ugarit'
  const rows = [
    thread('open-here', 'open', here, { title: 'The gate errand' }),
    thread('open-away', 'waiting', 'dest.cyprus', {
      title: 'The seal on the share',
      next: 'Answer Kinyras.',
      giverName: 'Kinyras',
    }),
    thread('closed', 'closed', here, { title: 'The grain contract' }),
    thread('failed', 'failed', 'dest.byblos', {
      title: 'The cedar debt',
      returnName: 'Byblos',
    }),
  ]

  it('keeps only live work in the active list', () => {
    expect(filterThreads(rows, 'active', here, '').map((row) => row.id)).toEqual([
      'open-here',
      'open-away',
    ])
  })

  it('keeps only live work answerable here in the here list', () => {
    expect(filterThreads(rows, 'here', here, '').map((row) => row.id)).toEqual(['open-here'])
  })

  it('shows closed, failed and lost threads only under done', () => {
    expect(filterThreads(rows, 'done', here, '').map((row) => row.id)).toEqual(['closed', 'failed'])
  })

  it('searches the title, next step, giver and return place', () => {
    expect(filterThreads(rows, 'all', here, 'kinyras').map((row) => row.id)).toEqual(['open-away'])
    expect(filterThreads(rows, 'all', here, 'byblos').map((row) => row.id)).toEqual(['failed'])
    expect(filterThreads(rows, 'all', here, 'answer').map((row) => row.id)).toEqual(['open-away'])
  })

  it('brings threads answerable here to the top without reordering each group', () => {
    expect(filterThreads(rows, 'all', here, '').map((row) => row.id)).toEqual([
      'open-here',
      'closed',
      'open-away',
      'failed',
    ])
  })
})
