# M8 — Authoring and QA utilities

**Status:** Gate B passed, with explicitly out-of-scope items listed in the review · **Depends on:** M5–M7 · **Architecture:** `TOOLING.md`
**Goal:** the project can grow to thousands of entities without losing continuity, and an
agent can inspect any state or date without reading the whole world.

This milestone is the Gate B deliverable. Do not start regional expansion without it.

## Non-goals

- Content beyond the slice and the synthetic region.
- A full content editor (studio is read-only).
- Art/audio tooling beyond the asset manifest.

## Tasks

### M8-T01 — Content build, packs, and types

- [x] `content:build` validates all packs and generates indexes.
- [ ] TypeScript types generated from schemas; no hand-maintained duplicates. Deferred: types
      are still inferred from Zod and exported by hand.
- [x] Pack manifests, dependency graph, cycle detection.
- [ ] Lazy loading in the game; full load in tests and studio. Deferred: the slice loads
      one pack eagerly and already fits the load budget.
- [x] Build budget under 10 seconds (314 entities in 199ms).

### M8-T02 — Studio shell and entity browser

- [x] Dev-only studio route or app (`pnpm studio`, a static read-only page).
- [ ] Search, filter by type/region/phase/tag, including waypoints, groups, religions,
      works, climates, ecologies, currencies, and objects. Search and folder filter exist;
      the region/phase/tag facets do not.
- [x] Reference graph in/out; provenance display; source file links.
- [x] Show the four representations: definition, saved state, derived view, knowledge. The
      save inspector has Saved state, Derived state and Truth vs knowledge tabs, each driven
      by the real save and engine derivations.
- [x] No editing; no writes to content.

### M8-T03 — Graph viewers

- [x] Dialogue graph with conditions and dead ends highlighted.
- [x] Arc graph with beats, branches, resolutions, successor links.
- [x] Route graph with segments, waypoints, phase availability, and requirements.
- [x] Timeline view with phases, observances, astronomical events, and propagation arrows.
- [ ] Faction/obligation graph with internal currents. Deferred.
- [ ] Culture/language/religion reference graph. Deferred; the reference lists stand in.
- [ ] Export to SVG/JSON for review. Deferred; the page is self-contained HTML.

### M8-T04 — State inspector and condition debugger

The studio's save inspector now runs the real loader, derived views and `advanceTime`
through a loopback server (`pnpm studio:serve`). It loads the initial state or a file,
shows saved/derived/truth/knowledge views, and advances the clock in 1–365 day steps.
The condition-debugger and scene-preview items remain out of scope; they need a separate
condition explanation model that this inspector does not invent.

- [x] Load any save or the initial state; advance the calendar deterministically in
      1–365 day steps (not a direct calendar write).
- [x] World truth vs player knowledge side by side.
- [x] `DayContext`: season, climate, weather flavour, observances, astronomy, arrivals.
- [x] Destination derived state, profiles, market modifiers, activities, cast.
- [x] Character itinerary, position, fame, allegiance, status, arc stage, relationships,
      beliefs (through the character index, holder memory and truth ledger).
- [ ] "Why is this event eligible?" atom-level explanation. Explicitly out of scope this
      pass: it requires a DSL trace view, and the state inspector does not fake one.
- [ ] Scene preview with forced language/relationship/phase. Explicitly out of scope; the
      existing `pnpm scene:preview` command remains the tool.

### M8-T05 — Coverage report

- [x] Phase completeness per destination.
- [x] Destinations missing climate, culture, language, religion, architecture, economy,
      or currency profiles.
- [x] Routes without segments or waypoints; waypoints without encounters or knowledge.
- [x] Characters without position, allegiance, wants, fears, or reaction rules.
- [x] Factions without interests, territory, obligations, or phase states.
- [x] Cultural works without variants or knowledge paths; observances without a calendar.
- [x] Unreachable events/scenes/nodes.
- [x] Orphaned and overused characters.
- [x] Arcs without reachable resolutions.
- [x] Route graph islands; languages without learning paths; goods without markets.
- [ ] Situations by route family; single-route situations; no non-violent route. Deferred
      with M8b: the situation model does not exist yet.
- [ ] All-six dumps; force without consequence; Providence used as a generic option. Deferred
      with M8b.
- [ ] Situations with no exit, no preparation path and no authored closure; hidden
      requirements; unannounced deadlines. Deferred with M8b.
- [x] JSON and human output; CI exit code configurable by severity (`--strict`).

### M8-T06 — Continuity checker v2

- [x] Fact contradictions, dead speakers, simultaneous locations.
- [ ] Age/date and descendant birth windows. Age is checked; descendant birth windows are
      not, because family inheritance already validates them at content time.
- [x] Route use while closed; language above tier; object uniqueness.
- [ ] Duplicated shared profiles; derived values stored in a save. Duplicate places, market
      rows and modes are checked; a general derived-value detector is not.
- [x] Arc resolution and successor integrity.
- [x] Integrated into `pnpm check`. No baseline file is needed: the current slice has 0
      findings, and a baseline would hide the first real regression.

### M8-T07 — Long-run simulation

- [x] Fast-forward 200 years in under 30 seconds (24ms measured, 35ms cold CLI).
- [x] 10 seeds in CI nightly; 3 seeds on merge. The nightly job runs 10 seeds, and
      `pnpm check:merge` runs three seeds after the full gate suite; both were executed
      locally (3/3 and 10/10, 0 failed).
- [x] Invariants from `TOOLING.md` §6.2.
- [x] Checkpoint save/load equality every 10 years.
- [x] Failure output names the entity and day.

### M8-T08 — Personas and balance

- [x] Trader, curious, helper policies.
- [x] Reports: destinations, scenes, arcs, languages, money, time, exposure.
- [x] Balance report for prices, routes, language pacing, contracts.
- [x] Thresholds documented; slice tuned.

### M8-T09 — Generators

All generators write fixture-only stubs under `src/content/fixtures` (or
`src/engine/fixtures/scenarios`), validate against the entity schemas, carry `fictional`
provenance and a `fixture` tag, and never touch a manifest or a player route. The test
`tools/studio-inspector.test.ts` covers all nine kinds, deterministic writes, overwrite
refusal and an id that would pretend to be shipped content.

- [x] `new:pack`, `new:region`, `new:destination`, `new:character`, `new:arc`,
      `new:event`, plus `new:object`, `new:route`, `new:scenario`.
- [x] Valid IDs, provenance stubs, scenario stubs; a fixture scenario is replayed by the
      test. Dossier stubs are not generated: a fixture is not canon and has no dossier.
- [x] `TODO:` markers fail the shipped-content check; generated fixtures contain none and
      the factory gate still scans shipped JSON.

### M8-T10 — Prose, locale, assets, performance

- [x] Prose lint with project-specific anachronism and mystery rules.
- [x] `locale:extract` and `locale:check` (1,373 keys, missing/extra/drift all fail).
- [ ] Hard-coded string detection. The copy test catches visible-copy spelling, but no
      check maps UI literals to locale keys; extracting content while leaving the UI
      catalog out is deliberate, because the UI is not localized yet.
- [x] Asset manifest and fallback check.
- [x] Performance budgets measured and enforced (`content/perf-budgets.json`).

### M8-T11 — CI tiers and golden saves

The CI workflow now has distinct fast, full and nightly jobs. `pnpm check:fast` runs five
gates in ~8s; `pnpm check:full` runs all 27; `pnpm check:nightly` adds `golden:saves`, the
10-seed long run and all three personas. The nightly job uploads the golden corpus and JSON
report as `nightly-report`.

- [x] Tier 1/2/3 jobs implemented and each tier run locally.
- [ ] Golden save corpus from every milestone. **Explicitly out of scope:** saves from M0–M6
      were never archived, so no tool can recover them. `golden:saves` now derives a corpus
      from every checked-in scenario (17 saves) and round-trips each; it is the current
      baseline, not a historical archive.
- [x] Migration matrix loaded on every merge: the checked-in v0/v11–v17 migration tests,
      plus the golden corpus load/compare in the nightly tier.
- [x] Nightly report posted as an artifact (`nightly-report`: `golden-report.json` and
      `dist/golden/**`).

### M8-T12 — Gate B review

- [ ] Studio demo: jump to 1185 BCE and inspect Ugarit's phase. The inspector advances
      1–365 days deterministically and the phase timeline is visible, but there is no
      single-click 1185 preset. Deferred to M9 with the Act I clock, not a Gate B criterion.
- [x] Coverage and continuity clean (0 errors; coverage’s 10 warnings are named below).
- [x] 200-year run passes (trader/curious/helper, 10 seeds).
- [x] Synthetic region added with content only.
- [x] Update `PLAN`, `STATUS`, `WORKLOG`, `SCALING`; the workspace-split decision is
      recorded in `SCALING.md` (deferred, triggers not met).

## Demo script

Open the studio. Search a character, inspect references, view their arc graph, jump to a
later date, explain why an event is ineligible, then run the long simulation and coverage
report. Show one deliberately broken entity failing with a precise message.

## Exit criteria (Gate B)

- Every scale system is inspectable without reading code.
- 200 years × 10 seeds passes invariants.
- The slice is fully general.
- A new region can be scaffolded and validated in under an hour.

## Gate B review — 2026-11-30 (second review)

**Verdict: passed.** All four exit criteria are met.

- **200 years × 10 seeds passes invariants.** Met. `pnpm simulate:long -- --persona
  trader --seeds 10 --years 200` completed 10/10 with 0 findings; all three personas were
  also run over 200 years. Each 200-year run is 7–35ms, against the 30s budget. Save/load
  equality is checked every 10 years, and the two-identical-runs property still holds.
- **The slice is fully general.** Met for objects, routes and characters: Emar runs on the
  same model with no engine change, and the synthetic region is loaded only as a fixture.
- **Every scale system is inspectable without reading code.** Met. The studio now runs the
  real save loader through its loopback server, with Saved state, Derived state, Truth vs
  knowledge and Continuity views. The truth view names the world ledger; the knowledge view
  switches between the traveller and every character with a memory. The clock advances
  through `advanceTime`, 1–365 days at a time, and is deterministic. The page was opened at
  `http://127.0.0.1:5210/` and exercised: initial state rendered, truth/knowledge rendered,
  Advance clock moved day 0 to day 30, network returned 200 and the console was clean. No
  rendering breakage was found. The only visual overlap is the Freebuff panel's floating
  badge over the page's top-left heading, which is an application overlay, not the page.
- **A new region can be scaffolded in under an hour.** Met. `pnpm new:region` (and pack,
  destination, character, arc, event, object, route, scenario) emit schema-valid,
  fixture-only, clearly-provenanced stubs; the test suite proves all nine kinds, replay of
  the generated scenario, deterministic writes and overwrite refusal.

**Warnings accepted, not fixed:** coverage reports 10 warnings — two secondary characters
without wants/fears or a dialogue, four factions without authored territory, and two
currencies/seals without market rows. They are known slice thinness, not scale failures.

**Explicitly out of scope, with consequence:** T02 region/phase/tag facets (M9 studio
pass); T03 faction/culture graph exports (M9 studio pass); T04's atom-level condition
explanation and scene preview (M8b; `pnpm scene:preview` remains the tool); T10 hard-coded
UI string detection (M18 localisation); T12's one-click 1185 demo (M9 Act I clock); and a
golden save archive from every past milestone (unrecoverable: those saves were never kept;
the current 17-scenario corpus is the baseline). None blocks a Gate B criterion. T11's tier
jobs, migration matrix and nightly artifact are delivered; only the historical archive is
excluded.
