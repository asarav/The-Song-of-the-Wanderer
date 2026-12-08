# Plan v12 reaudit — 2026-12-07

**Status:** historical; superseded for the current closeout by
`docs/playtests/plan-v12-final-reaudit-2026-12-08.md`.

**Session type:** automated and agent verification, not human evidence.
**Scope:** the approved Plan v12 build order, M9d–M9h, the closed M9b/M9c path, the
Act I playtest closeout, and M10's status as the next milestone.
**Implementation HEAD:** `408efc3de8da0d3daf0fc4b02d7b0bc8d5564c3b`.
**HEAD at closeout:** tag `plan-v12-closeout`; `git rev-parse plan-v12-closeout` names the
final commit, and the record and regenerated evidence are the tree at that tag.
`4817259` is the first corrected record; later commits after it are docs-only.
**Post-closeout working tree (uncommitted, 2026-12-07):** the audio pass, `planRoad`, the
horse modes, the river-road derived days and the final reconciliation are after that tag.
The current tree has 2,793 tests, a 241.09 kB gzip initial JS build and a 239,311 B
`perf:budget`; its matrix and UI evidence were regenerated uncommitted. The figures below
describe the tagged closeout commit, not the working tree.
**Previous checks:** `846ad96` removed the retired page-tab styles; `c6dc48d` fixed
the thread ledger's arc endings and renamed the stale road-gate scenario; `a002403`
refreshed the Act I evidence; `9ae81a7` added the compliant E4 Emar run. E5 ran on the
closeout working tree and is committed with this record. `8106910` closed the five
findings; `b12f0ec`/`437f460` are the earlier record and its pin. The closeout
correction re-ran every gate and evidence file at the tree named above.

## Verdict

Plan v12 is implemented and its named gates are green. At the measured tree the full
gate is **44/44**; the suite has **2,789 tests in 165 files** and **219 checked-in
scenario fixtures**; the production build is **240.66 kB gzip** of initial JS, with
`perf:budget` measuring **238,886 B**; all five direction audits and `guardrail-audit`
are at 0 problems.

The five playtest findings recorded against the tree are closed at this commit, each
with a scenario or test that holds it:

| Finding                                                   | What the game now does                                                                                                                                                                            | Fixture                                                                                                                                                                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Act I curtain was absent                              | First arrival at Mycenae presents `dlg.act1.curtain` at `act.mycena.gate`; the two authored endings set `act1.curtain` plus `act1.ending.people`/`act1.ending.road` and write their journal entry | `src/engine/scenarios/m9-act1-curtain.json`, `src/engine/scenarios/m9-act1-curtain-road.json`, `src/content/act1-closeout.test.ts`; the generated matrix's known-crossing run ends in `dlg.act1.curtain` |
| A learned route was silent                                | `unlockRoute` emits `RouteLearned` once; the store confirms it as a rendered status line on the Roads sheet                                                                                       | `src/engine/dsl/effects.test.ts`, `src/store/gameStore.test.ts`, `src/ui/App.render.test.tsx`                                                                                                            |
| A booked passage could lapse silently                     | `PassageMissed` and `PassageCancelled` become a rendered confirmation with the route, the date and the fare amount lost or refunded                                                               | `src/store/gameStore.test.ts`, `src/ui/App.render.test.tsx`                                                                                                                                              |
| The Emar refusal was reachable only behind “tell”         | The refusal is an answer at the court's opening node (`stay-silent`), not a nested branch                                                                                                         | `src/engine/scenarios/m9-arc-emar-count-refused.json`, `src/content/act1-closeout.test.ts`                                                                                                               |
| “Step back and let the yard decide” looped with no effect | The no-op node and answer are removed; a refusal sets `emar.count-silent` and closes the scene                                                                                                    | `src/content/act1-closeout.test.ts`                                                                                                                                                                      |

The five closeout findings are closed. B21's closing scene is present and closes
`promise.emar.count`; its two-day-pass deferral remains an open limitation of
`runDirector`, not a lost scene, and a player who leaves before it still ends the act
without the scene. E5's six observations are now disposed of,
not merely listed: the false purse note and the road terms are corrected; the displaced
greeting and the missing debt journal line are recorded as design; the 3-shekel gate
branch is a named coverage gap; the hot-reload landing is a dev-server artifact. None
is an engine defect or a named Plan v12 gate. M10 is the next milestone and was not
started.

## Build-order audit

| Section           | Deliverable                                                                                                                         | Evidence                                                                                                                                                                                                                                                                                                                                            | Result                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Docs first        | DIRECTION, README, PLAN, STATUS, AGENTS, CONTENT and design docs describe the current direction                                     | `docs/DIRECTION.md`, `README.md`, `docs/PLAN.md`, `docs/STATUS.md`, `AGENTS.md`, `docs/CONTENT.md`                                                                                                                                                                                                                                                  | Present and consistent            |
| Milestones        | M9d–M9h complete; M9b/M9c closed/folded; M10 opened                                                                                 | `docs/milestones/M9d-map-accuracy.md`, `docs/milestones/M9e-distance-and-pace.md`, `docs/milestones/M9f-generated-travel.md`, `docs/milestones/M9g-act-one-stakes.md`, `docs/milestones/M9h-unknown-map-and-landfall.md`, `docs/milestones/M9b-road-and-quests.md`, `docs/milestones/M9c-stakes-and-consequence.md`, `docs/milestones/M10-egypt.md` | Present; M10 active and unstarted |
| ADRs              | 0067–0071 accepted                                                                                                                  | `docs/DECISIONS/ADR-0067-map-is-the-cockpit.md`, `docs/DECISIONS/ADR-0068-travel-is-generated-from-archetypes.md`, `docs/DECISIONS/ADR-0069-distance-and-pace-make-days.md`, `docs/DECISIONS/ADR-0070-terrain-and-water-rule-the-map.md`, `docs/DECISIONS/ADR-0071-unknown-travel-is-a-fogged-point.md`                                             | Present and accepted              |
| Map               | Map is the base; two depths; no Port/Place; mark opens a reading; sheets stay in the chart                                          | `guardrail-audit` map-base, nav-five, no-page-routes, one-mark-one-reading, road-sheet                                                                                                                                                                                                                                                              | 13/13 checks pass                 |
| Geography         | One projection; authored terrain/water; mark alignment; distance scale; fog grid                                                    | `map:accuracy` — 10 places, 8 terrain patches, 388 fog cells, 0 problems; `map:check`                                                                                                                                                                                                                                                               | 0 problems                        |
| Distance and pace | Route distance and mode pace derive days and legs; horse/caravan/boat and the pace knack change days; authored days remain fallback | `plannedDays`/`planRoad`; horse modes and services on the two land roads; Byblos–Kadesh river leg; `knacks.test.ts` pace check; `explore:audit` — 21 commands, 0 problems                                                                                                                                                                           | Pass                              |
| Generated travel  | 12 archetypes, 36 variants, 9 route decks; 1–2 scenes per leg; patrol placement; scripted thread trouble                            | `road:audit` — 12 archetypes, 36 variants, 9 routes, 0 problems; `guardrail-audit` generated-travel                                                                                                                                                                                                                                                 | Pass                              |
| Act I content     | Opening, Ugarit, Cyprus, Emar, cast, arcs, contracts, promises, rumors, codex, journal, ambient, and the Act I closeout curtain     | `story:audit` — 3 places, 8 arcs, 11 contracts, 103 dialogues, 19 codex, 55 journal, 3 rumors, 0 problems; `prose:lint` 0; `src/content/act1-closeout.test.ts`                                                                                                                                                                                      | Pass                              |
| Unknown travel    | Fogged point, no bearing/distance, cancellation without reroute, learned fog, authored landfall                                     | `explore:audit` — 21 commands, 0 problems; `src/engine/scenarios/m9-unknown-land.json`, `src/engine/scenarios/m9-unknown-sea.json`, `src/engine/scenarios/m9-unknown-cancel.json`, `src/engine/scenarios/m9-unknown-remark.json`                                                                                                                    | Pass                              |
| Guardrails        | Current UI gates only; old page pages, checkpoint/road-gate and screen folds retired; CI/preflight run current gates                | `guardrail-audit` 13/13; `GAME_SCREENS` has no retired page; no `screen-tabs` CSS or component remains; `tools/simulate.test.ts` fixture list matches 219 files                                                                                                                                                                                     | Pass                              |
| Playthroughs      | 30 headless (10 known, 10 unknown, 5 trade, 5 patrol/scripted)                                                                      | `docs/playtests/plan-v12-matrix/report.md`, `docs/playtests/plan-v12-matrix/runs.json` — 30/30 PASS; run 10 (known crossing, `m9-act1-road`) now ends in `dlg.act1.curtain`                                                                                                                                                                         | Pass                              |
| UI runs           | Three real app runs at 1280 and 768, screenshots and diagnostics                                                                    | `docs/playtests/plan-v12/` — six PNGs + `docs/playtests/plan-v12/ui-diagnostics.json`; 3 runs × 2 widths; 0 errors/warnings, 0 page errors, 0 failed requests, 0 overflow                                                                                                                                                                           | Pass                              |

## Named audit gates

| Gate        | Command                   | Result                                                                                    |
| ----------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| Map         | `pnpm map:accuracy`       | 10 places, 8 terrain patches, 388 fog cells, 0 problems                                   |
| Accuracy    | `pnpm map:check`          | Pass (inside `pnpm check`)                                                                |
| Road        | `pnpm road:audit`         | 12 archetypes, 36 variants, 9 routes, 0 problems                                          |
| Story       | `pnpm story:audit`        | 3 places, 8 arcs, 11 contracts, 103 dialogues, 19 codex, 55 journal, 3 rumors, 0 problems |
| Explore     | `pnpm explore:audit`      | 21 commands, 0 problems                                                                   |
| Guardrail   | `pnpm guardrail-audit`    | 13/13 checks pass                                                                         |
| Full gate   | `pnpm check`              | 44/44 gates passed (25.3s on this check; timing varies)                                   |
| Tests       | `pnpm test`               | 165 files, 2,789 tests passed                                                             |
| Build       | `pnpm build`              | 240.66 kB gzip initial JS                                                                 |
| Performance | `pnpm perf:budget`        | 5/5 budgets; 238,886 B gzip bundle                                                        |
| Art         | `pnpm art:review --check` | 265 plates, 265 reviewed, 0 legacy, 0 problems                                            |

## Playtest evidence disposition

The recent Act I evidence files are **kept and committed**, not archived as stale
drafts:

- `docs/playtests/agent/2026-12-07-act1-experience-verdict.md` — the experience
  verdict, with a §9 HEAD recheck and a §10 curation pass.
- `docs/playtests/agent/2026-12-07-plan-completion-audit.md` — the coverage audit,
  with a §6 HEAD recheck.
- `docs/playtests/agent/2026-12-07-hand-emar-E3.md` — the earlier Emar run on an
  excluded `phase3-*` seed, kept as a second observation.
- `docs/playtests/agent/2026-12-07-hand-emar-E5.md` — the tell/settled half on the
  closeout content: the settled scene presented two day-passes after the choice and
  closed `promise.emar.count` as `settled` at `closedDay: 18`, with journal
  _Eight measures_.
- `docs/playtests/agent/2026-12-07-hand-emar-E4.md` — the compliant fresh-seed Emar
  run at `9ae81a7`; it observed the refusal's deferred closing scene and closed
  `promise.emar.count` as `broken` at `closedDay: 18`.

The main 2026-12-06 session report and branch map remain in the agent folder as the
record of those sessions. Their baseline was the earlier `a22f689` tree, which is why
the verdict carries a recheck rather than being treated as current build evidence.

## Closeout verification at the measured tree

Each item is covered by a checked-in fixture; the first four are also reachable in
the running app by the paths named in the content:

- **Act I curtain.** `evt.mycena.arrival` now names `dlg.act1.curtain` and stages it at
  `act.mycena.gate`; both endings set `act1.curtain` and their ending flag, and write
  `journal.act1.curtain-people` or `journal.act1.curtain-road`.
  `src/engine/scenarios/m9-act1-curtain.json` and
  `src/engine/scenarios/m9-act1-curtain-road.json` replay the two branches;
  `src/content/act1-closeout.test.ts` holds the event, the endings, the journals and
  the absence of a silent close. The 30-run
  matrix's known-crossing run `m9-act1-road` ends in `dlg.act1.curtain`, so the scene
  is presented by the real arrival path, not only by a fixture.
- **Route learned.** `unlockRoute` emits `RouteLearned` only when the route is newly
  learned; `routeConfirmation` turns it into
  “Road learned — {route} is open. It is on the Roads sheet.”
  `src/engine/dsl/effects.test.ts` asserts exactly one event on the first grant and none
  on a repeat; `src/store/gameStore.test.ts` asserts the status line from a real Tiro
  answer; `src/ui/App.render.test.tsx` dispatches that answer and finds the line in the
  rendered `role="status"` output.
- **Booking lapse.** `PassageMissed` carries the fare paid, so the store can say which
  passage left, on what date, and the amount lost (a cancellation says the amount
  refunded). `src/store/gameStore.test.ts` waits past a real booking;
  `src/ui/App.render.test.tsx` dispatches the same wait and finds the date and “The
  8-shekel fare is lost.” in the rendered status output.
- **Emar refusal.** `stay-silent` is the third answer at the court's opening node
  (“Say nothing and let the palace copy stand.”), sets `emar.count-silent`, moves
  Bēlessunu's trust and closes the scene.
  `src/engine/scenarios/m9-arc-emar-count-refused.json` takes it directly, runs the
  director, plays the closing scene and ends with no pending dialogue;
  `src/content/act1-closeout.test.ts` holds the node shape.
- **“Step back and let the yard decide.”** The answer and its `close` node are gone;
  no text in the dialogue matches _step back_, and the situation's exit points at
  `open`/`stay-silent`. `src/content/act1-closeout.test.ts` asserts all three.

Other rechecked items keep their earlier dispositions:

- **B21** is a deferral, not a lost scene, and both halves are observed. E4 refused
  on day 16, saw `refused` `offscreen` with no scene on the pass to 17, saw
  `dlg.emar.temple-count.refused` on the pass to 18, and closed `promise.emar.count`
  as `broken` at `closedDay: 18`. E5 took the tell branch on the closeout content: the
  `settled` beat stayed `offscreen` on the pass to 17, the settled scene presented on
  the pass to 18, and the promise closed `settled` at `closedDay: 18` with journal
  _Eight measures_. The mechanism is exact: `runDirector` transitions a
  `player-present` beat to its next step on the first day pass, adds the arc to
  `transitioned`, and skips that arc in the same pass
  (`src/engine/narrative/director.ts`); the transition
  leaves `lastAdvanced` at the choice day. On the second pass the arc is no longer in
  `transitioned`, `lastAdvanced < day`, and `advanceBeat` presents the closing scene.
  An instrumented refusal on the corrected tree confirmed it: after one pass, day 121,
  `pending` is null and the arc is `refused`/`offscreen`; after the second, day 122,
  `pending` is `dlg.emar.temple-count.refused`/`refused` and visibility is
  `player-present`. A player who leaves or boards before the second pass still never
  sees it. Fixing this means changing the director's day-gated pacing for every arc or
  restructuring the Emar arc, so it remains a recorded limit rather than a closeout
  change. The current refusal path is `m9-arc-emar-count-refused`.
- **Water at zero** applies `aff.thirst`/`aff.hunger` and clears them when supplied;
  the old “no penalty” wording is obsolete, though there is still no dedicated dry
  arrival scene.
- **Contracts** were not completed in the old sessions; the authored completion paths
  exist and are covered by `story:audit`. The old coverage limit is not claimed as a
  content pass.

## Limits

- The 30 runs and three UI sessions are automated; no human playthrough is claimed.
- B21's two-day-pass deferral and the chance to leave before the closing scene remain
  a documented `runDirector` limitation. The scene itself plays and the promise closes;
  the exact pass-by-pass state is in the B21 note above.
- M10 is the next milestone and was not started.
- Only the six reopened art plates were re-inspected in the earlier Act I pass; the
  current `art:review --check` validates the review records, not every picture again.
- The experience verdict's §10 calls were made at `9ae81a7` plus E4; later closeout
  fixes are recorded here and in that file's addendum, not retroactively attributed to
  the sessions that found them.
