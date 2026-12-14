/**
 * The journal index.
 *
 * A long journal is a list before it is a text: the reader wants the entry about the
 * cloth, not every entry in order. Filtering is presentation over entries the engine has
 * already granted — it never decides what the traveler wrote, only what is shown.
 */

import type { JournalEntryView } from '@engine/journal'
import type { ThreadView } from '@engine/views'

export type ThreadFilter = 'active' | 'here' | 'done' | 'all'

export function threadIsLive(thread: ThreadView): boolean {
  return thread.state === 'open' || thread.state === 'waiting'
}

export function threadMatchesFilter(
  thread: ThreadView,
  filter: ThreadFilter,
  here: string,
): boolean {
  if (filter === 'active') return threadIsLive(thread)
  if (filter === 'here') return threadIsLive(thread) && thread.returnPlace === here
  if (filter === 'done') return !threadIsLive(thread)
  return true
}

/**
 * The Thread pane's one selection policy: narrow the derived ledger, search the fields
 * the player can see, then bring the threads answerable here to the top. The count and
 * the list both call this, so they cannot disagree.
 */
export function filterThreads(
  rows: readonly ThreadView[],
  filter: ThreadFilter,
  here: string,
  query: string,
): ThreadView[] {
  const needle = query.trim().toLowerCase()
  return rows
    .filter((thread) => {
      if (!threadMatchesFilter(thread, filter, here)) return false
      if (!needle) return true
      return [
        thread.title,
        thread.next,
        thread.giverName,
        thread.returnName,
        thread.lastChange,
      ].some((value) => value.toLowerCase().includes(needle))
    })
    .sort((a, b) => Number(b.returnPlace === here) - Number(a.returnPlace === here))
}

/** Match a journal entry by its title or by a word in its text, case and padding aside. */
export function filterJournalEntries(
  entries: readonly JournalEntryView[],
  query: string,
): JournalEntryView[] {
  const needle = query.trim().toLowerCase()
  if (needle === '') return [...entries]

  return entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(needle) || entry.text.toLowerCase().includes(needle),
  )
}
