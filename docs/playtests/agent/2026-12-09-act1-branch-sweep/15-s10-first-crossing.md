# Playtest report — S10 first crossing, cold start to a bought-and-sailed sea leg, 2026-12-09

- **Persona:** curious traveler, first run, played with the one question "can I leave Ugarit?"
- **Seed:** `reed-and-raisin-85` (grep: 0 hits in `src`, `docs`, `tools` before the session)
- **Difficulty:** gentle (60 shekels, 8/8 health)
- **Build:** working tree with this pass's fixes, on top of `82a027b`
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, 1280×800, incognito
- **Session type:** agent session (not human evidence). One continuous run, no checkpoint.

## The point of the session

The previous pass recorded that the harbor's "Choose a road on the map" did not open a chart and
that no crossing could be booked (C1, C2). This session tested that claim from a cold start, with
`element.click()` on real controls rather than the preview pointer, and followed the whole leg.

## What happened, in numbers

| Step | Action                                                                                                                                     | Observed                                                                                                                                                                                                        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Title → Begin a journey → 12 Continue → Step ashore                                                                                        | Prologue, then the new-journey form                                                                                                                                                                             |
| 2    | Seed `reed-and-raisin-85`, gentle, submit                                                                                                  | Year 1230 BCE · month 1 · day 1, Ugarit, **60 shekels**, health **8/8**, food 5, water 5                                                                                                                        |
| 3    | Arrival choices: "Go up the hill to the gate."                                                                                             | Hannu speaks                                                                                                                                                                                                    |
| 4    | "Give your name, and declare"                                                                                                              | **57 shekels** (3 shekels harbor tax)                                                                                                                                                                           |
| 5    | "Go up the hill."                                                                                                                          | Map of Ugarit; key now reads "market · landing · seat of power · temple · workshop · archive · high city"                                                                                                       |
| 6    | Harbor mark → card                                                                                                                         | Card names **Hannu — harbor official · palace servant** and **Tiro — shipmaster**, each with its own Speak; actions: Choose a road on the map, Work a day on the quay; Other work: Take the grain from the quay |
| 7    | "Choose a road on the map"                                                                                                                 | **Roads sheet opens** (not a harbor reading). Empty state: "You know of no crossings yet. A master at the harbor keeps the passage lists…" with "Close and read the harbor"                                     |
| 8    | Tiro → "What will it cost?"                                                                                                                | "Eight if we hug the shore… Fourteen if we go straight across…" (fare named in the scene)                                                                                                                       |
| 9    | "I will think on it." → harbor → "Choose a road on the map"                                                                                | Roads now lists **The Cypriot harbor · The Cyprus crossing · 3 days fastest · fares from 8 shekels**                                                                                                            |
| 10   | Road → booking sheet                                                                                                                       | Two passages today: merchant house sailing (8 shekels, 5 days) and Tiro's packet (14 shekels, 3 days), both cargo 20 minas                                                                                      |
| 11   | Book the master's packet                                                                                                                   | "Your place aboard — The master's packet · Ugarit → The Cypriot harbor. Departs Year 1230 BCE · month 1 · day 1 · **fare paid 14 shekels**"; purse **57 → 43**                                                  |
| 12   | Board the boat                                                                                                                             | Day 2, "The Cyprus crossing", health **5/8**; sea scenes: broken-mast fishing hull, men in the water, oar bench, sleep                                                                                          |
| 13   | "Come alongside and take them off." → "Keep the watch you were given." → "Watch how the master holds the oar." → "Sleep before your turn." | Arrived **The Cypriot harbor, day 4**, **42 shekels**                                                                                                                                                           |
| 14   | Copper yard → market                                                                                                                       | Copper buy 10 / sell 8; capacity stopped the purchase at **3** ("nothing your purse or hold could buy"), 12 of 20 minas; paid 30, purse **12**                                                                  |
| 15   | Bought 1 wool cloth (8)                                                                                                                    | Purse **4**; sold it back later for 6                                                                                                                                                                           |
| 16   | Landing → Roads → both passages                                                                                                            | Each said "**You cannot pay this fare yet.**" and every "Book a place" button was **disabled** — the failed booking                                                                                             |
| 17   | Sold cloth (6) → purse 10; booked merchant sailing (8)                                                                                     | Boarded; day 4 → 6 at sea; purse 1                                                                                                                                                                              |
| 18   | Sea scenes (rope, bale, man overboard, bail)                                                                                               | Arrived **Ugarit, day 9**, **1 shekel**, health **1/8**, water 0, "THIRSTY"                                                                                                                                     |
| 19   | Ugarit market: sold 3 copper at 13                                                                                                         | "Sold 3 copper for **39 shekels**"; purse **40**                                                                                                                                                                |

Trade result on the one cycle: bought 3 copper for 30 at Cyprus, sold 3 for 39 at Ugarit, **+9
shekels** over two crossings (fares 14 + 8). The capacity cap, the fare gate and the failed booking
are all real controls with visible reasons.

## Verdict on C1 and C2

- **C1 does not reproduce.** The road action opens the Roads sheet. The previous pass saw the sheet's
  empty state ("You know of no crossings yet" + one close button) and read it as a harbor reading.
  The earlier stop was the pointer harness, not the app.
- **C2 does not reproduce as stated.** No crossing is bookable _before the traveler asks_, which is
  the design (a route must be learned). One conversation with Tiro ("What will it cost?" → "I will
  think on it.") puts the route in Roads, and the booking sheet names fares, days and cargo.
- **The real friction is discoverability, not a defect.** The harbor card's road action leads to an
  empty sheet whose only control returns to the harbor, and nothing there says "speak to Tiro". The
  card does name Tiro and his role, so the step is findable; it is not signposted. Recorded as a
  friction finding (C23), not a defect.

## What this session did not cover

- The two other passages in the booking sheet ("Other passages (2)") were listed, not booked.
- No inland route (Emar, Kadesh) was booked this session.
- The other eight routes were not touched.
