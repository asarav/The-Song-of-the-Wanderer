# Plan v12 reaudit — 2026-12-07

**Session type:** automated and agent verification, not human evidence.
**Scope:** the approved Plan v12 build order, M9d–M9h, the closed M9b/M9c path, and
M10's status as the next milestone.
**Implementation/evidence HEAD:** `a002403`. **Reaudit record commit:** `792106d`.
**Previous checks:** `846ad96` removed the retired page-tab styles; `c6dc48d` fixed
the thread ledger's arc endings and renamed the stale road-gate scenario.

## Verdict

Plan v12 is implemented and its named gates are green. The full gate is **44/44**;
the suite has **2,778 tests in 164 files** and **217 checked-in scenarios**; the
production build is **240.33 kB gzip** of initial JS, with `perf:budget` measuring
**238,572 B**; all five direction audits and `guardrail-audit` are at 0 problems.

Two design items found by the recent playtest remain open and are not being presented
as passes: an Act I curtain that closes the act, and a visible acknowledgement when a
crossing is learned. They are outside the plan's named gates; neither is silently
archived. M10 is the next milestone and was not started.

## Build-order audit

| Section | Deliverable | Evidence | Result |
| --- | --- | --- | --- |
| Docs first | DIRECTION, README, PLAN, STATUS, AGENTS, CONTENT and design docs describe the current direction | `DIRECTION.md`, `README.md`, `PLAN.md`, `STATUS.md`, `AGENTS.md`, `CONTENT.md` | Present and consistent |
| Milestones | M9d–M9h complete; M9b/M9c closed/folded; M10 opened | `docs/milestones/M9d`–`M9h`, `M10-egypt.md`; M9b/M9c status headers | Present; M10 active and unstarted |
| ADRs | 0067–0071 accepted | `docs/DECISIONS/ADR-0067`–`ADR-0071` | Present |
| Map | Map is the base; two depths; no Port/Place; mark opens a reading; sheets stay in the chart | `guardrail-audit` map-base, nav-five, no-page-routes, one-mark-one-reading, road-sheet | 13/13 checks pass |
| Geography | One projection; authored terrain/water; mark alignment; distance scale; fog grid | `map:accuracy` — 10 places, 8 terrain patches, 388 fog cells, 0 problems; `map:check` | 0 problems |
| Distance and pace | Route distance and mode pace derive days and legs; ground changes pace; authored days remain fallback | `plannedDays`/`planLegs`; `explore:audit` — 21 commands, 0 problems; M9e acceptance | Pass |
| Generated travel | 12 archetypes, 36 variants, 9 route decks; 1–2 scenes per leg; patrol placement; scripted thread trouble | `road:audit` — 12 archetypes, 36 variants, 9 routes, 0 problems; `guardrail-audit` generated-travel | Pass |
| Act I content | Opening, Ugarit, Cyprus, Emar, cast, arcs, contracts, promises, rumors, codex, journal, ambient | `story:audit` — 3 places, 8 arcs, 11 contracts, 102 dialogues, 19 codex, 53 journal, 3 rumors, 0 problems; `prose:lint` 0 | Pass |
| Unknown travel | Fogged point, no bearing/distance, cancellation without reroute, learned fog, authored landfall | `explore:audit` — 21 commands, 0 problems; `m9-unknown-*` scenarios | Pass |
| Guardrails | Current UI gates only; old page pages, checkpoint/road-gate and screen folds retired; CI/preflight run current gates | `guardrail-audit` 13/13; `GAME_SCREENS` has no retired page; no `screen-tabs` CSS or component remains; `simulate.test` fixture list matches 217 files | Pass |
| Playthroughs | 30 headless (10 known, 10 unknown, 5 trade, 5 patrol/scripted) | `docs/playtests/plan-v12-matrix/report.md`, `runs.json` — 30/30 PASS | Pass |
| UI runs | Three real app runs at 1280 and 768, screenshots and diagnostics | `docs/playtests/plan-v12/` — six PNGs + `ui-diagnostics.json`; 3 runs × 2 widths; 0 errors/warnings, 0 page errors, 0 failed requests, 0 overflow | Pass |

## Named audit gates

| Gate | Command | Result |
| --- | --- | --- |
| Map | `pnpm map:accuracy` | 10 places, 8 terrain patches, 388 fog cells, 0 problems |
| Accuracy | `pnpm map:check` | Pass (inside `pnpm check`) |
| Road | `pnpm road:audit` | 12 archetypes, 36 variants, 9 routes, 0 problems |
| Story | `pnpm story:audit` | 3 places, 8 arcs, 11 contracts, 102 dialogues, 19 codex, 53 journal, 3 rumors, 0 problems |
| Explore | `pnpm explore:audit` | 21 commands, 0 problems |
| Guardrail | `pnpm guardrail-audit` | 13/13 checks pass |
| Full gate | `pnpm check` | 44/44 gates passed in 26.2s |
| Tests | `pnpm test` | 164 files, 2,778 tests passed |
| Build | `pnpm build` | 240.33 kB gzip initial JS |
| Performance | `pnpm perf:budget` | 5/5 budgets; 238,572 B gzip bundle |
| Art | `pnpm art:review --check` | 265 plates, 265 reviewed, 0 problems |

## Playtest evidence disposition

The two recent Act I evidence files are **kept and committed**, not archived as stale
drafts:

- `docs/playtests/agent/2026-12-07-act1-experience-verdict.md` — the experience
  verdict, with a §9 HEAD recheck.
- `docs/playtests/agent/2026-12-07-plan-completion-audit.md` — the coverage audit,
  with a §6 HEAD recheck.
- `docs/playtests/agent/2026-12-07-hand-emar-E3.md` — the fresh Emar run that watched
  the refusal's closing scene at HEAD and closed `promise.emar.count`.

The main 2026-12-06 session report and branch map remain in the agent folder as the
record of those sessions. Their baseline was the earlier `a22f689` tree, which is why
the verdict carries a recheck rather than being treated as current build evidence.

What the recheck established:

- **B22 was still real at HEAD.** A resolved or failed arc still read as `open` in
  `deriveThreads`. Fixed in `c6dc48d`; `thread-ledger.test.ts` now covers both endings.
- **B21 is downgraded to a one-day deferral, not lost.** E3 (`phase3-emar-22`) refused the
  count on day 24; the beat advanced `offscreen` that day, then the closing scene presented
  on day 26 and the promise closed `broken` at `closedDay: 26`. The scenario proves the
  engine path; E3 is the observed UI evidence. The remaining cost is the extra day and the
  chance of leaving before the scene.
- **Water at zero** applies `aff.thirst`/`aff.hunger` and clears them when supplied;
  the old “no penalty” wording is obsolete, though there is still no dedicated dry
  arrival scene.
- **Act curtain** remains absent; no current content emits the authored collapse or
  epilogue flag. This is an open design item, not a Plan v12 gate.
- **Route grant acknowledgement** remains silent (`unlockRoute` changes knowledge and
  the first-step hint but shows no toast or journal line). Open design item.
- **Contracts** were not completed in the old sessions; the authored completion paths
  exist and are covered by `story:audit`. The old coverage limit is not claimed as a
  content pass.

## Limits

- The 30 runs and three UI sessions are automated; no human playthrough is claimed.
- The act curtain and grant acknowledgement are open, as above.
- M10 is the next milestone and was not started.
- Only the six reopened art plates were re-inspected in the earlier Act I pass; the
  current `art:review --check` validates the review records, not every picture again.
