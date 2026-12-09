# Playtest report — S1 cold start, curious first-time reader, 2026-12-09

> **Correction (same day, S10):** this session's road failure was the pointer harness, not the app.
> "Choose a road on the map" opens the Roads sheet; the sheet's empty state (one close button) is what
> was read here as a harbor reading. With a learned route the same control leads to a bookable
> passage. See `15-s10-first-crossing.md`; C1 and C2 are withdrawn in `11-issues.md`.

- **Persona:** curious traveler, first run (knows no content beyond the title screen)
- **Seed:** `clay-and-cumin-31`
- **Difficulty:** gentle (60 shekels, 8/8 health)
- **Build:** `82a027b`, tree clean at session start
- **Dev server:** http://127.0.0.1:5178 (real Chromium, incognito profile)
- **Duration:** about 14 minutes, from title to the first road attempt
- **Screens visited:** title, prologue ×13, new journey, Ugarit arrival scene, local map of Ugarit, hill gate scene, market sheet, world chart (fogged)
- **Session type:** agent session (not human evidence)

## Story of the session

I opened the title and pressed Begin. Thirteen picture beats followed, from the inherited city to the
bronze economy, Egypt, Nubia, Hattusa, Mycenae, the eastern courts, the Shang and Mohenjo-daro, and
then the arrival at Ugarit. That is 764 words and four minutes before any decision. The new-journey
form asked for a seed and a road: gentle 60 shekels, wanderer 40, perilous 24. I chose gentle.

The arrival scene spoke seven beats and then offered three answers: go up to the gate, ask the man
with the tally board about oil, or stand and name what I am here for. I asked about oil and learned
"seven the jar up the hill this week; nine if the levies are late". I went up the hill. Hannu asked
for name and cargo. I declared the two jars and paid three shekels of harbor tax. The map opened with
seven named shapes and a working key.

At the market I bought six grain at 4 shekels each. The row told me what I had paid and what selling
here would lose. My purse fell from 57 to 33. I did not see a capacity number anywhere; the six grain
and two jars came to 18 of the 20 minas I only know from the design docs.

At the harbor I asked for a road. The button "Choose a road on the map" opened a reading of the
harbor and did not change the chart. I tried it twice. The world chart, reached from the rail, showed
Ugarit and one fogged point and no way to book a passage. That is where the session stopped.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona curious`
- **Candidates tested:**
  1. "A route must be known before the map offers it" — confirmed: nothing on the day-1 chart is
     bookable, and the harbor's road action does not open the chart.
  2. "The opening promise names Cyprus passage at the harbor" — not reproduced: the harbor card
     offers Work, Speak and Take the grain, but no passage.
  3. "Gain/loss tells a player whether a price is fair" — confirmed for goods already carried; a
     first-time buyer still has no way to compare across ports.

## Feedback dimensions

- **Clarity:** prices, the gate tax and the market table are clear. Travel is not: the one instruction
  the scene gives ("Passage to Cyprus is bought at the harbor") does not match what the harbor offers.
- **Confusion:** at the harbor. I had money, cargo and a stated destination, and no control that
  turned any of it into a journey. I clicked the only road-flavoured control twice.
- **Character interactions:** Hannu is specific and dry ("he counts them without looking up, twice,
  though there are only three"). The porter who does not know me is a good, small beat.
- **Mechanics:** tax, buy price, sell price and the loss column are legible. Cargo capacity is not
  shown; day passing is a button, not a cost shown against Food and Water.
- **Friction:** 13 prologue screens before the first choice; no visible route entry. (The two "Speak"
  buttons did name their people — Hannu and Tiro — in the card's person rows; this line is withdrawn.)
- **Emotional tone:** the prologue is patient and confident. The arrival is quiet rather than
  exciting. The gate scene is the first moment with a person in it, and it is the best of the hour.
- **Enjoyment:** I wanted to see Cyprus. The build would not let me ask for it.
- **Inconsistencies:** the map key names "harbor mole" and "palace tower"; Emar later prints the same
  shape names for a river landing and an elders' court.

## Bugs

### B1 — "Choose a road on the map" does not open the road chart

- Severity: major (blocks the stated next step)
- Where: Ugarit, harbor place card, day 1
- Steps:
  1. Fresh gentle run; finish the gate scene; open the harbor mark.
  2. Press "Choose a road on the map".
- Expected: the chart switches to world depth with the routes the harbor knows.
- Actual: a reading panel of the harbor opens ("Choose a mark to enter it"), with one button,
  "Close and read the harbor"; the chart stays on the local map. Repeated twice.
- Evidence: the local key and "HERE / UGARIT" still print under the panel; `The world` in the rail is
  the only control that changes depth.
- Notes: the same action from Emar later printed the same reading. See `11-issues.md` C1.

### B2 — No bookable passage on day 1

- Severity: major
- Where: world chart, day 1
- Steps: after the gate, open `The world`.
- Expected: a known crossing (the opening says passage to Cyprus is bought at the harbor).
- Actual: only "Ugarit, where you are" and one unexplored point; no route, no operator, no price.
- Evidence: "A fogged point is marked, never measured."
- Notes: the harbor master dialogue may teach a route; the card does not say so.

## Friction

| Where                | What the player was trying to do | What cost them time or confidence                             |
| -------------------- | -------------------------------- | ------------------------------------------------------------- |
| Prologue, 13 screens | Start the game                   | 764 words and four minutes before the first choice; no skip   |
| Market, day 1        | Know how much cargo fits         | Capacity never shown; only "carried 6" against an unseen 20   |
| Harbor, day 1        | Sail to Cyprus                   | Two "Speak" buttons with no names; no road control that works |

## Ideas

### I1 — Put a "sail" action where the writing promises it

- Pillar: travel and trade
- Player problem: the scene says passage is bought at the harbor; the harbor cannot sell one.
- Evidence: B1 and B2.
- Cost: UI (one action on the harbor card that opens the world chart at route depth).

## Recommendation

Make the harbor card's road action actually open the world chart at route depth, and make the first
known route visible there. Until that works, the opening cannot deliver its own first instruction.
