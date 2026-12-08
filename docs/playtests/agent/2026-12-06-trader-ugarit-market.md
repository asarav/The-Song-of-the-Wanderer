# ugarit-market — checkpoint session (the market purchase, completed)

**Session type: agent session (not human evidence).**

**Checkpoint:** `ugarit-market` · **Seed:** `slice-ugarit-001` · **Save record:** day 90,
Ugarit, 109 silver, `good.olive-oil` ×2, `good.grain` ×2 (`costBasis: 8`), flag
`arrived.ugarit`, journal `journal.slice.opening`, all 8 arcs at `resolve/offscreen` (this
save genuinely has arcStates — unlike `crossing-journey`), no contracts, no promises, no
pending scene.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800, `http://127.0.0.1:5173`.
**Persona:** trader.

## Run

1. _Continue a saved journey_ → the Ugarit chart.
2. _The market_ mark → "Mats, jars, and a scale that everyone watches." → _Trade at the market_.
3. The sheet is a real table: **Grain · food · 2 minas · Buy 4 shekels · Sell 3 shekels ·
   gain/loss "−3 on 3 carried · paid 4 each" · Stock 30 · Carried 2 · quantity + Buy/Sell**.
4. Bought **1 grain**: **109 → 105 silver**, `good.grain` **2 → 3**.

## Marks

| Branch                                             | Class         | Mark                                                       |
| -------------------------------------------------- | ------------- | ---------------------------------------------------------- |
| market sheet / purchase                            | **crossed**   | silver −4, grain +1                                        |
| `deed.*` / journal from a purchase                 | **none set**  | no journal line, no deed — a purchase leaves counters only |
| `crime.ugarit.market-steal` / `honor.steal.market` | not attempted | requires the theft action                                  |

## What it showed

- The purchase works, and the row is legible: name, unit, buy and sell price, stock, carried
  and the loss against `costBasis` all on one line. The earlier "nine unnamed Buy buttons" was
  **my** selector error (`td` instead of `tr`), not a UI defect — recorded in the report rather
  than filed as a bug.
- A purchase writes **no** journal entry and **no** deed. Every sale (copper, cloth) does. Not
  worth a bug number on its own; noted as an asymmetry.
