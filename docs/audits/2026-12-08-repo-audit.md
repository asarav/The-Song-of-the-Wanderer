# Repository audit — documentation, code state, and practice

**Status:** historical snapshot taken before the closeout follow-ups. The current disposition for
every AUD item is `docs/playtests/plan-v12-final-reaudit-2026-12-08.md`.

**Date:** 2026-12-08 · **HEAD:** `d925ac3` (_docs: resolve every closeout path literally_) ·
**Tree:** dirty — the closeout work is uncommitted, 21 shipped art plates are replaced, and ten source
files are untracked. Every number below was produced on that tree, not on `HEAD`, because that is what
the project is currently building.

**What this is.** Five audits in one pass: (A) the documentation against itself and against reality,
(B) the engine and code state against the non-negotiables in `AGENTS.md`, (C) the tests and the gate,
(D) engineering practice (types, lint, format, dependencies, git hygiene), and (E) conformance to
`docs/DIRECTION.md`. Each finding is numbered `AUD-n` and carries the command that reproduces it.

**What this is not.** Not a playtest (that is `docs/playtests/agent/2026-12-07-act1-r2/`), not human
evidence, and not a content review — prose quality and historical claims are out of scope here.

---

## Verdict at a glance

| Area              | Verdict                                   | One line                                                                                                         |
| ----------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| A. Documentation  | **Good, drifting at the edges**           | Structure and gates are strong; three headline numbers are stale and the health line no longer matches the tree. |
| B. Code state     | **Strong architecture, uncommitted work** | Engine purity, sealing and determinism hold; the features the docs call "completed" are not in `HEAD`.           |
| C. Tests and gate | **44/45 right now**                       | 2,849 tests, 169 files, 45-gate runner, three-tier CI — and one real failure.                                    |
| D. Practice       | **Disciplined, two enforcement holes**    | Strict TS, dependency hygiene, CI; formatting is unenforced and working directories are unignored.               |
| E. Direction      | **Conforms**                              | No retired page, checkpoint or script survives in code or current docs.                                          |

---

## A. Documentation audit

**A1 — Health line is accurate as written, but no longer true of the tree.** `docs/STATUS.md` states
`pnpm check` is "45/45 gates green: 2,848 tests in 169 files". The run on this tree is **44/45** with
**2,849 tests**, the single failure being `art:ownership` (see C1). STATUS is a cache written at the
last green point; the tree moved after it. Not a false statement about its moment, a stale one about
now. Severity: **high**, because STATUS is the handoff document.

**A2 — Test and scenario counts disagree across the docs.**

| Source                    | Tests     | Files | Scenarios                             |
| ------------------------- | --------- | ----- | ------------------------------------- |
| `AGENTS.md` (entry point) | 2,844     | 169   | —                                     |
| `docs/STATUS.md`          | 2,848     | 169   | 219 fixtures                          |
| This run                  | **2,849** | 169   | **224 authored scenarios enumerated** |

The 219/224 gap is probably definitional (checked-in fixtures versus the scenarios a matrix expands),
but the tests/files numbers in `AGENTS.md` are simply older than everything else, and `AGENTS.md` is
the first file every session reads. Severity: **medium**. Reproduce: `pnpm check` and
`grep -n "authored scenarios" /tmp/sotw-check.log`.

**A3 — The documentation set is complete and internally gated.** `pnpm docs:check` → "15 required
files, 6 generated files, 0 problems". The 79 ADRs in `docs/DECISIONS/` have no duplicate numbers and
run 0001–0079 without a gap at the top of the range. `pnpm canon:check` and `pnpm skills:check` are
green, so canon metadata and the cross-harness skill/agent mirror are in order. Severity: none.

**A4 — Retired concepts appear only as history.** "Port page" and "Place page" still occur in seven
documents (`DIRECTION`, `PLAN`, `README`, `STATUS`, `TOOLING`, `WORKLOG`, `design/the-pivot`), but in
each they occur as the retired thing — `DIRECTION` §5 says any document that still promises the page
is stale, and these name its retirement. No stale promise found. Severity: none.

**A5 — Volume is the documentation's real risk.** `docs/` is **21 MB**, dominated by playtest captures;
the current playtest folder alone is nine files. The house rule is "grep, do not read", and the gates
enforce the numbers, so this is a cost of evidence, not a defect. Worth noting for context hygiene:
nothing in the tree indexes which capture belongs to which claim. Severity: **low**.

**A6 — Milestone state matches the docs.** `docs/milestones/M10-egypt.md` has T01 open with one
unchecked box and four unchecked acceptance criteria; `STATUS.md` says the active task is M10-T01.
Consistent. Severity: none.

## B. Code state audit

**B1 — Engine purity holds (non-negotiable 3).** No React or Zustand import anywhere in
`src/engine/**`; no `document.`, `window.`, `localStorage`, `Date.now()` or `Math.random` outside
tests. The only hits for those tokens are authored content fields named `window` (an event's
eligibility window). ESLint enforces the same rule at error level per module, so this is verified by
the gate, not only by this grep. Severity: none.

**B2 — Determinism holds at the boundary that matters.** The single `Math.random()` in `src/` is
`src/ui/audioPlayer.tsx:59`, where it picks a start offset into a looping bed so a visit does not
replay a cue's opening. It never touches save state, so replay stays identical. This is the right
place for it and worth stating explicitly, because a reader scanning for `Math.random` will find it.
Severity: none (documented boundary).

**B3 — Sealed modules are enforced, not merely described.** `eslint.config.js` builds
`no-restricted-imports` patterns for fifteen engine modules, forbidding `../module/file` and
`@engine/module/file` alike, with a message naming the public surface. `src/engine/*/index.ts` is the
only door. Severity: none.

**B4 — The work the docs call "completed" is not in `HEAD`.** Ten files under `src/` are untracked:

```
src/engine/geo/curve.ts
src/engine/save/migration-v25.test.ts
src/engine/scenarios/m9-arc-abiram-refused-room.json
src/engine/scenarios/m9-arc-abiram-settled-room.json
src/engine/state/arcKnown.ts
src/ui/JournalScreen.dom.test.tsx
src/ui/JournalScreen.tsx
src/ui/journal.css
src/ui/localMapGeometry.ts
src/ui/reading.tsx
```

The Journal extraction, the local-map geometry, the arc-known projection and the v25 migration are all
described in `STATUS.md` and `WORKLOG.md` as landed. They are landed **in the working tree only**. A
clone at `HEAD` has none of them, and `pnpm check` at `HEAD` would test a different program. This is
the largest process gap the audit found. Severity: **high**. Reproduce: `git status --porcelain src`.

**B5 — Save format is versioned with a migration chain.** `saveVersion` is **25**
(`src/engine/save/migrations.ts`), migrating from the flat v0 object forward. Dedicated tests exist for
v12–v18 and v25; v0–v11 and v19–v24 are exercised only through the chain rather than one test per hop.
That is a defensible trade at this maturity, but it means a regression in an intermediate hop is caught
by _some_ save's fixture, not by a named test. Severity: **low**.

**B6 — Views read knowledge, not truth (non-negotiable 4).** `src/ui/**` imports no module from
`src/engine/state` directly; every screen goes through `src/engine/views` (`deriveThreads`,
`derivePlace`, `deriveMarket`, …). The UI cannot see world truth it has not learned. Severity: none.

**B7 — Content is data and stays data (non-negotiable 2).** No `eval` or `new Function` anywhere in
`src/content`; the dialogue/condition/effect surface is a 2,473-line Zod schema and a closed DSL, and
`content:lint`, `prose:lint`, `price:check`, `story:audit` and `model:check` all pass. Severity: none.

**B8 — `App.tsx` remains the monolith.** At 4,376 lines it is still the largest file in the project
after the Journal extraction, and it holds the render branches for every remaining screen. The
direction says one owner per surface; the Journal proved that extraction works here. Severity: **low**
(architectural debt, not a defect).

**B9 — `geo/curve.ts` is the one engine module with no test naming it.** Every other engine module
appears by name in at least one `*.test.ts`; the new curve module does not (it is also untracked, B4).
Severity: **medium** — new geometry that a gate does not isolate.

**B10 — No secrets in the tree.** A search for API keys and private keys returns only false positives
inside dialogue keys (`ask-what-he-wants` matches `sk-`). No credentials, no `.env`. Severity: none.

## C. Tests and verification audit

**C1 — The gate is 44/45 on this tree, and the failure is real.** `pnpm check` →
`check - 44/45 gates passed in 38.7s`. The failing gate is `test`, specifically
`tools/art-ownership.test.ts`:

```
"shipped image digest changed; re-derive the bands after reviewing the replacement"
```

The CLI gate and its own unit test disagree, which is worth understanding before anything is "fixed":
`pnpm art:ownership` reports **265/265 shipped plates pass, 0 content problems**, because the bands
still classify the current pixels. The test additionally asserts the band file is **not stale**, and it
is: `content/art-ownership.json` pins `generatedFrom.sourceDigest` (a single aggregate over all 265
plates) with `derivedAt: 2026-12-08`, and the plates in this tree no longer hash to it
(`git status --porcelain public/art` → **21 modified**). So at least one plate was installed after the
last derivation — the WORKLOG's 2026-12-08 entry says the bands were re-derived, and the four
post-contact-sheet fixes it describes are the likely sequence. The remedy is the documented one
(`pnpm art:ownership:derive` after reviewing the plates), not a weaker assertion, and not a relaxation
of the test: the stale check is the only thing that stops a silent repaint from keeping an old review.
I did not apply it — the plates are another workstream's in-flight change, and re-deriving bands
without reviewing the pictures would forge a review. Severity: **high** (blocks a green handoff).
Reproduce: `pnpm check`, then `pnpm art:ownership` for the contrast.

**C2 — Suite size and shape are healthy.** 169 test files against 156 non-test source files, 2,849
tests, 224 authored scenarios enumerated by the simulator matrix, and 52 scenario/arc tests in the
gate. Severity: none.

**C3 — The gate is broad, and each item earns its place.** 45 gates: `content:lint`, `typecheck`,
`lint`, `art:ledger`, `combat:audit`, `honor:audit`, `collapse:audit`, `power:budget`, `crime:audit`,
`wild:check`, `map:check`, `map:accuracy`, `explore:audit`, `guardrail-audit`, `road:audit`,
`feedback:check`, `ui:check`, `timeline:validate`, `narrative:check`, `model:check`, `canon:check`,
`ambient:check`, `story:check`, `story:audit`, `card:check`, `clarity:audit`, `bench:check`,
`copy:check`, `factory:check`, `prose:lint`, `price:check`, `content:guard`, `art:ownership`,
`schema:check`, `invariant:check`, `docs:check`, `continuity`, `coverage`, `coverage:choices`,
`locale:check`, `audio:check`, `perf:budget`, `skills:check`, `simulate:long`, `test`. That is a
genuinely enforced constitution, not a checklist. Severity: none.

**C4 — Performance claims are accurate.** `pnpm build` → `dist/assets/index-*.js 244.20 kB gzip`;
`pnpm perf:budget` → 5/5 budgets pass, bundle 242,457 B against a 400,000 B ceiling, content load 293 ms
of 3,000, 25 save round trips 2 ms of 250, largest save 1,514 B of 2.5 MB. The STATUS figures match.
Severity: none.

**C5 — CI has three tiers and would catch C1.** `.github/workflows/check.yml` runs `check:fast` on
every push and PR, `check:merge` plus the six direction audits, build and three strict playtest
pre-passes on the full tier, and a nightly job. `art:ownership` is a named step, so a replacement plate that drifts
outside its bands fails there directly; the staleness case found in C1 would be caught by the test
suite, which `check:merge` runs. Severity: none.

## D. Engineering-practice audit

**D1 — Types are strict, and the codebase earns it.** `strict: true` and
`noUncheckedIndexedAccess: true`; **zero** `any`, `as any`, `@ts-ignore` or `@ts-expect-error` in
`src/` (the two grep hits are English prose in comments). `exactOptionalPropertyTypes` is off — the one
strictness flag left on the table, and a cheap one to try. Severity: none (one **low** note).

**D2 — Formatting is configured but unenforced.** `pnpm format:check` → "Code style issues found in
**1385 files**". Prettier is a dev dependency with a script, but neither `pnpm check` nor CI runs it,
so the tree's formatting is whatever each edit produced. Either enforce it once (a formatting commit
plus a gate) or drop the script; leaving it is the state where every new file adds drift. Severity:
**medium**.

**D3 — Lint is boundary-rich and otherwise thin.** `eslint.config.js` is six rule groups: JS
recommended, TS recommended, engine-purity bans, sealed-module patterns, and file-scoped overrides. It
does not ban `console.*`, and `src/store/content.ts:75` logs a content-load failure with
`console.error` — which is the correct thing to do there, so the missing rule costs nothing today. It
does mean nothing stops a stray `console.log` later. Severity: **low**.

**D4 — Dependency hygiene is good.** Four runtime dependencies (`react`, `react-dom`, `zod`, `zustand`)
and one lockfile; the DOM test packages added for the Journal work are dev-only and their addition is
recorded in `STATUS.md`, which is the house rule. Severity: none.

**D5 — Working directories are unignored.** `.art-audit/` and `.art-candidates/` sit at the repository
root, untracked and not listed in `.gitignore` (which covers `node_modules/`, `dist/`, `coverage/`,
`.cache/`, `*.local`, `*.log`, `.DS_Store`, `.vite/`, `public/playtests/`, `.idea/`, `.vscode/`).
`dev-server.log` is also present at the root, protected only by the `*.log` pattern. Severity: **low**.
Reproduce: `git status --porcelain | grep '^??'`.

**D6 — Accessibility is real but untested by a gate.** `src/ui/**` carries 123 `aria-*` attributes, and
the Journal's DOM tests drive every tab, arrow/Home/End focus movement, all four filters, search and
selection through the real component. There is no automated audit (no axe rule, no contrast check) in
the 45 gates; the palette work is checked by `ui:check` for token ownership rather than contrast.
Severity: **medium** — the only practice on this list with no mechanical cover at all.

**D7 — Performance and resource budgets are enforced, not aspirational.** `perf:budget` covers bundle
size, content load, save round trips, save size and a 200-year simulation; `ui:check` measures eight
surfaces at 1280 and 768 against per-surface ceilings. Severity: none.

## E. Direction conformance audit

**E1 — The retired cockpit is gone from code.** `GAME_SCREENS` contains no `status`, `codex`,
`factions`, `languages`, `save` or `market` id, and `guardrail-audit` fails a declared id with no
caller — so the retirement is enforced rather than remembered. Severity: none.

**E2 — The map is the base and travel is generated.** `map:accuracy`, `explore:audit` and `road:audit`
are green with 0 problems and assert the direction's own claims (projection, water per quarter, fogged
travel priced like a heard crossing, twelve archetypes / thirty-six variants / nine decks). A patrol
cannot appear without coast/approach/river ground plus pressure. Severity: none.

**E3 — Arrival is authored.** The Emar gate scene, played this round in a real browser, is an authored
landfall with its own people; `story:audit` fails an arrival that is not owned by its destination.
Severity: none.

---

## Findings register

| Id     | Severity   | Finding                                                                                                                                                                                                    | Remedy                                                                                                           |
| ------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| AUD-1  | **High**   | `pnpm check` is 44/45: the `art:ownership` **test** fails its staleness assertion — the band file's aggregate `sourceDigest` predates the 21 replaced plates, although the CLI gate itself passes 265/265. | Review the replaced plates, then `pnpm art:ownership:derive` and re-run `pnpm check`.                            |
| AUD-2  | **High**   | Ten `src/**` files, including the Journal surface and the v25 migration, exist only in the working tree.                                                                                                   | Commit the closeout (when authorised) so `HEAD` matches the tested program.                                      |
| AUD-3  | **Medium** | Health numbers drift: `AGENTS.md` 2,844 tests / 244.06 kB, `STATUS.md` 2,848 / 244.20 kB, actual 2,849 / 244.20 kB; scenarios 219 claimed, 224 enumerated.                                                 | Update `AGENTS.md`'s health block whenever `STATUS.md` is rewritten; say "fixtures" or "scenarios" consistently. |
| AUD-4  | **Medium** | Prettier reports 1,385 unformatted files and no gate runs it.                                                                                                                                              | One formatting commit plus a `format:check` gate, or remove the script.                                          |
| AUD-5  | **Medium** | `src/engine/geo/curve.ts` has no test naming it — the only such engine module.                                                                                                                             | A unit test on the curve's sample/evaluate pair, added with the module's own commit.                             |
| AUD-6  | **Medium** | No accessibility gate: 123 `aria-*` uses and keyboard tests, but no axe/contrast check.                                                                                                                    | Add an axe pass over the eight measured surfaces to the DOM harness.                                             |
| AUD-7  | **Low**    | `.art-audit/`, `.art-candidates/` and a root `dev-server.log` are unignored working artifacts.                                                                                                             | Add them to `.gitignore` (or move the audit dirs under `.cache/`).                                               |
| AUD-8  | **Low**    | `exactOptionalPropertyTypes` is off while every other strict flag is on.                                                                                                                                   | Try it; if the fallout is small, keep it on.                                                                     |
| AUD-9  | **Low**    | No `no-console` rule; one deliberate `console.error` in `src/store/content.ts`.                                                                                                                            | Add the rule with an allowance for that file.                                                                    |
| AUD-10 | **Low**    | `App.tsx` is 4,376 lines and still owns every remaining screen branch.                                                                                                                                     | Next extraction in the Journal's pattern (the reading/dialog stage is the obvious one).                          |
| AUD-11 | **Low**    | Only v12–v18 and v25 migrations have named tests.                                                                                                                                                          | Worth a chain test asserting each version reaches 25 with a valid state.                                         |
| AUD-12 | **Low**    | `docs/` is 21 MB and nothing indexes which capture supports which claim.                                                                                                                                   | A short index per playtest round, or move captures to `public/playtests/` (already ignored).                     |

## Scorecard

| Dimension                | Score      | Why                                                                                                                           |
| ------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Documentation discipline | 8/10       | Every claim is gated by `docs:check`, ADRs are numbered and complete, `WORKLOG` is current; three headline numbers are stale. |
| Architecture             | 9/10       | Pure, sealed, deterministic engine; knowledge-only UI; content as data. One monolith left.                                    |
| Verification             | 9/10       | 45 gates, three CI tiers, 2,849 tests, 224 scenarios. The one failure is a gate doing its job.                                |
| Engineering practice     | 7/10       | Strict TS, no `any`, tight dependencies, real budgets; formatting and accessibility unenforced; working artifacts loose.      |
| Delivery hygiene         | 4/10       | The tested program is not the committed program, and the closeout has been uncommitted for days.                              |
| **Overall**              | **7.5/10** | An unusually well-instrumented codebase whose weakest link is that its best work is still only on disk.                       |

## Top fixes, in order

1. **AUD-2** — get the closeout into a commit; everything else is measured against a tree nobody can clone.
2. **AUD-1** — review and re-derive the 21 art bands, then restore 45/45 and rewrite `STATUS.md`.
3. **AUD-3** — make `AGENTS.md`'s health block point at the same numbers `STATUS.md` uses.
4. **AUD-4** — decide on formatting: enforce it once, or delete the script.
5. **AUD-6** — add the accessibility pass; it is the only quality axis with no gate.
6. **AUD-5 / AUD-11** — cover the curve module and the migration chain hop-by-hop.
7. **AUD-7** — ignore or relocate the working directories.

## What I could not verify

- **The art itself.** I did not review the 21 replaced plates; that is the named human review in
  `STATUS.md`, and it is why AUD-1's remedy is a review followed by a re-derive, not a re-derive alone.
- **Human play quality.** Every playtest record in this repository is an agent session; nothing here
  measures how a person experiences the game.
- **Contrast.** No automated contrast measurement exists; `ui:check` checks token ownership, not
  legibility, so AUD-6 stands on absence of evidence rather than a measured failure.
- **A clean-clone gate.** I did not clone `HEAD` into a temporary directory and run the gate there; the
  untracked-file finding (AUD-2) is from `git status`, not from a second build.
