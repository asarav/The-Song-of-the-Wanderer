import { deriveAmbient, derivePlace, type AmbientView } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { BookingNotice } from './BookingNotice'
import { placeKindLabel } from './labels'
import { LOCAL_MARK_KEY } from './MapSketch'
import { interpreterLine } from './PeopleScreen'
import { gateNotes, placeActionFor } from './place'
import { Rich } from './reading'

// --- place reading surface ---

/**
 * The place kinds that hire a day's labour. The engine's `work` command allows exactly
 * these (a quay, a market or a workshop), so the button must appear wherever the rule
 * holds: an inland traveller with an empty purse used to see no work at all, because the
 * card offered it only on a harbour.
 */
const WORK_PLACES = ['harbour', 'market', 'workshop']

function DropCapText({ text }: { text: string }) {
  const match = text.match(/^(\P{L}*)(\p{L})([\s\S]*)$/u)
  if (!match) return <>{text}</>
  const [, lead, first, rest] = match
  return (
    <>
      {lead}
      <span className="drop-cap">{first}</span>
      <span className="drop-cap-rest">{rest}</span>
    </>
  )
}

export function PlaceCard({
  onTrade,
  onRoad,
  onClose,
}: {
  onTrade: () => void
  onRoad: () => void
  onClose: () => void
}) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const placeId = useGameStore((s) => s.placeId)
  const dispatch = useGameStore((s) => s.dispatch)

  if (!state) return null
  const destination = index.destinations.get(state.player.location)
  const view = placeId ? derivePlace(state, state.player.location, placeId, index) : null
  if (!destination || !view) return null

  const hero = artFor(view.art ?? destination.art)
  const shutGates = gateNotes(view.gates)
  const ambient = deriveAmbient(state, index, 'day')

  return (
    <aside className="map-card place-card">
      <header className="place-card-head">
        <div>
          <p className="place-context">
            {destination.name} · {LOCAL_MARK_KEY[view.kind] ?? placeKindLabel(view.kind)}
          </p>
          <h2 id="place-card-title">{view.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>

      <div className="place-card-body">
        <div className="place-card-main">
          <p className="place-lead">
            <DropCapText text={view.description} />
          </p>

          {/* One paragraph per shut gate, directly under the description, so a refusal is
              read where the closed action or audience would be. */}
          {shutGates.map((gate) => (
            <p key={gate.id} className="note" data-gate={gate.id}>
              {gate.note}
            </p>
          ))}

          {view.actions.length > 0 ? (
            <section className="place-actions-block" aria-label="What you can do here">
              <h3>What you can do</h3>
              <div className="actions place-actions">
                {view.actions.map((action) => {
                  const target = placeActionFor(action)
                  return (
                    <button
                      key={action}
                      type="button"
                      className="btn"
                      onClick={target.kind === 'trade' ? onTrade : onRoad}
                    >
                      {target.label}
                    </button>
                  )
                })}
              </div>
            </section>
          ) : null}

          {view.kind === 'harbour' ? <BookingNotice /> : null}

          {WORK_PLACES.includes(view.kind) ? (
            <button
              type="button"
              className="btn small"
              title="Three shekels for a day's labor, and one health spent."
              onClick={() => dispatch({ type: 'work', days: 1 })}
            >
              {view.kind === 'harbour' ? 'Work a day on the quay' : 'Work a day here'}
            </button>
          ) : null}

          {view.gates.some((gate) => gate.kind === 'lodging' && gate.open) ? (
            <button
              type="button"
              className="btn small"
              disabled={state.player.food < 1 || state.player.water < 1}
              title={
                state.player.food < 1 || state.player.water < 1
                  ? 'A night here spends a day of food and a day of water.'
                  : 'A bed for the night: one day of food and water, and health comes back.'
              }
              onClick={() => dispatch({ type: 'rest', days: 1 })}
            >
              Take a bed for the night
            </button>
          ) : null}

          <section className="place-people" aria-label="People here">
            <h3>Who is here</h3>
            <ul className="list">
              {view.cast.length === 0 ? (
                <li>
                  <span>Nobody you know is here just now.</span>
                </li>
              ) : null}
              {view.cast.map((person) => {
                const art = artFor(index.characters.get(person.id)?.art)
                return (
                  <li key={person.id} className="person">
                    {art ? (
                      <img className="portrait" src={art.src} alt={art.alt} loading="lazy" />
                    ) : null}
                    <strong>{person.name}</strong>
                    <span>{person.roles.join(' · ')}</span>
                    {interpreterLine(index, person.id) ? (
                      <span className="note">{interpreterLine(index, person.id)}</span>
                    ) : null}
                    <button
                      type="button"
                      className="btn"
                      onClick={() => dispatch({ type: 'talkTo', character: person.id })}
                    >
                      Speak
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="place-card-side">
          {hero ? (
            <figure className="place-hero">
              <ArtPlate art={hero} />
            </figure>
          ) : null}

          {ambient ? (
            <details className="place-day-fold">
              <summary>Today at {view.name}</summary>
              <AmbientPassage entry={ambient} label="What the day holds" showArt={false} />
            </details>
          ) : null}

          {view.crimes.length > 0 ? (
            <section className="place-crimes" aria-label="Other work here">
              <h3>Other work</h3>
              <div className="actions place-actions">
                {view.crimes.map((crime) => (
                  <div key={crime.id} className="crime-offer-row">
                    <button
                      type="button"
                      className="btn small crime"
                      title={`${crime.text} ${crime.requirement ? `Requires: ${crime.requirement}. ` : ''}Risk: ${crime.risk} Payoff: ${crime.payoff}`}
                      onClick={() => dispatch({ type: 'crime', entry: crime.id })}
                    >
                      <span className="crime-tag">Crime</span> {crime.title}
                    </button>
                    <span className="crime-witness">{crime.witnessNow}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </aside>
  )
}

/**
 * The place after dark, shown when a day ends without a scene. It is not a second place
 * screen: a picture, the night passage authored for this location, and morning.
 */
export function AmbientPassage({
  entry,
  label,
  showArt = true,
}: {
  entry: AmbientView | null
  label: string
  showArt?: boolean
}) {
  if (!entry) return null
  const art = showArt ? artFor(entry.beatArt[0]) : null

  return (
    <aside className="ambient-passage" aria-label={label}>
      <p className="eyebrow">{label}</p>
      {art ? (
        <figure className="ambient-art">
          <ArtPlate art={art} />
        </figure>
      ) : null}
      <div className="ambient-copy">
        {entry.text.split(/\n\s*\n/).map((beat, index) => (
          <p key={index}>
            <Rich text={beat} />
          </p>
        ))}
      </div>
    </aside>
  )
}

// --- end place reading surface ---
