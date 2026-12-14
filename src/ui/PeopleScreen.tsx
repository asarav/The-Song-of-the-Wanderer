import { useState } from 'react'

import type { ContentIndex } from '@engine/content'
import {
  deriveCharacterIndex,
  deriveFactions,
  deriveLanguages,
  type LanguageView,
} from '@engine/journal'
import { formatDisplayDate } from '@engine/time'
import { deriveSelf, presentCharacters } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { deedKindLabel } from './labels'
import { shekels } from './units'

// --- people and record surface ---

function ConditionsPanel({ view }: { view: ReturnType<typeof deriveSelf> }) {
  const dispatch = useGameStore((s) => s.dispatch)

  return (
    <div className="record-panel">
      <h3>Your own account</h3>
      <p>
        <strong>{view.understanding.label}.</strong> {view.understanding.text}
      </p>
      <p className="note">
        {view.understanding.reason} · since {view.understanding.since}
      </p>
      {/* Honor is a band of words, never a number (ADR-0055); until C34 it had no readout at all. */}
      <p className="note">Honor: {view.honor.label}.</p>
      <p className="note">
        Road: {view.difficulty.name}
        {view.difficulty.hazardShift === 0
          ? ''
          : ` · ${view.difficulty.hazardShift > 0 ? '+' : ''}${view.difficulty.hazardShift}% road risk`}
        . {view.difficulty.note} This choice is fixed for the journey.
      </p>

      <h3>Conditions</h3>
      {view.afflictions.length === 0 ? (
        <p className="empty">Nothing is working on you just now.</p>
      ) : (
        <ul className="list">
          {view.afflictions.map((affliction) => (
            <li key={affliction.id}>
              <strong>{affliction.name}</strong>
              <span>
                {affliction.severity} · since day {affliction.sinceDay + 1}
              </span>
              <span className="note">{affliction.description}</span>
              {affliction.remedy ? <span className="note">{affliction.remedy}</span> : null}
            </li>
          ))}
        </ul>
      )}

      <h3>Obligations</h3>
      {view.obligations.length === 0 ? (
        <p className="empty">Nothing outstanding.</p>
      ) : (
        <ul className="list">
          {view.obligations.map((obligation) => (
            <li key={`${obligation.kind}-${obligation.id}`}>
              <strong>{obligation.name}</strong>
              <span>
                {obligation.direction === 'owes-you'
                  ? `Owes you ${obligation.amount}`
                  : obligation.direction === 'you-owe'
                    ? `You owe ${Math.abs(obligation.amount)}`
                    : obligation.direction === 'faction-owes-you'
                      ? `Faction obligation to you ${obligation.amount}`
                      : `Faction obligation ${Math.abs(obligation.amount)}`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Promises and debts</h3>
      <p className="note">
        A promise is something you said you would do. A debt is a fixed amount or thing you owe.
        Open records stay here until they are settled or broken.
      </p>
      {view.promises.length === 0 ? (
        <p className="empty">No promises or debts stand open.</p>
      ) : (
        <ul className="list">
          {view.promises.map((promise) => (
            <li key={promise.id}>
              <strong>{promise.text}</strong>
              <span>
                {promise.kind === 'debt' ? 'Debt' : 'Promise'} ·{' '}
                {promise.owedBy === 'player'
                  ? promise.kind === 'debt'
                    ? 'You owe'
                    : 'You promised'
                  : 'Promised to you'}{' '}
                · {promise.name} · {promise.band}
              </span>
              <span className="note">
                {promise.status === 'open'
                  ? promise.due
                    ? `Due ${promise.due}.`
                    : 'No day was named.'
                  : promise.status === 'broken'
                    ? `Broken; it was due ${promise.due ?? 'with no day named'}.`
                    : `Settled, from ${promise.opened}.`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Contracts</h3>
      {view.contracts.length === 0 ? (
        <p className="empty">No contract binds you.</p>
      ) : (
        <ul className="list">
          {view.contracts.map((contract) => (
            <li key={contract.id}>
              <strong>{contract.name}</strong>
              <span>
                {contract.issuerName} · {contract.kind} ·{' '}
                {contract.overdue ? 'overdue' : contract.status}
              </span>
              <span className="note">
                {contract.summary}. {contract.reward} shekels
                {contract.status === 'open'
                  ? contract.overdue
                    ? `, due ${contract.due}; the day has passed.`
                    : `, due ${contract.due}.`
                  : contract.status === 'completed'
                    ? `, paid ${contract.closed ?? contract.due}.`
                    : `; closed ${contract.closed ?? contract.due}.`}
              </span>
              {contract.penalty !== undefined ? (
                <span className="note">Penalty {contract.penalty} shekels.</span>
              ) : contract.penaltyUnreadable ? (
                <span className="note">
                  A penalty clause is written here in a hand you cannot read.
                </span>
              ) : null}
              {contract.status === 'open' ? (
                <>
                  {/* The price is named before the press, in the offer's own words (C38). */}
                  {contract.forfeit ? <span className="note">{contract.forfeit}</span> : null}
                  <button
                    type="button"
                    className="btn small"
                    title="Decline this contract and accept its failure consequences."
                    onClick={() => dispatch({ type: 'abandonContract', contract: contract.id })}
                  >
                    Set it down
                  </button>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <h3>What the road has taught you</h3>
      {view.knacks.length === 0 ? (
        <p className="empty">Nothing yet that a stranger would not also know.</p>
      ) : (
        <ul className="list">
          {view.knacks.map((knack) => (
            <li key={knack.id}>
              <strong>{knack.name}</strong>
              <span>{knack.text}</span>
              <span className="note">
                {knack.reason} · since {knack.since}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Deeds</h3>
      {view.deeds.length === 0 ? (
        <p className="empty">Nothing yet that anyone would remember.</p>
      ) : (
        <ul className="list">
          {view.deeds.map((deed) => (
            <li key={deed.id}>
              <strong>
                {deedKindLabel(deed.kind)} · {deed.subjectName}
              </strong>
              <span>
                {deed.placeName}, {deed.date}
              </span>
              {deed.consequence ? <span className="note">{deed.consequence}</span> : null}
            </li>
          ))}
        </ul>
      )}

      {view.reputation.length > 0 ? (
        <>
          <h3>Reputation</h3>
          <ul className="list">
            {view.reputation.map((entry) => (
              <li key={`reputation-${entry.id}`}>
                <strong>{entry.name}</strong>
                <span>{entry.band} reputation</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <details className="status-fold">
        <summary>
          <h3>Stories in motion ({view.arcs.length})</h3>
        </summary>
        {view.arcs.length === 0 ? (
          <p className="empty">Nothing is moving out of your sight.</p>
        ) : (
          <ul className="list">
            {view.arcs.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.title}</strong>
                <span>
                  {entry.beatTitle} · {entry.ownerName} · {entry.band}
                  {entry.stranded ? ' · stalled' : ''}
                </span>
                <span className="note">
                  {entry.visibility === 'player-present'
                    ? 'Waiting for you to be there.'
                    : 'Moving where you are not.'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </details>
    </div>
  )
}

export function People() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const [tab, setTab] = useState<'people' | 'languages' | 'factions' | 'record'>('people')

  if (!state) return null
  const people = deriveCharacterIndex(state, index, formatDisplayDate)
  const here = presentCharacters(state, state.player.location, index)
  const hereIds = new Set(here.map((person) => person.id))
  const languages = deriveLanguages(state, index)
  const factions = deriveFactions(state, index)
  const self = deriveSelf(state, index)

  return (
    <section className="panel">
      <h2>People</h2>
      <p className="note">
        Faces you have met, what you speak, who has noticed you, and what is working on you.
      </p>

      <div className="tabs" role="group" aria-label="People views">
        <button type="button" aria-pressed={tab === 'people'} onClick={() => setTab('people')}>
          People <span className="tab-count">{people.length}</span>
        </button>
        <button
          type="button"
          aria-pressed={tab === 'languages'}
          onClick={() => setTab('languages')}
        >
          Languages <span className="tab-count">{languages.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'factions'} onClick={() => setTab('factions')}>
          Factions <span className="tab-count">{factions.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'record'} onClick={() => setTab('record')}>
          Record
        </button>
      </div>

      <div hidden={tab !== 'people'}>
        {people.length === 0 ? (
          <p className="empty">You have not met anyone worth remembering.</p>
        ) : (
          <ul className="list">
            {people.map((person) => {
              const art = artFor(index.characters.get(person.id)?.art)
              return (
                <li key={person.id} className="person">
                  {art ? (
                    <img className="portrait" src={art.src} alt={art.alt} loading="lazy" />
                  ) : null}
                  <strong>
                    {person.name}
                    {hereIds.has(person.id) ? ' · here now' : ''}
                  </strong>
                  <span>
                    {person.lastSeen
                      ? `Last seen: ${person.lastSeen.placeName}, ${person.lastSeen.date}`
                      : 'Not placed'}
                  </span>
                  <span className="note">Regard: {person.band}</span>
                  {person.notes.map((note) => (
                    <span key={note} className="note">
                      {note}
                    </span>
                  ))}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div hidden={tab !== 'languages'}>
        {languages.length === 0 ? <p className="empty">You speak nothing yet.</p> : null}
        <ul className="list">
          {languages.map((language) => (
            <LanguageRow key={language.id} language={language} showProgress />
          ))}
        </ul>
        <p className="note">
          Language never unlocks trade; it changes what you understand and how well you bargain.
        </p>
      </div>
      <div hidden={tab !== 'factions'}>
        {factions.length === 0 ? <p className="empty">No faction has noticed you yet.</p> : null}
        <table className="table">
          <thead>
            <tr>
              <th>Faction</th>
              <th>Kind</th>
              <th>Standing</th>
            </tr>
          </thead>
          <tbody>
            {factions.map((faction) => (
              <tr key={faction.id}>
                <td>{faction.name}</td>
                <td>{faction.type}</td>
                <td>{faction.band}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div hidden={tab !== 'record'}>
        <ConditionsPanel view={self} />
      </div>
    </section>
  )
}

/** One line for a character who will speak for the traveller, or null. */
export function interpreterLine(index: ContentIndex, id: string): string | null {
  const interpreter = index.characters.get(id)?.interpreter
  if (!interpreter) return null
  const names = [
    ...new Set(
      interpreter.pairs.flatMap((pair) => [
        index.languages.get(pair.from)?.name ?? pair.from,
        index.languages.get(pair.to)?.name ?? pair.to,
      ]),
    ),
  ]
  return `Interpreter: ${names.join(' ↔ ')} · ${shekels(interpreter.fee)}`
}

function LanguageRow({
  language,
  showProgress = false,
}: {
  language: LanguageView
  /** The Languages screen adds the distance to the next tier; Status stays compact. */
  showProgress?: boolean
}) {
  return (
    <li>
      <strong>{language.name}</strong>
      <span>
        {showProgress && language.family ? `${language.family} · ` : ''}
        {showProgress && language.script ? `${language.script} · ` : ''}
        {language.tier}
        {showProgress && language.through ? ` (through ${language.through})` : ''}
        {' · '}
        {language.xp} xp
        {showProgress && language.studied
          ? language.nextTier
            ? ` · ${language.xpToNext ?? 0} to ${language.nextTier}`
            : ' · no further tier'
          : null}
        {showProgress && !language.studied ? ' · not studied' : null}
      </span>
    </li>
  )
}

// --- end people and record surface ---
