# Plan v12 final reaudit — 2026-12-08

**Status:** historical final reaudit for the tree as it stood before the later 2026-12-08
Act I round-2 closeout. It superseded `docs/playtests/plan-v12-reaudit-2026-12-07.md` and
`docs/playtests/plan-v12-art-reaudit-2026-12-08.md` at that moment; current health and the
empty residual list are in `docs/STATUS.md` and
`docs/playtests/act1-r2-remediation-reaudit-2026-12-08.md`.

**Session type:** automated and agent verification, not human evidence.
**Source state:** uncommitted working tree. No commit, tag, push or pull request was made;
delivery is the user's call.

> **Historical measurement.** This closeout predates the later 2026-12-08 Act I round-2
> remediation and residual closeout. Its counts and build figure describe the tree at that
> moment; current health is in `docs/STATUS.md` and the open-list-empty record is
> `docs/playtests/act1-r2-remediation-reaudit-2026-12-08.md`.

**Measured closeout at the time:** **47/47 gates**, **2,854 tests in 170 files**, **244.22 kB gzip**
initial JS, `perf:budget` **242,479 B** against the unchanged 400,000 B ceiling, and
`ui:a11y` **18 surfaces at 1280/768, 213 controls, 4 images, 0 problems**. `preflight:m9`
passes 19/19 mechanical and 17/17 guardrail checks, then runs the accessibility, formatting,
art ownership, map, explore and story gates. The 30-run Plan v12 matrix is 30/30 PASS and
the UI capture is 3 runs × 2 widths with 0 errors, 0 warnings, 0 failed requests and no
overflow.

## Plan v12 build-order audit

| Section           | Deliverable                                                                                                       | Evidence                                                                                                                                                                                                                            | Result                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Docs first        | DIRECTION, README, PLAN, STATUS, AGENTS, CONTENT and design docs describe the current direction                   | `docs/DIRECTION.md`, `README.md`, `docs/PLAN.md`, `docs/STATUS.md`, `AGENTS.md`, `docs/CONTENT.md`; `docs:check` 15 required / 6 generated / 0 problems                                                                             | Verified                                                       |
| Milestones        | M9d–M9h complete; M9b/M9c closed/folded; M10 opened                                                               | `docs/milestones/M9d-map-accuracy.md`, `M9e-distance-and-pace.md`, `M9f-generated-travel.md`, `M9g-act-one-stakes.md`, `M9h-unknown-map-and-landfall.md`, `M9b-road-and-quests.md`, `M9c-stakes-and-consequence.md`, `M10-egypt.md` | Verified; M10 remains the active milestone and was not started |
| ADRs              | 0067–0071 accepted                                                                                                | `docs/DECISIONS/ADR-0067-map-is-the-cockpit.md` through `ADR-0071-unknown-travel-is-a-fogged-point.md`                                                                                                                              | Verified                                                       |
| Map cockpit       | Map is the base; two depths; no Port/Place; a mark opens one reading; the crossing is a sheet inside the chart    | `guardrail-audit` 17/17, including map-base, nav-five, no-page-routes, one-mark-one-reading and road-sheet                                                                                                                          | Verified                                                       |
| Geography         | One projection; authored terrain/water; place-mark alignment; distance scale; fog grid                            | `map:accuracy` — 10 places, 7 local waters, 8 terrain patches, 388 fog cells, 0 problems; `map:check` passes                                                                                                                        | Verified                                                       |
| Distance and pace | Route distance and mode pace derive days and legs; horse, boat, caravan and the pace knack change the count       | `road:audit` — 12 archetypes, 36 variants, 9 routes, 0 problems; `explore:audit` — 21 commands, 0 problems; engine tests                                                                                                            | Verified                                                       |
| Generated travel  | 12 archetypes × 36 variants across 9 decks, 1–2 scenes per leg; patrol placement only; scripted thread trouble    | `road:audit`; `guardrail-audit` generated-travel; Plan v12 matrix 30/30                                                                                                                                                             | Verified                                                       |
| Act I content     | Opening, Ugarit, Cyprus, Emar, people, arcs, contracts, promises, rumors, codex, journal, ambient and curtain     | `story:audit` — 3 places, 8 arcs, 11 contracts, 103 dialogues, 19 codex, 55 journal, 3 rumors, 0 problems; `prose:lint` 0                                                                                                           | Verified                                                       |
| Unknown travel    | Fogged point only, no bearing/distance, cancellation without reroute, learned fog, authored landfall              | `explore:audit` — 21 commands, 0 problems; `src/engine/scenarios/m9-unknown-land.json`, `m9-unknown-sea.json`, `m9-unknown-cancel.json`, `m9-unknown-remark.json`                                                                   | Verified                                                       |
| Prose             | Plain prose; no generated filler; no British spelling; word/choice budgets; no repeated five-word openings        | `prose:lint` 0 findings; `story:audit` 0 problems; `clarity:audit` 0 problems                                                                                                                                                       | Verified                                                       |
| Guardrails        | Current gates only; retired pages, checkpoint/road-gate and screen folds gone; CI and preflight run current gates | **47/47** gates; `guardrail-audit` 17/17; CI runs `ui:a11y`, `format:check`, the direction audits and the build; `preflight:m9` runs 19/19 mechanical + 17/17 guardrail + the current closeout gates                                | Verified                                                       |
| Playthroughs      | 30 headless runs: 10 known, 10 unknown land/sea, 5 trade, 5 scripted/patrol/smuggle                               | `docs/playtests/plan-v12-matrix/report.md` and `runs.json`; regenerated on this tree: 30/30 PASS, no failures                                                                                                                       | Verified                                                       |
| UI runs           | Three real app runs at 1280 and 768; screenshots and diagnostics                                                  | `docs/playtests/plan-v12/live-{opening,map,journal}-{1280,768}.png`; `ui-diagnostics.json`; 3 runs × 2 widths, 0 errors, 0 warnings, 0 failed requests, no overflow                                                                 | Verified                                                       |

## Prior repository audit disposition

The dated snapshot `docs/audits/2026-12-08-repo-audit.md` is retained as history. Its
current-tree findings are reconciled here; no reader should use its 44/45 figure as the
state of this tree.

**Superseded for current disposition:** the rows below record the state at _this_ closeout, not
today's. `docs/audits/2026-12-08-audit-closure.md` carries the current per-finding disposition and
scores, including AUD-5, which is now closed by `src/engine/geo/curve.test.ts`.

| Item                                                  | Disposition                              | Current evidence                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUD-1 — art bands stale after the 21 replacements     | **Verified fixed**                       | `art:ownership` 265/265 shipped plates pass; 4/4 repaint and 1/1 supplemental fixtures rejected; `art:ledger` 945 beats, 0 missing, 0 stale                                                                                                                                                                                                   |
| AUD-2 — untracked `src/**` closeout files             | **Named residual**                       | The working tree remains uncommitted by instruction; the source is left for the user's review. `HEAD` is not a cloneable record of this closeout.                                                                                                                                                                                             |
| AUD-3 — health numbers drift                          | **Verified fixed at that closeout**      | `STATUS.md`, `README.md`, `AGENTS.md` and this record all reported 47/47, 2,854 tests in 170 files, 244.22 kB gzip and 242,479 B at that closeout                                                                                                                                                                                             |
| AUD-4 — Prettier not enforced                         | **Verified fixed**                       | `format:check` is gate 47 in `pnpm check`; the maintained tree is formatted. Generated docs/schema/lock/candidate artifacts are excluded by `.prettierignore` and are checked by their own staleness gates.                                                                                                                                   |
| AUD-5 — no dedicated `geo/curve.ts` test              | **Named residual**                       | The module is exercised indirectly; no dedicated test was added in this closeout because it is outside the four named open items and no failure was observed                                                                                                                                                                                  |
| AUD-6 — no accessibility gate                         | **Verified fixed; named scope residual** | `ui:a11y` runs the shipped title and all eight measured gameplay screens at both widths (18 surfaces) and asserts language, title, main landmark, headings, image alt text, control names, unique ids, ARIA/label references and hidden-focus rules. It does not measure colour contrast; that remains a named residual, not a passing claim. |
| AUD-7 — art folders and root log unignored            | **Verified fixed**                       | `.gitignore` now has `.art-audit/` and `.art-candidates/`; root logs already match `*.log`                                                                                                                                                                                                                                                    |
| AUD-8 — `exactOptionalPropertyTypes` off              | **Named residual**                       | The strict flag remains off; this closeout did not change the compiler contract                                                                                                                                                                                                                                                               |
| AUD-9 — no `no-console` rule                          | **Named residual**                       | The lint configuration remains unchanged; the deliberate `console.error` is unchanged                                                                                                                                                                                                                                                         |
| AUD-10 — `App.tsx` owns every remaining screen branch | **Named residual**                       | The file remains a large container; a further extraction is a follow-up, not a Plan v12 gate                                                                                                                                                                                                                                                  |
| AUD-11 — only some save migrations have named tests   | **Named residual**                       | The migration chain passes its existing tests; a per-hop test chain was not added                                                                                                                                                                                                                                                             |
| AUD-12 — no capture index                             | **Named residual**                       | The playtest rounds have their own reports; a global capture index was not added                                                                                                                                                                                                                                                              |

## Art audit disposition

The 21 shipped replacements are recorded in the superseded art reaudit ledger, and the
current gates pass: `art:ownership` 265/265 with the four repaint and one supplemental
fixture rejected, and `art:ledger` 0 missing beats. The story beat is a separate authoring
note above the style block and never enters the pasted prompt; `tools/art-style.test.ts`
holds that boundary. No art review was rerun and no plate was regenerated in this closeout,
as instructed; the art reaudit record remains historical evidence for the installed plates.

## Final verification

| Check                 | Result                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Exact suite           | `pnpm test` — 170 files, 2,854 tests passed                                                                                |
| Full gate             | `pnpm check` — **47/47 gates passed**, including `ui:a11y` and `format:check`                                              |
| Accessibility         | `pnpm ui:a11y` — 18 surfaces at 1280/768, 213 controls, 4 images, 0 problems                                               |
| Formatting            | `pnpm format:check` — all maintained files use Prettier style                                                              |
| Preflight             | `pnpm preflight:m9` — 19/19 mechanical, 17/17 guardrail, plus accessibility, formatting, art, map, explore and story gates |
| Build                 | `pnpm build` — 244.22 kB gzip initial JS                                                                                   |
| Performance           | `pnpm perf:budget` — 5/5 budgets, 242,479 B gzip bundle                                                                    |
| Headless playthroughs | `pnpm playtest:plan-v12` — 30/30 PASS, no failures                                                                         |
| UI runs               | `pnpm ui:capture` — 3 runs × 2 widths, 0 errors, 0 warnings, 0 failed requests, no overflow                                |

## Limits

- Automated evidence only; no human playthrough is claimed.
- The source is intentionally uncommitted; AUD-2 remains open until the user commits.
- Accessibility is structural; colour contrast and a full axe pass are not measured.
- The dated repository audit remains a snapshot, not a second current verdict.
- Formatting excludes generated artifacts, the lockfile and candidate/audit folders by
  explicit policy; their owners are the staleness and art gates, not Prettier.
