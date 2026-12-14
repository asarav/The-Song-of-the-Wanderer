# Plan v12 verification

> **Historical record (2026-12-06).** The gate and playtest numbers below are that
> session's. The closeout tree is recorded in `plan-v12-reaudit-2026-12-07.md` and
> `STATUS.md`: 44/44, 2,789 tests in 165 files, 219 scenarios, 240.66 kB gzip
> (`perf:budget` 238,886 B), and the same 30/30 matrix and six UI captures.

**Session type:** automated verification, not human evidence.
**Date:** 2026-12-06
**Scope:** Plan v12 build order, M9d–M9h, and the Act I close-out. M10 is the next
milestone and was not started.
**Verdict:** the plan is implemented, the Act I audit is closed, the 30-run matrix is
green against the current build, two fresh app runs and the populated Journal capture at
each width reached the opening, map and Threads ledger with their console, page-error and
network output triaged clean, and the gates are green. The named limits are at the end.

## Gate

`pnpm check` — 44/44 gates passed. The test tier runs 2,778 tests in 164 files; the
scenario suite runs all 217 checked-in fixtures in `src/engine/scenarios`.

```
check - 44/44 gates passed
```

The full `ui:check` measured seven current surfaces at 1280 and 768 with 0 problems, and
the production build emitted 240.33 kB gzip of initial JS against the 400,000 B
ceiling. `story:audit` reads 3 places, 8 arcs, 11 contracts, 102 dialogues, 19 codex,
53 journal and 3 rumors with 0 problems. `pnpm art:review --check` reads 265 plates,
265 reviewed, 0 problems.

## Playthrough matrix

`pnpm playtest:plan-v12` runs all 30 required playthroughs against the current content
and engine. Scenario rows go through the real `runScenario` runner. Road rows start a
generated journey with pressure or an open thread, answer every presented scene, and
must arrive at the authored destination with no pending scene. The machine-readable
evidence is `docs/playtests/plan-v12-matrix/runs.json`; the per-run table is also in
`docs/playtests/plan-v12-matrix/report.md`.

**30/30 passed:** 10 known crossings, 10 unknown land/sea, 5 trade journeys, and 5
generated road runs (three contraband-smuggling patrols and two scripted-thread
crossings).

| #   | Group   | Run                                           | Seed                                  | Result | Final                      |
| --- | ------- | --------------------------------------------- | ------------------------------------- | ------ | -------------------------- |
| 1   | known   | known crossing · slice-crossing               | `slice-001`                           | PASS   | dest.cyprus · day 93       |
| 2   | known   | known crossing · slice-crossing-amnit         | `slice-recurring-001`                 | PASS   | dest.cyprus · day 93       |
| 3   | known   | known crossing · slice-crossing-customs       | `slice-checkpoint-customs`            | PASS   | dest.cyprus · day 126      |
| 4   | known   | known crossing · slice-crossing-guide-favor   | `slice-checkpoint-guide-favor-broken` | PASS   | dest.cyprus · day 126      |
| 5   | known   | known crossing · slice-crossing-guide-thanked | `slice-checkpoint-guide-thanked`      | PASS   | dest.cyprus · day 123      |
| 6   | known   | known crossing · slice-crossing-guide-wage    | `slice-checkpoint-guide-wage-paid`    | PASS   | dest.cyprus · day 123      |
| 7   | known   | known crossing · slice-cyprus-return          | `slice-cyprus-001`                    | PASS   | dest.cyprus · day 102      |
| 8   | known   | known crossing · slice-travel-alternates      | `slice-recurring-001`                 | PASS   | dest.cyprus · day 93       |
| 9   | known   | known crossing · m9-abiram-road-present       | `m9-abiram-road-present`              | PASS   | dest.kadesh · day 128      |
| 10  | known   | known crossing · m9-act1-road                 | `slice-001`                           | PASS   | dest.mycena · day 168      |
| 11  | unknown | unknown land · first mark                     | `plan-v12-unknown-land-01`            | PASS   | dest.emar · day 103        |
| 12  | unknown | unknown land · second mark                    | `plan-v12-unknown-land-02`            | PASS   | dest.emar · day 103        |
| 13  | unknown | unknown land · third mark                     | `plan-v12-unknown-land-03`            | PASS   | dest.emar · day 103        |
| 14  | unknown | unknown sea · first mark                      | `plan-v12-unknown-sea-01`             | PASS   | dest.cyprus · day 95       |
| 15  | unknown | unknown sea · second mark                     | `plan-v12-unknown-sea-02`             | PASS   | dest.cyprus · day 95       |
| 16  | unknown | unknown sea · third mark                      | `plan-v12-unknown-sea-03`             | PASS   | dest.cyprus · day 95       |
| 17  | unknown | uncrossable land · cancelled                  | `plan-v12-unknown-cancel-01`          | PASS   | dest.ugarit · day 90       |
| 18  | unknown | uncrossable land · alternative                | `plan-v12-unknown-cancel-02`          | PASS   | dest.ugarit · day 90       |
| 19  | unknown | unknown mark · replanned and aboard           | `plan-v12-unknown-remark-01`          | PASS   | route.ugarit-emar · day 92 |
| 20  | unknown | unknown mark · replanned and aboard again     | `plan-v12-unknown-remark-02`          | PASS   | route.ugarit-emar · day 92 |
| 21  | trade   | trade journey · slice-copper-run              | `copper-run-1`                        | PASS   | dest.ugarit · day 95       |
| 22  | trade   | trade journey · slice-cargo-hold              | `cargo-8`                             | PASS   | dest.cyprus · day 95       |
| 23  | trade   | trade journey · slice-contract-grain          | `slice-001`                           | PASS   | dest.ugarit · day 96       |
| 24  | trade   | trade journey · slice-contract-breach         | `slice-contract-breach-001`           | PASS   | dest.ugarit · day 103      |
| 25  | trade   | trade journey · slice-amnit-copper            | `slice-amnit-copper`                  | PASS   | dest.ugarit · day 90       |
| 26  | road    | smuggled copper · coast patrol                | `plan-v12-road-01-00`                 | PASS   | dest.byblos · day 64       |
| 27  | road    | smuggled copper · approach search             | `plan-v12-road-02-01`                 | PASS   | dest.byblos · day 64       |
| 28  | road    | smuggled copper · third coastal patrol        | `plan-v12-road-03-01`                 | PASS   | dest.byblos · day 64       |
| 29  | road    | open witness thread · rockslide ambush        | `plan-v12-road-04-00`                 | PASS   | dest.emar · day 73         |
| 30  | road    | open witness thread · two ambushes            | `plan-v12-road-05-00`                 | PASS   | dest.emar · day 73         |

What the groups exercised:

- **Known crossings.** All ten arrive at their authored destinations and play the
  generated decks along the way. `m9-act1-road` is the long multi-route journey through
  Ugarit, Cyprus and the west; `m9-abiram-road-present` presents the generated cedar-debt
  scene after arrival.
- **Unknown land and sea.** Ten marks resolve to authored landfalls, with three land and
  three sea arrivals, two refusals that leave the traveller at Ugarit and ask for a new
  point, and two replanned marks that depart on the Ugarit–Emar road. The two “aboard”
  rows deliberately end mid-crossing because the scenario asserts the replanned journey
  exists; they are not failed arrivals.
- **Trade.** Five cargo and contract runs complete their authored outcomes, including
  the copper run, the hold, the grain contract, the breach and Amnit's copper.
- **Smuggling and scripted road.** The three copper-pressure runs each draw a patrol
  (`dlg.road.patrol.coast-hail` or `dlg.road.patrol.approach-search`) and arrive at
  Byblos. The two open-witness runs each draw a scripted ambush (`dlg.road.ambush`),
  answer it, and arrive at Emar; the second draws two. No run relied on a fixed
  waypoint, checkpoint or route requirement.

## Shipti harbor fixture

`scenario.m9.shipti-brother` is checked in at
`src/engine/scenarios/m9-shipti-brother.json` and runs inside the normal
`tools/simulate.test.ts` suite. It follows the shape of `m9-emar-feast-measure`:

1. Start at Cyprus and take Kinyras's grain offer, creating the copper deed.
2. Wait for `dlg.cyprus.return-letter`, take the letter, and put it away; this creates
   `promise.shipti.brother`.
3. Book the master packet back to Ugarit, travel, and resolve the generated crossing.
4. Advance one day; the harbor storylet presents `dlg.ugarit.shipti-brother`.
5. Tell Shipti's brother she has not forgiven him.

The run passes with the promise `settled`, the traveller at `dest.ugarit`, and
`narrative.pending` null. This is the end-to-end proof that the promise settlement is
reachable through the normal content and leaves no stuck state.

## UI runs

`pnpm ui:capture` captured the opening and map from fresh journeys through the real app
— title, prologue, new-journey form, arrival — and captured the Journal from the
deterministic populated `/measure.html?screen=journal` entry at 1280 and 768. A fresh
journey has no live threads, so it could only prove the Entries fallback; the populated
entry is the running app with the Threads ledger the player actually sees. That is three
captures at each width, six images in all:

| Run           | 1280                                                | 768                                               | Outcome                                                                                                                                                            |
| ------------- | --------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Opening scene | [live-opening-1280](plan-v12/live-opening-1280.png) | [live-opening-768](plan-v12/live-opening-768.png) | title → prologue → form → arrival reached; the scene fills the stage and the Continue control is present                                                           |
| Map           | [live-map-1280](plan-v12/live-map-1280.png)         | [live-map-768](plan-v12/live-map-768.png)         | arrival completed, scene-exit card dismissed, chart and first-step reading render                                                                                  |
| Journal       | [live-journal-1280](plan-v12/live-journal-1280.png) | [live-journal-768](plan-v12/live-journal-768.png) | populated Threads master-detail at both widths; Threads is selected, the Active/Here/Done/All filters and search render, and the selected-thread detail is visible |

The real app runs exposed one harness problem: the first capture took the map while the
“The moment closes” transition card was still up. `captureAppSessions` now waits for the
scene-exit card to clear before taking the map or opening the Journal; the committed
screenshots are from the corrected pass.

### Console, page-error and network triage

The capture uses the CDP `Runtime` events already enabled by the browser helper, enables
`Log` and `Network`, and records the active surface and page overflow on the settled
frame immediately before each shot in [ui-diagnostics.json](plan-v12/ui-diagnostics.json). It now
exits non-zero if any error or warning console entry, page exception, failed/error
request or page overflow is recorded, so a green capture is fail-closed. Every entry in
the final pass is accounted for:

| Run          | Console entries | Page errors | Failed/error requests | Settled surface       | Page overflow |
| ------------ | --------------- | ----------- | --------------------- | --------------------- | ------------- |
| Opening 1280 | 6               | 0           | 0                     | scene, no scene-exit  | none          |
| Opening 768  | 6               | 0           | 0                     | scene, no scene-exit  | none          |
| Map 1280     | 6               | 0           | 0                     | map, no scene-exit    | none          |
| Map 768      | 6               | 0           | 0                     | map, no scene-exit    | none          |
| Journal 1280 | 3               | 0           | 0                     | ledger, no scene-exit | none          |
| Journal 768  | 3               | 0           | 0                     | ledger, no scene-exit | none          |

All 30 console entries are the same three development messages, emitted twice for the
four fresh-journey runs and once for each Journal measure load: `[vite] connecting...`
(debug), `[vite] connected.` (debug), and the React DevTools “Download the React DevTools”
info line. The Vite lines come from the development HMR client, not game code, and
disappear from a production build; the React DevTools line is a development-build
suggestion, not a warning from the render. There were no warning-level entries, no page
exceptions, no `Log.entryAdded` errors and no response at or above 400 in the final pass.

The first pass did find two real defects. `/favicon.ico` returned 404 and logged a
network error; `index.html` now declares `public/favicon.svg`. The harness also clicked
through the prologue before its art finished loading, aborting the image request;
`startJourney` now waits for mounted images before advancing. The final pass has zero
failed requests and zero Log errors, and the screenshot still waits for every mounted
image plus two animation frames before capture.

The layout record also agrees with the images. At both widths the document scroll size
equals the viewport, the active surface is the requested one, and no scene-exit card is
open. The automated record is page-level overflow only; clipping inside a hidden
container and control overlap are checked in the images, not inferred from the JSON.
The 768 map's dark area below the chart sheet is the chart room, not overflow; the
first-step note is an intentional floating lesson over the chart, hides no control, and
is removed as soon as a reading opens; and the 768 Journal has a visible internal
scrollbar, so its lower text is reachable rather than cut off. The six captured images
were reopened at both widths and showed no clipped text, layout overflow or overlapping
controls.

A separate `pnpm journal:live` run drives the populated Journal through Chrome DevTools
pointer and keyboard events at 1280 and 390. It clicks the Entries and Threads tabs,
crosses the Here, Done, All and Active filters, types and clears the thread search,
selects the away tin contract and clicks **Show on map**; both widths passed. That is the
live pointer check; the jsdom interaction tests in `JournalScreen.dom.test.tsx` cover the
same wiring plus the empty Done state in the suite.

No gameplay, prose, flow or console/runtime defect survived the final pass. The separate
`ui:check` still measures all eight current surfaces at both widths at 0 problems.

## Art review

The six plates reopened by the Act I prose edits were looked at against the current
beats and their review records were rewritten with what the shipped pictures actually
show. `pnpm art:review --check` passes all 265 records.

| Art                       | Verdict  | Review finding                                                                                                                                                                                                         |
| ------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `art.ugarit.amnit`        | pass     | The shipped plate is `amnit-portrait.jpg`: Amnit at the scale, holding a stone weight with the beam pans behind her. The old record described an unused tablet JPEG, not the picture the app renders; it is corrected. |
| `art.emar.shaggar-abu`    | residual | Broker, striped coat and beam balance match the wool scene; the deep fur collar and thin chains read later than the plain cloak and cord the prose implies.                                                            |
| `art.cyprus.smithy`       | pass     | Ada at the hearth with tongs and hammer, her daughter sorting charcoal; the bench and vessels match the smithy.                                                                                                        |
| `art.ugarit.harbour`      | residual | The quay, cedar, ship, porters, dog and citadel match the place; the Shipti beat's upturned trough and net are not in this place plate, and the citadel/ship read a little later than the harbor prose.                |
| `art.emar.belessunu`      | residual | Singer, fringed shawl, drum and smoke match the temple; the tall metal lamp stands are later than the small oil lamps of the prose, and the dress pattern is generic.                                                  |
| `art.cyprus.copper-board` | residual | Notched tally and three jars match the copper board; the hands are pale and the notches shallow, so the plate is not a clean pass against the alt's sunburnt hands.                                                    |

No plate was replaced in this pass: the two stale findings were wrong review records
(the Amnit tablet and the copper-board “not reopened” note), not wrong pictures. The
remaining residuals are period-detail limits already visible in the art, recorded
rather than hidden. The full 265 plates were not individually re-inspected; only the
six reopened records were reviewed again.

## Repairs made in this pass

- Added `scenario.m9.shipti-brother`, the checked-in promise creation → crossing →
  harbor settlement fixture, and put it in the normal scenario suite.
- Added `tools/plan-v12-playtest.ts` and `pnpm playtest:plan-v12` for the 30-run matrix,
  with per-run seeds, final location/day, scene list and failure details.
- Added real-app screenshot capture to `tools/ui-measure.ts` and
  `tools/plan-v12-ui-capture.ts`, plus `pnpm ui:capture`; corrected the capture harness
  to wait out the scene-exit card.
- Added CDP console, page-exception, failed-request and page-overflow collection to the
  same capture, checked in `docs/playtests/plan-v12/ui-diagnostics.json`, and re-ran the
  six sessions clean. The capture now fails closed on a recorded issue. The first pass's
  missing `/favicon.ico` was fixed with `public/favicon.svg`; the harness now waits for
  prologue images before advancing, so reset no longer aborts an in-flight image.
- Re-reviewed the six reopened art plates and replaced the mechanically stale review
  records with prose-specific descriptions, verdicts and residuals.
- No Act I content or engine repair was required by the matrix or UI runs; all 30 runs
  and both widths passed on the current build.

## Limits

- M10 Egypt and the Nile is the next milestone, not part of M9d–M9h or this close-out.
  It remains unstarted.
- The UI evidence is automated browser capture, not a human hand-on-mouse playthrough.
  The opening and map captures are fresh journeys at 1280 and 768; the Journal captures
  use its populated measure entry, and `pnpm journal:live` separately drives real CDP
  pointer and keyboard events at 1280 and 390. Other screens and a manual screen-reader
  pass are not part of this evidence.
- The six reopened plates were reviewed again; the other 259 art records were not
  individually re-inspected in this pass.
- The two “aboard” unknown rows end mid-crossing by design, as described above; they
  are not treated as arrival playthroughs.

The M9 implementation and Plan v12 evidence were committed on `act-one-redesign` at
`f10c55f`. This file remains the 2026-12-06 session record; the later palette, cleanup
and reaudit work is recorded in `STATUS.md`, `WORKLOG.md` and
`plan-v12-reaudit-2026-12-07.md`.
