# S2 — Cyprus, the market, the Journal, and the road to Kadesh

**Session type: agent session (not human evidence).**
Seed `fig-and-flax-71` (continued from S1) · **gentle** · HEAD `d925ac3` · tree fingerprint
`03c8d33335d0a51b125bf284580c587f2a4a22c2` (122 dirty paths) · 1280×800.
Route: Cyprus (day 5) → Byblos (day 12) → Kadesh (day 20), then the Journal, People and Caravan
surfaces were re-checked on this save at day 23.

## Day by day

| Day   | Screen                                                                                                                                                                                                                                                                                                                                                                                     | State after                                           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| 5     | **Cyprus arrival.** Three options from the harbourmaster's question ("You came over the water, then…"): _In a small boat, and I paid for the privilege._ / _What is the price of a room?_ / _I sleep where I land._                                                                                                                                                                        | day 5, health 3/8, food 4, water 3                    |
| 5     | **The room.** _Take the room_ is **disabled**, with a `small.locked` note: "Three shekels is not enough on its own…" (it gates on standing, Shipti's trust and a knack, not on money). _Rest three days_ sits beside it, **free**.                                                                                                                                                         | health 3 → **8**, day 5 → 8, food and water untouched |
| 8     | **Market.** The honest gain column works: "−4 on 2 carried · paid 10 each" and "+18 on 2 carried · no purchase cost" on the two rows I had. Bought 2 copper (48 → 28) and 1 grain (28 → 21). **The grain did not add a Food day.** The market's own intro still says "You can count the silver, but not yet judge whether the price is fair" — at the one screen built for judging prices. | 21 shekels                                            |
| 8     | **Map key.** Every port's key lists the same eight Ugarit shapes — market canopy, harbor mole, palace tower, temple pair, archive shelves, workshop chimney, high-city terraces, quarter cluster — including on Cyprus, which has four marks.                                                                                                                                              | —                                                     |
| 8     | **Kinyras.** First and second meetings both end on a price ("nine or ten the ingot") with only _Leave him to the count._ No errand, no question about what he wants, nothing to do.                                                                                                                                                                                                        | `met.kinyras`                                         |
| 8     | **Crossing Cyprus → Byblos**, packet, 7 shekels. Health 8 → 6, food 2 → 1, **water 1 → 0**. Squall and fog scenes; two _different_ scenes end with the same closer ("By dark the weather has gone round…"); _Take a bale aboard_ yields **no cargo and no money**, only flag `took.bale`.                                                                                                  | day 12, `aff.thirst` (day 8), `aff.hunger` (day 10)   |
| 12    | **Byblos.** Arrival sets `act1.seen.byblos` but writes **no journal entry**. At 0 food and 0 water the rail shows HUNGRY and THIRSTY chips; one _Pass a day_ produced **nothing at all** — no damage, no event, no line; a transient "Dry throat" toast appeared once.                                                                                                                     | day 13                                                |
| 13    | **Byblos market.** Sold everything (money 50); copper buys at 10, sells at 12 in the same port — a same-port arbitrage the price table does not discourage.                                                                                                                                                                                                                                | 50 shekels                                            |
| 13    | **Kadesh booking.** Own pace _Take passage to Kadesh_ is **inert even with real clicks** (cause in `08-validity.md`: `reduce.ts` rejects travel with no booking while the UI enables the button and discards the rejection). Scheduled _Book a place_ works (50 → 42).                                                                                                                     | —                                                     |
| 13–20 | **Caravan to Kadesh**, button labelled **"Board the boat"** on a land road. Day 13 → 16 → 20; health 5 → 3. _Stand between the field men and the grain._ closes on "The sacks are tied again, or the cart is left where it is. **The road goes on the same either way.**"                                                                                                                  | day 20, health 3, 42 shekels                          |
| 20    | **Kadesh.** _Rest three days_ 20 → 23, health 3 → **8**, supplies untouched. The Roads sheet stays open and stale across day passes.                                                                                                                                                                                                                                                       | day 23                                                |

## Surfaces (checked on this save at day 23, 1280)

**Journal.** A cream panel, big serif "JOURNAL", the line "What is open, what the traveler wrote,
and everything said since coming ashore", and four tabs: **Threads 2 · Entries 4 · Codex ·
Conversation 0**.

- _Threads_: 2 ACTIVE · 0 HERE · 0 DONE · ALL 2, a "FIND A THREAD" field, and two rows —
  **The gate errand** (OPEN, "The choice before the room", Hannu, return to Ugarit) and **The seal
  on the share** (OPEN, Kinyras, return to The Cypriot harbor). The detail panel shows WHAT NEXT,
  GIVEN BY, RETURN TO, **Show on map**, LAST CHANGE "Moved on … month 1 · day 1".
  Titles are legible now (round 1's disappearances are gone), and no stranger's thread appears.
- _Entries_: 4. _Codex_: 6 entries in three groups (Languages 2, Roads and the sea 1, Money and
  measure 3). _Conversation_: 0 on this save — the tab says "It clears when you leave the page and
  is not kept in your saved journey".

**People.** "People 3 · Languages 3 · Factions 0 · Record" — **Hannu** (last seen Ugarit, month 1 day
1), **Tiro** (same), **Kinyras** (The Cypriot harbor, day 9), each **Regard: neutral** after an act of
aiding them.

**Caravan.** "0 of 20 minas used · on foot · You carry nothing", then the long explanation of "WHAT
THIS CARGO COULD FETCH" and, at Kadesh, "There is no market here to compare." The explanation is
honest and belongs on this screen; the screen is all explanation and no cargo.

## Rubric

**Clear.** The market's gain column is the best arithmetic in the game and answers the trader's
question exactly. Against that: the room's refusal note explains itself but its conditions are
invisible, the map key is wrong at every port, and the own-pace button in the Roads sheet is a dead
control at the one moment the player is trying to leave.

**Exciting.** Low. Cyprus is where the act should open out and instead the strongest thing on the
island is a disabled room; Kinyras, the arc character, offers a price and a goodbye. The two seals
the Journal shows (Hannu's errand, Kinyras's share) are real hooks and both are parked.

**Addicting.** The thread rows pull ("Return to Ugarit · Hannu"), and the day counter pulls. What
stalls it is the cost of acting on either hook: an 11-day road back west with nothing on it.

**Frictionless.** The Journal is fast and legible — tab counts, filter counts, a search field, and
"Show on map" on the thread. Friction is elsewhere: five controls to book, two close controls, a
duplicate card behind every reading, and the Codex's stray "Continue" (see S6).

**Visually appealing.** The Journal is the best-composed screen in the build: cream paper, a wide
serif masthead, an index column and a reading column with an illustration. The market table is
clear but the rows are tall enough that most of the goods list is a scroll.

## Limits

- The Journal was opened at day 23, not at every day; entries could have appeared and been removed
  between ports (entries are only additive in this build, so unlikely, but not tested).
- "Show on map" was seen as a control and clicked; the map opened on Ugarit for the gate errand. It
  is not re-tested here as a route.
- _Search_: the field was typed into on the honest save; with 4 entries any query filters all or
  nothing, so it is a weak test.
