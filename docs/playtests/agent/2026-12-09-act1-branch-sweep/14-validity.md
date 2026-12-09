# Validity — what was played, resumed, counted, and not reached

## What each session is

| Session | Kind                                                                                     | Played                                                                                                 | Not reached                                                        |
| ------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| S1      | fresh browser run, gentle, `clay-and-cumin-31`                                           | title, prologue, form, opening, gate, market, harbor, world chart                                      | any booking (the road action's sheet was read as a harbor reading) |
| S2      | trader lens on the S1 save                                                               | market table, one purchase                                                                             | second market, three cycles, six contracts                         |
| S3      | **resumed authored state**, `emar-feast-measure`                                         | contract taken and delivered (+7), Journal                                                             | Šaggar-abu's reaction, decline and lapse                           |
| S4      | **resumed authored state**, `emar-count-refused`                                         | refusal ending, Journal                                                                                | settle ending on stage, defer→return                               |
| S5      | fresh browser run, perilous, `storm-and-sheep-74`                                        | opening scene, first choice                                                                            | hunger, thirst, theft, guards, run-end                             |
| S6      | S1 save + Emar/Mycenae checkpoints                                                       | three charts, three keys                                                                               | six wilds, nine route decks, local quarters                        |
| S7      | **resumed authored state**, `curtain-kept`, `curtain-road`                               | both endings, post-curtain map                                                                         | spine travel, both epilogue powers                                 |
| S8      | —                                                                                        | nothing                                                                                                | three-loop timing                                                  |
| S9      | —                                                                                        | 14 min 20 s of a timed run                                                                             | the other 45 minutes                                               |
| S10     | fresh browser run, gentle, `reed-and-raisin-85`                                          | route learned from Tiro, booked, sailed to Cyprus, bought and sold copper, failed booking, sailed back | the other eight routes, the other passages                         |
| S11     | **resumed authored state**, `emar-feast-measure`, `emar-count-refused`, `ugarit-arrival` | contract fulfilled (+7), arc refused, Journal after both, fixed keys and line, crime attempt           | crime confirmation, witness cases, guard response                  |

Machine-only evidence: `coverage:choices` (221 scenarios, 189 unvisited nodes, 499 untried answers),
`coverage:reach` (446/499 reachable, one DEAD answer), `content:coverage` (0 errors, 68 accepted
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

## What this pass cannot say

- Whether Act I is under an hour for a normal player. Measured: one loop is about 14 minutes (S10),
  so the answer depends on how many loops a player wants, which this pass did not test.
- Whether the loop is addicting. One full cycle was played; no second cycle.
- Whether difficulty cards are clickable for a human (C19).
- Whether the 189 unvisited nodes contain defects. They are counted, not read.
- Whether the curtain is satisfying to someone who travelled the whole spine; both endings here were
  entered from a checkpoint at Mycenae.

## What would make the next pass decisive

1. ~~Fix C1/C2 so a first crossing can be booked.~~ Done: S10 booked and sailed it; C1/C2 withdrawn.
2. Play the second and third loops; re-run S1, S2 and S8 with a timer and a second seed.
3. Human play with the difficulty cards.
4. A 60-minute first-time run, recorded in `docs/playtests/human/`.
