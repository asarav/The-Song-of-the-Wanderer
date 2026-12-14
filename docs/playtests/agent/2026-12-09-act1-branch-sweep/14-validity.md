# Validity — what was played, resumed, counted, and not reached

## What each session is

| Session | Kind                                                                                            | Played                                                                                                                                                               | Not reached                                                                                   |
| ------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| S1      | fresh browser run, gentle, `clay-and-cumin-31`                                                  | title, prologue, form, opening, gate, market, harbor, world chart                                                                                                    | any booking (the road action's sheet was read as a harbor reading)                            |
| S2      | trader lens on the S1 save                                                                      | market table, one purchase                                                                                                                                           | second market, three cycles, six contracts                                                    |
| S3      | **resumed authored state**, `emar-feast-measure`                                                | contract taken and delivered (+7), Journal                                                                                                                           | Šaggar-abu's reaction, decline and lapse                                                      |
| S4      | **resumed authored state**, `emar-count-refused`                                                | refusal ending, Journal                                                                                                                                              | settle ending on stage, defer→return                                                          |
| S5      | fresh browser run, perilous, `storm-and-sheep-74`                                               | opening scene, first choice                                                                                                                                          | hunger, thirst, theft, guards, run-end                                                        |
| S6      | S1 save + Emar/Mycenae checkpoints                                                              | three charts, three keys                                                                                                                                             | six wilds, nine route decks, local quarters                                                   |
| S7      | **resumed authored state**, `curtain-kept`, `curtain-road`                                      | both endings, post-curtain map                                                                                                                                       | spine travel, both epilogue powers                                                            |
| S8      | —                                                                                               | nothing                                                                                                                                                              | three-loop timing                                                                             |
| S9      | —                                                                                               | 14 min 20 s of a timed run                                                                                                                                           | the other 45 minutes                                                                          |
| S10     | fresh browser run, gentle, `reed-and-raisin-85`                                                 | route learned from Tiro, booked, sailed to Cyprus, bought and sold copper, failed booking, sailed back                                                               | the other eight routes, the other passages                                                    |
| S11     | **resumed authored state**, `emar-feast-measure`, `emar-count-refused`, `ugarit-arrival`        | contract fulfilled (+7), arc refused, Journal after both, fixed keys and line, crime attempt                                                                         | crime confirmation, witness cases, guard response                                             |
| S12     | **resumed authored state**, ten arc and contract checkpoints                                    | seven arc endings, two contract states, an open contract and a deferral, two crimes, Byblos/Kadesh/Hattusa screens                                                   | decline (no control), honors, the six trade contracts, Rhodes/Knossos/Pylos from a checkpoint |
| S13     | **resumed authored state**, `byblos-road-present`, `kadesh-arrival`, `ugarit-arrival`; helper   | Byblos→Kadesh and Kadesh→Hattusa booked and travelled, the five-leg chain to Pylos, the guard conflict fought and fled, the fogged world map (C27)                   | Pylos→Mycenae boarding (asks 3 health, had 1), decline, run-end death                         |
| S14     | **resumed authored state**, `cyprus-arrival` and `ugarit-arrival`; trader, `crossing-anchor-55` | Tiro's inland road offered; the Byblos leg not boarded (water 0)                                                                                                     | the Byblos crossing                                                                           |
| S15     | **resumed authored state**, `ugarit-arrival`; helper, `bearing-tiro-9213`                       | the inland road learned and walked, Ugarit → Emar in 12 game days                                                                                                    | Emar's screens beyond arrival, decline, lapse                                                 |
| S16     | **resumed authored state**, `kadesh-arrival`; helper, `provision-aegae-6410`                    | the Aegean chain to Knossos, the 10-shekel money wall (C31)                                                                                                          | Pylos and Mycenae                                                                             |
| S17     | **resumed authored state**, `hattusa-arrival`; helper, `seed-bearing-3117`                      | the Aegean tail paid for by quay work, Pylos → Mycenae, 36 game days, Mycenae arrival                                                                                | decline, honors, wilds, an unforced conflict                                                  |
| S18     | **resumed authored state**, `cyprus-market`; trader, `seed-cedar-passage-4207`                  | the Byblos crossing booked and sailed, no conflict scene                                                                                                             | the return leg, the three conflict openers                                                    |
| S19     | **resumed authored state**, `cyprus-market`, `cyprus-arrival`; helper, checkpoint seeds         | four `route.cyprus-byblos` crossings with the three conflict flags unset; only deck scenes drawn (C32)                                                               | any conflict besides the crime's guard response                                               |
| S20     | **resumed authored state**, `honor-debt`                                                        | the gate's wall-debt escape (3 days), the postern read-back, and the empty Journal and Deeds after it (C34)                                                          | the paid postern, the deed                                                                    |
| S21     | **resumed authored state**, `honor-gate`                                                        | the porter's deed (honor 50 → 54), a repeated deed paying nothing, the paid postern (20 → 14 shekels)                                                                | the honor-70 way, four other deeds                                                            |
| S22     | **resumed authored state**, `road-conflict`; no persona                                         | the Argolid water scene, the road watch (persuade, strike, flee), the lion at 0/8, and the road continuing at 0 health (C35)                                         | the fight to a win, a lethal ending, wilds                                                    |
| S23     | **resumed authored state**, `open-contract-grain`                                               | People → Record → "Set it down": contract abandoned, 4-shekel penalty, FAILED row (C38)                                                                              | the five trade contracts' take paths                                                          |
| S24     | **resumed authored state**, `kadesh-arrival`, `byblos-road-present`                             | the north road to Hattusa by caravan (no river), the road watch paid off with 5 shekels, the Halys crossing by "go around" (C36, C37)                                | the run-over card (a dead perilous save is not resumable), the ford crossed for good          |
| S25     | **cold start**, newcomer, seed `wine-and-willow-93`, gentle                                     | title, prologue, form, opening, gate, market buy and sell, Tiro's fare, the packet and its toll, the crossing, Cyprus, the inn, People/Journal/Cargo, the bench tomb | a second trade cycle, a second destination, the other two departure scenes                    |
| S26     | **resumed authored state**, `byblos-road-present`; no persona                                   | the Orontes road: road-long departure, grain, a ford, the toll clerk, `crossing.orontes` (two failed fords, then around), arrival at Kadesh                          | the fight branch of the crossing, the road-short and sea-long departures                      |
| S27     | **resumed authored state**, `ugarit-arrival`; no persona                                        | the reachability test for the two new routes: known routes, roads sheet, world map, content and `road:audit`                                                         | the fogged-point walk to Byblos; the mule train itself                                        |

Machine-only evidence: `coverage:choices` (223 scenarios, 187 unvisited nodes, 497 untried answers),
`coverage:reach` (497/497 reachable, 0 DEAD answers), `content:coverage` (0 errors, 68 accepted
warnings), `storylet:matrix` (102 storylets, 41 road, 0 problems), `playtest:review` on three
personas (no candidate found).

## Confounds

1. **The harness no-ops.** Pointer clicks did nothing on title buttons, difficulty cards, "Load
   checkpoint", the form's submit and map marks, while dispatched clicks worked. Recorded as a harness
   artefact; C19 in the issues is the one case a human should check because a difficulty card is a
   player control. The same artefact produced C1: the pointer press on "Choose a road on the map" did
   nothing, and the sheet it had opened was read as a harbor reading. S10 with `element.click()` shows
   the sheet and a bookable route.
2. **The tree moved under the server, by my own tools.** Running `coverage:choices` while the dev
   server watched the repo wrote `coverage/*.html`, and Vite reloaded the app mid-session. One Emar
   load was interrupted this way. It is a tooling fragility, not a game defect: a playtester and a
   coverage run cannot share a working tree.
3. **Capture scaling.** `preview_resize(1280, 800)` reported 1280×800 in the DOM, but screenshots came
   back at 1600×900. C7 rests on that capture plus the DOM box, not on a pixel-accurate 1280 render.
4. **Resumed saves.** S3, S4 and S7 begin from scenario checkpoints. Their purses, days and knowledge
   are authored states, not the result of a journey. The Emar contract's +7 is real in play, but the
   20-shekel start is the fixture's.
5. **Knowledge of the content.** I had read the packs, so I steered. Where that flattened the
   experience I say so; the Emar refusal still landed, which is some evidence it is not merely
   familiarity.
6. **Audio was not heard.** The control and the mute state were present; the beds were not judged.
7. **No human ran any of this.** Every verdict in `12-player-verdict.md` is one agent's reaction.
8. **Checkpoint loads in S20–S24 went through the page's own control.** The Load buttons were pressed
   by dispatching the click on the card's own button, which fetches the generated save, writes the
   save slot and navigates; the same path the shipped button runs. Map marks still needed a dispatched
   click on the SVG group (a pointer press on them did nothing), and one press on the same fight
   answer after a re-render did not change the fight — so where an S22 number did not move, the
   reading is "no visible change after this click", not proof the command was ignored.

## What this pass cannot say

- Whether Act I is under an hour for a normal player. Measured: one loop is 14 min 25 s (S10) and the
  longest walking sitting is about 40 minutes (S15–S18); a focused reading run is **estimated** at
  2.5–3.5 hours. The 60-minute first-time run was never done.
- Whether the loop is addicting. One full cycle was played; no second cycle.
- Whether difficulty cards are clickable for a human (C19).
- Whether the 187 unvisited nodes contain defects. They are counted, not read.
- Whether the curtain is satisfying to someone who travelled the whole spine; both endings here were
  entered from a checkpoint at Mycenae.

## What would make the next pass decisive

1. ~~Fix C1/C2 so a first crossing can be booked.~~ Done: S10 booked and sailed it; C1/C2 withdrawn.
2. Play the second and third loops; re-run S1, S2 and S8 with a timer and a second seed.
3. Human play with the difficulty cards.
4. A 60-minute first-time run, recorded in `docs/playtests/human/`.

## Third sitting — 2026-12-12

### What it can say

- S25 is a true cold start on this tree: no checkpoint, a fresh seed, a fresh profile. The opening
  was read once, in order, and the questions in `22-s25-newcomer.md` were written at the moment they
  came up, not after reading the answer.
- S26 is a played journey on an authored state: 8 shekels of fare, seven days of road, a toll clerk,
  two failed fords, an arrival. Its numbers are play, not fixture.
- S27 answers one question with machine evidence: can the new coastal road be learned? No effect and no
  scenario names either new route, and the roads sheet on a day-1 save lists neither.

### Confounds

9. **The tree was not mine.** About 200 uncommitted paths from another sitting were present for the
   whole of S25–S27, including `src/ui/*`, the new routes and the Orontes crossing. Every finding is
   against that tree, not against `f84fa2a` alone. The two new routes may be mid-wiring rather than
   forgotten (C39 says "on this tree").
10. **The page reloaded under play.** Vite hot updates from those edits reloaded the app twice during
    S25 and twice during S26. The autosave restored the run each time; the wild screen did not
    restore, only its `taken` count. One click after a reload did nothing (recorded as "no visible
    change after this click").
11. **Two save keys.** Checkpoint loads write `song-of-the-wanderer.save.v1`; ordinary play writes
    `song-of-the-wanderer.autosave.v1`. A read of the wrong key returns the checkpoint's starting
    state (117 or 60 silver, health 8) instead of the live one. Every number quoted in S25–S27 was
    re-read from the live key after the first mismatch was found.
12. **Text extraction is not the render.** The accessibility tree joins adjacent inline elements, so
    the conflict header reads "No sideWary" and the market's drop cap reads "M ats". Both are layout,
    not copy: `scene.css:318` gives the disposition pill a 0.4 rem gap, and the drop cap is a styled
    first letter. They are named in `24-copy-and-nonsense.md` (N5) so no one "fixes" them twice.
13. **One sitting, one tree, one reader.** The newcomer's questions are one agent's questions. A human
    might ask different ones; the log records where each was answered, which is checkable.

### What the third sitting cannot say

- Whether the mule train, its contract and its conflict are good: they were not reachable, so they are
  unread in play (C39).
- Whether the other five wild places differ from the tomb: only `wild.tomb` was entered.
- Whether a failed ford reads well after the third attempt, when the odds have risen: two attempts were
  made and both failed, which is the designed rate, not a defect.
