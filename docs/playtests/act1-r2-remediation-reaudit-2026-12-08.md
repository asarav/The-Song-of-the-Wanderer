# Act I round-2 remediation and reaudit

**Date:** 2026-12-08 · **Scope:** the N1–N60 and St1–St8 round-2 playtest set,
prioritised by the validity pass's top ten. **Source record:**
`docs/playtests/agent/2026-12-07-act1-r2/08-validity.md`.

The validity pass separated reproduced defects from observation, preference and design
limits. This pass took its ranked top ten as the required scope, added regression tests for
the graph and engine fixes, and re-ran the full Plan v12 gate rather than editing evidence.
A follow-up closeout then resolved or retired every finding left in the residual list; the
open list is now empty.

## Closed in this pass

| Rank | Findings                                    | Change                                                                                                                                                                                                                                                                                                                                        | Evidence                                                                            |
| ---- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | N52, N59 order traps                        | `again-credit` now offers the feast errand, and `again-booked` offers the inland road, so a prior credit or booking cannot hide either path.                                                                                                                                                                                                  | `src/content/r2-remediation.test.ts`; `slice-tiro-booked*` scenarios                |
| 2    | N2, N54 unavailable controls                | Booking is required only for the mode's own scheduled service; unavailable counsel now carries its note.                                                                                                                                                                                                                                      | Kernel regression tests with `withFerry()`; rendered choice test                    |
| 3    | N1 inland road access                       | Inland destinations expose `passage`, so the known inland road is bookable from Emar as well as Ugarit.                                                                                                                                                                                                                                       | Content test over Hattusa, Kadesh, Knossos and Mycenae                              |
| 4    | N45, N46, N47 road branch closers           | Cargo and water re-authored as branch-specific outcomes with their own effects and a real rain answer.                                                                                                                                                                                                                                        | Dialogue branch test; prose lint; 30-run road matrix                                |
| 5    | N9, N8 provisioning and grain               | New `provision` command (2s Food, 1s Water, 12-day cap). Bought grain stays cargo; opening a measure in the market panel turns it into one Food day, so grain is not both food and resale stock. The grain id comes from the content index, so the action works at markets that do not sell grain. A leg still eats carried grain separately. | Kernel tests, store-state provision test, market render test, scenario trade tests  |
| 6    | N14 false curtain recap                     | The curtain names only what the road actually establishes; unearned names, debts and cargo claims removed.                                                                                                                                                                                                                                    | Content regression test; curtain scenarios                                          |
| 7    | N43, N55 scene layout and drop cap          | The scene centres its passage and choices instead of leaving half a page; the drop cap is an explicit component whose rest keeps its leading space, and the retired scene-exit rules are gone.                                                                                                                                                | CSS/source guard test; source inspection of the scene layout                        |
| 8    | N5, N40, N41 map key and quarters           | The key is generated from the marks actually drawn; coastal, river and highland cores differ in wall, roads and inner wall; labels wrap and a pure collision rule places crowded names above their buildings; the footer key is 0.72rem.                                                                                                      | `mapLabels.test.ts`; `map.test.ts`; inspected 1280/768 live map captures            |
| 9    | N7, N49 rest pricing                        | A rest now spends `ceil(days/2)` Food and Water while keeping its authored +2 health per day. The Cyprus room is a money choice at three shekels rather than standing/trust/knack, so the paid bed is a real alternative and health is not a free reset.                                                                                      | Kernel rest tests; room coherence test; Act I traversal fixture provisions at stops |
| 10   | N3, N4, N31, N33, N32, N13 UI and act close | Travel verbs name the vehicle; route owners are their own factions; one close control; no repeated band quote; no pacer in the Codex; The act-end line appeared on the band and map.                                                                                                                                                          | Copy guard counting both occurrences; rendered closing-card test; map capture       |

Adjacent fixes completed while in the same owners: N53 (the inland unlock now reaches the
same road-learned feedback as the Cyprus grant, with a store test), N56 (a `once` beat no
longer re-fires), N57 (closed promises use settled/broken/past-time copy), N6 (singular day
in route cards), N16 (cheapest fare respects cargo capacity) and N18 (service cards show
days).

## Residual closeout

The eight findings left open after the top-ten pass are now closed. None is carried
forward as an unexplained residual.

| Finding | Verdict               | Resolution                                                                                                                                                                                                                                     | Gate / evidence                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| N10     | Fixed                 | Byblos, Rhodes, Knossos and Pylos each write an authored landfall journal entry; the four `evt.*.arrival` events apply it with their arrival effects.                                                                                          | `src/content/r2-remediation.test.ts`; `scenario.m9.act1-road` asserts all four entries in `knowledge.journalEntries`                                                                                                                                                                                                                                                                             |
| N12     | Fixed                 | Rhodes, Knossos and Pylos now open authored arrival scenes (`dlg.*.arrival`) from their major arrival events, with choices, scene contracts and beat art. The content gate now counts a destination's `onArrival` scene as reachable.          | `src/content/r2-remediation.test.ts`; `tools/content-lint.test.ts` landfall-reach test; `src/ui/App.render.test.tsx` renders all three scenes' first beats; `src/ui/App.scene.dom.test.tsx` drives all three scenes to their closing answers and asserts each knowledge fact, scene-exit outcome, map return, unchanged flags, inventory and money; `pnpm content:lint`; `scenario.m9.act1-road` |
| N15     | Fixed                 | Arrival with Water at 0 applies `aff.thirst` at the quay and the store says "You come in with dry skins" in the arrival feedback. The state and the line now appear together instead of waiting for the map chip.                              | `src/engine/narrative/journey.test.ts` dry-arrival test; `src/store/gameStore.test.ts` drives a final leg and asserts the "You come in with dry skins" feedback plus `aff.thirst`                                                                                                                                                                                                                |
| N17     | Retired with proof    | The three-shekel toll already grants Hannu trust +1 and the `ugarit.harbor-tax` knowledge fact. That trust is the condition for "I need the palace's ear", which opens Hannu's errand. The claim that the toll buys nothing is no longer true. | `scenario.slice.hannu-errand` starts by paying the toll and asserts the −3 shekels (97 left), the `ugarit.harbor-tax` fact, trust 1 and `hannu.errand` after taking the gated answer                                                                                                                                                                                                             |
| N42     | Fixed                 | The world chart no longer hatches whole regions: unknown ground is a subdued dotted fog grid, region fill is gone, the current region's centre label is suppressed and the current place has one name label. Labels and outline are smaller.   | `src/ui/copy.test.ts` fog/label guard, including absence of `map-land-hatch`, `map-region-hatch` and `region-tone-*` in both source and styles; `pnpm map:accuracy`; inspected live world-scale captures at 1280 and 768 (`docs/playtests/plan-v12/live-world-*.png`)                                                                                                                            |
| N48     | Fixed                 | Tiro's working passage now grants `knack.road-fare` and the scene says a shekel comes off the fare. The old "the fare is still the fare" claim was removed.                                                                                    | `scenario.slice.tiro-work` asserts `player.knacks.0.id`; `tools/content-coherence.test.ts`; `src/engine/culture/knacks.test.ts`                                                                                                                                                                                                                                                                  |
| N50     | Retired by direction  | Plan v12 deliberately generates travel from authored archetypes reused across routes; the finding measured the retired fixed-script model. Reuse is now intended, while deck breadth, variants, draws and priority rules are gated.            | `tools/road-audit.ts` (`pnpm road:audit`: 12–16 archetypes, 3–5 variants, 3–5 per deck, 1–2 drawn, no priority); `docs/DIRECTION.md`                                                                                                                                                                                                                                                             |
| N51     | Retired as subjective | No concrete defect or contradicted code claim remains. The observation compares the quality of empty-state copy with road prose; the M9g rewrite and the hard prose/story rules now pass, and taste is not a gate.                             | `pnpm prose:lint`; `pnpm story:audit`; `docs/playtests/plan-v12-final-reaudit-2026-12-08.md`                                                                                                                                                                                                                                                                                                     |

The new arrival scenes also carry conversation cards and legacy story-coverage entries; their
plate passages were added to the art-review hashes, and the 33 alternative branches they open
were baselined with a recorded reason so `coverage:choices` stays a closeout gate rather than a
zero-turnover baseline. The three landing choices grant their authored Codex facts
(`rhodes.two-harbors-one-dues-list`, `knossos.wool-is-counted-by-the-palace` and
`pylos.the-bay-record-is-read-monthly`), so their cards describe player-facing knowledge rather
than terminal flags.

N42's closeout was visual as well as structural: the first world-scale capture still
showed the old hatch and stacked labels, so the fix was changed and the replacement
capture was inspected at both widths. The two world-scale images are kept beside the
other Plan v12 evidence.

## Verification

| Check                           | Result                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check`                    | **47/47 gates**                                                                                                                                                                |
| `pnpm test`                     | **2,888 tests in 172 files**, all passing                                                                                                                                      |
| `pnpm build`                    | 844.08 kB JS, **246.13 kB gzip**; packs remain one `content-index.json` asset                                                                                                  |
| `pnpm perf:budget`              | **5/5**, bundle **244,326 B** against 400,000 B                                                                                                                                |
| `pnpm preflight:m9`             | **19/19** mechanical and **17/17** guardrail checks                                                                                                                            |
| `pnpm ui:a11y`                  | 18 surfaces at 1280/768, 213 controls, 0 problems                                                                                                                              |
| `pnpm ui:capture`               | 3 runs × 2 widths; 0 console errors, 0 warnings, no page overflow; world-scale chart also inspected at 1280/768                                                                |
| `pnpm playtest:plan-v12`        | **30/30** headless crossings; unknown, trade, patrol, ambush and scripted runs all arrive with no pending scene; its generated `report.md` and `runs.json` are Prettier-stable |
| Art ledger                      | 265/265 plates reviewed, 0 problems; passage hashes refreshed for the rewritten road, curtain and arrival prose                                                                |
| Prose, content and choice gates | 0 prose errors; 0 content errors; new untried branches baselined individually with a recorded reason                                                                           |

The Act I traversal fixture now provisions at each stop; this is the expected consequence of
pricing rest, not a relaxation of its assertions. Its route, arrival, event-count and
no-repeat checks are unchanged.

## Residuals and limits

- **Open list: empty.** N10, N12, N15, N17, N42, N48, N50 and N51 are fixed or retired above;
  no other round-2 N-finding is waiting on this work.
- The live 1280/768 captures were inspected for the map changes, including the fog surface,
  current-place label, label scale and key size. The world chart has its own two captures
  because the standard `ui:capture` set covers opening, map and journal rather than the
  world scale. The drop-cap gap and the retired scene-exit rules have a CSS/source guard.
  The scene layout was inspected in source, not in a fresh scene screenshot. The three new
  arrival scenes render in `App.render.test.tsx`; all three are driven through the real scene
  controls to their closing answers in `App.scene.dom.test.tsx`, but no per-scene screenshot
  was taken.
- N50 is a deliberate direction choice, not a remaining defect: the generated road reuses
  authored archetypes across routes. A future pass that wants route-unique prose would be a
  new direction decision, not a regression against Plan v12.
- The source remains uncommitted. No commit, tag, push or pull request was made.
