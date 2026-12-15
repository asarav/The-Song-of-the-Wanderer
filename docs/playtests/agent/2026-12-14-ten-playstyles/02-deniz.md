# Session 02 — Deniz, importer, 2026-12-14

- **Persona:** trader; buy low, carry, sell high.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `ugarit-market` checkpoint state
- **Start checkpoint:** `ugarit-market` — the card says "After buying two grain; use this to
  inspect market copy and the first price lesson." It opens on the Ugarit map, day 1, with
  109 shekels on the header, two jars of oil and two grain in the hold. Card and save agree.
- **Mechanism:** browser — headless Chrome 1400 × 900 over CDP, **real pointer input**
  (`Input.dispatchMouseEvent` at the mark's screen centre), the way a person presses.
- **Session type:** agent session
- **Presses:** 7 — the market mark, `Trade at the market`, two `Buy`, `SELL`, one `Sell` — with
  the screens read between them.

## Story of the session

Deniz opened the map, pressed the market mark and read the stall before trading. The market
panel gives a hold limit, a bargaining rate, a stock count and a two-way price on every good.
Grain asked 4 shekels, olive oil 7, and the sell side offered 3 and 6. He bought one grain for
4, another for 4, and watched the purse fall 109 → 105 → 101 and the hold fill. He switched to
SELL and the same row remembered what he had paid: selling one grain returned 3 and the purse
rose to 104. Buying and selling the same good on the same day loses one shekel a unit. The
"Take from the stall" action under _Other work_ paid 3 shekels a press, which is a different
trade and is Tarek's session (08).

## Quoted screens

The market panel, buy side:

> MARKET · THE MARKET · The market · Mats, jars, and a scale that everyone watches. Grain,
> oil, and cloth change hands; copper comes up from the ships. · **Close** · **BUY** ·
> **SELL** · Hold: 10 of 20 minas used. · **Buy a day of food · 2s** · **Draw water · free** ·
> Your bargaining gets you 2% off what you buy and 2% more for what you sell. Prices are in
> shekels of silver, per unit. … Buy once, and the row remembers what you paid.
>
> GOOD · BUY · STOCK · CARRIED · QUANTITY
> Grain · food · 2 minas each · your hold fits 5 more · 4 shekels · 30 · 2 · **Buy**
> Olive oil · food · 3 minas each · your hold fits 3 more · 7 shekels · 12 · 2 · **Buy**

After one buy, header `109 → 105 shekels`; after the second, `101 shekels` and the grain row
read `your hold fits 3 more`. The sell side:

> GOOD · SELL · GAIN / LOSS · STOCK · CARRIED · QUANTITY
> Grain · food · 2 minas each · 3 shekels · **−2** · on 2 carried · paid 4 each · 30 · 2 · **Sell**
> Olive oil · food · 3 minas each · 6 shekels · **+12** · on 2 carried · no purchase cost

One sale: header `104 shekels`.

## Step log

1. **Step 1 — map, day 1, 109 shekels.** No reading — nothing to ask. Pressed `The market`.
2. **Step 2 — the place card.** Saw: `Trade at the market`, `Work a day here`, Amnit,
   `Speak`, `Take from the stall`. Meaning: the card is a menu of the place's verbs.
   What follows: trading or talk. Prediction: Trade opens prices. Choice: `Trade at the market`.
3. **Step 3 — the market table.** Saw: hold 10 of 20 minas, 2% bargaining, grain 4, oil 7,
   stock 30 and 12, carried 2 and 2. Meaning: I can buy here at 4 and sell at 3. What follows:
   choose a quantity, then buy. Objection: the panel names both prices, so a same-day round
   trip is visibly a loss — honest, and it makes a trader wait for another harbor. Feeling:
   the ledger is clear enough to plan on. Learned: 2% is the bargaining rate, not a price.
   Can I stop: yes, `Close` returns to the card.
4. **Step 4 — buy grain.** Choice: the first row's `Buy`. Meters: purse 109 → 105, grain
   carried 2 → 3, hold fits 4 more. Image: a scale everyone watches, and a row that remembers.
5. **Step 5 — buy again.** Purse 105 → 101, hold fits 3 more.
6. **Step 6 — SELL.** Saw: each row now shows gain or loss against what was paid.
7. **Step 7 — sell grain.** Choice: `Sell` on the grain row. Meters: purse 101 → 104,
   `−2 · on 2 carried · paid 4 each` on the row. Learned: the panel charges the lesson — a
   same-day buy-and-sell costs one shekel a unit.

## Friction

| Where             | What the player was trying to do | What cost time or confidence                                                                                        |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Map, day 1        | Open the market                  | The mark is a sketch glyph; an element click does nothing, a real pointer works (see `12-findings.md`, method note) |
| Market, buy side  | Know how many I can carry        | "your hold fits 4 more" per row is good; the panel total (`Hold: 10 of 20`) needs adding up by hand                 |
| Market, sell side | Compare with the buy price       | `paid 4 each` answered it; the row is longer than the buy row and wraps                                             |

## Bugs

None new. The market behaved as its copy promised in every press.

## Outcome counters

- Purse 109 → 101 (two grain at 4) → 104 (one grain sold at 3). Net −5 shekels and one
  grain bought, three carried.
- Days 0; scenes 0.
- Contracts, standing, health and deaths: **not observed** — this session opened only the market
  panel.
- Where it stopped: the market panel, day 1, after a buy-buy-sell round trip.

## Verdict

The trader's playstyle **works**: the market is reachable, prices are quoted both ways, the
purse and the hold move together, and the row remembers the purchase. The only cost is that
the player must do the arithmetic on the hold.
