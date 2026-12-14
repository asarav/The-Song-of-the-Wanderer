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

## Batch six — provisioning the tail, and the two remaining hooks

Browser: Chromium 1280×800, incognito, `pnpm exec vite --port 5178`; resumed authored state
(`kadesh-arrival`, then `cyprus-arrival`, then `ugarit-arrival`). No persona on a resume.

- **Kadesh, with supplies bought first:** ford market, 80 → 69 shekels, water 5 → 10, food 5 → 8.
  Booked "The king's caravan" 12 shekels, departed day 1, arrived **Hattusa day 14** with 57 shekels,
  health 3/8, food 7, water 8 (arrival restores four days of water).
- **Hattusa:** rested three days (day 17, health 8/8, food 5), booked "The seaward carrier" 15 shekels
  and boarded. The 16-day leg still outran the water: day 28, Rhodes, health 2/8, food 1, water 0.
- **Rhodes:** the harbor market is the only resupply, and the leg into Knossos needs no more than a
  short hop, but the session ended here.
- **Tiro's inland road is live but was not walked:** `greet` → "What will it cost?" → `price` →
  `again` → "What about the road inland?" → `inland` grants `route.ugarit-emar`
  (`ugarit-tiro-passage.json:196`). Amnit has a second copy at `amnit-meeting.json:733`.
- **Cyprus → Byblos:** `cyprus-arrival` knows `route.cyprus-byblos`, but its map has no market
  (copper yard, landing, smithy, inn) and water stood at 0, so the leg was not boarded. The grant is
  the arrival event's `unlockRoute` (`cyprus-arrival.json:36`), which fires only on arrival by sea.

## Batch seven — the inland road, walked

Resumed authored state from `ugarit-arrival` (1280×800, incognito; no persona on a resume).
Ugarit market: water 5 → 12 and food 5 → 9 for 15 shekels (117 → 102). Tiro: "I can work aboard, if
there is work." set `met.tiro`; the repeat visit opened at `again-booked` with "What about the road
inland?"; the grant choice produced **"Road learned — The inland road is open."** Booked "The elders'
caravan", **8 shekels**, departed day 4, arrived **Emar day 16**: 94 shekels, health 5/8, food 8,
water 8, after a well scene, a shared-water scene and a stopped-cart scene on the way.

## Batch eight — provisioning the Aegean chain, and the money wall

Resumed authored state from `kadesh-arrival` (1280×800, incognito; no persona on a resume).

| Step                      | Observed                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Kadesh market             | water 5 → 12, food 5 → 8, 80 → 67 shekels                                                           |
| Kadesh → Hattusa          | fare 12, arrived day 14 with 67 → 41 after the later buys; health 3/8                               |
| Hattusa rest and market   | day 17, health **8/8**, food 8 → 10, water 10 → 12, 47 → 41                                         |
| Hattusa → Rhodes          | fare 15, arrived month 5 day 1 with **26** shekels, health 2/8                                      |
| Rhodes                    | rest to **8/8**; sold two oils, bought water 8 → 12 and food 6 → 8, 26 → 18                         |
| Rhodes → Knossos          | fare 8; arrived day 5 with **10** shekels, health 5/8, food 4, water 4                              |
| Knossos → Pylos → Mycenae | **not taken**: Pylos costs 9 and the Pylos → Mycenae way 3 (or 7), so 12 are needed against 10 held |

The refusal gate is `src/engine/world/routes.ts:296`: `Math.max(0, journeyFare(state, mode) - paidFare) + tolls > state.player.money`
→ "You cannot pay the passage." The health gate at line 299 would have passed (8/8 after a rest).
Pylos has no market, so the shortfall cannot be recovered there. Recorded as C31. (Closed later: Pylos sells grain now, every market hires work and a collapsed traveller rests a day for nothing; see `11-issues.md` C31/C34.)

## Batch nine — the Aegean tail paid for by quay work (S17)

Resumed authored state from `hattusa-arrival`; helper persona; seed `seed-bearing-3117` (grep-verified unused); 1280×800, incognito.

| Step                                           | Observed                                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Hattusa, day 14                                | 68 shekels, health 5/8, food 4, water 3                                                                      |
| Market                                         | water 3 → 12, food 4 → 10, 68 → 47                                                                           |
| Rest three days                                | day 17, health **8/8**, food 8, water 9; top-up for 7 → 41                                                   |
| Hattusa → Rhodes, "The seaward road", own pace | 16 days, fare 7 → 34; boarding spent 3 health (8 → 4)                                                        |
| Rhodes, month 5 day 3                          | health **1/8**, food 6, water 6, 34 shekels                                                                  |
| Rest + market                                  | day 6, health 7/8; water 12, food 7 for 18 → 20                                                              |
| Quay work ×3                                   | days 7–9, **+9** → 29, health 4                                                                              |
| Rest                                           | day 14, health **8/8**, food 5, water 10                                                                     |
| "The Knossos packet"                           | fare 8 → 27, 4 days, arrival Knossos day 18: health 6/8, food 3, water 6                                     |
| "The western packet"                           | fare 9 → 18, 5 days, arrival Pylos day 27: health 6/8, **food 0, water 0**                                   |
| Pylos bay landing                              | "Correct the number." at the count scene; quay work ×2 **+6** → 24, health 4; water 10 and food 4 for 18 → 6 |
| Pylos → Mycenae, "The Argolid road", own pace  | 11 days, fare 3, health 3 asked and 4 held; the caravan (7 shekels, 8 days) said "You cannot pay this fare"  |
| Mycenae, month 6 day 10                        | health **1/8**, food 3, water 7, **3 shekels**                                                               |

Knossos has no paid work: the wool rooms offer only "Speak", and the roads sit on the palace court.

## Batch ten — the Byblos crossing (S18)

Resumed authored state from `cyprus-market`; trader persona; seed `seed-cedar-passage-4207` (grep-verified unused).

| Step                       | Observed                                 |
| -------------------------- | ---------------------------------------- |
| The Cypriot harbor, day 10 | 100 shekels, health 8/8, food 5, water 5 |
| "The Byblos packet"        | fare 7 → 93, 4 days, departed day 10     |
| The cedar coast, day 12    | health 6/8, food 3, water 1              |
| Byblos, day 14             | health 6/8, food 3, water 1, 93 shekels  |

No conflict scene opened on this sea leg, and none on the two long Pylos-side road legs of S17.

## Batch eleven — the three conflict openers (S19)

Browser: Chromium 1280×800, incognito, `pnpm exec vite --port 5178`. Helper persona; **resumed
authored state** from `cyprus-market` (save seed `slice-cyprus-001`) and `cyprus-arrival` (save seed
`cargo-8`), so no new seed was drawn.

All three openers (`evt.act1.road-ambush`, `evt.act1.wild-lion`, `evt.act1.halys-crossing`) list
`route.cyprus-byblos` in `scope.routes`, and each is gated on a flag that starts unset. Four crossings
were walked, each from a fresh load so the one-shot flags began unset; `localStorage` was read before
every departure and showed the three flags absent and `storyletCooldowns` holding only
`evt.cyprus.arrival`.

| Crossing                 | Fare and days | Arrival                                                |
| ------------------------ | ------------- | ------------------------------------------------------ |
| `cyprus-market`, packet  | 7, 4 days     | Byblos day 14: 93 shekels, health 6/8, food 3, water 1 |
| same save, open water    | 11, 3 days    | Byblos day 13: 89 shekels, health 5/8, food 3, water 0 |
| `cyprus-arrival`, packet | 7, 4 days     | Byblos day 10: 84 shekels, health 4/8, food 0, water 0 |
| Byblos → Cyprus, packet  | 7, 4 days     | Cyprus day 14: 77 shekels, health 2/8, food 0, water 0 |

Nine route-deck scenes were drawn ("Hold the rope the boy cannot hold", "Sleep before your turn",
"Take a bale aboard", "Share the passenger's water", "Take the place and keep it", "Watch how the
master holds the tiller", "Call out across the water", "Go back to your place", "Take the oar").
**No conflict screen opened.** The three conflicts are dead content, and C32 in `11-issues.md` names
the mechanism: travel draws only `route.encounters` (`journey.ts:42`, deck at 76–82), and the day and
night draws read only destination pools (`storylets.ts:28`, `scheduler.ts:330,366`); no deck and no
`schedule` names the three ids.
