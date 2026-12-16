# Pre-human Act I audit — 2026-12-16

**Session type: agent session (not human evidence).**

**Tree:** local `main` at `3b51920` plus this audit's fixes and the follow-up changes (uncommitted during the run).
**Driver:** temporary CDP scripts (`tools/.prehuman-audit.ts` for the audit and
`tools/.tmp-review-verify.ts` for the follow-up, both deleted before the final tree) using the
repository browser harness (`tools/ui-measure.ts`, Vite dev server, headless Chrome).
**Input:** real mouse clicks, keyboard input, wheel/scroll, Reload and Continue. Store injection
was used only for the original conflict panel visual check and the zero-purse check, where no
checkpoint opens in that state (same state shape as the existing DOM tests). The follow-up road
conflict and held-booking checks used real clicks only, with no store injection.
**Evidence:** `raw-findings-*.json`, `captures/` (335 PNGs), `logs/commands.md`,
`logs/review-verification.json` and `logs/final-check.md`.

## Scope

- Cold start at 360, 768, 1280 and 1440 wide (seeds `prehuman-cold-a` and `prehuman-cold-b`):
  title, Settings, prologue, new game, opening scene, local quarter, world chart, Journal,
  People, Cargo and run Settings.
- All 44 checkpoints loaded at 360, 768 and 1280: card metadata (`location`, `day`, `money`,
  `journey`, `pending`, purse text) compared against the live save; every open scene played with
  real clicks at 1280.
- All 15 destinations at 360, 768 and 1280: every quarter map and every place card opened.
  Aleppo, Miletus, Tarsus and Wilusa have no checkpoint and were staged with
  `?devmap=1&here=dest.<id>`.
- Deep browser runs: Ugarit 1280/768/360 (all marks, market buy/sell, roads board and passage,
  world zoom, day/rest notes, Journal/People, Settings save/load, largest text, reload/continue);
  Cyprus wild gather/cooldown and Sibtu paid/kept post-arc talks 1280/360; road journey and
  conflict; mid-scene resume at `curtain-kept`; 1440/1920; 360 largest text; 640×400 (desktop
  200% zoom equivalent); zero purse with hungry/thirsty; contracts; held booking; market crime.
- Content families touched: arcs (checkpoint scenes), endings (curtain kept/road), contracts
  (open-contract-grain), crimes (Ugarit market theft), wilds (Cyprus bench tomb and map marks),
  roads (journey, route board, held booking, conflict panel).

## Fixed findings

| #   | Finding                                                                                                                                                                                  | Fix                                                                                                                                                                                                   | Proof                                                                                                                                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Vitals line clipped in the sidebar at several widths (`Health 8/8 · Food 5 days · Water…` measured `sw=237 cw=209`), and hidden entirely at ≤36rem so phone maps lost health/food/water. | Wrap the vitals line in `src/ui/shell.css`; keep it visible on phone map screens.                                                                                                                     | `raw-findings-cold.json` / `raw-findings-checkpoints.json` baseline; re-run deep/cold captures show the full line and the HUNGRY/THIRSTY chips at 360.          |
| 2   | Place link tap target too small on phones.                                                                                                                                               | `min-height: 1.75rem` and padding in `shell.css`.                                                                                                                                                     | Destinations sweep and phone captures.                                                                                                                          |
| 3   | First-step hint covered the map edge/caption on wide local maps; Dismiss button sat off-screen on ledger screens (`x=1475-1513` at 1280).                                                | Hint padding and width; move ledger hint into the stage flex flow; hide the local caption while the hint is visible; lower the wide hint band to 5rem; hide the hint while a feedback toast is shown. | `cold` offscreen-control baseline; `deep-aleppo-1280-local-final.png`, `wide-640-zoom200-map*.png`; measured gap frame 685 → hint 690 → key 737 at 1280.        |
| 4   | Tabs overflowed or clipped with largest text at 360 (`People: Record x=361-454`).                                                                                                        | `.tabs { flex-wrap: wrap }` in `theme.css`.                                                                                                                                                           | `cold-360-prehuman-cold-b` baseline; `wide-360-largest-map.png` (Settings wraps to row 2, `navScroll=navClient=332`, no document overflow).                     |
| 5   | Text size was unreachable in-run at ≤52rem (sidebar hidden) and two mounted controls could put the old size back.                                                                        | Added `Reading` + `TextSizeControl` to `SettingsScreen.tsx`; `TextSizeControl` writes the device value before broadcasting the sync event in `ComfortControls.tsx`.                                   | `App.m9q.dom.test.tsx` new case; `wide-360-largest-map.png`; `deep-ugarit-*-journal-text-large.png`.                                                            |
| 6   | Boat-mode description spacing typo (`shekels} · {mode.description}`).                                                                                                                    | Fixed the string in `MapScreen.tsx`.                                                                                                                                                                  | Code diff; route panel captures.                                                                                                                                |
| 7   | Roads board overflowed at 360; focused route header collapsed to a one-letter column; board close button drifted.                                                                        | `roads.css`: panel max-width/overflow, stacked board rows at ≤46rem, header close anchored top-right, focused header wraps normally.                                                                  | `deep-conflict-360-roads.png`, `edge-booking-route.png`; no 360 overflow findings.                                                                              |
| 8   | Cyprus bench tomb mark was cut off on phone quarter maps and could not be opened.                                                                                                        | Keep the quarter sheet at 3:2 on narrow screens (`map.css`).                                                                                                                                          | `deep-cyprus-360-wild-*.png`; Cyprus checklist item.                                                                                                            |
| 9   | Miletus “The market square” opened no card at 360, 768 or 1280.                                                                                                                          | The player “you are here” marker sat over mark 2 and swallowed the click; `.map-you-mark { pointer-events: none }`.                                                                                   | `raw-findings-destinations.json` baseline (`dest-mark-no-card`); final per-width destination runs 0 findings; `dest-miletus-1280-quarter.png` capture re-check. |
| 10  | Short landscape screen (640×400, desktop 200% zoom equivalent) collapsed the quarter to a thumbnail because fixed hint/key bands ate the stage.                                          | Short-screen media rule scrolls the cockpit and gives the map stage 34rem; minimum frame width 18rem in `map.css`.                                                                                    | `wide-640-zoom200-map.png` and `-map-scrolled.png`; frame measured 288×192 inside a 544px stage that scrolls (`scrollH=660`, `clientH=400`).                    |
| 11  | Terminal curtain and Carchemish register answers showed the generic “You end the conversation.” close.                                                                                   | Added authored `outcome` lines in `act1-curtain.json` and `carchemish-register-end.json`.                                                                                                             | New regression cases in `act1-closeout.test.ts` and `carchemish-register.test.ts`; checkpoint scene plays.                                                      |
| 12  | Dev-only staged maps left `sceneClosure` set, so staged quarter marks did not open.                                                                                                      | Clear `sceneClosure` in the dev staging path in `gameStore.ts`.                                                                                                                                       | Destination sweep: all 15 destinations × all place cards passed after the fix.                                                                                  |
| 13  | `playtest.html` requested `/favicon.ico` and logged a 404.                                                                                                                               | Added the favicon link to `playtest.html`.                                                                                                                                                            | `raw-findings-checkpoints.json` network-error baseline; deep re-run has no 404.                                                                                 |

## Follow-up closure (2026-12-16)

The non-human open and unverified items from this audit are closed in a follow-up pass. The
human-only items were not touched.

- **SVG world-mark hit targets — closed.** Added the pure helper `src/ui/mapHit.ts`
  (`MARK_HIT_PX = 24`; square half-size 12 CSS px, nearest by Euclidean distance, deterministic
  list-order tie-break) and updated `MapSketch.tsx` `takeAimedClick` to resolve candidates in
  screen pixels with `getScreenCTM()`. Exact mark or label clicks still win, open ground still
  marks a point, and keyboard focus and accessible names are unchanged. Unit tests
  `src/ui/mapHit.test.ts` (4) and DOM tests `src/ui/MapSketch.hit.dom.test.tsx` (3; a click just
  off a 16 px glyph opens the mark card, a click beyond the target marks the ground, and an
  off-glyph wild landmark opens its card) pass. Real clicks at 1280 (Fit zoom, Hattusa glyph
  10.1×10.1 px, click 7.05 px off centre) and 360 (Hattusa glyph 17.7×12.9 px, click 10.85 px
  off centre) opened the Hattusa card from a non-mark element (`review-map-hit-1280.png`,
  `review-map-hit-360.png`; `logs/review-verification.json`).
- **E5 tomb and ruin loot — closed.** `wilds/tomb.json` and `wilds/ruin.json` now pay
  `good.textile` instead of `good.sibtu-cloth`; the robbed tomb reads “loose pieces of silver”.
  The other four wild places carry no cloth goods, and no wild place names coins. Regression
  tests in `src/content/wild-reach.test.ts` pass; the locale catalog was rebuilt (4030 keys) and
  `locale:check` passes 0 problems, `content:lint` 0 errors (3 existing warnings). E5 is ticked in
  `M9o-story-shape.md`, the M9o-T12 E5 check is ticked, and the closure note is in
  `storyline-review-2026-12-13.md`.
- **Road conflict checkpoint — rebuilt and played with real clicks.** Added
  `src/engine/scenarios/m9-act1-road-conflict.json` (seed `road-conflict-001`, Pylos, day 159,
  115 silver, `route.pylos-mycenae` known, `act1.ambush.road` unset) and pointed the
  `road-conflict` checkpoint at it, step 0. `tools/playtest.test.ts` asserts the location, route,
  unset ambush flag and no pending scene. Checkpoints were rebuilt (44) and the scenario
  simulation passes. Played from the checkpoint at 1280 and 360 with real clicks and no store
  injection: The bay landing → See the roads you know → Mycenae → On your own pace; the road
  started in own-pace mode, the scenes led by real choices to “The road watch” ambush
  (`conflict.road.bandits`), Offer silver resolved it to “The enemy is driven off”, and Step
  back closed the panel. Captures: `review-conflict-panel-{1280,360}.png`,
  `review-conflict-after-{1280,360}.png`; details in `logs/review-verification.json`.
- **Held-booking cancel — verified at 1280 and 360.** Loaded `crossing-journey`, opened Roads
  from The harbor, picked The Cypriot harbor, and clicked Give up your place. The held-booking
  panel and button cleared, the route list returned, and the panel notice disappeared; the
  purse stayed 98 shekels and the day stayed month 4 day 1 (the 14-shekel fare is forfeited, not
  refunded). Captures: `review-booking-before-{1280,360}.png`,
  `review-booking-after-{1280,360}.png`; DOM assertion added in
  `src/ui/App.booking.dom.test.tsx` (booking null, money and day unchanged, button gone).

## Open or not a defect

- **`DT.-` text-clipped lines** in the deep run are screen-reader-only route fact labels
  (`clientWidth=1`); not a visual defect.
- **360 largest text** wraps the run tabs to two rows; intentional and fully visible.
- **Short viewport (640×400)** scrolls the cockpit to the map; the map, hint and key remain
  reachable.
- **Sibtu paid/kept post-arc talks** showed no stale work question; the counsel answer hides
  after settlement.
- **Low purse / hungry / thirsty** at Ugarit: market buy controls disable with the reason “Your
  purse or hold allows only 0.”, “Draw water · free” stays available, and HUNGRY/THIRSTY chips
  show in the sidebar (`edge-lowpurse-trade.png`).

## Human-only items still open

Art sign-off, local-water art, audio owner sign-off, copy read by a human, and a human Act I
play session.

## Verification

Original audit:

- Focused regression run: `layout.test.ts`, `App.m9q.dom.test.tsx`, `act1-closeout.test.ts`,
  `carchemish-register.test.ts` — 4 files, 52 tests passed.
- `pnpm typecheck` — pass.

Follow-up (2026-12-16):

- Focused run: `mapHit.test.ts`, `MapSketch.hit.dom.test.tsx`, `wild-reach.test.ts`,
  `App.booking.dom.test.tsx`, `playtest.test.ts` — 5 files, 25 tests passed; with
  `tools/simulate.test.ts` — 6 files, 308 tests passed.
- `pnpm -s tsx tools/simulate.ts m9-act1-road-conflict` — ok; `pnpm -s playtest:build` — 44
  checkpoints, `road-conflict (dest.pylos, day 159)`.
- `pnpm -s tsx tools/locale.ts --write` — 4030 keys; `locale:check` 0 problems; `content:lint` 0
  errors, 3 existing warnings.
- G37 proof: `pnpm -s vitest run src/content/arrival-openings.test.ts` — 4/4 passed. G38 stays
  closed as a non-issue in `07-issues.md` (user decision 2026-12-14).
- Escort gates: `pnpm escort:gate:fast` — 1/1 step, 39 cases, exit 0; `pnpm escort:gate` — 5/5
  steps, 39 cases, exit 0.
- Final `pnpm check`: **55/55 gates, exit 0**, 501.4 s wall (269.1 s at reference speed, inside the 340 s budget) — full output is tracked in `logs/final-check.md`.
