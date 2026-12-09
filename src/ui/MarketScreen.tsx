import { useState } from 'react'

import { cargoWeight, deriveMarket } from '@engine/economy'
import { SUPPLY_MAX } from '@engine/state'
import { actionClosedNote } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { InfoTip } from './InfoTip'
import { minas, shekels } from './units'

// --- market surface ---

function signedShekels(amount: number): string {
  const rounded = Math.round(amount)
  if (rounded === 0) return '0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded)}`
}

/** A paid price per unit, to one decimal when the stack's average is fractional. */
function averageShekels(amount: number): string {
  return `${Math.round(amount * 10) / 10}`
}

export function Market({ onClose }: { onClose: () => void }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  // One chosen quantity per good, shared by its Buy and Sell buttons. Presentation only.
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  if (!state) return null
  const view = deriveMarket(state, state.player.location, index)
  if (!view) return <p className="empty">There is no market here.</p>
  // Trade is a sheet inside the cockpit, opened from the building's own card. A market
  // the palace has shut must refuse here too, with the gate's own sentence.
  const shut = actionClosedNote(state, state.player.location, 'trade', index)
  if (shut)
    return (
      <section className="map-sheet" aria-label="Market">
        <header className="map-card-head">
          <h3 id="market-title">The market at {view.destinationName}</h3>
          <button type="button" className="btn small" onClick={onClose}>
            Close
          </button>
        </header>
        <p className="note">{shut}</p>
      </section>
    )

  return (
    <section className="map-sheet" aria-label="Market">
      <header className="map-card-head">
        <h3 id="market-title">The market at {view.destinationName}</h3>
        <button type="button" className="btn small" onClick={onClose}>
          Close
        </button>
      </header>
      <p className="market-hold" aria-label="Cargo hold">
        Hold: {cargoWeight(state, index)} of {state.player.capacity} minas used.
      </p>
      <p className="note">
        {view.hagglingTier === 'unfamiliar'
          ? 'You have no language for this market, so you cannot bargain: you pay the buying price and take the selling price shown.'
          : `Your bargaining gets you ${Math.round(view.hagglingDiscount * 100)}% off what you buy and ${Math.round(view.hagglingDiscount * 100)}% more for what you sell.`}{' '}
        Prices are in shekels of silver, per unit. Your purse is silver by weight, so it spends at
        every harbor; only the asking price changes. {view.currencyNote ?? ''}
        {view.estimated
          ? ' You can count the silver, but not yet judge whether the price is fair.'
          : ''}
      </p>

      <table className="table market-table">
        <thead>
          <tr>
            <th>Good</th>
            <th>Buy</th>
            <th>Sell</th>
            <th>Gain / loss</th>
            <th>Stock</th>
            <th>Carried</th>
            <th>Quantity</th>
          </tr>
        </thead>
        <tbody>
          {view.offers
            .filter((offer) => offer.stock > 0 || offer.owned > 0)
            .map((offer) => {
              const thumb = artFor(offer.art)
              const cap = Math.max(1, offer.maxBuy, offer.maxSell)
              const quantity = Math.min(Math.max(quantities[offer.item] ?? 1, 1), cap)
              const setQuantity = (value: number) =>
                setQuantities((current) => ({ ...current, [offer.item]: value }))
              return (
                <tr key={offer.item}>
                  <td className="goods-cell" data-label="Good">
                    {thumb ? (
                      <img className="good-thumb" src={thumb.src} alt={thumb.alt} loading="lazy" />
                    ) : null}
                    <div>
                      <strong>{offer.name}</strong>
                      <small>
                        {offer.category} · {minas(offer.weight)}
                        {offer.substituteFor ? ` · taken as ${offer.substituteFor}` : ''}
                        {offer.stock <= 0
                          ? ' · none left to buy'
                          : offer.maxBuy <= 0
                            ? cargoWeight(state, index) >= state.player.capacity
                              ? ' · hold full'
                              : ' · purse short'
                            : offer.maxBuy < offer.stock
                              ? ` · your hold fits ${offer.maxBuy} more`
                              : ''}
                      </small>
                    </div>
                  </td>
                  <td data-label="Buy">{offer.substituteFor ? '—' : shekels(offer.unitPrice)}</td>
                  <td data-label="Sell">{shekels(offer.sellUnitPrice)}</td>
                  <td className="market-gain" data-label="Gain / loss">
                    {offer.owned <= 0 ? (
                      <span className="note">—</span>
                    ) : offer.profit === null || offer.costBasis === null ? (
                      <span className="unknown">unknown</span>
                    ) : (
                      <>
                        <strong className={offer.profit >= 0 ? 'gain' : 'loss'}>
                          {signedShekels(offer.profit)}
                        </strong>
                        <small>
                          on {offer.owned} carried ·{' '}
                          {offer.costBasis === 0
                            ? 'no purchase cost'
                            : `paid ${averageShekels(offer.costBasis / offer.owned)} each`}
                        </small>
                      </>
                    )}
                  </td>
                  <td data-label="Stock">{offer.stock}</td>
                  <td data-label="Carried">{offer.owned}</td>
                  <td className="row-actions" data-label="Quantity">
                    <div className="trade-controls">
                      <input
                        className="trade-qty"
                        type="number"
                        min={1}
                        max={cap}
                        step={1}
                        value={quantity}
                        aria-label={`Quantity of ${offer.name}`}
                        onChange={(event) =>
                          setQuantity(Math.min(cap, Math.max(1, Number(event.target.value) || 1)))
                        }
                      />
                      <button
                        type="button"
                        className="btn small"
                        disabled={offer.maxBuy < 1 || quantity > offer.maxBuy}
                        title={
                          offer.substituteFor
                            ? `This stall takes ${offer.name} as ${offer.substituteFor}; it does not sell it.`
                            : quantity > offer.maxBuy
                              ? `Your purse or hold allows only ${offer.maxBuy}.`
                              : undefined
                        }
                        onClick={() => dispatch({ type: 'buy', item: offer.item, quantity })}
                      >
                        Buy
                      </button>
                      <button
                        type="button"
                        className="btn small"
                        disabled={offer.maxSell < 1 || quantity > offer.maxSell}
                        title={
                          quantity > offer.maxSell ? `You carry only ${offer.maxSell}.` : undefined
                        }
                        onClick={() => dispatch({ type: 'sell', item: offer.item, quantity })}
                      >
                        Sell
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
        </tbody>
      </table>
      <div className="provision-panel" aria-label="Take on supplies">
        <h4>Take on supplies</h4>
        <p className="note">
          A day of food costs 2 shekels and a day of water costs 1. Your skins hold {SUPPLY_MAX}{' '}
          days. You have food {state.player.food} and water {state.player.water}. Grain stays cargo
          until your Food runs out; one measure then becomes one day, and the crossing tells you.
        </p>
        <div className="provision-actions">
          <button
            type="button"
            className="btn small"
            disabled={state.player.food >= SUPPLY_MAX || state.player.money < 2}
            title={
              state.player.food >= SUPPLY_MAX
                ? 'Your food skin is full.'
                : 'Two shekels for one day of food.'
            }
            onClick={() => dispatch({ type: 'provision', supply: 'food', quantity: 1 })}
          >
            Buy a day of food · 2s
          </button>
          <button
            type="button"
            className="btn small"
            disabled={state.player.water >= SUPPLY_MAX || state.player.money < 1}
            title={
              state.player.water >= SUPPLY_MAX
                ? 'Your water skin is full.'
                : 'One shekel for one day of water.'
            }
            onClick={() => dispatch({ type: 'provision', supply: 'water', quantity: 1 })}
          >
            Buy a day of water · 1s
          </button>
        </div>
      </div>
      <p className="note market-gain-note">
        <InfoTip label="gain and loss">
          Gain compares the sale price for one unit with the average price you paid for the goods
          you still carry. Cargo from a gift has no purchase cost. A save from before cost tracking
          says “unknown” rather than pretending the goods were free.
        </InfoTip>{' '}
        Gain is a comparison with what you paid, not a promise about the next sale. Set a quantity,
        then buy or sell that many; the row updates with the cost of what remains.
      </p>
    </section>
  )
}

// --- end market surface ---
