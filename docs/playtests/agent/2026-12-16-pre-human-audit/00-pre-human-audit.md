# Pre-human Act I audit — 2026-12-16

**Session type: agent session (not human evidence).**

**Tree:** local `main` from `58692b9` plus this audit's fixes (uncommitted during the run).
**Driver:** temporary CDP script (`tools/.prehuman-audit.ts`, deleted before the final tree) using
the repository browser harness (`tools/ui-measure.ts`, Vite dev server, headless Chrome).
**Input:** real mouse clicks, keyboard input, wheel/scroll, Reload and Continue. Store injection
was used only for the conflict panel visual check and the zero-purse check, where no checkpoint
opens in that state (same state shape as the existing DOM tests).
**Evidence:** `raw-findings-*.json`, `captures/` (325 PNGs) and `logs/commands.md`.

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

## Open or not a defect

- **SVG world-mark hit areas** remain 16×16 px (measured in the deep run). The chart resolves a
  click to the nearest mark, and every mark has an accessible name, so this was recorded as open
  polish for a human design decision rather than changed here.
- **`DT.-` text-clipped lines** in the deep run are screen-reader-only route fact labels
  (`clientWidth=1`); not a visual defect.
- **360 largest text** wraps the run tabs to two rows; intentional and fully visible.
- **Short viewport (640×400)** scrolls the cockpit to the map; the map, hint and key remain
  reachable.
- **Sibtu's cloth reward at the Cyprus bench tomb** was noted during the wild run; it is authored
  wild loot and was left unchanged.
- **Sibtu paid/kept post-arc talks** showed no stale work question; the counsel answer hides
  after settlement.
- **Low purse / hungry / thirsty** at Ugarit: market buy controls disable with the reason “Your
  purse or hold allows only 0.”, “Draw water · free” stays available, and HUNGRY/THIRSTY chips
  show in the sidebar (`edge-lowpurse-trade.png`).
- **Held booking** shows “Place held…” on the world chart and the route panel offers “Board the
  boat” / “Give up your place” with the forfeit warning (`edge-booking-route.png`).
- **Road conflict** was checked at 1280 and 360 by loading the `road-conflict` save state with
  the documented conflict state (the weighted ambush did not come up on the checkpoint walk).
  The panel rendered once, had no overflow, and an enabled move resolved to the ended state
  (`deep-conflict-forced-*.png`). The real-click journey reached Mycenae and the Act I complete
  card at 1280 (`deep-conflict-1280-after.png`).

## Human-only items still open

Art sign-off, local-water art, audio owner sign-off, copy read by a human, and a human Act I
play session.

## Verification

- Focused regression run: `layout.test.ts`, `App.m9q.dom.test.tsx`, `act1-closeout.test.ts`,
  `carchemish-register.test.ts` — 4 files, 52 tests passed.
- `pnpm typecheck` — pass.
- Final `pnpm check`: **55/55 gates, exit 0**, 401.9 s wall (326.1 s at reference speed, inside
  the 340 s budget); full output in `logs/final-check.log`.
