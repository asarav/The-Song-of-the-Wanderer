# Playtest report — S12 resumed authored states: contracts, a third arc ending, crimes, Byblos, 2026-12-09

- **Persona:** returning traveler with a specific family to check in each resume (no discovery play)
- **Seeds:** the checkpoints' own seeds; no new seed was drawn
- **Build:** working tree with this pass's fixes
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, 1280×800, incognito
- **Session type:** agent session, **resumed authored state** from `tools/playtest/checkpoints.json`.
  Ten new entries were added as data (29 total): six arc settled states, one arc defer→refuse, two
  contract states, one Amnit refusal. No save was edited.

## What each load showed

| Checkpoint (steps)                | Numbers observed                                                                                                                                                                  | What it proves                                                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `abiram-settled` (8)              | Byblos, month 5 day 1, 40 shekels; Journal **Threads 1**, "The cedar debt / **CLOSED** / The count was made public and the road settled without a lie. / Resolved month 5 day 1." | `arc.byblos.cedar-debt` complete ending, and a readable ledger row                                                                            |
| same load: lower market           | "You have no language for this market, so you cannot bargain"; cedar timber **10 buy / 8 sell**; Sido the sawyer on the card                                                      | Byblos market screen                                                                                                                          |
| same load: terrace of the Lady    | small temple above the cedar yards; Nebet (temple clerk, interpreter 1 shekel), Baal-yaton (doorkeeper)                                                                           | Byblos temple screen                                                                                                                          |
| same load: cedar landing → Roads  | "You know of no crossings yet."                                                                                                                                                   | Byblos checkpoint knows no route; no booking from here                                                                                        |
| `contract-grain` (13)             | Ugarit, month 4 day 7, **77 shekels**, health 2/8; Journal **Threads 1**, "Two measures for the palace / **CLOSED** / Completed month 4 day 7", giver Amnit                       | a second contract fulfilled end to end, plus the done ledger                                                                                  |
| `contract-breach` (4)             | Ugarit, month 4 **day 14**, **6 shekels**; Journal "Two measures for the palace / **FAILED** / Closed month 4 day 14"                                                             | the deadline-lapse path, with the penalty taken                                                                                               |
| `amnit-refuse` (3)                | Ugarit, 100 shekels; Journal **Threads 0**, Entries 0                                                                                                                             | the refusal moment is reachable, but the Amnit arc sets no known thread yet — the ledger stays empty at this instant (open question, see C25) |
| `ugarit-arrival` (3), market card | "Take from the stall" → **117 → 120 shekels** (+3), no scene, no toast                                                                                                            | the no-witness crime resolves with its payoff                                                                                                 |
| same load, high city card         | "The night in the high city" → **120 → 120 shekels**, no scene, no toast                                                                                                          | the default-witness crime produced no visible outcome at all (C21)                                                                            |

## What was added but not loaded

Six arc settled resumes were built and are listed in `public/playtests`:
`belet-settled`, `hannu-settled`, `kinyras-settled`, `sibtu-settled`, `teshub-settled`,
plus `abiram-defer-refuse`. They exist so a later sitting can read each arc's ending in one load. This
sitting did not load them, so their arcs are **not** claimed as played.

## Not covered, with the reason

- **Honors:** no content applies `honorDeed` or `honorGate` (grep over `src/content/packs` finds
  neither), so the five deeds and the gate cannot be met in play at all. Engine tests cover them
  (`src/content/honor-reach.test.ts`); a player cannot.
- **Conflicts:** the only player-facing trigger is a crime's guard response, and the one witnessed
  crime tried here opened no conflict scene. `conflict.road.bandits` and `conflict.wild.lion` have no
  authored trigger in content.
- **Trade contracts (six):** their givers sit at Rhodes, Pylos, Byblos, Kadesh and Cyprus. No
  checkpoint holds a known route to those givers except the Cyprus ones, and a contract must be taken
  from the giver, so none was taken.
- **Routes 3–9:** a route must be learned from a local; the Byblos checkpoint knew none, and no
  checkpoint exists at Rhodes, Knossos, Pylos or Mycenae.
- **Kadesh, Hattusa, Knossos, Pylos, Mycenae screens:** not loaded this sitting; only Mycenae's
  post-curtain map was seen (S7).

## Second batch of loads (same sitting)

| Checkpoint (steps)              | Numbers observed                                                                                                                                                                                                                                                                                                                 | What it proves                                                    |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `belet-settled` (10)            | Ugarit, month 5 day 1, 40 shekels; Journal "The name in the hymn / **CLOSED** / The name was copied out and the hymn changed without a public quarrel."                                                                                                                                                                          | `arc.ugarit.belet` complete ending                                |
| `hannu-settled` (9)             | "The gate errand / **CLOSED** / The letter was answered in public and the gate kept its name."; Ugarit temple card: cool stone, oil smoke, Belet the temple singer                                                                                                                                                               | `arc.ugarit.hannu` complete ending; Ugarit temple screen          |
| `sibtu-settled` (10)            | "The cloth in the workshop / **CLOSED** / The weave was counted in public and the woman stayed."; workshop quarter card with Sibtu                                                                                                                                                                                               | `arc.ugarit.sibtu` complete ending                                |
| `kinyras-settled` (9)           | Cyprus, 40 shekels; "The seal on the share / **CLOSED** / The partner answered and the seal was opened without a name being broken."; Roads empty (no route known)                                                                                                                                                               | `arc.cyprus.kinyras` complete ending                              |
| `teshub-settled` (10)           | Kadesh, 40 shekels; "The ford oath / **CLOSED** / The count was made public and the road settled without a lie."; four marks (north gate, ford market, upper ford, chariot yard)                                                                                                                                                 | `arc.kadesh.teshub` complete ending; Kadesh map screen            |
| `abiram-defer-refuse` (10)      | Byblos, 44 shekels; "The cedar debt / **FAILED** / The traveler took the payment and let the false count travel."                                                                                                                                                                                                                | the defer→return→refuse shape, on the same arc as the settled run |
| `emar-count-settled` (4 + play) | Emar, 20 shekels; chose "Set the temple's count where the elders can read it." then "Say the temple's count aloud, measure by measure."; "…Nobody in the yard cheers…"; Journal: promise "Carry the temple's count… / **CLOSED** / Kept." and "The short count / **CLOSED** / …the palace has to answer for the eight measures." | the settled ending played, and the promise closes with it         |
| `hattusa-arrival` (3)           | Hattusa, month 4 day 14, **68 shekels**, health 5/8; four marks; lower market card with Anna (bread seller) and Huzziya (caravan hand)                                                                                                                                                                                           | Hattusa arrival and market screens                                |

### What this batch settles

- **Arcs:** seven of the eight now have a played ending — Emar (settled and refused), Byblos (settled and deferred→refused), Belet, Hannu, Sibtu, Kinyras, Teshub, all CLOSED. The eighth is `arc.amnit.ledger`: the refusal moment was loaded and left no thread at that instant (C25).
- **Destinations with a real screen:** Ugarit (market, temple, harbor, high city), Cyprus (market, landing), Emar (temple, elders' court, market), Byblos (map, market, temple, landing), Kadesh (map), Hattusa (map, market), Mycenae (post-curtain map). Rhodes, Knossos and Pylos have **no scenario that starts there**, and no checkpoint knows a route to them, so they cannot be opened without a multi-day played run.
- **Routes:** still two of nine. Every arc checkpoint was checked and each Roads sheet read "You know of no crossings yet", so no third route can be booked from the saves that exist.

## Third batch: the five new entries (same sitting)

| Checkpoint (steps)          | Numbers observed                                                                                                                                                                                                 | What it proves                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `open-contract-grain` (3)   | Ugarit, month 4 day 1, 100 shekels; Journal **Threads 1**, filters "Active 1", "Two measures for the palace / **OPEN** / 2 × Grain to Ugarit for Hannu", accepted day 1, due day 13                              | an open contract before fulfilment  |
| `ada-before-tin` (2)        | Cyprus, month 4 day 10, 100 shekels; Ada's tin offer: "Two ingots… Ten days." The offer has **one answer**, "Two ingots in ten days."; taking it closed the scene with "She marks the day on the charcoal board" | a trade contract taken at its giver |
| `abiram-deferred` (7)       | Byblos, 40 shekels; Journal "The cedar debt / **OPEN** / The Kadesh road / At this place · Abiram", last change "Moved on"                                                                                       | a deferral that can still return    |
| `mycena-before-curtain` (0) | Mycenae, month 4 day 1, **40 shekels**, health 8/8; the Argolid road and the Lion Gate arrival scene, then the gate choice ("Name what you are carrying." / "Leave the names for the road.")                     | Mycenae arrival screen              |

### What this batch settles

- **Open contract** and **deferral** are now played states, not built files.
- **Decline has no control.** Ada's offer carries a single answer. The engine **does** have an
  `abandonContract` effect (used in `src/engine/contracts.test.ts`), but no content applies it and no
  UI control offers it — `grep -rn "abandonContract" src/content src/ui src/store` finds nothing. So a
  player can only leave the offer untaken; there is no decline state to observe. Recorded as C26.
- **Destination checkpoints cannot be aimed at Rhodes, Knossos or Pylos.** `Checkpoint` in
  `tools/playtest.ts` has exactly five fields (`id`, `title`, `description`, `scenario`, `steps`); the
  location comes from the scenario's authored `start.location`. No scenario starts at those three
  destinations, so no data-only entry can put a save there.

## Batch four — routes learned from place data, and the witnessed crime

Server: `pnpm exec vite --port 5178`, Chromium 1280×800, one incognito profile, no persona chosen
(pure checkpoint resumes, so each session says **resumed authored state**).

- **Two data-only checkpoints added** (36 in total): `byblos-road-present` (`m9-abiram-road-present`,
  0 steps) and `kadesh-arrival` (`m9-act1-kadesh-arrival`, 0 steps). Both only name a scenario and a
  step count; the knowledge comes from the scenario's own `start`.
- **Byblos, `byblos-road-present`:** 60 shekels, month 5 day 1. Roads at the cedar landing: "Kadesh —
  The Orontes road, 10 days at your own pace, fares from 3 shekels". Booked "The cedar caravan · Byblos
  → Kadesh", fare paid 8 shekels; boarded; day 3 on the Orontes road, 52 shekels, health 6/8, food 4,
  water 3, with a broken-cart scene waiting.
- **Kadesh, `kadesh-arrival`:** 80 shekels, day 1. Roads at the north gate: "Hattusa — The king's north
  road, 18 days, fares from 5 shekels". Booked "The king's caravan · Kadesh → Hattusa", fare paid 12
  shekels; boarded; day 4 and 5 on the road, health 5/8 then 4/8, water down to 1 day; the ford storylet
  offered "Cross where he crossed. Costs 1 health" and the runner "Go on wet.", then "Next: Hattusa".
- **Fog on the world map (C27):** at both places the World tab showed only the home mark; the known
  road's far end was fog and "Travel into the fog" did nothing. The road was bookable only from a
  place sheet's "Choose a road on the map" list.
- **Witnessed murder, `ugarit-arrival`:** fresh state, flag `road.empty` unset, so the default witness
  holds. High city → "The night in the high city": silver **117 → 119** (+2) and the sentence
  "Witnessed by The palace at Ugarit. The court at Hattusa will remember the favour. The guards are on
  you." The engine opened `conflict.ugarit.guards` (`src/engine/crime/engine.ts:122`), but no conflict
  scene appeared and health stayed 8/8, so no fight, flee or run-end could be played.
- **Why six routes stay unbooked:** starting knowledge is `STARTING_PLACES.knownRoutes = []`
  (`src/store/gameStore.ts:57`); a scenario start can seed at most one route; each later road comes
  from `unlockRoute` in that port's arrival event. The chain Hattusa → Rhodes → Knossos → Pylos →
  Mycenae is therefore only learned by playing every leg in one continuous run.

## Batch five — one continuous route run, and the guard conflict

Browser: Chromium 1280×800, one incognito profile, `pnpm exec vite --port 5178`. Persona: none
(resumed authored state from `kadesh-arrival`, so no persona or seed applies).

| Leg              | Booking                                         | Fares and days             | Arrival                                                       |
| ---------------- | ----------------------------------------------- | -------------------------- | ------------------------------------------------------------- |
| Kadesh → Hattusa | "The king's caravan", booked day 1              | fare 12; 13 days scheduled | Hattusa day 14, health 3/8, food 4, water 4, 68 shekels       |
| Hattusa → Rhodes | "The seaward carrier", booked day 17            | fare 15; 16 days           | Rhodes day 28, health 2/8, hungry and thirsty, 53 shekels     |
| Rhodes → Knossos | "The Knossos packet", booked month 5 day 1      | fare 8; 3 days fastest     | Knossos month 5 day 5, health 5/8, 23 shekels                 |
| Knossos → Pylos  | "The western packet", booked day 5              | fare 9; 4 days fastest     | Pylos day 10, health 1/8, water 0, 14 shekels                 |
| Pylos → Mycenae  | "The Argolid caravan", booked at 14 → 7 shekels | fare 7; 8 days             | **not travelled**: boarding asks 3 health, the traveler had 1 |

- Each road opened at the port it serves, as designed: Hattusa listed Rhodes (16 days, fares from 7),
  Rhodes listed Knossos (3 days), Knossos listed Pylos (4 days), Pylos listed Mycenae (11 days).
- The world map stayed fogged at every port (C27); the road had to be chosen from a place sheet's
  "Choose a road on the map".
- **Supplies:** the road legs drain food and water per leg. The Kadesh–Hattusa leg left the traveler
  hungry and thirsty at day 27 of travel and arrived at health 2/8; arrival restored water to 4 days.
- **Stranded at Pylos (C28):** Pylos has no market. Rest asks 2 Food against 1 held, so the traveler
  could not heal, buy water, or board the booked caravan. The run ends there with the booking held.
- **The guard conflict, after the fix:** witnessed murder at Ugarit → **THE HARBOR WATCH** →
  Fight → two Strikes → "The enemy is driven off" (morale 0, condition 4, health 8 → 6, Step back).
  Flee on a fresh load → "The road opens again", health 8/8. Run-end death was not reached: the fight
  costs 2 health and ends when enemy morale hits 0.
- **Label defect (C29):** every land leg boarded with a button reading "Board the boat".
