/**
 * The Journal surface.
 *
 * Threads are a master-detail ledger over contracts, promises and running arcs; entries,
 * codex and the session conversation are the other three readings. Everything shown is
 * derived from knowledge the traveller already has; the component owns presentation
 * state only.
 */

import { useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'

import { deriveCodex, deriveJournal } from '@engine/journal'
import { deriveThreads, type ThreadView } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { groupCodex } from './codex'
import { filterJournalEntries, filterThreads, threadIsLive, type ThreadFilter } from './journal'
import { filterLogLines, groupLogByDay, logDays } from './log'
import { Rich } from './reading'
import { splitBeats } from './story'
import './journal.css'

type JournalTab = 'threads' | 'entries' | 'codex' | 'log'

const THREAD_STATE_LABEL: Record<ThreadView['state'], string> = {
  open: 'Open',
  waiting: 'Waiting',
  closed: 'Closed',
  failed: 'Failed',
  lost: 'Lost',
}

const THREAD_SOURCE_LABEL: Record<ThreadView['source'], string> = {
  contract: 'Contract',
  promise: 'Promise',
  arc: 'Story',
}

const THREAD_FATE_LABEL = {
  kept: 'Kept through the collapse',
  lost: 'Lost in the collapse',
  changed: 'Changed by the collapse',
} as const

const THREAD_FILTERS: { id: ThreadFilter; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'here', label: 'Here' },
  { id: 'done', label: 'Done' },
  { id: 'all', label: 'All' },
]

/**
 * The thread index: every thread is one row, and the selected row gives the full
 * account beside it. Filters narrow the same derived ledger; none of them creates a
 * second record or a second rule.
 */
function ThreadIndex({
  rows,
  counts,
  here,
  filter,
  query,
  selected,
  onFilter,
  onQuery,
  onSelect,
}: {
  rows: ThreadView[]
  counts: Record<ThreadFilter, number>
  here: string
  filter: ThreadFilter
  query: string
  selected: ThreadView | undefined
  onFilter: (filter: ThreadFilter) => void
  onQuery: (query: string) => void
  onSelect: (id: string) => void
}) {
  return (
    <nav className="thread-nav" aria-label="Threads">
      <div className="thread-controls">
        <p className="codex-count">
          {counts.active} active · {counts.here} here
        </p>
        <label className="index-filter">
          <span className="index-filter-label">Find a thread</span>
          <input
            type="search"
            value={query}
            aria-label="Filter threads"
            onChange={(event) => onQuery(event.target.value)}
          />
        </label>
        <div className="thread-filters" role="group" aria-label="Filter threads">
          {THREAD_FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={filter === entry.id}
              aria-label={`${entry.label}: ${counts[entry.id]}`}
              onClick={() => onFilter(entry.id)}
            >
              {entry.label}
              <span className="thread-filter-count" aria-hidden="true">
                {counts[entry.id]}
              </span>
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="empty">
          {query.trim() ? 'No thread matches that search.' : 'No thread is in this list.'}
        </p>
      ) : (
        <ul className="thread-index">
          {rows.map((thread) => (
            <li key={thread.id}>
              <button
                type="button"
                aria-current={thread.id === selected?.id ? 'true' : undefined}
                onClick={() => onSelect(thread.id)}
                data-thread={thread.id}
              >
                <span className="thread-index-line">
                  <span className="thread-index-title">{thread.title}</span>
                  <span className={`thread-state ${thread.state}`}>
                    {THREAD_STATE_LABEL[thread.state]}
                  </span>
                </span>
                <span className="thread-index-next">{thread.next}</span>
                <span className="thread-index-meta">
                  {thread.returnPlace === here ? 'At this place' : `Return to ${thread.returnName}`}
                  {' · '}
                  {thread.giverName}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  )
}

function ThreadDetail({
  thread,
  here,
  onShowPlace,
}: {
  thread: ThreadView
  here: string
  onShowPlace: (place: string) => void
}) {
  const live = threadIsLive(thread)
  return (
    <article className="thread-detail" aria-live="polite" data-thread-detail={thread.id}>
      <p className="thread-kicker">
        {THREAD_SOURCE_LABEL[thread.source]} · {THREAD_STATE_LABEL[thread.state]}
      </p>
      <h3>{thread.title}</h3>
      {live && thread.returnPlace === here ? (
        <p className="thread-here">You can answer this here.</p>
      ) : null}
      <section className="thread-next">
        <h4>{live ? 'Stage' : 'Where it stands'}</h4>
        <p>{thread.next}</p>
        {thread.stakes ? <p className="thread-stakes">{thread.stakes}</p> : null}
      </section>
      <dl className="thread-meta">
        <div>
          <dt>Given by</dt>
          <dd>{thread.giverName}</dd>
        </div>
        <div>
          <dt>Return to</dt>
          <dd>
            {thread.returnName}
            {thread.returnPlace === here ? ' · you are here' : ''}
            {thread.returnPlace === here ? null : (
              <button
                type="button"
                className="btn small thread-map-link"
                onClick={() => onShowPlace(thread.returnPlace)}
              >
                Show on map
              </button>
            )}
          </dd>
        </div>
        <div>
          <dt>Last change</dt>
          <dd>{thread.lastChange}</dd>
        </div>
        {thread.pointOfNoReturn ? (
          <div>
            <dt>Point of no return</dt>
            <dd>{thread.pointOfNoReturn}</dd>
          </div>
        ) : null}
        {thread.fate ? (
          <div>
            <dt>After the collapse</dt>
            <dd>{THREAD_FATE_LABEL[thread.fate]}</dd>
          </div>
        ) : null}
      </dl>
    </article>
  )
}

/**
 * What the traveller has learned of the world, as one index. It lives in the Journal
 * because a learned thing is written down, not kept on a screen of its own.
 */
function CodexIndex() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const [selected, setSelected] = useState<string | null>(null)

  if (!state) return null
  const entries = deriveCodex(state, index)
  const shelves = groupCodex(entries)
  // The index reads by shelf, so open on the first entry of the first shelf rather than
  // on whatever the pack happened to load first.
  const active = entries.find((entry) => entry.id === selected) ?? shelves[0]?.entries[0]

  if (entries.length === 0) {
    return <p className="empty">Nothing has been entered in the codex yet.</p>
  }

  return (
    <div className="codex-layout">
      <nav className="codex-nav" aria-label="Codex entries">
        <p className="codex-count">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </p>
        {shelves.map((shelf) => (
          <div key={shelf.id} className="codex-group">
            <h4 className="codex-group-title">{shelf.label}</h4>
            <ul>
              {shelf.entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className={entry.id === active?.id ? 'codex-link active' : 'codex-link'}
                    aria-current={entry.id === active?.id ? 'true' : undefined}
                    onClick={() => setSelected(entry.id)}
                  >
                    {entry.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {active ? (
        <article className="entry codex-entry" aria-live="polite">
          <h3>{active.title}</h3>
          <JournalPassage key={active.id} text={active.text} beatArt={active.beatArt} />
        </article>
      ) : null}
    </div>
  )
}

export function Journal({ initialTab }: { initialTab?: JournalTab } = {}) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const log = useGameStore((s) => s.dialogueLog)
  const setScreen = useGameStore((s) => s.setScreen)
  const setMapPlace = useGameStore((s) => s.setMapPlace)
  const setMapDepth = useGameStore((s) => s.setMapDepth)
  const [tab, setTab] = useState<JournalTab>(() => {
    if (initialTab) return initialTab
    if (!state) return 'entries'
    // A ledger with only settled or failed rows is still a ledger: open it rather than
    // hiding it behind Entries, and start on the list that holds those rows.
    return deriveThreads(state, index).length > 0 ? 'threads' : 'entries'
  })
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null)
  const [selectedThread, setSelectedThread] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>(() => {
    if (!state) return 'active'
    const rows = deriveThreads(state, index)
    if (rows.some(threadIsLive)) return 'active'
    return rows.some((thread) => thread.state === 'closed' || thread.state === 'failed')
      ? 'done'
      : 'active'
  })
  const [threadQuery, setThreadQuery] = useState('')
  const [logQuery, setLogQuery] = useState('')
  const [logDay, setLogDay] = useState('all')

  if (!state) return null

  const here = state.player.location
  const entries = deriveJournal(state, index)
  const threads = deriveThreads(state, index)
  const shownEntries = filterJournalEntries(entries, query)
  // Keep the open entry if the filter still holds it; otherwise fall back to the newest.
  const activeEntry = shownEntries.find((entry) => entry.id === selectedEntry) ?? shownEntries[0]

  const liveThreads = threads.filter(threadIsLive)
  const threadCounts: Record<ThreadFilter, number> = {
    active: filterThreads(threads, 'active', here, '').length,
    here: filterThreads(threads, 'here', here, '').length,
    done: filterThreads(threads, 'done', here, '').length,
    all: filterThreads(threads, 'all', here, '').length,
  }
  const orderedThreads = filterThreads(threads, threadFilter, here, threadQuery)
  const activeThread =
    orderedThreads.find((thread) => thread.id === selectedThread) ?? orderedThreads[0]

  const said = filterLogLines(log, logQuery)
  const dates = logDays(log)
  const days = groupLogByDay(said).filter((day) => logDay === 'all' || day.date === logDay)

  const tabs: { id: JournalTab; label: string; ariaLabel: string; count?: number }[] = [
    {
      id: 'threads',
      label: 'Threads',
      // The tab counts the ledger, the same way Entries counts every entry; the active
      // total is printed in the pane and in the accessible name.
      ariaLabel: `Threads, ${threads.length}, ${liveThreads.length} active`,
      count: threads.length,
    },
    {
      id: 'entries',
      label: 'Entries',
      ariaLabel: `Entries, ${entries.length}`,
      count: entries.length,
    },
    { id: 'codex', label: 'Codex', ariaLabel: 'Codex' },
    {
      id: 'log',
      label: 'Conversation',
      ariaLabel: `Conversation, ${log.length} lines`,
      count: log.length,
    },
  ]

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    )
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (current < 0) return
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : event.key === 'ArrowLeft'
            ? (current - 1 + buttons.length) % buttons.length
            : (current + 1) % buttons.length
    event.preventDefault()
    setTab(tabs[next]?.id ?? 'threads')
    buttons[next]?.focus()
  }

  return (
    <section className="panel">
      <h2>Journal</h2>
      <p className="note">
        What is open, what the traveler wrote, and everything said since coming ashore.
      </p>

      <div
        className="tabs journal-tabs"
        role="tablist"
        aria-label="Journal sections"
        onKeyDown={handleTabKeyDown}
      >
        {tabs.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            id={`journal-tab-${entry.id}`}
            aria-label={entry.ariaLabel}
            aria-controls="journal-panel"
            aria-selected={tab === entry.id}
            tabIndex={tab === entry.id ? 0 : -1}
            onClick={() => setTab(entry.id)}
          >
            {entry.label}
            {entry.count === undefined ? null : (
              <span className="tab-count" aria-hidden="true">
                {entry.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* The panel does not scroll on its own, so it is not a Tab stop: the page scrolls,
          and every control inside it is already reachable (ADR-0091). */}
      <div
        id="journal-panel"
        className="journal-panel"
        role="tabpanel"
        aria-labelledby={`journal-tab-${tab}`}
      >
        {tab === 'threads' ? (
          threads.length === 0 ? (
            <p className="empty">Nothing is open. Ask at the gate or in the market.</p>
          ) : (
            <div className="thread-layout">
              <ThreadIndex
                rows={orderedThreads}
                counts={threadCounts}
                here={here}
                filter={threadFilter}
                query={threadQuery}
                selected={activeThread}
                onFilter={setThreadFilter}
                onQuery={setThreadQuery}
                onSelect={setSelectedThread}
              />
              {activeThread ? (
                <ThreadDetail
                  thread={activeThread}
                  here={here}
                  onShowPlace={(place) => {
                    setMapPlace(place)
                    setMapDepth('world')
                    setScreen('map')
                  }}
                />
              ) : null}
            </div>
          )
        ) : tab === 'entries' ? (
          entries.length === 0 ? (
            <p className="empty">Nothing written yet.</p>
          ) : (
            <div className="codex-layout journal-layout">
              <nav className="codex-nav" aria-label="Journal entries">
                <p className="codex-count">
                  {shownEntries.length === entries.length
                    ? `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`
                    : `${shownEntries.length} of ${entries.length} entries`}
                </p>
                <label className="index-filter">
                  <span className="index-filter-label">Find an entry</span>
                  <input
                    type="search"
                    value={query}
                    aria-label="Filter journal entries"
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
                {shownEntries.length === 0 ? (
                  <p className="empty">No entry matches that.</p>
                ) : (
                  <ul>
                    {shownEntries.map((entry) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          className={
                            entry.id === activeEntry?.id ? 'codex-link active' : 'codex-link'
                          }
                          aria-current={entry.id === activeEntry?.id ? 'true' : undefined}
                          onClick={() => setSelectedEntry(entry.id)}
                        >
                          {entry.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </nav>

              {activeEntry ? (
                <article key={activeEntry.id} className="entry codex-entry" aria-live="polite">
                  <h3>{activeEntry.title}</h3>
                  <JournalPassage text={activeEntry.text} beatArt={activeEntry.beatArt} />
                </article>
              ) : null}
            </div>
          )
        ) : tab === 'codex' ? (
          <CodexIndex />
        ) : (
          <div className="journal-log-panel">
            <div className="log-controls">
              <label className="index-filter">
                <span className="index-filter-label">Find a line</span>
                <input
                  type="search"
                  value={logQuery}
                  aria-label="Find in the conversation log"
                  onChange={(event) => setLogQuery(event.target.value)}
                />
              </label>
              <label className="log-day-select">
                <span>Day</span>
                <select value={logDay} onChange={(event) => setLogDay(event.target.value)}>
                  <option value="all">All days</option>
                  {dates.map((date) => (
                    <option key={date} value={date}>
                      {date}
                    </option>
                  ))}
                </select>
              </label>
              <p className="note">
                {said.length} {said.length === 1 ? 'line' : 'lines'} over {dates.length}{' '}
                {dates.length === 1 ? 'day' : 'days'}
              </p>
            </div>

            <p className="note">
              Oldest first. It clears when you leave the page and is not kept in your saved journey.
            </p>

            {log.length === 0 ? (
              <p className="empty">Nothing has been said yet.</p>
            ) : days.length === 0 ? (
              <p className="empty">Nothing said in this log matches that.</p>
            ) : (
              days.map((day) => (
                <section key={`${day.date}-${day.lines[0]?.key ?? ''}`} className="log-day-group">
                  <h3 className="log-day">{day.date}</h3>
                  <ul className="list log">
                    {day.lines.map((line, lineIndex) => (
                      <li key={`${lineIndex}-${line.key}`}>
                        <strong>{line.speaker ?? 'Narration'}</strong>
                        <div className="log-text">
                          {splitBeats(line.text).map((beat, beatIndex) => (
                            <p key={beatIndex}>
                              <Rich text={beat} />
                            </p>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * A journal entry is a ledger passage, not a scene: read it whole, with no Continue
 * control and no beat dots. The scene remains the only surface that paces prose.
 */
function JournalPassage({
  text,
  beatArt,
}: {
  text: string
  beatArt?: readonly string[] | undefined
}) {
  const art = artFor(beatArt?.[0])
  return (
    <div className="story journal-passage">
      {art ? (
        <figure className="passage-art journal-passage-art">
          <ArtPlate art={art} />
        </figure>
      ) : null}
      {text.split(/\n{2,}/).map((paragraph, index) => (
        <p key={index}>
          <Rich text={paragraph} />
        </p>
      ))}
    </div>
  )
}
