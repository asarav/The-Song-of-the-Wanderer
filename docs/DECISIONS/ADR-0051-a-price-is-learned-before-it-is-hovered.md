# ADR-0051 — A price is learned before it is hovered

**Status:** Accepted · **Date:** 2026-12-05 · **Milestone:** M9b, the map hub

## Context

The chart reading drew a hard line at knowledge: `deriveTradeHint` names prices only at a
port the traveller has stood in, and a port never entered says "A market's prices are
learned by standing in it" (ADR-0004). The line is right, but it leaves the only channel
into a price as physically standing in the market — no broker could tell you what Emar is
paying, and no driver just back from the road could say what Cyprus will take.

The obvious fix — showing the market's real prices on the map — was refused: it exposes
truth the traveller has not earned and makes the market screen redundant. The honest
fix is an **authored channel**: a person tells a price they have not made the traveller
see, and the telling is knowledge with a day and a teller's worth.

A hover on the map mark is useful, but only as a convenience: it may repeat what was
already seen or told, never reveal anything new.

## Decision

1. `hearPrice` is an authored effect: `{ destination, item, price, source?,
   reliability? }`. It records `knowledge.prices[destination][item] = { price, day,
   source, reliability }` and emits `PriceHeard`. The prose that says the figure is the
   thing the traveller heard; the figure stays what was said, not what the market holds.
2. A market the traveller has stood in always answers over a claim about it: a told
   price is used only where no stood-in market exists, and never replaces one.
3. A told figure carries its day and its source wherever it is read. `deriveTradeHint`
   shows it with `heard`, the chart reading marks it "told on day N", and a note says a told
   price is not a promise when nothing pays on it.
4. The hover is a convenience, not a channel. `deriveKnownPrices` returns only prices
   already stood in or told; hovering a mark names those for the goods already in the
   hold. Nothing unseen appears, and a mark with nothing known has its name only.
5. One authored channel is enough for the slice: Ilu-habdu at the rail in Ugarit repeats
   what a driver from Emar said. More channels are content, not a new mechanic.

## Consequences

- The map can say what the road is worth before the traveller has stood in the market
  at the far end, and it says who said so and when.
- A rumor about a price can be wrong. The teller's reliability is recorded, and a told
  price is never a promise; that is the honest cost of the channel.
- Standing in the market still wins. The channel never becomes a substitute for the
  market screen, and no price is shown that was neither seen nor told.
- A told figure that pays nothing is still a tip: the chart reading names it as told, with its
  day, so a plan can rest on a number before it pays. The one place chosen on the map is
  a store seam, so the card is read and checked without a pointer landing on a mark.
- Save v18 gains a `knowledge.prices` record with an empty default; there is no
  migration because pre-release save shapes are replaced (ADR-0032).
- The mechanics fingerprint moves with the new effect atom, and `content:guard` records
  why. A later second channel does not need a new atom.

## Alternatives rejected

- **Show real prices on the map**: exposes market truth the traveller has not earned
  (ADR-0004).
- **Adaptive hover on every market**: the convenience would itself become the channel,
  and the authored telling would be pointless.
- **Store the told figure in `player.flags`**: a price is knowledge with a day and a
  source, not a boolean; a flag would lose both.
