# Playtest report — S26 and S27, the Orontes road and the new coastal road, 2026-12-12

- **Persona:** none claimed; both sessions start from a checkpoint, so each says **resumed authored
  state**. No discovery impressions are claimed.
- **Seeds:** none drawn; each checkpoint carries its own.
- **Build:** `f84fa2a` plus the other sitting's uncommitted work: two new routes
  (`route.ugarit-byblos`, `route.ugarit-byblos-sea`), the mule-train meeting and its contract, the
  Orontes crossing in place of the Halys one, four departure scenes, and `WildPlate`.
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, Chromium 1280×800.
- **Session type:** agent session, not human evidence.
- **Note:** the page reloaded twice on hot updates from that other sitting's edits. Each reload was
  recovered from the autosave; nothing was hand-edited.

## S26 — the Orontes road, Byblos → Kadesh (resumed, `byblos-road-present`)

Byblos, month 5 day 1, **60 shekels**, health 8/8, food 5, water 5.

| Step                                       | Observed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cedar landing → _Choose a road on the map_ | "ROADS YOU KNOW … Kadesh / The Orontes road / 10 days at your own pace · fares from 3 shekels". **No road to Ugarit is listed**, although the new coastal road connects the same two towns.                                                                                                                                                                                                                                                                                                            |
| The road                                   | Five ways: Caravan 8 (7 days), On your own pace 3 (10 days, DEFAULT), Horse 14 (6), The cedar caravan 8 (today), The hill horses 14 (tomorrow). Each says "Health 2 · Food/Water 1/2 · risk none known".                                                                                                                                                                                                                                                                                               |
| Book _The cedar caravan_                   | "Your place aboard … fare paid 8 shekels", _Join the caravan_ / _Give up your place_.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| _Join the caravan_                         | **Road-long departure scene**: "You buy bread for more days than you can carry in one hand… The gate guard asks where the road ends and writes the answer down." Answers: tell the truth / name a nearer town. **8 → 52 shekels, health 8 → 6.**                                                                                                                                                                                                                                                       |
| The road                                   | Grain spilled from a sack: _Kneel and scoop with the driver_ (**Costs 1 health**) → "Take it… The road will make you pay for it later." Health 4 → 3.                                                                                                                                                                                                                                                                                                                                                  |
| The ford (road event)                      | "The ford is higher than it was… _Cross where he crossed_ (Costs 1 health) / _Walk the bank and look for a shallower place._" Took the bank: "You cross without wetting more than your feet", then "Go on dry-shod." No cost.                                                                                                                                                                                                                                                                          |
| Toll clerk                                 | "The fee is one shekel for a loaded animal, he says, and **half for a person walking**." Button: _Pay the clerk and take the road_ — **Costs 1 shekel**. Asked instead: _Ask what the fee buys_ → "The fee is marked or it is not, and the road or the water goes on either way. Someone has counted you, and the count will outlast the day." Then _Go on_: **purse stays 46**, the toll is never paid.                                                                                               |
| **THE ORONTES CROSSING**                   | Drawn on this road (`evt.act1.orontes-crossing`, `crossing.orontes`). Screen: "THE RIVER / No side **Wary** · Across the ground · unhurt / The Orontes runs deep at the ford; the far bank is far. / **They can still be reasoned with.**" Options: _Go around (days)_ 2 days, _Cross the ford_ 3 silver.                                                                                                                                                                                              |
| _Cross the ford_ ×2                        | Press 1: day 120 → **122**, 52 → **49 shekels**, health 6 → **5**, the conflict stays open (`log: ["across"]`). Press 2: 49 → **46 shekels**, health 5 → **4**, no day passes, still open, still offering the same two answers. Both attempts **failed**, which is the designed behaviour since ADR-0092 (`acrossRetry` 0.15 per failure, capped, 40 seeds end in peace within twelve tries); the screen said nothing about the failure or the improved odds, so the only visible effect was the bill. |
| _Go around_                                | Day 122 → **124**, money unchanged, the conflict ends: "The road opens again", _Step back_.                                                                                                                                                                                                                                                                                                                                                                                                            |
| Arrival                                    | Kadesh, **day 127** (month 5 day 8), 46 shekels, health **3/8**, food 4, water 1.                                                                                                                                                                                                                                                                                                                                                                                                                      |

Machine corroboration for the crossing: `crossing.orontes` sets `"enemy": { "kind": "person",
"disposition": "neutral" }`, so `conflictCue` in `src/ui/conflict-view.ts:113` says "They can still be
reasoned with" about a river, and `DISPOSITION_LABELS.neutral` (`:52`) reads "No side". The variant
art is still `art.conflict.halys-ford` (the Halys plate, kept by name after the C37 rename), and its
alt text still says "central Anatolia". The crossing's own variant text is "The Orontes runs deep at
the ford; the far bank is far."

C36 and C37 are closed on this tree (ADR-0092), and this sitting does not reopen them: the failure rate
rises per attempt, and the river is the Orontes. What is left is that a **failed** attempt is silent:
the player pays 3 silver and 1 health, the screen does not change, and nothing says the odds have
improved. Recorded as C42, as a copy/feedback residue, not as a dead end.

## S27 — is the new coastal road reachable? (resumed, `ugarit-arrival`)

| Check                      | Observed                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ugarit, day 90, 117 silver | `knowledge.knownRoutes` = **`["route.ugarit-cyprus"]`**. The Ugarit roads sheet (S25, day 1, 60 shekels) listed only "The Cypriot harbor / The Cyprus crossing".                                                                                                                                                                                                        |
| World map at Ugarit        | Two marks: Ugarit, "The Cypriot harbor (port)", labelled "3 days"; the rest is "unexplored" fog with "Click the chart to set a point". **Byblos is not a mark and no road to it is offered.**                                                                                                                                                                           |
| Content search             | `grep -rn "unlockRoute" src/content/packs/slice` → 14 effects, naming `route.ugarit-cyprus`, `route.ugarit-emar`, `route.kadesh-hattusa` (twice), `route.byblos-kadesh`, `route.cyprus-byblos`, `route.hattusa-rhodes`, `route.rhodes-knossos`, `route.knossos-pylos`, `route.pylos-mycenae`. **Neither `route.ugarit-byblos` nor `route.ugarit-byblos-sea` is named.** |
| Where the new scenes live  | `evt.road.people.mule-train` is listed only by `routes/ugarit-byblos.json:92` (and the sea twin). `dialogues/road-merchant.json`, `conflicts/mule-train.json` and `contracts/mule-train-copper.json` have no other scene caller.                                                                                                                                        |
| Tool                       | `pnpm road:audit` → **13 archetypes, 41 variants, 11 routes, 0 problems**. The audit checks decks and draw bounds; it does not check that a route can be learned.                                                                                                                                                                                                       |

So on this tree the new coastal road, its sea twin, the mule-train meeting (purchase, errand,
robbery), the mule-train conflict and `contract.road.mule-train-copper` cannot be reached by a
player who books a road. The four departure scenes are **not** stranded with them: the journey
planner draws an `archetype.departure` scene on every road by band, which is how S26 met the road-long
scene on the Byblos–Kadesh road.

## What this sitting changes in the report

- **Routes:** 11 in the packs, 9 with a knowledge source, 2 without (C39). Tier A says 9 of 11 booked
  and travelled.
- **Conflicts:** 5 declared (`ugarit.guards`, `road.bandits`, `wild.lion`, `crossing.orontes`,
  `road.mule-train`); the first four played, the fifth unreachable with its road.
- **Wilds:** 1 of 6 entered, in S25 (C40, C41).
- **Departure scenes:** road-long played in S26, sea-short in S25. Sea-long, road-short not played.
- **New:** C39 (roads with no knowledge source), C40 (silent wild loot; "Sibtu's cloth"), C41 (wild
  framing copy), C42 (a failed ford attempt is silent; a river that can be reasoned with; the Halys
  plate's alt text), C43 (the undisclosed harbor toll), C44 (the clerk's half-shekel and empty
  answer), C45 (cargo "0 a unit"), C46 (the Journal's "WHAT NEXT"), C47 (People omits Shipti), C48
  ("the gate shuts at dark").

## Fix-pass captures — 2026-12-12 (the Orontes road and the packet, checked again)

- **Ford:** `captures/fix-ford-panel-1280x800.png` (`THE ORONTES CROSSING` / "Across the ground ·
  unhurt" / "The water is not asking anything." — no person-only pill or stance), and
  `fix-ford-failed-1280x800.png` after one press: 57 → 54 shekels, health 5 → 4, and the cue
  "The water is no lower. The next try is easier."
- **Packet:** `captures/fix-packet-card-toll-1280x800.png` ("fares from 8 shekels · plus 1 shekel toll
  at the gate, paid when you board"), `fix-packet-booked-1280x800.png` (fare paid 14 · plus 1 at the
  mole; purse 117 → 103), `fix-packet-boarded-1280x800.png` (purse 102 after the mole's shekel).
- **Toll clerk (C44):** reached from the Byblos checkpoint that knows the Kadesh road and walked
  through all three exits at 1280×800 — `captures/fix-toll-clerk-1280x800.png` ("…and the same for a
  person walking"), `fix-toll-answer-1280x800.png` (the new answer node, asking free at 57 shekels),
  `fix-toll-paid-1280x800.png` and `fix-toll-paid-next-1280x800.png` (pay: 57 → 56, then "The road
  goes on." and _Go on_ to the next scene), `fix-toll-pay-after-ask-1280x800.png` (pay from the
  answer), `fix-toll-step-back-next-1280x800.png` (step back: purse stays 57, the road continues).
  No branch dead-ends or shows placeholder text.
- **Unchanged:** C39. The Ugarit roads sheet still lists only _The Cypriot harbor_; no unlock was
  invented for `route.ugarit-byblos` or `route.ugarit-byblos-sea`.
