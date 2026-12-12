import { deriveMarketComparison, itemWeight } from '@engine/economy'
import { deriveSelf } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { InfoTip } from './InfoTip'
import { minas } from './units'

// --- cargo surface ---

export function Cargo() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)

  if (!state) return null
  const used = state.player.inventory.reduce(
    (total, entry) => total + entry.quantity * itemWeight(index, entry.item),
    0,
  )
  const comparisons = deriveMarketComparison(state, index)

  return (
    <section className="panel">
      <h2>Cargo</h2>
      <p className="note">
        {used} of {state.player.capacity} minas used{' '}
        <InfoTip label="cargo weight">
          Minas measure weight, not count. A light, valuable cargo can leave room for a heavier one;
          the capacity line is the load you can still carry.
        </InfoTip>{' '}
        · {deriveSelf(state, index).transport}
      </p>
      {state.player.inventory.length === 0 ? <p className="empty">You carry nothing.</p> : null}
      <ul className="list">
        {state.player.inventory.map((entry) => {
          const good = index.goods.get(entry.item)
          const thumb = artFor(good?.art)
          return (
            <li key={entry.item} className="cargo-entry">
              {thumb ? (
                <img className="good-thumb" src={thumb.src} alt={thumb.alt} loading="lazy" />
              ) : null}
              <div className="cargo-body">
                <strong>
                  {good?.name ?? entry.item} × {entry.quantity}
                </strong>
                <span>
                  {good?.category ?? 'unknown'} ·{' '}
                  {minas(itemWeight(index, entry.item) * entry.quantity)}
                </span>
                {entry.protected ? <span className="tag">not for sale</span> : null}
              </div>
            </li>
          )
        })}
      </ul>

      <h3>What this cargo could fetch</h3>
      <p className="note">
        Only markets you have actually visited. “Here asks” is what this harbor charges for a unit;
        “here pays” is what it gives. The difference compares the best known sale with the better of
        those two local prices, so it is a likely unit gain, not a promise.
      </p>
      {comparisons.length === 0 ? (
        <p className="empty">There is no market here to compare.</p>
      ) : (
        <ul className="list cargo-comparison">
          {comparisons.map((entry) => (
            <li key={entry.item}>
              <strong>
                {entry.name} × {entry.quantity}
              </strong>
              <span>
                {entry.currentBuy === null
                  ? 'This market does not sell it'
                  : `Here asks ${entry.currentBuy}`}
                {entry.currentSell === null ? '' : ` · here pays ${entry.currentSell}`}
              </span>
              {entry.bestSale === null || entry.bestMarket === null ? (
                <span className="note">No visited market has offered a price for it yet.</span>
              ) : (
                <span className="note">
                  Best known sale: {entry.bestMarket} at {entry.bestSale}
                  {entry.difference === null
                    ? ''
                    : entry.difference === 0
                      ? ' · level with the local price'
                      : ` · ${entry.difference > 0 ? '+' : ''}${entry.difference} a unit against the local price`}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// --- end cargo surface ---
