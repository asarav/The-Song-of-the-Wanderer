import { useGameStore } from '@store/gameStore'

/**
 * One crime's acknowledgement card. It names the act, what it yielded, and what the
 * witness saw: standing, rival favour, and the watch that answers. It never disappears
 * by itself; the player acknowledges it, and a watched crime is faced from here.
 */
export function CrimeResultCard() {
  const card = useGameStore((s) => s.crimeResult)
  const dismiss = useGameStore((s) => s.dismissCrimeResult)
  if (!card) return null
  const watch = card.watchName && card.watchEncounter

  return (
    <section
      className="crime-result"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crime-result-title"
    >
      <p className="eyebrow">Crime</p>
      <h2 id="crime-result-title">{card.title}</h2>
      <p className="crime-result-text">{card.text}</p>
      <dl className="crime-result-facts">
        <div>
          <dt>Gained</dt>
          <dd>{card.gains.length > 0 ? card.gains.join(' and ') : 'Nothing'}</dd>
        </div>
        <div>
          <dt>Witness</dt>
          <dd>{card.witnessLine}</dd>
        </div>
        {card.standingLine ? (
          <div>
            <dt>Standing</dt>
            <dd>{card.standingLine}</dd>
          </div>
        ) : null}
        {card.rivalLine ? (
          <div>
            <dt>Rival</dt>
            <dd>{card.rivalLine}</dd>
          </div>
        ) : null}
        {watch ? (
          <div>
            <dt>Watch</dt>
            <dd>{card.watchName} is on you.</dd>
          </div>
        ) : null}
      </dl>
      <div className="actions">
        <button type="button" className="btn primary" data-autofocus autoFocus onClick={dismiss}>
          {watch ? `Face ${card.watchName}` : 'Back to the map'}
        </button>
      </div>
    </section>
  )
}
