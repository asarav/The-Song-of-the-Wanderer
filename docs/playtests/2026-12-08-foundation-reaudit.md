# Foundation reaudit — grain, documents and roadmap

**Date:** 2026-12-08 · **Scope:** the post-Plan-v12 slice, the grain change, the
documentation rewrite, and the milestone review.
**Verdict:** **not 10/10.** The grain rule, the contract documents and the roadmap splits
are closed. The structural handoff items are not, so M10 remains blocked by M9i.

This is an independent end-of-mission reaudit, followed by a correction pass on the two
documentation defects and the one missing visible-behaviour test it found. It does not
repeat the earlier dated audit; it records what changed and what still blocks a 10/10
claim.

## Scores

| Dimension   | Score | Basis                                                                                                                                                         |
| ----------- | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SPEC        |  7/10 | Grain and the milestone review are correct; the requested 10/10 exit is explicitly unfinished in M9i.                                                         |
| DESIGN      |  5/10 | The grain reserve and transition are legible, but `App.tsx` still owns every surface except Journal and `theme.css` remains one cascade.                      |
| CORRECTNESS |  9/10 | 2,917 tests in 173 files, 47/47 gates, build, perf and 30/30 playthroughs pass; grain now has a rendered-app test. Full-chain save evidence is still partial. |
| QUALITY     |  6/10 | Contract documents and `STATUS` now agree with the schema; the monoliths and 20 untracked source files keep the tree from reading as finished.                |

## Closed by this pass

- **Grain is cargo until Food runs out.** `spendSupplies` is the single owner. It opens
  only the missing Food days, emits `GrainOpened`, and never converts at a market or at
  boarding. Hunger applies only when Food and carried grain are both zero.
- **The transition is visible.** The store speaks it, the survival strip shows the reserve,
  and `src/ui/App.survival.dom.test.tsx` drives a rest through the rendered app and asserts
  the live `role="status"` line.
- **Contract documents match the running schema.** `DATA_MODEL` has the actual route fields
  (distance, segments, waypoints, modes, services, gates, closures, seasonality, hazard,
  exhaustion dialogue) and no `requirements` or `provisions`; `ARCHITECTURE` describes
  `planRoad` and authored landfall; `SCALING` names v25 and the M14b measurement.
- **The roadmap answers the audit.** M9i is an explicit foundation gate; M14b proves scale;
  M14c proves accessibility and localisation before the collapse; M16/M16b split reaction
  from long memory; M18 splits art/audio, access/UX and localisation; M10 has a full task
  set, five destinations, an entry bridge, geography, river travel and supply.
- **`no-console` is enforced** for `src/**`, with the content loader's diagnostic as the
  named config exception.
- **Every migration hop runs directly** in `src/engine/save/contract.test.ts`; the v0
  fixture still proves the full chain.

## Still open

| Gap                                                                      | Why it blocks 10/10                                                                                           | Most appropriate solution                                                                                                                                                        |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `App.tsx` (4,530 lines) and `theme.css` (7,555 lines) own eight surfaces | New Egypt screens would be added into the same file; the map cockpit cannot stay coherent under that pressure | Execute M9i-T03 surface by surface, using `JournalScreen.tsx`/`journal.css` as the proven pattern: title, map, scene, market, roads, people, cargo, settings; make `App` a shell |
| 20 `src/**` files are untracked                                          | `HEAD` is not the program the documents describe; a handoff cannot be reviewed or reproduced                  | Review and commit them with the user's authorization. Do not call the tree a finished handoff before then                                                                        |
| `exactOptionalPropertyTypes` off                                         | Optional fields can hide `undefined` through the content and tooling boundary                                 | Enable it and repair the real types; do not add `undefined` to every interface just to pass                                                                                      |
| No colour-contrast/axe gate                                              | `ui:a11y` checks structure, not contrast; a serious low-contrast state can ship                               | Add an axe/contrast pass over every measured surface at 1280 and 768, then make a serious finding a gate failure                                                                 |
| No full-chain fixture for every save version                             | Direct hop tests prove each function, not that `deserialize` accepts a real envelope from that version        | Author one canonical raw envelope per version and assert `deserialize` reaches v25 with the expected `migratedFrom`, or record why a hop has no fixture                          |
| No global capture index                                                  | Evidence exists as folders; a reader cannot tell which image proves which claim                               | Emit one index naming the claim, width, fixture and image for every capture                                                                                                      |
| Grain transaction emits three effects                                    | Correct, but one logical action produces several supply/item events and feedback ordering is fragile          | Consolidate to one supply transaction with a net Food change and the grain removal, keeping `GrainOpened` as the only announcement; lower priority than the surface split        |

## Evaluation against the game's goals

The game is a map cockpit with legible travel, authored stakes and a maintainable
multi-region world. The grain rule now serves that: grain is a trade good and a last
resort, not a hidden second food counter, and the player is told when the reserve opens.
The documents now let an author build a region without inventing a retired route
requirement. The remaining gaps are about whether the next author can do that safely:
one file, one stylesheet and an untracked tree make every later region more expensive.

M10 should not start until M9i-T03 and delivery hygiene are done. That is not a content
delay; it is the cheapest point to make Egypt and the later regions safe to add.

## Verification performed

- `pnpm check` — 47/47 gates.
- `pnpm test` — 2,917 tests in 173 files (full gate run).
- `pnpm build` — 246.38 kB gzip initial JS, 197.42 kB gzip content index.
- `pnpm perf:budget` — 5/5, bundle 244,583 B against 400,000 B.
- `pnpm playtest:plan-v12` — 30/30.
- `pnpm schema:check`, `pnpm docs:check`, `pnpm content:guard`, `pnpm content:lint` — clean.
- `src/ui/App.survival.dom.test.tsx` — rendered app, real rest dispatch, visible grain
  message.
- Not performed: a live browser click-through of the grain UI, a visual contrast/axe
  audit, and a full-chain save fixture per version.
