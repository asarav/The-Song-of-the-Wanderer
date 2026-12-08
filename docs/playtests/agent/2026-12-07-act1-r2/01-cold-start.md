# S1 — cold start, fresh seed, nothing read first

**Session type: agent session (not human evidence).**
Seed `fig-and-flax-71` · difficulty **gentle** (60 shekels, 8/8 health) · HEAD `d925ac3` · tree
fingerprint `03c8d33335d0a51b125bf284580c587f2a4a22c2` (122 dirty paths) · server
`http://127.0.0.1:5178/` · 1280×800.
Route: title → prologue → new-journey form → Ugarit gate → harbour → Tiro → Roads → booking →
crossing → Cyprus (day 5).

I did not open any content JSON before this session; the observations are of what the screen said.

## Day by day, as it was on screen

| Day | Screen                                                                                                                                                                                                                                                                                                                                                                                                           | State after                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Title.** Serif wordmark, the road picture, four controls: _Begin a journey_, _Continue a saved journey_, _The world in 1230 BCE_, _Credits_, plus _Sound off_ and a text-size row. Nothing overflows at 1280×800.                                                                                                                                                                                              | no save; _Continue_ answers "No saved journey to continue on this device yet. Begin one, and it will wait here."           |
| 1   | **Prologue**, "BEFORE YOU / The world you step into": one article per page with a Continue bar and progress dots. Counted **6 Continue presses to reach the new-journey form** in the S5 replay of this opening (round 1 counted twelve pages; the form now arrives sooner).                                                                                                                                     | —                                                                                                                          |
| 1   | **New journey.** Tablet glyphs `𐀁𐀔𐀀 (e-ma-a₂)`, a name field pre-filled **`wanderer-1`**, a seed field, three difficulty cards (GENTLE 60 shekels · 8/8, WANDERER 40 · 8/8, PERILOUS 24 · 6/8), a text-size select, _Step ashore_, _Back_. `scrollHeight 970` against an 800 viewport: **the commit button sits at y 768–800.77, on the fold.**                                                                  | seed typed, gentle chosen (radio via `input[name=difficulty]`, not the label — clicking the card label does not select it) |
| 1   | **Ugarit, the mole.** Opening scene: the ship unloading, the palace's Akkadian, "Nobody on this mole does [know you]". Ends on the scene's own nudge: _Go up the hill to the gate._                                                                                                                                                                                                                              | 60 shekels, 8/8, food 5, water 5                                                                                           |
| 1   | **The gate.** Hannu: "Name. Cargo. And whether you have been in this harbor before." Two options: _Give your name, and declare your two jars of oil._ **Costs 3 shekels**, or _Give your name, and say nothing about the cargo._ I declared.                                                                                                                                                                     | 57 shekels                                                                                                                 |
| 1   | **Ledger.** "Go up the hill." then the map cockpit: 7 marks (The market, The harbor, The palace gate, The temple, The workshop quarter, The archive, The high city), a hint reading **"Next step."**, key, compass, a clickable local chart.                                                                                                                                                                     | day 1                                                                                                                      |
| 1   | **Harbour reading** → _Choose a road on the map_, _Work a day on the quay_, Hannu and Tiro in _Who is here_, and _Other work / Take the grain from the quay_.                                                                                                                                                                                                                                                    | —                                                                                                                          |
| 1   | **Tiro.** Five options: _What will it cost?_, _I can work aboard, if there is work._, _Do you know a man who can get me past the patrol?_, _Another time._, _Ask what the crossing wants from a person._                                                                                                                                                                                                         | `met.tiro`, `tiro.passage`                                                                                                 |
| 1   | **Route learned.** The moment-closes band names Tiro's last line and the rail says the crossing is open; the _Roads_ sheet afterwards lists _The Cypriot harbor / The Cyprus crossing / 3 days fastest · fares from 1 shekel_.                                                                                                                                                                                   | `route.ugarit-cyprus` known                                                                                                |
| 1   | **Roads, the crossing.** Two ways to go. _On your own pace_ shows DAYS 3, FARE, CARGO, HEALTH 2, FOOD/WATER 1/2, RISK none known, and a **Take passage to Cyprus** button labelled "DEFAULT". _Scheduled passages_ listing "The merchant house's sailing" (8 shekels) and "The master's packet" (14) with only DEPARTS / FARE / CARGO. All four book buttons carry the same accessible name, **"Book a place"**. | —                                                                                                                          |
| 1   | **Booked** the merchant house's sailing: **57 → 49 shekels**, "Your place aboard … fare paid 8 shekels", then _Board the boat_.                                                                                                                                                                                                                                                                                  | —                                                                                                                          |
| 1–5 | **Crossing, Ugarit → Cyprus.** Five scenes in three days: boat in distress (take the oar), headwind (row, −1 health), calm day (share water, water 0 → 1), wreckage (go aboard, −1 health, no loot), man overboard (−1 health, the boy saved). Every scene ends with the same closer ("the master gives you the place by the steering oar…"), and one beat repeats that sentence twice.                          | day 5, **health 3/8**, food 4, water 3, 49 shekels, journal `journal.slice.first-crossing`, `journal.slice.cyprus-arrival` |

## Measured

- Clicks from _Begin a journey_ to the **first choice** (the gate): 6 prologue Continues + _Step
  ashore_ + 3 scene Continues + the gate's own beat = **11 presses**.
- Clicks from that first choice to the **first crossing boarded**: 2 (gate choice, map) + harbour
  mark + _Choose a road on the map_ + crossing row + _Book a place_ + _Board the boat_ = **7**.
- New-journey form: `scrollHeight 970` vs 800; _Step ashore_ bottom edge 800.77.
- Unselected difficulty cards: `rgba(255,255,255,0.42)` plate with cream text at ~72 % — they read as
  unavailable next to the dark selected card.

## Rubric

**Clear.** Yes, mostly: the gate says what it wants, the harbour says passage is arranged here, Tiro
says which crossing, and the band announces the road. Two unclear moments: the new-journey form's
commit button is below the fold, and the difficulty cards look disabled until one is chosen.

**Exciting.** The crossing is the best stretch of the opening — a boy over the side, a headwind, a
wreck — and the man-overboard choice costs a health and then _shows the boy wrapped in a sail_. That
is a real cost with a visible consequence.

**Addicting.** The pull is the island: Tiro's leaking boat, then Cyprus. The stall is that the same
closer arrives after every scene, so by the fifth scene I was clicking Continue without reading.

**Frictionless.** Not quite: the gate's 3 shekels looked like it bought nothing (N17; later shown to unlock Hannu's trust and the palace errand), the Roads sheet lists four
identically-named "Book a place" buttons for screen readers, and the own-pace _Take passage_ button
is inert on this route (N2).

**Visually appealing.** The title is the strongest frame in the build. The Ugarit chart is charming
and legible at 1280 — numbered marks, named buildings, a compass — though "The archive" and
"The market" labels collide with each other and the "you are here" ring is very large.

## Limits

- One seed, one difficulty; the prologue count is from this run and the S5 replay, not from a timer.
- I did not test the aim question (round 1 friction 4): the scene's own _Go up the hill to the gate_
  walks past it, and I took that path.
- Audio not heard.
