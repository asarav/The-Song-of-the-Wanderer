import { useState } from 'react'

import { cargoWeight, deriveMarket } from '@engine/economy'
import { freeWaterReady, supplyCapacity } from '@engine/world'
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
  // The last row the pointer chose. It focuses that row's quantity field; it never buys.
  const [chosenRow, setChosenRow] = useState<string | null>(null)
  // One trade direction at a time: the row shows the price and the action for this mode.
  const [mode, setMode] = useState<'buy' | 'sell'>('buy')

  if (!state) return null
  const view = deriveMarket(state, state.player.location, index)
  if (!view) return <p className="empty">There is no market here.</p>
  const capacity = supplyCapacity(state)
  const water = view.waterAccess
  // A dry stop has only a seller: the daily free skin is a source rule, not a market rule.
  const freeFill = water.kind !== 'dry' && freeWaterReady(state)
  // A traveller who has traded anywhere has a price of their own to compare with. The old
  // line said they could not judge a price, which read as a refusal (G8).
  const tradedBefore = state.player.deeds.some((deed) => deed.kind === 'traded')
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
    <section className="map-sheet market-sheet" aria-label="Market">
      <header className="map-card-head">
        <h3 id="market-title">The market at {view.destinationName}</h3>
        <button type="button" className="btn small" onClick={onClose}>
          Close
        </button>
      </header>
      <div className="market-mode" role="group" aria-label="Trade direction">
        <button
          type="button"
          className="market-mode-button"
          aria-pressed={mode === 'buy'}
          onClick={() => setMode('buy')}
        >
          Buy
        </button>
        <button
          type="button"
          className="market-mode-button"
          aria-pressed={mode === 'sell'}
          onClick={() => setMode('sell')}
        >
          Sell
        </button>
      </div>
      <p className="market-hold" aria-label="Cargo hold">
        Hold: {cargoWeight(state, index)} of {state.player.capacity} minas used.
      </p>
      <div className="market-supply" aria-label="Take on supplies">
        <div className="market-supply-copy">
          <h4>Take on supplies</h4>
          <p className="note">
            Food costs 2 shekels a day.{' '}
            {water.kind === 'dry'
              ? `${water.note} Every waterskin costs 1 shekel.`
              : `Water is free here, one skin a day from ${water.name}; a seller's extra skin costs 1 shekel.`}{' '}
            Your skins hold {capacity} days each: you have food {state.player.food} and water{' '}
            {state.player.water} of {capacity}.{' '}
            {
              'Grain stays cargo until your Food runs out; then a crossing spends one measure a day and says so when it does.'
            }
          </p>
        </div>
        <div className="provision-actions">
          <button
            type="button"
            className="btn small"
            disabled={state.player.food >= capacity || state.player.money < 2}
            title={
              state.player.food >= capacity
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
            disabled={state.player.water >= capacity || (!freeFill && state.player.money < 1)}
            title={
              state.player.water >= capacity
                ? `Your water skin is full (${capacity} of ${capacity}).`
                : freeFill
                  ? `One skin a day from ${water.name} costs nothing.`
                  : 'One shekel for a filled waterskin.'
            }
            onClick={() => dispatch({ type: 'provision', supply: 'water', quantity: 1 })}
          >
            {freeFill ? 'Draw water · free' : 'Fill a waterskin · 1s'}
          </button>
        </div>
      </div>
      {/* The standing explanation is read once and folded away; the table is the screen. */}
      <details className="market-notes">
        <summary>How the prices work</summary>
        <p className="note">
          {view.hagglingTier === 'unfamiliar'
            ? 'You have no language for this market, so you cannot bargain: you pay the buying price and take the selling price shown.'
            : `Your bargaining gets you ${Math.round(view.hagglingDiscount * 100)}% off what you buy and ${Math.round(view.hagglingDiscount * 100)}% more for what you sell.`}{' '}
          Prices are in shekels of silver, per unit. Your purse is silver by weight, so it spends at
          every harbor; only the asking price changes. {view.currencyNote ?? ''}
          {view.estimated
            ? tradedBefore
              ? ' You have traded in a market before, so each row shows what you paid and what it would bring today.'
              : ' These are the prices the stalls ask today. Buy once, and the row remembers what you paid.'
            : ''}
        </p>
      </details>

      <table className="table market-table">
        <thead>
          <tr>
            <th>Good</th>
            <th>{mode === 'buy' ? 'Buy' : 'Sell'}</th>
            {mode === 'sell' ? <th>Gain / loss</th> : null}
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
              const activeMax = mode === 'buy' ? offer.maxBuy : offer.maxSell
              const cap = Math.max(1, activeMax)
              const quantity = Math.min(Math.max(quantities[offer.item] ?? 1, 1), cap)
              const setQuantity = (value: number) =>
                setQuantities((current) => ({ ...current, [offer.item]: value }))
              return (
                <tr
                  key={offer.item}
                  className={chosenRow === offer.item ? 'selected' : undefined}
                  title={`Choose a quantity of ${offer.name}; the ${mode === 'buy' ? 'Buy' : 'Sell'} button is the trade.`}
                  onClick={(event) => {
                    const target = event.target as HTMLElement
                    if (target.closest('button, input, select, a')) return
                    setChosenRow(offer.item)
                    event.currentTarget.querySelector<HTMLInputElement>('input.trade-qty')?.focus()
                  }}
                >
                  <td className="goods-cell market-good" data-label="Good">
                    {thumb ? (
                      <img className="good-thumb" src={thumb.src} alt={thumb.alt} loading="lazy" />
                    ) : null}
                    <div>
                      <strong>{offer.name}</strong>
                      <small>
                        {offer.category} ·{' '}
                        <span className="good-weight">{minas(offer.weight)} each</span>
                        {offer.substituteFor ? ` · taken as ${offer.substituteFor}` : ''}
                        {mode === 'buy'
                          ? offer.stock <= 0
                            ? ' · none left to buy'
                            : offer.maxBuy <= 0
                              ? cargoWeight(state, index) >= state.player.capacity
                                ? ' · hold full'
                                : state.player.money < offer.unitPrice
                                  ? ' · purse short'
                                  : ` · the stall holds ${offer.maxBuy}`
                              : offer.maxBuy < offer.stock
                                ? ` · your hold fits ${offer.maxBuy} more`
                                : ''
                          : offer.owned <= 0
                            ? ' · none carried to sell'
                            : ''}
                      </small>
                    </div>
                  </td>
                  <td className="market-price" data-label={mode === 'buy' ? 'Buy' : 'Sell'}>
                    {mode === 'buy'
                      ? offer.substituteFor
                        ? '—'
                        : shekels(offer.unitPrice)
                      : shekels(offer.sellUnitPrice)}
                  </td>
                  {mode === 'sell' ? (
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
                  ) : null}
                  <td className="market-stock" data-label="Stock">
                    {offer.stock}
                  </td>
                  <td className="market-carried" data-label="Carried">
                    {offer.owned}
                  </td>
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
                        className="btn small market-action"
                        disabled={activeMax < 1 || quantity > activeMax}
                        title={
                          mode === 'buy'
                            ? offer.substituteFor
                              ? `This stall takes ${offer.name} as ${offer.substituteFor}; it does not sell it.`
                              : quantity > activeMax
                                ? `Your purse or hold allows only ${activeMax}.`
                                : undefined
                            : quantity > activeMax
                              ? `You carry only ${activeMax}.`
                              : undefined
                        }
                        onClick={() => dispatch({ type: mode, item: offer.item, quantity })}
                      >
                        {mode === 'buy' ? 'Buy' : 'Sell'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
        </tbody>
      </table>
      {mode === 'sell' ? (
        <p className="note market-gain-note">
          <InfoTip label="gain and loss">
            Gain compares the sale price for one unit with the average price you paid for the goods
            you still carry. Cargo from a gift has no purchase cost. A save from before cost
            tracking says “unknown” rather than pretending the goods were free.
          </InfoTip>{' '}
          Gain is a comparison with what you paid, not a promise about the next sale. Set a
          quantity, then sell that many; the row updates with the cost of what remains.
        </p>
      ) : null}
    </section>
  )
}

// --- end market surface ---
