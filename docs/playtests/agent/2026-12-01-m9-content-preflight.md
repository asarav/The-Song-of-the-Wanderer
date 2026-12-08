# M9 content preflight — headless branch sweep

**Session type:** agent session (not human evidence)
**Date:** 2026-12-01
**HEAD:** `90ed553` plus the uncommitted M9 working tree
**Seed:** per scenario, recorded in each JSON receipt
**Command:** `pnpm playtest:review -- --scenario <id> --json --strict`
**Evidence:** raw JSON under ignored `public/playtests/review-evidence/`

This is agent evidence only. It does not tick M8b-T06 or M9-T08, and it is not a human
playtest. The browser preflight is recorded separately in
`2026-12-02-m9-browser-preflight.md`; one of five rendered sessions completed.

## Runs

|   # | Scenario                   | Branch proved                                                                                                      | Result | Declared refusals |
| --: | -------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------ | ----------------: |
|   1 | `m9-act1-road`             | Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae, with return and arrival ordering | pass   |                 0 |
|   2 | `m9-act1-road-gate`        | Kadesh north-road refusal and recovery                                                                             | pass   |                 2 |
|   3 | `slice-amnit-collection`   | Cyprus collection by force                                                                                         | pass   |                 0 |
|   4 | `slice-amnit-silver`       | Cyprus collection by silver                                                                                        | pass   |                 0 |
|   5 | `slice-amnit-witness`      | Cyprus collection by witness                                                                                       | pass   |                 0 |
|   6 | `slice-amnit-defer-return` | Deferral, walk-away and return to the collection                                                                   | pass   |                 0 |
|   7 | `slice-kinyras-seal`       | Kinyras's palace-seal path                                                                                         | pass   |                 0 |
|   8 | `slice-belet-hymn`         | Belet's hymn path                                                                                                  | pass   |                 0 |
|   9 | `slice-hannu-errand`       | Hannu's gate errand                                                                                                | pass   |                 0 |
|  10 | `slice-sibtu-kept`         | Sibtu's cloth/witness path                                                                                         | pass   |                 0 |

All ten runs reported `ok: true`. No unexpected rejection or runtime error occurred. The
Kadesh gate's two refusals are the authored refusals the scenario declares.

## T06 close-out runs (2026-12-02)

Twelve further runs close the former high finding. Each major has a `settled` run and a
`defer-refuse` run; the latter walks away, re-presents the same authored arc beat, then
refuses it. All twelve pass with zero rejections and zero expected rejections.

| Scenario                      | Branch proved                          | Assertions                                      |
| ----------------------------- | -------------------------------------- | ----------------------------------------------- |
| `m9-arc-abiram-settled`       | Byblos cedar debt, public count        | settled flag, arc current `settled`             |
| `m9-arc-abiram-defer-refuse`  | Byblos, walk away, return, take silver | deferred + refused flags, arc current `refused` |
| `m9-arc-teshub-settled`       | Kadesh ford oath, list read            | settled flag, arc current `settled`             |
| `m9-arc-teshub-defer-refuse`  | Kadesh, walk away, return, take fee    | deferred + refused flags, arc current `refused` |
| `m9-arc-belet-settled`        | Ugarit temple, sing the line           | settled flag, arc current `settled`             |
| `m9-arc-belet-defer-refuse`   | Ugarit, defer, return, give way        | deferred + refused flags, arc current `refused` |
| `m9-arc-hannu-settled`        | Ugarit gate, carry the letter open     | settled flag, arc current `settled`             |
| `m9-arc-hannu-defer-refuse`   | Ugarit, defer, return, give way        | deferred + refused flags, arc current `refused` |
| `m9-arc-sibtu-settled`        | Ugarit workshop, count the weave       | settled flag, arc current `settled`             |
| `m9-arc-sibtu-defer-refuse`   | Ugarit, defer, return, give way        | deferred + refused flags, arc current `refused` |
| `m9-arc-kinyras-settled`      | Cyprus, call the partner               | settled flag, arc current `settled`             |
| `m9-arc-kinyras-defer-refuse` | Cyprus, defer, return, give way        | deferred + refused flags, arc current `refused` |

`m9-act1-road` also passes with an added `notContains` assertion for
`journal.slice.mystery`: the full travel chain reaches Mycenae without the main mystery.

## Findings

- **Resolved (2026-12-02):** the Abiram and Teshub-milku resolution scenes were not
  reachable in a bare scenario. The director now keeps a presented beat current until its
  scene ends, and `presentArcScene` dispatches the current authored beat through
  `advanceBeat`; all six majors have passing settled and defer-refuse runs.
- **Resolved (2026-12-02):** every new arc ending node had no choices and no next
  dialogue. Each now closes with `let-the-day-close`, and `model:check` refuses that shape.
- **Low:** `model:check` is clean (0 errors, 0 warnings). `content:lint` is clean (506
  entities, 0/0). `coverage:choices` now reports 284 untried answers, all 284 explicitly
  baselined with a reason, 0 unexpected.
- **Low:** the new destination activities are storylets with flag effects and no scene, so
  they appear in event pools but not in the choice-coverage graph. That is expected for
  texture, not a missing answer.

## Reproduction

```bash
pnpm playtest:review -- --scenario m9-act1-road --json --strict
pnpm playtest:review -- --scenario m9-act1-road-gate --json --strict
pnpm playtest:review -- --scenario slice-amnit-collection --json --strict
```

The same command with each scenario in either table reproduces the receipts. The full
`pnpm check` suite is green (29/29) on the working tree that produced the close-out runs.
