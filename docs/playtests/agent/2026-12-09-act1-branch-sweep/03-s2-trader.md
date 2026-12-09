# Playtest report — S2 trader lens, 2026-12-09

- **Persona:** trader
- **Seed:** `clay-and-cumin-31` (the S1 save, same day)
- **Difficulty:** gentle
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 6 minutes on top of S1
- **Screens visited:** market sheet, world chart, harbor card
- **Session type:** agent session (not human evidence)

**This is a partial session.** The plan asked for three buy–carry–sell cycles and six trade contracts.
I could not leave Ugarit, so I bought one cargo and stopped. The rest is reported as not covered.

## Story of the session

I came back to the market as a trader. The table shows buy and sell per good, a stock count, what I
carry, and a gain/loss column. Grain was 4 to buy and 3 to sell, so the column correctly said a loss
before I bought. I bought six grain for 24 shekels and watched the row change to "−6 on 6 carried ·
paid 4 each". Olive oil, which I started with, showed "+12 on 2 carried · no purchase cost" — honest,
but it reads oddly next to goods with a real cost.

Copper at 15 and tin at 19 are the goods a trader wants, and the purse of 33 does not reach a useful
load of either. I closed the sheet and looked for a second market. There is none in Act I at this
point of the run, so the buy–carry–sell loop could not start.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona trader`
- **Candidates tested:**
  1. "Prices that cannot be compared" — not reproduced inside one market; the table is clear.
  2. "Cargo limits that surprise" — not reproduced by failure, but the limit is invisible; see below.
  3. "A trade that cannot be undone" — not tested (no sell was made).

## Feedback dimensions

- **Clarity:** the market table is the clearest screen in the build. Buy, sell, gain/loss, stock and
  carried are all on one row.
- **Confusion:** what the purse can actually buy. With 33 shekels, copper is one unit and tin is one
  unit; there is no "you can afford" hint and no capacity readout.
- **Character interactions:** none in the sheet; the trader lens is all numbers here.
- **Mechanics:** 2% bargaining is stated ("2% off what you buy and 2% more for what you sell"), which
  is enough to explain why the printed prices differ from the ones paid.
- **Friction:** no capacity number; no second port; "no purchase cost" in a gain column.
- **Emotional tone:** calm and legible. Not exciting. The pleasure of a good table is real, though.
- **Enjoyment:** I wanted to fill a boat and sail. The build stopped at the harbor.
- **Inconsistencies:** none in the market itself.

## Bugs

### B1 — Cargo capacity is never visible

- Severity: minor
- Where: market sheet, caravan screen, HUD
- Steps: buy goods until the limit; watch the market row only.
- Expected: a carried/capacity figure where buying happens.
- Actual: "CARRIED 6" with no denominator; the HUD shows Health, Food and Water only.
- Evidence: after six grain the row read "6" carried; no capacity text anywhere on the sheet.

## Friction

| Where  | What the player was trying to do | What cost them time or confidence                            |
| ------ | -------------------------------- | ------------------------------------------------------------ |
| Market | Plan a load                      | No capacity, no "affordable" cue, no second price to compare |
| Harbor | Leave                            | The road action returns a reading (S1 B1)                    |

## Recommendation

Show `carried / capacity` on the market row and in the caravan header. A trader's first decision is
how much fits, and the sheet currently cannot answer it.
