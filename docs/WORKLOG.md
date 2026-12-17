# Worklog

Append one entry per completed work session. Newest last. Keep each entry under ten
lines. Do not rewrite history; correct it with a new entry.

Format:

```
## YYYY-MM-DD — Mx-Tyy — short title
- What changed (files or areas).
- Verification: pnpm check / specific tests.
- Notes or follow-ups.
```

---

## 2026-11-25 — M0 — Bootstrap

- Created the documentation system: `AGENTS.md`, `docs/README.md`, `PLAN.md`,
  `STATUS.md`, `WORKLOG.md`, `ARCHITECTURE.md`, `CONTENT.md`, `HISTORY.md`,
  three ADRs, four design docs, four templates, and milestone files M0–M4.
- Added four project skills under `.opencode/skills/`: `sotw-context`,
  `sotw-milestone`, `sotw-content`, `sotw-history`.
- Scaffolded Vite + React 19 + TypeScript 5.9 + Zustand + Zod + Vitest, strict
  `tsconfig`, ESLint flat config with an engine-purity rule, Prettier, content
  linter scaffold, and GitHub Actions CI.
- Verification: `pnpm check` green (typecheck, lint, 2 tests, content lint).
- Notes: TypeScript pinned to 5.9 because typescript-eslint does not yet support TS 7.
  esbuild postinstall approved via `pnpm.onlyBuiltDependencies`.

## 2026-11-25 — Planning — Expand to full production plan (M5–M19)

- Rewrote `PLAN.md` with five waves and M0–M19, six quality gates, and a scale-risk table.
- Added `WORLD_MODEL.md` (eras, phases, event taxonomy, propagation, truth vs knowledge,
  rumour latency, delta saves) and `NARRATIVE_SYSTEMS.md` (characters, itineraries, arcs,
  lineages, recognition, storylets, continuity).
- Added `SCALING.md` (module map, content packs, state partitioning, performance budgets,
  testing tiers, workspace-split triggers) and `TOOLING.md` (tool catalogue, studio,
  coverage, continuity, long-run simulation, generators).
- Added ADR-0004 (truth vs knowledge) and ADR-0005 (packs, derived state, delta saves).
- Added milestone files M5–M8 and `M9-M19-production-waves.md`.
- Added skills `sotw-world`, `sotw-character`, `sotw-qa`; updated `AGENTS.md`,
  `docs/README.md`, and architecture docs.
- Added authoring templates for region timelines and character arcs, and extended the
  content skill's schema reference with events, propagation, facts, and knowledge.
- Verification: `pnpm check` green; documentation links reviewed manually.

## 2026-11-25 — Data model — Canonical entity shapes

- Added `DATA_MODEL.md`: four representations (definition, state, view, knowledge) and
  entity shapes for player identity/deeds, regions, destinations, routes/waypoints, mobile
  groups, day context, characters, arcs, factions, culture, language, religion, cultural
  works, economy, objects, facts, and knowledge.
- Added the entity-model non-negotiable to `AGENTS.md` and linked the new doc from the
  documentation index and plan.
- Specified `DayContext`, climate phases, observances, and astronomical/religious events
  in `WORLD_MODEL.md`; expanded the event envelope to match the spec.
- Added character position, fame, allegiance, worldview, and authored reaction rules to
  `NARRATIVE_SYSTEMS.md`; added explicit `ArcState`.
- Aligned `ARCHITECTURE.md` and `SCALING.md` with player identity/deeds, route/waypoint
  views, and the data-model boundaries.
- Expanded M5, M6, M7, and M8 tasks, coverage checks, and content folders for the new
  entity types.
- Updated templates, skills, `src/content/README.md`, and M0–M4 milestones to use the
  expanded entity model.
- Updated the content schema cheat sheet and event shape to the canonical model.
- Added `ASSETS.md` defining asset IDs, manifest rules, exploratory generation workflow,
  prompt rules, and promotion criteria.
- Added a unified art-direction requirement: one visual language across all assets, with
  style anchors, consistency checks, and escalation rules.
- Documented public-domain and open-access reference sources, license rules, and a
  reference-asset manifest shape for development agility.
- Added audio asset rules: unified audio direction, open-access audio sources, Peter
  Pringle and modern reconstruction caution, ancient music source uncertainty, and
  audio manifest fields.
- Added ambient audio and environment rules: diegetic layers, seasonal/phase conditions,
  fallback silence, and consistency requirements.
- Added agent skills for assets/audio, save format, UI/read models, scenarios, and design
  decisions to cover the main development workflows.
- Moved canonical skills to `.agents/skills/` and mirrored them to Claude Code, Cline,
  Cursor, GitHub Copilot, Kilo, Freebuff/OpenCode-compatible, and Codex directories.
- Fixed GitHub Actions CI by pinning `pnpm/action-setup` to `v4.2.0` to avoid the
  v4.3.0 cache restore regression, and added an explicit lockfile cache dependency path.
- Added `tools/sync-skills.mjs`, `pnpm skills:sync`, and `pnpm skills:check` so skills
  and agents can be kept available across harnesses.
- Attempted four exploratory image generations; all failed with invalid credentials, so no
  exploratory images are committed.
- Verification: `pnpm check` green; documentation links checked.

## 2026-11-26 — M1–M3 implemented, slice playable

Implemented the approved rev. 4 plan through the slice gate.

- **M1** — state, calendar, six RNG streams, DSL registries, content schemas and registry,
  reducer with command registry, save v1 + v0→v1 migration, scenario runner and
  `tools/simulate.ts`. Deleted `MS_PER_GAME_DAY`.
- **M2** — inventory, market, routes, journeys, dialogue, scheduler, language, factions,
  journal/codex read models, derived views. Store + 14 greybox screens with autosave.
- **M3** — two content packs (98 entities), 4 authored scenarios, dossiers for Ugarit and
  Cyprus, cast briefs for nine characters, `content:lint` filename rule relaxed to accept
  namespaced IDs.
- **Docs** — Phase 0 reconciliations recorded in `DATA_MODEL.md` Appendix A; ADR-0006 and
  ADR-0007 added; milestone boxes for M1–M3 ticked; STATUS rewritten.
- **Fix log** — `import.meta.glob` path and Vite aliases were missing, so the browser
  build could not have loaded content; both fixed. Checkpoint encounter gained an
  unconditional first choice so no travel scene can present without an available answer.
- **Verification** — 192 tests, `content:lint` 0 errors, four scenarios pass headless.
- **Illustration** — first destination illustration generated (credentials working again):
  `assets/exploratory/ugarit-harbour.jpg`. Prompt built from the `ASSETS.md` §2.2 style
  anchors plus the Ugarit dossier. Exploratory only; not yet referenced by content or the
  asset manifest.
- **Preview** — `pnpm dev` on `127.0.0.1:5173`, registered in the thread preview.

## 2026-11-26 — Sealed engine module boundaries

Modularity rule 3 from the approved plan: each `src/engine/*` module exposes only its
`index.ts`, enforced by lint rather than convention.

- Added `index.ts` to `time`, `rng`, `kernel`, `culture`, `economy`, `world`, `narrative`,
  `journal`; `views/index.ts` now re-exports through `../world`, `../economy`,
  `../narrative` instead of their files.
- Rewrote every cross-module import in `src/engine`, `src/store`, `src/ui` and `tools` to
  the module surface. No `eslint-disable`, no rule loosening.
- `eslint.config.js` generates `../<module>/*`, `@engine/<module>/*` and
  `**/src/engine/<module>/*` patterns from one module list and applies them to engine,
  store and UI. Proven by a temporary `kernel → ../time/calendar` import: lint failed
  with the boundary message; removing it restored exit 0.
- Fix log: routing `dsl/effects` through `kernel/index.ts` created a
  `content → dsl → kernel → content` runtime cycle, which made `content/schema` read an
  uninitialised `effectSchema` and broke one registry test. Moved `cloneState`/
  `deepFreeze` from `kernel/clone.ts` to `state/clone.ts` (a leaf both sides already
  depend on), removing the cycle with no behaviour change.
- Verification: `pnpm check` green (192 tests, `content:lint` 0 errors, skills check) and
  all four scenarios pass headless against authored content.

## 2026-11-26 — Characters remember, and the map exists

Playtest feedback: the scribe repeated the same scene after being told there was no
silver, the screens explained little, and there was no map.

- **Dialogue memory** — `DialogueSchema.entries` gives a graph alternate openings with
  conditions; `startDialogue` picks the first match before `start`. The registry checks
  entry conditions and entry nodes, and counts them as reachable roots. Yada now opens on
  `return` after the free line and `practised` after a paid lesson, so the same path no
  longer replays.
- **Authored lock reasons** — `unavailableNote` on a choice replaces the generic
  "You cannot follow where this would lead." Yada's five-silver lesson says so.
- **Map** — `deriveMap` (views) and a Map screen drawing authored `mapPosition` nodes,
  known crossings only, current place filled, with a short legend. Reads knowledge, not
  truth.
- **Explanation** — Place screen says what the screen is for and links to the map; empty
  people/roads states and unaffordable fares now say why.
- Tests: `dialogue.test.ts` (entry selection, unknown graph, locked reason) and
  `map.test.ts` (known-only places, crossings need both ends known). 198 tests total.
- Verification: `pnpm check` green; `content:lint` 0 errors, 0 warnings; four scenarios
  pass. Dev server hot-reloaded on 127.0.0.1:5173.

## 2026-11-26 — Every recurring character remembers

Follow-up on the repeat-dialogue complaint: Yada was the only graph with conditional
openings, so the same complaint still reproduced with everyone else.

- Added `entries` and return nodes to the primary graph of Amnit (Ugarit and Cyprus),
  Ada, Belet, Hannu, Kinyras, Shipti, Sibtu and Tiro, keyed to their own flags, journal
  entries and completed trades. A second and third visit now open on a different scene,
  while first visits keep their original node and choice order.
- Added authored `unavailableNote`s to every gated named choice in those graphs and in the
  refugee-ask and copper-offer scenes, replacing the generic refusal.
- Left every thread reachable on return: Tiro can still grant passage, Sibtu can still be
  helped after a refusal (new amendment node), Shipti can still hand over a letter that
  was left on the shelf, Amnit/Sibtu/Belet still repeat the knowledge they gave.
- Fixed `unlockRoute`: it opened the route in world state but never added it to
  `knowledge.knownRoutes`, so Tiro's bargain left the map and Roads screen saying the
  crossing had never been heard of. It now records the knowledge once, with a test.
- Tests: `tools/dialogue-memory.test.ts` (table-driven: first match, later visits,
  no-entry fallback, determinism, 58 cases). `slice-recurring` now talks to Amnit twice on
  the island and asserts the second opening is `again`.
- Verification: `pnpm check` green (256 tests); content lint 0/0; four scenarios pass;
  live preview walked Amnit and Tiro twice with visibly different openings.
- Map follow-up: `deriveMap` now lists a crossing whose far end is not yet known instead of
  hiding it; the sketch draws only lines it can place, and the list says why.

## 2026-11-26 — M3 follow-up — local, regional and world maps with fog

- Split `deriveMap` into `deriveLocalMap`, `deriveRegionalMap` and `deriveWorldMap`; the Map
  screen gains three tabs. Local sketches use new `activities[].mapPosition` and a numbered
  key; regional sketches restrict known places and crossings to the current region (or the
  departure region while travelling); world sketches add authored region shapes.
- Fog of war is derived from knowledge: a region with no known destination keeps its name
  out of the view and is drawn fogged. Learning of Cyprus clears it and draws the crossing.
- Schema: optional `regions[].mapPosition`, `mapRadius`, `activities[].mapPosition`.
  Authored positions for both slice destinations, both regions. Docs updated
  (`DATA_MODEL.md` §5, `CONTENT.md` maps, `ARCHITECTURE.md` read models).
- Tests: `map.test.ts` expanded to 14 cases across all three scales (positions, fallbacks,
  region restriction, travel, fog naming, determinism). `pnpm check` green: 17 files /
  267 tests; content lint 0/0; all four scenarios pass.
- Live preview: local quarter sketch, regional sketch and world fog checked; injecting
  knowledge of Cyprus lifted the fog and drew the 3-day crossing. Save restored afterwards.

## 2026-11-26 — M3 follow-up — navigable codex

- Codex screen is now a two-pane reader: a sticky sidebar lists every unlocked entry and
  shows the active one; the reading pane renders only that entry. Empty state added.
  Responsive layout turns the sidebar into a wrapped row on narrow screens.
- `src/ui/App.tsx` (Codex component), `src/ui/theme.css` (`.codex-layout`, `.codex-nav`,
  `.codex-link`). No engine or content changes.
- Verification: `pnpm check` green (267 tests, content lint 0/0); live preview showed six
  entries in the index and switching from Akkadian to Cyprus replaced the reading pane.

## 2026-11-26 — Exploratory illustration set for places and people

- Generated 19 exploratory illustrations in the `ASSETS.md` style: ten places (Ugarit
  harbour, market, palace gate, temple, workshops; Cyprus arrival, copper yard, landing,
  smithy, inn) and nine character portraits. Early generations were discarded for modern
  clothing, glass and steel objects, tiled roofs and visible lettering; the reviewed set
  is recorded with per-file notes in `assets/exploratory/README.md`.
- Content now carries optional `art.*` IDs on destinations, activities and characters.
  `DestinationSchema`, `ActivitySchema` and `CharacterSchema` gained the field; the two
  destination packs and nine character files set it.
- `src/ui/art.ts` resolves IDs to `public/art/` files and alt text. The place screen shows
  a hero illustration and a card per activity; scenes show the speaker's portrait; the
  People screen and the place's people list show portrait thumbnails.
- `src/ui/art.test.ts` (42 cases) checks every authored place, activity and person resolves,
  every catalog entry has alt text and a real file, and no catalog entry is unused.
- Verification: `pnpm check` green (18 files / 309 tests); content lint 98 entities, 0/0;
  four scenarios pass. Dev server still serving at 127.0.0.1:5173.
- Not done: no M18 manifest, no `assets:check`, no promotion to production art.

## 2026-11-26 — Illustrated layer walked in the running app and repaired

- Audited every art-bearing screen at 1280px and 390px: both destination place screens, the
  People screen with all nine recurring characters, and scenes with Hannu, Tiro, Kinyras and
  Ada. All images loaded; every hero, card and portrait used `object-fit: cover`; no card or
  person-row overlap, no horizontal overflow, no clipped text.
- Alt text checked against the actual pictures; five strings corrected (Ada's bowl, the
  Cypriot arrival, the landing, the workshops, Hannu's background).
- Replaced period-breaking art: eight place images (market, palace gate, temple, workshops,
  Cyprus arrival, landing, smithy, inn) and two portraits (Amnit, Kinyras). Rejected along
  the way: a copper yard with a brimmed straw hat and gold-bar ingots, a landing whose boy
  wore a T-shirt, and two workshop variants with modern tank tops and a child in a tee.
- Residual issues are recorded per file in `assets/exploratory/README.md`: a tiled roof edge
  in the workshops, apron straps in the smithy, patterned textiles in the market, an
  agave-like plant at the arrival frame edge, flat disc ingots in the copper yard.
- The People audit used a local test save with all nine characters in the index (the game
  only lists people the traveller has met); the run was left at the Cypriot harbour.
- Verification: `pnpm check` green (18 files / 309 tests), content lint 98 entities 0/0.

## 2026-11-26 — Slice — Player status and fixed protagonist name

- Added `views/self.ts` (`deriveSelf`) and a Status screen: identity, date and place, purse,
  load and transport, goods, languages, faction standing, personal reputation, obligations
  and deeds, all derived from existing state with no new simulation.
- Removed the player-set name. `createInitialState` no longer accepts `selfName`, every new
  run starts as `e-ma-a₂`, and the new-game screen shows the tablet form (with a real
  subscript) and a seed only. Amended ADR-0006 and `design/02-protagonist.md` §3/§4.1.
- Verification: `pnpm check` green (19 files / 316 tests, 98 entities 0/0); New Game and
  Status walked in-app at 1280 and 390, empty and populated (faction, obligation, deed).

## 2026-11-26 — M4-T04 — Accessibility and comfort baseline

- Added a persisted text-size control, a skip link with focus outlines, text reasons for
  unavailable market purchases, a session conversation log on the Journal, and a
  reduced-motion CSS rule.
- Added store coverage for autosave (stubbed localStorage, deserialized back) and for the
  dialogue log's dedupe/reset; added a status-view test that no unknown people, factions,
  obligations or deeds are exposed.
- Canon: added `PROTAGONIST_NAME` (display `e-ma-a₂`, id `name.aegean.ema-a2`); cited
  PY Tn 316 and KN D 411 in the codex/dossier; made the Hermes reading
  `strongly-supported`, attributed only.
- Verification: `pnpm check` green (21 files / 333 tests, 98 entities 0/0); drove text
  size, skip link, log and market reasons at 1280 and 390.

## 2026-11-26 — Slice closeout — audit, route corridor, settings, playthrough

- Audited M0–M19 against code and tests: M0–M3 done, M4-T04 done, M4-T01/T02/T03/T05
  blocked on human playtesters, M5–M19 blocked behind Gate A/B and left untouched.
- Implemented the missing route corridor: segments, waypoints, risk band, authored stops
  as journey slots, route/waypoint tests; added the missing Settings screen.
- Reconciled the starting-destination illustration (present, reviewed, wired) and kept
  the e-ma-a₂ / `name.aegean.ema-a2` / attributed-codex / knowledge-only-status rules.
- Drove the full slice in the preview: new game, market, dialogue, route, Cyprus,
  journal, codex, status, save and reload; no console errors.
- Verification: `pnpm check` green (23 files / 345 tests, 98 entities 0/0).

## 2026-11-26 — Claim audit — illustration, route proof, screen fix

- Opened the actual Ugarit hero: the earlier kept image had tiled roofs, so it was
  regenerated through the project's image tool with a square sail and flat roofs; the
  shipped file now matches the review and loads in the app (hash checked).
- Added route-schema and registry rejection tests for waypoints; added journey-view
  applied/missing/clamped/deterministic tests and market state-modifier tests.
- Fixed the store: accepted commands no longer force the Place screen, so buying and
  selling stay in the market; scene/journey transitions still take over.
- Re-scoped milestone boxes that claimed absent slice features (mobile groups, season
  gating, multi-slot saves, contextual codex links, supply stock) and kept every checked
  line backed by code plus a test or live check.
- Full live slice: new game, market, dialogue, crossing, Cyprus, journal, codex, status,
  settings, save and reload; no console errors.
- Verification: `pnpm check` green (26 files / 370 tests; 98 entities 0/0).

## 2026-11-26 — Paced narrative — beats, bold key words, guided opening

- Added `src/ui/story.ts`: blank lines split authored prose into beats, `**…**` becomes a
  bold run, and an unpaired marker stays readable as typed. Table-driven tests cover both.
- Scenes, destination introductions, journal entries and codex entries now reveal one beat
  at a time behind a Continue control with an "n of n" count; choices appear only after the
  last beat. Pacing is presentation state, never saved, and a place's introduction is paced
  once per session (`readPlaces` in the store).
- Wrote `dlg.slice.opening`, now the scene `evt.ugarit.arrival` opens: eight short beats
  that explain 1230 BCE Ugarit, the palace's two scripts, the protagonist's trade and the
  loop, then hand over to Hannu's gate. Shortened and bolded the gate, the Ugarit intro and
  the opening journal entry.
- Added one command to the two Ugarit scenarios to account for the new opening scene.
- Verification: `pnpm check` green (27 files / 384 tests, 99 entities 0/0); in the running
  app the opening revealed 1→8 beats, the tally-man branch and the gate paced correctly,
  choices appeared at the end, no `**` markers reached the screen, and a revisited place
  intro stayed whole.

## 2026-11-26 — Paced reading, everywhere — proof, focus, large text

- Extended the beat reader beyond scenes and place introductions: journal entries, codex
  entries and the conversation log now pace too, each with its own counter and Continue.
  Session memory was generalised from `readPlaces` to `readPassages` with stable keys
  (`place:`, `scene:`, `journal:`, `codex:`); a scene and its log line share a key.
- Fixed two focus defects found in the running app: focus fell to `<body>` after the last
  beat (the Continue control unmounts) and after every scene-node change. A finished
  passage now focuses its choices (or the passage), a new scene focuses the scene, and a
  screen change focuses the stage. The focus move is an effect, not a frame callback: a
  background tab never ran the callback.
- Fixed a large-text defect: at a 200% root font size the codex two-pane grid starved the
  entry column to zero width and the page overflowed by 44px. The shell rail is now
  `clamp(10rem, 20vw, 15rem)` and the codex collapses by container width (`@container`,
  rem-based) instead of viewport width alone.
- Verified in the browser: scene 1→8 with choices gated until the last beat; the
  tally-man and gate nodes paced 1 of 2; single-beat nodes showed whole with no Continue;
  place intro 1 of 4 then whole on revisit; journal entry 1 of 2 then whole; codex entry
  1 of 2, resetting per entry, whole on return once read; conversation log whole for read
  scenes and 1 of 2 for a scene left unfinished, then whole after its Continue. No `**`
  reached the screen; bold rendered in scene, place intro, journal and log.
- Keyboard: Continue was one Tab from the focused scene and Enter advanced the beat with
  focus retained; Enter on the last beat moved focus to the choices; Tab then Enter chose
  an answer; place intro, journal entry, codex entry and log line each completed by Enter
  with focus left inside the passage.
- Large text: at 125% and at a forced 200% root font size, every Continue was fully inside
  the viewport and hit-testable, choices wrapped without clipping, and document scroll
  width equalled client width on scene, place, journal, codex and log.
- Verification: `pnpm check` green (27 files / 384 tests, 99 entities 0/0).

## 2026-11-26 — M1-T01 held to the test contract

- Audited M1-T01 (state construction and validation) against the plan's test contract
  instead of rewriting working code: every milestone box was already ticked, so the work
  was the missing evidence.
- `schema.test.ts` gained three tables. **Rejections, 15 cases**: one per partition rule
  (unknown root key → `(root)`, unknown key inside `calendar`, epoch − 1, fractional
  purse, capacity 0, unknown presentation, unknown language tier, cargo 0, non-scalar
  flag, a dimension past `DIMENSION_MAX`, unknown knowledge source, reliability > 1, a
  journey slot on a negative day, a pending scene that is not a dialogue, a missing RNG
  stream), each asserting the readable path a save loader would report.
  **Boundaries**: the values effects clamp toward are accepted — day 0, money 0,
  capacity 1, a relationship at −5 and a faction at +5, reliability 0 and 1, quantity 1.
  **Determinism**: identical bytes for identical input, and a changed seed alters only
  `rng` and the seed in `meta`.
- Added the opening golden vector (seed `golden-state-1`): exact stream values alongside
  the empty-collection guarantees, so a default that drifts shows up as a named field.
- Added a recursive JSON-plain walk over a played-in state, proving nothing persisted is a
  Map, Set, Date or non-finite number; JSON round-trip then re-validates to the same state.
- New `src/engine/state/contract.test.ts` imports only `@engine/state`, the surface other
  modules see: builders and validators present, authored limits and defaults, validated
  narrowing, junk refused without throwing, cloning without shared structure,
  deep-frozen state refusing mutation.
- New-game scenario in `src/engine/testing/scenario.test.ts` runs the real path (`newGame`,
  day 90, the test pack's arrival event): the run opens on `dlg.test.arrival` at `gate`,
  keeps the requested purse, capacity and cargo, has an empty journal, and records the
  arrival in `storyletCooldowns`. Two further cases: same seed → identical state, new seed
  → only the streams differ.
- Corrected STATUS: the state bullet claimed "branded IDs"; branding lives in `kernel` and
  the save format stores plain validated strings.
- Verification: `pnpm check` green (28 files / 419 tests, 99 entities 0/0, skills check).
  The paced prose surfaces were untouched and their tests still pass (`src/ui/story.test.ts`,
  `src/store/gameStore.test.ts`).

## 2026-11-26 — M1-T02 (calendar) held to the test contract

- Audited the calendar against the plan instead of rewriting it: the single month table,
  the 365-day year, `advanceDays` as the only mutation point and the display formatter
  were already right (the reducer, the `advanceTime` effect and the journey all call
  `advanceDays`; nothing else writes `calendar.day`). The pass added the missing evidence
  and corrected one comment.
- `calendar.test.ts` grew from 22 to 54 tests. **Rejections, 13 cases**: negative,
  fractional and non-numeric day counts; month 0 and month 14; a year before 1230 BCE; a
  fractional year; month 0 in a date; a 31st of a thirty-day month; a sixth epagomenal day;
  day 0 of a month; a malformed and an impossible date string — each a `RangeError` with a
  non-empty reason. A second table proves `tryParseDate`/`isGameDate` return null/false,
  without throwing, for seven junk strings.
- **Year-boundary golden vector**: days 358–366, 730 and 3650 pin `formatDate`,
  `formatDisplayDate`, `daysUntilYearEnd` and the `parseDate` round trip together, so the
  three renderings cannot drift apart.
- **Determinism**: a year of time from day 90 lands on `1229-04-01`; three stepped advances
  equal one long advance byte for byte; `advanceDays` leaves its argument untouched.
- Corrected the `daysUntilYearEnd` comment, which described a "month count".
- New `src/engine/time/contract.test.ts` imports only `@engine/time`: the exported
  surface, the one-table year, the year identity at seven dates inside the year,
  machine/display round trips, junk refused with `RangeError`, and `advanceDays` working
  on a deep-frozen state — so the only way time moves still cannot mutate its input.
- New end-to-end scenario `scenario.test.year-end`: opens on `1230-13-04` (the day before
  the last of the five epagomenal days), crosses into 1229 with two `advanceTime` commands
  and a rest, and has a 400-day jump and a zero-day rest refused with the reducer's own
  reasons; the run ends on day 368, `1229-01-04`.
- Verified in the app: ten "Rest three days" commands from day 0 moved the clock to day 30,
  and the rail and Save screen both read `Year 1230 BCE · month 2 · day 1` — the month
  rolls at thirty days, as the table says, not at thirty-one.
- Verification: `pnpm check` green (29 files / 460 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T03 (seeded RNG streams) held to the test contract

- Audited the RNG module: six named streams with one 32-bit number each inside `state.rng`,
  FNV-1a seeding from the save seed, mulberry32 steps, and a cursor whose only write-back
  is `snapshot()`. Generator, goldens and independence were already right (the journey
  draws its encounter count and its offsets from `encounters` and `travel`; nothing else
  draws), so this pass added the missing evidence.
- `streams.test.ts` grew from 12 to 30 tests. **Seed-hash golden vector**: FNV-1a of `''`,
  `seed`, `name.aegean.ema-a2` and `wanderer-1` pinned, because a hash change silently
  re-rolls every existing save.
- **Rejections, 4 cases**: `nextInt` with an inverted, fractional-low, fractional-high or
  NaN bound throws `RangeError` _without drawing_ — the snapshot is unchanged after the
  refusal.
- **Clamped edges**: `chance` clamps −5 and 7 to false and true; a one-value integer range
  always returns that value; a negative weight counts as zero and is never chosen; a
  one-item list returns its item.
- **Determinism**: one stored stream state reproduces every helper's output, a cursor
  resumed from `snapshot()` continues identically, and drawing twenty times from each
  stream in turn leaves the other five at their seeded values.
- New `src/engine/rng/contract.test.ts` imports only `@engine/rng`: six streams, positive
  32-bit seeding that is distinct per stream, a plain JSON record, replay from a stored
  snapshot, an untouched input, a refused range with nothing drawn, values inside the
  requested range and probability, and a single-stream draw moving exactly one stream.
- New end-to-end scenario `scenario.test.seeded-draws`, built on the crossing fixture: the
  crossing advances `encounters` while `market`, `flavour` and `tests` keep their seeded
  values; one seed replays the run byte for byte, and a second seed draws a different
  encounter outcome (same arrival, different language gain).
- Verified in the app: a fresh run with the seed `preview-seed-a` saved `meta.seed`
  `preview-seed-a` with a `state.rng` identical to `createRngState('preview-seed-a')`;
  spending a day and resting three days advanced no stream, which is the "a stream moves
  only when drawn from" rule in the running build. The seed `preview-seed-b` gives six
  different values.
- Verification: `pnpm check` green (30 files / 488 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T04 (condition and effect DSL) held to the test contract

- Audited the DSL: 13 condition atoms and 18 effect atoms, each one `{ schema, run }` in
  its registry, one `evaluateCondition`, one `applyEffects`, and no `switch` anywhere —
  `reduce` gains nothing from an atom. The approved additions were already shipped
  (`dimension` on `relationship`/`factionStanding` and on the matching effects, plus
  `deed` and `knowledge`), and the slice uses all three in `dlg.cyprus.copper-offer`.
- **Fixed a real gap**: the `languageXp` effect clipped xp at zero without reporting it,
  which contradicted the milestone's "clamping emits `EffectClamped`" line. It now pushes
  `EffectClamped { effect: 'languageXp', requested, applied, reason: 'xp cannot fall below
zero' }` before the gain event, and the existing "never below zero" test asserts it.
- `conditions.test.ts` grew to 69 tests: a `dimension: 'suspicion'` faction case; a
  per-atom rejection table (13 rows — each payload refused with a non-empty message, a
  `false` from evaluation and no throw); a per-atom determinism table; and the node-count
  limit (201 nodes) beside the existing depth limit.
- `effects.test.ts` grew to 73 tests: clamp reporting for `languageXp`, the 101-effect
  list clamp, deed idempotence (one record, one event) and knowledge defaults; a per-atom
  rejection table (18 rows — one `EffectSkipped` reading `invalid payload` and an
  untouched state each); and a per-atom determinism table.
- New `src/engine/dsl/contract.test.ts` imports only `@engine/dsl`: both registries and
  their `{ schema, run }` shape (13 and 18 names), the approved additions reachable from
  the surface, unknown atoms refused, array order preserved, `EffectClamped` fields,
  purity of `runEffects`, determinism, the structural limits and `emptyState`.
- End to end: `dlg.test.arrival` in the test pack gained one gate answer carrying the
  three approved effects, and `scenario.test.dsl-effects` drives it through
  `chooseDialogue`, asserting respect 2, one deed with its place, and one knowledge entry
  with source and reliability. The authored `slice-cyprus-return` scenario now also
  asserts the copper deal: one deed `deed.copper-agreed` witnessed by Kinyras, the
  knowledge fact `kinyras.buys-at-yard-price`, and the merchants' `trust` dimension.
- Verified in the app: a fresh run's Journal shows "The end of a crossing" on day 1 — the
  arrival event's `journal` effect reaching the screen — still paced 1 of 2.
- Verification: `pnpm check` green (31 files / 569 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T05 (content registry and content lint) held to the test contract

- Audited the registry: thirteen entity schemas, one `buildContentIndex` that indexes by
  id and per folder, `createDslContent` as the DSL's read-only view, provenance rules,
  pack cycles, duplicate ids, wrong-kind references, waypoint bounds, effect limits and
  the manifest warning. The acceptance the milestone asks for — a dangling `next` failing
  the test and the CLI with the same message — already had a test
  (`agrees between the CLI and the runtime on a broken pack`, over
  `src/content/__fixtures__/packs/broken`), so the work was the missing schema evidence.
- `schema.test.ts` grew from 7 to 60 tests. A `Record<EntityFolder, …>` of one minimal
  entity per folder — exhaustive by type, so a new folder fails to compile until a sample
  exists — is now checked four ways per folder: the sample is accepted, `{ id }` alone is
  refused with a non-empty reason, an invented key is refused (every schema is strict),
  and parsing twice yields the same value. The existing route cases (segments, waypoint
  day, risk band, unknown field) stay as they were.
- New `src/engine/content/contract.test.ts` imports only `@engine/content` (and the shared
  `@engine/testing` pack): thirteen schemas, a clean build from the test pack, the id map
  beside the per-folder maps, the DSL view's answers including the unknown-good weight of
  1, the issue shape (level, path, message) on a broken pack, a deterministic build and
  the shared fixture.
- New end-to-end scenario `scenario.test.registry`, on the test pack's market: a hold of
  ten fits five grain (weight 2 in the pack) and no copper beside it, the refusal reads
  "Your cargo cannot hold that much (10 of 10 used)", and selling two leaves three.
  Weight, stock and base price all come from the registry entry, not from the command.
- Verified in the app: the market at Ugarit lists the authored goods with their prices,
  stocks and weights (Grain 2, Olive oil 3, Copper 4, Cedar timber 6) — pack data
  reaching the screen through the same registry.
- Verification: `pnpm check` green (32 files / 631 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T06 (commands and domain events) held to the test contract

- The eight commands already behaved, but the vocabulary was split: `commandTypeOf` picked
  a name with a `switch`, `COMMAND_HANDLERS` held the handlers without schemas, and the
  `CommandDefinition` type carried a schema nothing validated against.
- `commands.ts` now owns `COMMAND_SCHEMAS`: one strict Zod object per command, structural
  only, so limits such as "between one and thirty days" stay in the handler that owns the
  player-facing reason. `reduce.ts` builds `COMMAND_REGISTRY: Record<Name, {schema, run}>`
  and `reduce` reads it — parse the intent, then run the handler. No `switch` over command
  names; a malformed intent gets the generic refusal before any handler runs.
- `reduce.test.ts` gained one table over all eight commands: applies and numbers its events
  from the state's own counter, refuses with the exact reason and no events on the same
  state object, runs identically twice, and leaves a deep-frozen state untouched.
- New `src/engine/kernel/contract.test.ts` (8 tests, `@engine/kernel` only): registry and
  schema shape, deep-frozen purity for every command, rejection identity, sequences 1–4
  across two commands, the golden event list for one purchase, determinism, an unregistered
  command, and `newGame` opening the arrival scene.
- `scenario.test.crossing` now asserts the final `eventSequence` equals every event the
  steps emitted, so numbering is proven end to end on the shared fixture.
- Verified in the app: a Market purchase at Ugarit took the purse from 40 to 36 and the
  grain row from 0 carried to 1 — the same `buy` path through the registry.
- Verification: `pnpm check` green (33 files / 675 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T07 (save, load, migrations) held to the test contract

- The module already wrote a v1 envelope and refused bad input with a typed `SaveError`,
  but the migration table was a bare `Record<version, fn>`, the v0 save was an inline
  object, and no save was ever checked in.
- `migrations.ts` is now `MIGRATIONS: Record<version, { from, to, migrate }>` with
  `migrationFrom`; `deserialize` walks the registry, requires each step to write the `to`
  it declares, and refuses a step past this build. A hand-edited inner `meta.saveVersion`
  is normalised to the envelope's format so a loaded state cannot claim a format this
  build does not write.
- Real fixtures in `src/engine/save/__fixtures__/`: `v0-pre-release.json` (flat pre-release
  blob) and its expected `v0-migrated-state.json`, plus `round-trip-v1.json` — the
  `scenario.test.crossing` run serialised at day 93, event sequence 21 — which loads
  deep-equal and serialises back to the same bytes.
- `save.test.ts` grew to 24 tests: a refusal table (null, text, number, array, truncated
  payload, missing/string/fractional/negative version, newer build, a foreign payload
  claiming the version), the registry contract, determinism, and both golden fixtures.
  New `contract.test.ts` imports only `@engine/save` plus public state/kernel/testing
  surfaces: round trip of a played state, the partitioned key list with no `views`, typed
  refusals, the registry and `inspectSave`.
- `scenario.test.crossing` gained a mid-crossing save test: play five steps, save, parse
  the text, load, finish both ways, and compare byte-equal.
- Verified in the app: manual Save at the Cypriot harbour (day index 5, 20 silver), page
  reload, Continue — the run came back at the same place, day and purse; console clean.
- Verification: `pnpm check` green (34 files / 697 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T08 (scenario runner) held to the test contract

- The runner already played a `commands` list through `reduce`, checked `path` assertions
  against the final state and printed a trace, but it had no entry kinds beyond commands,
  no event or per-step assertions, if-chains instead of matcher registries, and a trace
  that did not name the seed.
- `scenario.ts` now takes entries that are either a `Command` (it has a `type`) or an
  action (it has a `kind`). `SCENARIO_ACTIONS` holds the action kinds — `save` writes the
  run through the save envelope, reads it back and continues from the loaded state at a
  fixed `savedAt`. `ASSERTION_MATCHERS` holds `equals`, `contains` and `length`; an
  assertion may target `events` (`types`, or a payload at `events.N.*`) or be scoped to one
  step (`accepted`, `reason`, `eventTypes`, `events`).
- Failures are typed: `ScenarioFailure` carries `path`, `message` and the `step` when one
  was named, and `formatTrace` opens with `scenario <id> (seed "<seed>") — ok|FAILED`.
  An unknown action kind and a step that does not exist are refusals with reasons, not
  throws.
- New fixture scenario `src/engine/scenarios/slice-day-save.json`: three arrival choices,
  two days, a grain purchase, a `save` step and a coastal departure. `pnpm simulate --json`
  records the step, and `tools/simulate.test.ts` lists it with the other four.
- Tests: `scenario.test.ts` 17 → 24 (save step inside a run, unknown action, event
  assertions, a real `EffectClamped` from a new arrival choice whose respect delta exceeds
  the cap, trace naming, byte-identical trace replay). New `testing/contract.test.ts`
  (6 tests) imports only `@engine/testing` + public state/kernel/save surfaces and runs the
  three named scenarios, the save continuation and a typed failure.
- Headless task: `src/ui/**` and `src/store/**` untouched; the app was not re-driven.
- Verification: `pnpm check` green (35 files / 711 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1-T08 closed out against the milestone bullets

- Audited each bullet against the repo: scenario JSON with overrides, commands, state and
  event assertions and per-step assertions (`scenario.slice.day-and-save`); both
  registries; the runner under Vitest; the fixture scenario; `tools/simulate.ts`.
- Gaps fixed. `runScenario` used to throw on an unbuildable opening (a `RangeError` from
  `parseDate`, a ZodError from `createInitialState`) and on a handler that throws. It now
  returns one typed `start`/`start.date` failure with zero steps, and records a throwing
  step as `The runner could not run this step: …`. `scenario.test.ts` 24 → 26 tests.
- `tools/simulate.ts` gained `reportScenario(result, json)`. `--json` is now tested
  (id, ok, failures, steps including `save`), the fixture's step list is asserted (three
  dialogue choices, `advanceTime`, `buy`, `save`, `travel` → `JourneyStarted`), and
  `formatTrace` is asserted to print one line per step. `tools/simulate.test.ts` 7 → 10.
- No golden trace fixture: the milestone asks for a trace on failure and a deterministic
  replay, not a stored trace; it is recorded in the milestone as not applicable.
- Headless: `src/ui/**` and `src/store/**` untouched; the app was not re-driven.
- Verification: `pnpm check` green (35 files / 716 tests, 99 entities 0/0, skills check).

## 2026-11-26 — M1 close-out audit (no new task remains in M1)

- Walked every M1 bullet against the repo instead of the previous summaries: `state` (v1
  Zod schema, readable paths, 2 public-surface contracts), `time` (day counter, one month
  table, year-boundary vector), `rng` (six streams, seed-hash vector), `dsl` (13 condition
  and 18 effect registry entries, clamp events), `content` (13 entity schemas, registry,
  lint), `kernel` (`{ schema, run }` command registry, sequenced events), `save` (envelope,
  `{ from, to, migrate }` registry, v0 and round-trip fixtures), `testing` (runner over
  `SCENARIO_ACTIONS`/`ASSERTION_MATCHERS`, five authored scenarios).
- Evidence on disk: eight `@engine/*` contract tests, three save fixtures, five scenario
  JSON files, `tools/simulate.ts` with `--json`; the M1 demo script (`pnpm test`,
  `content:lint`, `check`) is the gate.
- No M1 task is unticked, so no new M1 work was started. The plan's next step is M4-T01,
  which needs recorded human sessions; `STATUS.md` already records that block.
- Doc accuracy: M1's status line and definition-of-done no longer claim `STATUS.md` sits at
  M2 — it records the M4 playtest gate.
- Verification: `pnpm check` green (35 files / 716 tests, 99 entities 0/0, skills check).

## 2026-11-26 — Maps carry buildings, terrain and borders

- The three sketches gained visible structure, all presentation over knowledge. The
  quarter sketch draws a footprint per activity (size by kind) with its number on the
  building instead of a numbered dot; regional and world sketches draw authored
  `regions[].mapFeatures` as a ridge of peaks, a river line or a dashed border, and a
  `city`/`port` place as a walled mark rather than a dot.
- Schema: optional `regions[].mapFeatures` (`river | mountains | border`, at least two
  schematic 0–100 points). Both slice regions authored with a ridge plus a border; the
  Levant also has a river. Features are unnamed and schematic; the screens say a border is
  the edge of the sketch, not a treaty line.
- Fog rule kept: `deriveWorldMap` lists terrain only for regions with a known
  destination, and `map.test.ts` covers it. New `src/ui/sketch.ts` (`peakPath`,
  `polylinePath`, `cityPath`) with its own tests.
- Verification: `pnpm check` green (36 files / 730 tests, 99 entities 0/0, skills check).

## 2026-11-26 — Reconciliation before Gate A (no code task)

- Compared the approved plan to the tree rather than to STATUS: M0–M3 have zero unchecked
  boxes and everything they name is on disk (fifteen engine modules, two packs, tools,
  save fixtures, five scenarios); M4-T04 is done; M4-T01, M4-T03 and M4-T05 need recorded
  human sessions, with M4-T02 written from them; M5–M8 are gated by Gate A.
- Nothing implementable remained, so no code was invented. The recent map work
  (`regions[].mapFeatures`, `deriveLocalMap.buildings`, regional/world `features`,
  `src/ui/sketch.ts`) is in the tree and covered by the suite.
- STATUS gained a reconciliation section; verification counts corrected to 36 files / 730
  tests; the reduced-motion debt line no longer claims there is no animation.
- Verification: `pnpm check` green (36 files / 730 tests, 99 entities 0/0, skills check).

## 2026-11-26 — A playtester agent (supplementary evidence)

- Added the first canonical agent, `.agents/agents/sotw-playtester/`: it plays the slice in
  the running app as one of the three M4 personas (trader, curious traveller, helper),
  records bugs with severity and reproduction, friction, ideas with pillar/cost, and
  verdicts on the seven §22.1 questions. It is an observer: it writes only under
  `docs/playtests/agent/` and never edits the build it is judging.
- The template lives beside it (`references/report-template.md`); `docs/playtests/README.md`
  defines the human/agent split. Agent sessions are explicitly not human evidence and
  cannot tick M4-T01/T02/T05 — the milestone's rule against ticking from non-human
  evidence is kept.
- Mirrored with `pnpm skills:sync` to `.claude`, `.cline`, `.codex`, `.cursor`, `.github`,
  `.kilo` and `.opencode`; `skills:check` now covers one agent as well as twelve skills.
- Verification: `pnpm check` green (36 files / 730 tests, 99 entities 0/0, skills check).

## 2026-11-26 — First agent playtest session (curious traveller)

- Ran the slice as a first-time curious traveller in the real app (dev server, seed
  `curious-1126`, uncommitted tree on `35d5426`): title → opening → Hannu → Ugarit place,
  Yada and Tiro → crossing known → coastal passage → anchorage, patrol toll, anchorage
  again → Cypriot harbour, Shipti, Ada → Status, Market, Map, Codex, Journal, Save.
  Seven in-game days, ~35 minutes. Report:
  `docs/playtests/agent/2026-11-26-curious-traveller.md`.
- Documented the run path in `docs/playtests/README.md` ("Starting a session"): `pnpm
install`, `pnpm dev`, open `http://127.0.0.1:5173`, Begin → seed → Step ashore, with a
  pre-session `pnpm simulate` smoke check that is explicitly not a session.
- Findings came from the build, not the design: 7 bugs, 8 friction rows, 6 ideas and
  seven §22.1 verdicts (1 strong, 2 promising, 1 weak, 3 not enough evidence). The two
  that matter: Continue a saved run loads the manual slot over the newer autosave
  (reproduced twice), and a pending scene is stranded by sidebar navigation until a day
  is spent. Neither was fixed — this pass produces evidence.
- STATUS gained an agent-playtest section and a known-defect line; nothing ticked. Agent
  evidence cannot tick M4-T01/T02/T05, and M4-T01 still needs recorded human sessions.
- Verification: `pnpm check` green (36 files / 730 tests, 99 entities 0/0, skills check).

## 2026-11-26 — Period units on screen

- Money now reads in shekels of silver and cargo in minas, the units Ugarit actually
  weighed: purse, Status, Save summary, market column and prices, route fares and
  capacity, cargo totals and per-good weight. New `src/ui/units.ts` (`shekels`, `minas`,
  singular/plural) with `units.test.ts`; the state, the engine and the save format are
  untouched, so nothing migrates and no balance moves.
- Dialogue copy that states a price follows the same units: Hannu's harbour tax, Tiro's
  toll note, Shipti's room, the refugee loan and Yada's lesson now say shekels. Prose
  that treats silver as a substance ("Take the silver") is left alone.
- Canon recorded rather than implied: the Ugarit dossier's "Trade and money" gained the
  unit set (shekel ~9–10 g, 50 to the mina, 60 minas to the talent, `documented` for the
  units and `plausible` for the local standard) and says plainly that the slice's cargo
  and price figures are play abstractions. `docs/DATA_MODEL.md` §12 points at
  `src/ui/units.ts` as the only place the numbers are named.
- Verification: `pnpm check` green (37 files / 738 tests, 99 entities 0/0, skills check).

## 2026-11-26 — Beats as pages: one line, one picture, no counter

- Paced prose no longer accumulates or counts itself. A passage shows one beat beside the
  picture that belongs to it (speaker portrait in a scene, the place's hero on arrival,
  nothing where no art exists), with progress as a row of bronze dots instead of "1 of 8".
  Reading the last beat reveals the whole passage at once with a wider picture: a scene
  ends on the place illustration, a destination introduction on its hero, which appears at
  full width only once the text is complete.
- `beatAt` in `src/ui/story.ts` is the clamped, one-based frame the view reads; it is
  table-tested (first, middle, last, past the end, before the start, single beat, empty),
  and `useBeats` now returns the current beat plus the full list. The 0.28s fade respects
  the global reduced-motion rule; the log keeps a compact single-column beat.
- Content rules updated (`docs/CONTENT.md` "Pacing and emphasis"), STATUS's interface
  paragraph and this log follow. No engine, schema or save change.
- Verification: `pnpm check` green (37 files / 745 tests, 99 entities 0/0, skills check).

## 2026-11-26 — Reader verified and repaired at phone, mid and desktop widths

- Drove the running slice at 390, 768 and 1280 and measured each reader state (place
  introduction pacing and complete, scene pacing and complete, journal entry, conversation
  log): one beat, image beside it, bronze dots, no counter, no growth across Continues,
  no horizontal scroll, no overlap, whole art.
- Fixed three defects found that way: the stacked portrait rendered 268×357 and pushed the
  beat below the fold (art is now height-bounded, whole and at its own ratio inside the
  stacked card); the completed-scene image was squeezed into a 3.6:1 banner on a wide
  stage (now `max-height` only, so 480×320 at 1.5:1); and the Journal scrolled 44 px
  sideways because `.list li`'s grid outranked `.log li` and the new size container inside
  it collapsed to zero width (the log is a block again, and its story is not a container).
  A text-only passage no longer leaves an empty picture column, and choices gained a
  44 px minimum tap height.
- The beat card now answers to its container width (`@container (max-width: 26rem)`), so
  a narrow stage beside the sidebar stacks the same way a phone does. Art lost its forced
  4/3 and 3/4 frames and keeps its intrinsic ratio everywhere in the reader.
- `src/ui/reader.test.ts` pins the layout rules; docs/CONTENT.md's pacing note and this
  log follow.
- Verification: `pnpm check` green (38 files / 751 tests, 99 entities 0/0, skills check).
- Reduced motion, measured in Chromium over CDP (`Emulation.setEmulatedMedia`) rather than
  read off the stylesheet: the existing rule only shortened the beat fade to 0.01 ms, which
  still starts at `beat-in`'s `opacity: 0`; the first one or two frames of every passage
  were blank and their visibility depended on the animation finishing. `.story-beat` now
  has `animation: none !important` under the reduced-motion query. Re-measured per frame at
  390/768/1280: first frame opacity 1, `animation-name: none`, no frame below 1; under
  normal motion the same mount fades `beat-in 0.28 s` from 0 to 1 over 17 frames.
- Widest real passage: the content ships an eight-beat opening scene (`slice-opening.json`,
  `/nodes/shore/text`), used instead of the four-beat place introduction. Driven at 390
  with reduced motion: 8 dots on one 89 px row inside a 269 px row, no dots overflow, no
  horizontal scroll, one paragraph per Continue, no text/art overlap, completion with eight
  paragraphs, 44 px and 55 px choices, no dots left. Same numbers at 768 (89 px in a 462 px
  row) and 1280 (89 px in a 686 px row).
- 44 reader audits across the three widths: zero horizontal scroll, zero dot overflow, zero
  overlap, no counter.

## 2026-11-26 — Words shown in their own script, with the reading in parentheses

- Convention (docs/CONTENT.md, _Words in their own script_): a word from a language whose
  writing is attested appears in that script, followed by its reading in parentheses; a
  name invented for the game stays in transliteration; the sign-level source goes in the
  entry's provenance; a reconstruction stays in the codex and never in dialogue.
- Applied to the slice's attested names: `𐀁𐀔𐀀 (e-ma-a₂, read Ermahas)` and `Ἑρμῆς (Hermes)`
  in the names codex, `𒀭𒎏𒋚 (Ninshubur)` for the Sumerian/Akkadian story-name, and
  `𐎜𐎂𐎗𐎚 (ugrt)` as a new beat in the Ugarit codex. Sign strings checked against the
  Unicode Ugaritic and cuneiform charts (RASHA r, TO t; AN + NIN + ŠUBUR) and the
  documented ugrt spelling; the Linear B signs are B038 e, B080 ma, B008 a.
- The prose font now falls through Georgia → `Segoe UI Historic` → Noto Cuneiform/Linear
  B/Ugaritic → serif, so a script word renders rather than turning into boxes (verified in
  the running app: glyph runs 38.6/78.2/52.4 px against a 17.9 px tofu at 390, and
  `𐎜𐎂𐎗𐎚` 63.4 px against 16.3 px at 1280).
- `pnpm content:lint` gained a warning: a script word with no reading in parentheses. It
  caught its own author once (`𐀁𐀔𐀀` in a provenance note), which is the rule working.
- Tests: script-word cases in `tools/content-lint.test.ts` (accepted, warned with the word
  named, deterministic) plus an authored-content assertion; `src/ui/script.test.ts` pins
  the font fallback and its order. 39 files / 758 tests.
- Checked at 390 and 1280 in the running app: names entry (4 paragraphs) and Ugarit entry
  (3) carry every sign with its reading, no entry overflow, no horizontal scroll.

## 2026-11-26 — Proven glyphs and the written name in play

- Rendering proved against a deliberate placeholder instead of inferred from widths: each
  script word was drawn to canvas in the app's computed prose font at 64px beside a
  private-use glyph (U+E000), and checked three ways — word bitmap differs from the
  placeholder, every sign in the word has its own bitmap (Linear B 3/3, cuneiform 3/3,
  Ugaritic 4/4, Greek 5/5 distinct), and the per-sign advances are not one uniform box
  (Linear B 11.4/12/11.1 px, cuneiform 16.8/23/30.1, Ugaritic 16.8/6.7/22/16.8, Greek
  12.1/8.9/9.3/9.4/7.1, against a 16 px placeholder). No sign matched the placeholder.
  The fallback stack needed no shipped font on this machine.
- The name reaches the display (`src/ui/written.ts`): `TabletName` now renders
  `𐀁𐀔𐀀 (e-ma-a₂)` in the new-run masthead and the Status traveller row, and the Ugarit
  heading carries `𐎜𐎂𐎗𐎚 (ugrt)`. Invented names stay transliterated. The reconstruction
  stays a codex gloss; `written.ts` never exposes it.
- Style: `.written` baseline row, script at the text size, reading at `max(0.58em, 0.72rem)`
  in the label face. Measured 390 and 1280: masthead one line (35px/57px tall), script
  16px body / 28.9px and 54.4px in the h1, readings 11.5px and 31.6px; no overflow in the
  heading, the Status row or the place line; document scrollWidth === clientWidth.
- Tests: `src/ui/written.test.ts` pins the drawn forms, their code points, the absence of
  the reconstruction, and that invented names stay transliterated; `src/ui/script.test.ts`
  adds the reading/place styles. 40 files / 764 tests.

## 2026-11-26 — The world before the traveller, and no copy for the developer

- Title screen opens with the state of the world (inherited cities, law, writing,
  temples; bronze, copper from Cyprus, tin from the ends of the earth), then the
  arrival, the powers and the trader. `src/ui/title.ts` holds the five paragraphs.
- Deleted the review note "The slice is one crossing: Ugarit, Cyprus, and home again."
  and rewrote the codex lines that addressed the build ("the slice", "this game",
  "the player", "the dossier", "In play") in Alashiya, Cyprus, Ugarit and names.
- New lint rule `findDeveloperProseIssues` over player-facing keys; provenance and ids
  excluded. `docs/CONTENT.md` states the rule.
- Checked 390 and 1280: 5 paragraphs, no overflow, no banned phrase.
- Verification: pnpm check green, 41 files / 771 tests, content:lint 0/0.

## 2026-11-26 — The crossing, played end to end and repaired

- Played a new run with the real controls at 390 and 1280: title, name, opening scene,
  Ugarit market (bought oil), Tiro (worked the passage), coastal crossing with anchorage
  and harbour-check scenes, Cyprus market (sold oil, bought copper), Kinyras and the
  smithy, the return crossing, home; sold the copper and recorded the merchant-household
  faction plus Tiro and Sibtu obligations. No console error, no overflow.
- Engine: the corridor was one-way (Cyprus → Cyprus); `startJourney` takes a destination
  and `quoteTravel` requires an end of the route. Deeds record place and crossing in the
  right order; journeys resolve place names; route views carry display names.
- Store: Continue takes the newest save by `savedAt`; a pending scene cannot be navigated
  away from. UI: codex/settings/save/market copy rewritten, `.locked` is a block, Cargo
  reads the derived transport label, faction band "unproven".
- Checks: `src/ui/copy.test.ts` and four new content-lint patterns guard the copy; tests
  for reverse travel, route names, newest save and the scene guard. pnpm check green,
  42 files / 778 tests, content:lint 0/0.

## 2026-11-26 — Non-oil holds, cargo-aware scenes and visible regard

- Played seed `wanderer-4` twice with cargo that was not oil jars: grain at 390 px, copper
  and a measure of grain at 1280 px. Both reached the cargo-loss vignette on the first
  night ("the grain has gone into the water", "the copper has gone into the water"), lost
  the named good, took Kinyras' grain offer, and sold the return cargo at Ugarit on day 12.
- Engine: `{cargo}` is rendered from the inventory; `loseCargo` removes the largest stack
  actually held; the copper offer only appears with grain and records its journal on
  acceptance; passing water costs no oil; the squall jar is a water jar.
- Views: routes orient to the end the trader stands on; faction and character reads expose
  every non-zero dimension, shown in Factions, Status and People.
- Guards: content lint rejects cargo-losing scenes that name a good or skip `{cargo}` and
  choices that take a good without a condition; tests cover both and the regard surfacing.
  pnpm check green, 43 files / 798 tests, content:lint 0/0. Nothing committed.

## 2026-11-26 — Cargo fix locked into a scenario; playtesting budget cut

- Added `scenario.slice.cargo-hold`: sails with two copper and one grain, resolves the
  cargo-loss scene, and asserts the copper dropped to one while the grain survived. This
  locks the hard-coded-cargo repair without a browser run; `tools/simulate.test.ts` now
  lists it among the authored scenarios.
- Working note: future verification is headless (unit, content-lint, scenario, build).
  Browser playthroughs are reserved for an explicit request or a specific visual question,
  not for routine validation of engine changes.
- pnpm check green: 43 files / 799 tests, content:lint 0/0. Nothing committed.

## 2026-11-26 — The world behind the text: backdrop, palette, motion

- Added `src/ui/backdrop.tsx`: one fixed backdrop with two cross-fading layers, slow drift
  and a tinted scrim. `backdropFor` picks the speaker's portrait in a scene, then the
  current place's art, then the destination of a journey, then the harbour.
- `theme.css`: replaced the greybox tokens with ochre, terracotta, lapis, olive and gold;
  dark glass sidebar with a wordmark; parchment panels and a richer type hierarchy; hover
  lift on buttons, choices and art cards; gold focus ring; cinematic title over the
  harbour with Begin above the world introduction; compact sticky masthead and scrolling
  nav on phones. Reduced motion stays static.
- Fixed a grid sizing bug found while checking: `margin: 0 auto` on `.stage` collapsed it
  to fit-content, squeezing prose to one word per line. `.stage { width: 100% }` restores
  the reading column.
- Checks: `pnpm build` and `pnpm check` green, 44 files / 804 tests, content:lint 0/0.
  Browser check at 1280 and 390: no horizontal overflow; scene backdrop followed Amnit's
  portrait; no console errors. Nothing committed.

## 2026-11-26 — Visual language and flow held up in two real playthroughs

- Ran the slice at 1280 and 390 from Begin to the return sale: title, creation, both
  harbours, journey scenes and waypoints, both markets, journal, codex, save, reload and
  loading back in. Backdrops tracked place and speaker; art returned 200/304; no console
  errors or horizontal overflow.
- Flow repairs: quoting fares now unlocks the crossing (`ugarit-tiro-passage.json`), the
  empty Roads screen links back to the harbour, routes reverse their legs/waypoints from
  the traveller's end, and the backdrop prefers the crossing to the port left behind.
- Layout repairs: two-step abandon; text-size control inside the new-game form; the phone
  masthead wraps all nav items and uses a grid so long place names do not overlap the
  date; screen changes reset scroll and `overflow-anchor` is off; the market table becomes
  a two-line card per good; scene portraits are blurred behind the card.
- Tests: route reversal and backdrop precedence/reduced-motion contracts. `pnpm check`
  green, 44 files / 806 tests, content:lint 99 entities, 0/0. Nothing committed.

## 2026-11-26 — Reduced motion proven over CDP; Continue made honest

- Drove a headless Chromium via CDP at 1280 and 390, emulating
  `prefers-reduced-motion: reduce` with `Emulation.setEmulatedMedia`. Backdrop drift,
  crossfade (`transition: 0s`) and screen entrance were all suppressed; opacity stayed
  1, choices stayed visible, and a purchase still worked. Restored `no-preference` and
  confirmed drift/crossfade/entrance again.
- Added `hasSavedJourney()`; it deserializes a slot rather than trusting a key. The title
  disables Continue and shows the reason when no readable save exists; tests cover
  missing, corrupt, manual and autosave-only slots. Manual save at 1280 (day 3, Ugarit,
  36 shekels) survived reload → Continue exactly.
- `pnpm check` green, 44 files / 807 tests, content:lint 0/0. Nothing committed.

## 2026-11-26 — Sibtu's promised tomorrow is actually queued

- Reproduced the loop against the authored pack: the story branch reached the “Tomorrow.
  Ask me tomorrow…” node without scheduling `evt.ugarit.refugee-ask`; only the two “Do
  you need anything?” choices scheduled it.
- Moved the one-day schedule onto the shared “Tomorrow, then.” exit, so every route into
  the promise queues the request. Added `scenario.slice.refugee-tomorrow` to the
  authored-content simulations and registered it in `tools/simulate.test.ts`.
- Verified in Chromium: story route → spend a day → day 2 opens “The children are out…”.
  `pnpm check` green, 44 files / 808 tests. Nothing committed.

## 2026-11-27 — What an answer costs is said beside it

- Scene answers now carry a derived cost: silver, goods given up, cargo lost and days
  spent, read from the choice's effects by `choiceCost()` in the narrative module. The
  scene view hands it to the UI and the choice shows `Costs …` under its line, visible
  whether or not the answer is currently available. Gains are not a cost and stay in
  the scene text.
- Tests cover silver/goods/cargo/days together, unknown goods, sums across effects,
  answers that pay or give, free answers, and attachment to the scene view. The test
  pack's lesson now costs 5 shekels so the view is exercised. `pnpm check` green,
  44 files / 814 tests, content:lint 99 entities 0/0. Nothing committed.

## 2026-11-27 — Every spend is priced where it is decided (live pass)

- Drove the running dev build in the thread preview. Priced dialogue answers now show a
  bold bronze line under the answer: the Yada lesson (`Costs 5 shekels`, purse 40 → 35),
  Shipti's room (`Costs 3 shekels`), the checkpoint (`Costs 6`, `Costs 10`, `Costs 4
shekels`), Belet's oil (`Costs 1 olive oil`), Ada's tin (`Costs 1 tin`), Sibtu's loan
  (`Costs 15 shekels`), and the cargo shift (`Costs 1 cargo item`). Unavailable answers
  show the cost and the requirement reason, in that order.
- Fixes this pass: cost line raised to 0.84rem/600 for legibility; market price cells now
  read `4 shekels` instead of a bare `4` (verified a 4-shekel pottery purchase moved the
  purse 22 → 18, and the fare 8 moved it 43 → 35); cargo wording changed from "a load
  from your hold" to `1 cargo item` so it does not claim the whole hold.
- Audited the other spend points: Roads states days and fare on the same line as Take
  passage and refuses with "You cannot pay this fare yet"; day actions name their cost
  (`Spend the day`, `Rest three days`); gated answers state their requirement (seal,
  Akkadian, oil) and the market names affordability/capacity under the good. The route's
  own requirement ("No master will take you without a word in Akkadian…") is shown by
  Roads when unmet; that state was reviewed in code, not driven live.
- The travel cargo scene is a random crossing encounter, so it was reached in the preview
  by loading a save whose pending scene was that node (real engine state through
  Continue), then reading the rendered answers. `pnpm check` green, 44 files / 814 tests,
  content:lint 99 entities 0/0. Nothing committed.

## 2026-11-27 — Protagonist answers that contradicted themselves

- A locked answer's reason was rendered inside the answer button, so the traveller's line
  and the narrator's denial were one utterance: "I have tin. / Costs 1 tin / You have no
  tin, and she does not buy the idea of tin." The reason now sits below the button, in
  its own muted line with a left rule, wired with `aria-describedby`; the button holds
  only what the traveller would say (and its price). Seen at the Ugarit gate and at
  Yada's board.
- Transcript-level contradictions:
  - Asking the price of a room at Shipti's inn charged three shekels before the traveller
    agreed to take it. The charge moved to "Take the room. Costs 3 shekels", with a
    "Not at that price." exit and an unavailable note when short. Verified live: asking
    left the purse at 18; taking it made it 15.
  - "Say nothing and let the master handle it" took six shekels with no explanation. It
    now leads to its own outcome: the master speaks and takes his fee. Verified 20 → 14.
  - The cargo-shift scene said the cargo had already gone into the water, then charged a
    cargo item for going after it or letting it go. It is now hanging over the gunwale,
    held by one lashing, so all three answers mean what they say.
  - "I have no silver for lessons" was offered with a full purse. It now needs the purse
    to be short, with a narrator note when it is not; the free lesson is still reachable
    at two shekels, the paid one at eighteen.
- `pnpm check` green, 44 files / 814 tests, content:lint 99 entities 0/0. Nothing
  committed.

## 2026-11-27 — Scenes that charged nothing for what they announced

- Swept every dialogue, event and journal in the slice for narration that claims a payment,
  handover, possession or state change the effects never apply, and made each one true.
- Harbour gate: the ledger announced a two- or three-shekel tax on oil that no effect took.
  The first answer now costs three shekels (label on the button), and the ledger says the
  three shekels are on the board and counted. Live new game: purse 40 → 37, cost shown on
  the answer, ledger text reads 37.
  - Copper yard: the scene sold twelve ingots and paid in silver. It now sells the grain
    measure for the twenty-four (or thirty-six) shekels the effects pay, and the journal no
    longer records ingots. Deed subject follows the grain.
  - Palace errand: the seal was granted when asking what it was for, while the pouch was
    only taken at the next answer; the errand journal was added by the event even when the
    traveller refused. The seal and the journal now arrive with "Take the pouch."; the
    event carries no effects.
  - Wreckage: "Take the rope." paid four shekels with no cause. The master now buys the
    rope for the four shekels before it goes into the locker.
  - Checkpoint argument: the text claimed the cargo was oil even with an empty hold. It
    now describes the four shekels the answer charges.
  - Sibtu: the refusal claimed cargo the hold may not have ("my own affairs" now); taking
    her bundle is recorded as `carries.sibtu-cloth`; the helped journal no longer claims a
    yard sale that never happens. The gate journal no longer claims a name the silent
    answer never gave. The Cyprus intro no longer says the crossing took two days.
- Added `tools/content-coherence.test.ts` (14 tests) driving each corrected scene through
  `startDialogue`/`resolveChoice` and pinning money, goods, flags, journals and the words
  the scene shows to the state it produces.
- Live preview, real playthroughs: new game gate 40 → 37 with the tax on the answer;
  Yada's paid answer `Costs 5` 37 → 32 and the free answer greyed with its note; coastal
  fare 32 → 24; the checkpoint's "say nothing" `Costs 6` 24 → 18 with the settled text;
  wreckage rope +4 (18 → 22); Shipti's room question free, "Take the room. Costs 3"
  22 → 19; cargo shift rendered "the olive oil is hanging over the gunwale" and lost one
  oil (2 → 1) on the answer marked `Costs 1 cargo item`. The original save was restored
  afterwards (day 7, Cyprus, 18 shekels).
- Left open, needs a design decision: the Tiro passage answers still promise work in place
  of the fare, while `travel` charges the full fare regardless
  (`src/content/packs/slice/dialogues/ugarit-tiro-passage.json`, "I will work the
  passage." / "I will work for the passage instead." / "I will work the passage again if
  you need hands.").
- `pnpm check` green, 45 files / 828 tests; content:lint 99 entities, 0 errors /
  0 warnings. Nothing committed.
- Follow-up: the player met Tiro's booked opening and asked what it meant. Nothing in the
  engine schedules a departure or checks attendance; the text ("either way the boat
  went") asserted one. Chose the content rewrite: the booked scene now says the boat has
  not gone and the price has not changed; "When do we sail?" answers that the boat waits
  on the traveller, not the wind; the work answers no longer promise a free crossing and
  the work node says plainly that the fare is still the fare. Added a coherence test for
  the scene. Verified live through the preview by opening the scene on a real save.
  `pnpm check` green, 45 files / 829 tests; content lint 0/0. Nothing committed.

## 2026-11-27 — Who is speaking, and why the rail is closed

- The sidebar said "A scene is waiting" without a name, while its navigation buttons
  stayed enabled; the store silently held the scene, so a click looked broken and the
  refusal "There is already someone speaking." named nobody. The rail now reads
  "Ada is waiting for an answer. Answer to use the other screens." (speaker resolved from
  the pending dialogue, with a generic form for scenes that have no speaker), and the
  navigation is disabled while a scene is open — the same rule the store already
  enforced, now visible.
- `talkTo` names the open speaker instead of "someone": "Amnit is still speaking. Answer
  the scene first."; a scene with no speaker says "The scene in front of you is not
  finished." Covered in `reduce.test.ts`.
- Live check on the saved run: Ada's scene showed the named note with every nav button
  disabled; answering "Leave her to it." restored the place screen and re-enabled the
  rail (Journey still disabled with no journey). The autosave was restored afterwards
  and the preview reloaded onto Ada's scene.
- `pnpm check` green, 45 files / 830 tests; content lint 99 entities, 0 errors /
  0 warnings. Nothing committed.

## 2026-11-27 — Sibtu's cloth: cargo, sale, and return

- The bundle was only the flag `carries.sibtu-cloth`: no good, no market row, so taking it
  changed nothing the player could see and the yard had nothing to sell. The earlier fix
  had removed the journal's claim of a sale rather than modelling the errand.
- Added `good.sibtu-cloth` ("Sibtu's cloth", textile, 1 mina) to the slice pack and its
  manifest, and an Ugarit market entry at basePrice 8 / stock 0. The market now hides rows
  with no stock and nothing carried, so the cloth appears only once it is in the hold.
- Both "Take the bundle." answers (the ask's `thanks` and the amends path) add the item;
  the amends path also schedules the existing eight-day news event.
- At the current prices the yard pays five shekels for it at every language tier. The new
  Sibtu entries offer the return only when `carries.sibtu-cloth` is set and the cloth is
  no longer in the hold; paying takes five, sets `sibtu.cloth-settled`, adds trust and
  journals `journal.slice.sibtu-cloth-settled`; refusing sets the same flag and costs two
  trust. A settled entry returns to an ordinary `after-cloth` conversation.
- A save that took the bundle under the old flag-only version can recover it: the
  `bundle-missing` entry (flag set, no item, no `sibtu.cloth-taken`) has Sibtu reissue it
  once and sets the new flag. A settled save is excluded.
- Added six content-coherence tests: both acquisition paths, the market entry and sale,
  the return's gating, the payment and journal, the "cannot give it" close, and the
  old-save reissue.
- Live preview at 390 px: took the bundle (20 shekels, hold 1); the yard showed "Sibtu's
  cloth", stock 0, carried 1, Sell; selling paid 20 → 25 and removed the row; speaking to
  Sibtu opened "You sold it, then." and "Give her the five shekels. Costs 5 shekels";
  paying took 25 → 20 and showed the settled text. Restored the original autosave (day 6,
  Cyprus, 18 shekels, pottery, Ada's scene) and reloaded it.
- `pnpm check` green, 45 files / 835 tests; content:lint 101 entities, 0 errors /
  0 warnings; skills check passed. Nothing committed.

## A picture for every beat, and each picture once — 2026-11-27

The task: an appropriate image for each new textual beat, no picture used over and over,
and never the same picture twice on one screen.

- Content model: a dialogue node may carry `art` (`DialogueNodeSchema`); `deriveScene`
  passes it through as `SceneView.art`. Presentation only — no engine rule, no save field,
  no migration.
- Nine new scene illustrations for the cloth thread, one per beat: the tied bundle
  (`cloth-table`), tying the cord (`cloth-tied`), pushing it across the table
  (`cloth-amends`), cutting the cord and folding it back into the chest (`cloth-refused`),
  the bare table and coil of cord (`cloth-missing`), the shuttle set down and the palm held
  out (`cloth-settle`), counting five shekels into the box (`cloth-settled`), back at the
  shuttle with the children watching (`cloth-kept`), and the shut chest and working loom
  (`cloth-after`). Authored on the nodes of `dlg.ugarit.refugee-ask` and
  `dlg.ugarit.sibtu.ask`; 4:3, same style anchors as the rest of the set.
- `art.ugarit.mole` gives the harbour activity card its own picture: it had been repeating
  the harbour hero directly above it on the Place screen.
- One picture appears once: `backdropFor` now takes `avoid` and returns `ArtAsset | null`.
  A scene avoids its own beat art and the speaker's portrait (the portrait was drawn both
  behind the card and inside it); the Place screen avoids the hero it is showing. With no
  distinct place picture left the backdrop is plain rather than borrowing the other coast's
  harbour. `Backdrop` renders without layers in that case.
- A scene no longer borrows the place's hero as beat art or as its finished-passage
  picture: the world behind it already is that place. Beat art is the node's picture, else
  the speaker's portrait; the finished passage shows the node picture, else the portrait
  stays in the scene head.
- Reviewed every file: two takes were regenerated for modern fittings (a wall switch, a
  light switch and lace-up shoes), and `cloth-missing` twice for standing inside the loom
  frame. Remaining notes are in `assets/exploratory/README.md` (a framed panel, plain wall
  plates at the edge, and a chest with metal corner plates).
- Guards: `art.test.ts` resolves every node art and pins each cloth beat to its picture,
  fails on a repeated beat image, and fails if one Place screen repeats a picture across
  hero, activities and cast; `backdrop.test.ts` covers the avoidance and the plain case.
- `pnpm check` green, 45 files / 860 tests; content lint 101 entities, 0 errors /
  0 warnings; skills check passed. All ten files serve 200 from the dev server. Nothing
  committed.

## Units explained, and a codex with shelves — 2026-11-27

The task: explain the period units in the codex with modern reference points, and organise
the codex (and similar reading screens) so the index is navigable.

- Three codex entries on a new `measure` shelf: `codex.shekel` (no coinage, a shekel of
  silver ~9–10 g, fifty to the mina, a jar of oil three shekels), `codex.mina` (a mina ~470
  g, sixty to the talent ~28 kg, and the play weights: ingot 4 minas, jar 3, porter's load
  20, a traveller on foot no more) and `codex.year` (365 days as 12×30 + five days, against
  a modern 28–31-day month and a leap day). Prose in beats; each entry carries provenance
  separating what is attested from the reader's gloss.
- `CodexSchema` gains a required `category` from a closed list (`place`, `people`,
  `language`, `road`, `measure`); `deriveCodex` passes it through. Existing six entries
  shelved: three places, the names entry under peoples, Akkadian under languages, the
  crossing under roads.
- `src/ui/codex.ts` holds the shelf order and labels and a `groupCodex` that hides empty
  shelves and keeps unknown ones under "Other". The index renders shelf headings; the
  codex opens on the first entry of the first shelf, not on content load order.
- The Journal's conversation log is grouped by day (`src/ui/log.ts`), one heading per run
  of consecutive lines from the same date instead of a date beside every line.
- CSS: the sticky index scrolls as one (was per-list), shelf headings added, day heading
  added; stacked layout releases the height cap so every shelf shows at once.
- ADR-0008 records why modern measures are allowed in the codex and forbidden in scenes,
  and that prices are never converted. `CONTENT.md` gains §10 with the entry shape and the
  shelf rule.
- Tests: `codex.test.ts` (5), `log.test.ts` (3), a readModels codex-category case, and two
  schema refusals (no shelf, unknown shelf).
- Seen in the running app at 390 and 1280: five shelves over nine entries, the mina entry's
  kilogram comparison, sticky two-column index, Journal log under its day heading, no
  horizontal overflow. `pnpm check` green, 47 files / 871 tests; content lint 104 entities,
  0 errors / 0 warnings. Nothing committed.

## One purse of silver, no exchange mechanic — 2026-11-27

The question: with a `currency` field on each destination, should money convert on arrival,
or should the game use something more generic?

- Answer: neither. Value is weighed metal and there are no coins, so there is one purse of
  silver and one unit in the traveller's ledger. A per-region purse would need invented
  exchange rates, rounding at borders, and a second balance against cargo capacity, none of
  which serves a pillar; local dearness is already the authored `priceModifier`.
- ADR-0009 records the decision, the rejected alternatives, and what a future copper or
  barley medium of exchange may be (a priced good or local convention, not a purse).
- The destination `currency` field is documented in the schema, `CONTENT.md` and the Ugarit
  dossier as descriptive only: no screen prints it, no rule reads it.
- Market copy gains one sentence: the purse is silver by weight and spends at every
  harbour, only the asking price changes. `codex.shekel` gains a fourth beat on the island's
  copper being cargo rather than a second money.
- Tests: `src/ui/money.test.ts` (every destination still values silver) and a `copy.test.ts`
  case pinning the market basis line and that the interface never reads `currency`.
- `pnpm check` green: 48 files / 873 tests, content lint 104 entities. One full run timed out
  three content-loading tests under parallel load; they passed alone and on the re-run.
- Seen in the running app: the Market screen at Ugarit shows the basis line beside the
  purse. Cyprus itself was not visited (the crossing needs the journey to be played).

## Ada is the smith, and the picture now says so — 2026-11-27

Reported: a woman smithing on Late Bronze Age Cyprus is unusual but plausible, and the
smithy illustration showed a man, contradicting Ada's dialogue and portrait.

- Decided Ada stays the smith (`char.cyprus.ada`, roles smith and workshop owner; her
  daughter sorts charcoal). Rewriting her into a man's daughter would have contradicted the
  dialogue she speaks, her wants, and the dossier. Recorded as a plausible local case in her
  provenance notes, the cast brief and the Cyprus dossier, with an explicit "no man at her
  anvil, in prose or art" so the inconsistency is not reintroduced.
- Regenerated `art.cyprus.smithy` three times; kept the cut with the clay hearth hood, the
  smith working with tongs and hammer, and the daughter sorting charcoal (the earlier cuts
  had a metal stovepipe, a mallet, or a bare-chested man). Files in `public/art/` and
  `assets/exploratory/`; alt text, README review row and generated date updated.
- Content: smithy blurb now "a girl of nine sorts charcoal by size while her mother works
  the bronze"; Ada's opening identifies the girl as her daughter; character provenance note
  extended.
- Gate: three content-loading tests (content-coherence, dialogue-memory, simulate) timed out
  at the 5 s default on several full runs while passing in isolation in 0.3–3 s, so
  `vite.config.ts` now sets `testTimeout: 15_000` with a comment. `pnpm check` green: 48
  files / 873 tests; content lint 104 entities.
- Verified the new image serves from `/art/cyprus-smithy.jpg` at 1248×832 and reviewed the
  file against Ada's portrait. The Cyprus Place screen and Ada's scene were not viewed in
  this pass.

## 2026-11-27 — Interface — A main menu of lands and an illustrated prologue

- Replaced the title's prose panel with a menu: name, Begin/Continue, then the two
  regions as large illustrated cards named from content (`MENU_LANDS`).
- Split the opening into five beats, each with its own picture (`PROLOGUE_BEATS`,
  `prologueBeatAt`); flow is menu → prologue → name and seed, and `prologue` joined the
  screen union.
- Seven exploratory images: `land-levant`, `land-cyprus`, `prologue-gate`, `-bronze`,
  `-arrival`, `-temple`, `-purse`, prompted from Ugarit's acropolis shrines, palace gate,
  Baal stela and Minet el-Beida quay, and Late Cypriot walls, betyls and oxhide ingots.
  Three rounds rejected for classical/medieval architecture, lettering and modern dress.
- Verification: `pnpm check`; menu and prologue opened in the browser at 1280 and 390.
- Notes: the generator's defaults fight period accuracy; guidance for the M18 brief is in
  `assets/exploratory/README.md`.

## 2026-11-27 — Design — Population shape and the ages of the cast

- Added `docs/design/04-demography.md`: a plausible (not measured) population baseline for
  1230 BCE, bent by settlement type, with casting rules and brief ages for the nine.
- Stated the limit plainly: no census, life expectancy at birth is not a death date, and
  no figure may reach game text without a source. No engine or save change.
- Recorded an old-storyteller seed as unclaimed until the protagonist document allows it.
- Verification: `pnpm check`, docs only.

## 2026-11-27 — Art — Regional wares and three dated horizons

- Added ADR-0010 and `docs/ASSETS.md` §2.5–2.6: regional art inventory, a styles-travel
  rule, and horizons A c. 1250–1230 / B c. 1200 / C c. 1175; later horizons are new files.
- Rebuilt four images around legible wares: Levant quay, Cypriot courtyard (White Slip II
  bowl, Base Ring II juglet, Canaanite jar), the balance with a Cypriot bowl beside its
  local copy, and the shrine with one carved stela and one plain.
- The Egyptianising ivory was rejected for the shrine (it returned as a stone icon) and is
  recorded as a future object study; the ivory bed panel at Ugarit is the source note.
- Verification: `pnpm check`; menu and prologue reloaded in the browser.

## 2026-11-27 — World gallery, a wider prologue, and regional ecology in the art

- Menu: added `WORLD_WONDERS`, a gallery of ten places of 1230 BCE beyond the two
  playable shores — Karnak, Giza, Hattusa, Chogha Zanbil, Mycenae, Abu Simbel,
  Dur-Kurigalzu, Enkomi, Anyang, Mohenjo-daro — each with its own picture and a line on
  the place and the people who live there. The copy says plainly that the journey does
  not sail to all of them.
- Prologue: five beats became twelve, widening from the eastern Mediterranean to Egypt,
  Nubia, Hatti, Mycenae, Elam, Mesopotamia, Shang China and the Indus, with one line of
  local climate stress at Ugarit.
- Art: corrected the single-desert register. `docs/design/05-the-world-in-1230.md` records
  each region's landscape, people, season and sources; `docs/ASSETS.md` §2.7 makes
  regional ecology and palette a review rule. Two land cards and ten world views were
  regenerated for green Nile corridors, wooded Cyprus and Anatolia, irrigated Elam and
  Mesopotamia, the Argive plain, riverine Anyang and the grass-grown Indus ruins.
- Also finished the American-English prose pass across content, UI, docs and skills. The
  displayed `favour` dimension label is now "favor"; the stored key and the `harbour`
  activity kind keep their identifiers, and `docs/CONTENT.md` §4 states the rule.
- Checks: `pnpm check` green; see the final count in the run that closed the pass.

## 2026-11-27 — Paint, plaster and colour

- Recorded that finished buildings were plastered and painted: `docs/ASSETS.md` §2.8 and
  `docs/design/05-the-world-in-1230.md` §4 give each region a colour identity and a
  pigment palette, separate elite from ordinary decoration, require weathering, and
  exclude the later Ishtar Gate glazed-brick look.
- Regenerated ten architecture-facing images — both land cards, eight world views, the
  Ugarit harbor and palace gate — with painted reliefs, frescoed plaster, red and mauve
  doorframes, glazed bands, painted doors, dyed awnings and patterned floors. Remaining
  defects are listed per file in `assets/exploratory/README.md`.

## 2026-11-27 — Story-priced goods no longer drift with the market

- Fixed the festival mismatch: Sibtu's cloth is sold at five shekels in the scene and the
  journal, but `sellPrice` computed it from basePrice 8 with the festival multiplier and
  haggling, which could pay six. Market entries now accept `fixedPrice`, honoured by buy
  and sell before any modifier, and the cloth is pinned at five.
- Engine test covers the exact six-versus-five case; the content-coherence test checks
  all five language tiers and the festival state. Rule added to `docs/CONTENT.md` §2.

## 2026-11-27 — Night events and night scenery

- Added a destination `night` band (art, passage, weighted encounters) and `fireNight`:
  one eligible minor event per night after a single day spent, no scene on long skips.
- Added the night screen and store routing, plus Ugarit and Cyprus night events/scenes.
- Added `ugarit-night.jpg` and `cyprus-night.jpg`, with caveats recorded.
- Verification: `pnpm check` green (905 tests, 108 entities); night screen not clicked
  through, images reviewed as files.

## 2026-11-27 — Cargo thumbnails

- Added a required `art` thumbnail to every good and twelve `art.good.*` plates.
- Shown in the market table and Cargo list, with alt text and a shared 44 px treatment.
- Art test covers resolution and uniqueness; caveats recorded in `assets/exploratory`.
- Verification: `pnpm check` green (930 tests, 108 entities); rows not viewed in the app.

## 2026-11-27 — Regional dress and household goods rule

- Added `docs/ASSETS.md` §2.11: dress, hair, ornaments, pottery and furniture by region,
  with slice guardrails and explicit classical/medieval/modern negatives.
- Prompt and review workflow now require the check; shared exploratory notes updated.
- Existing art flagged for an M18 dress-and-object audit; no images regenerated this pass.

## 2026-11-27 — Show both market prices

- Added `sellUnitPrice` to the market view and separate Buy/Sell columns.
- Replaced the confusing "prices are guesses" line with an accurate language note.
- Documented the deliberate 60% spread and the fixed-price exception.
- Verification: `pnpm check` green (931 tests, 108 entities); market not viewed in the app.

## 2026-11-27 — Move the world gallery off the title menu

- Title screen now holds only the name, tagline, Begin/Continue and a link to the world
  gallery; the land and wonder cards moved to their own `world` screen.
- Added `MENU.worldPlaces`; updated the gallery copy and docs. Tests unchanged.
- Verification: `pnpm check` green (931 tests, 108 entities); screens not viewed.

## 2026-11-27 — Remove the prologue's dead-end exit

- Removed "Leave this telling"; it only returned to the title without saving or skipping.
- Verification: `pnpm check`.

## 2026-11-27 — Group the game menu into six entries

- Replaced the fourteen-item sidebar with six groups (Place, Trade, Travel, People,
  Journal, Settings) and a per-group tab row for the secondary screens.
- Trade falls back to Cargo when no market is open; Save is under Settings.
- Verification: `pnpm check` green (931 tests, 108 entities); UI not viewed.

## 2026-11-27 — Require a picture for every paced beat

- Added ordered `beatArt` arrays to dialogue nodes, place intros, nights, journal and codex
  entries; `SceneView`, `JournalEntryView`, `CodexEntryView` and `DestinationView` carry
  them through.
- `Story` now resolves the plate for the current beat, falling back to the passage picture
  for legacy beats; the conversation log uses the dialogue node's plates.
- Illustrated all ten opening beats and both four-beat starting-place intros with distinct
  plates. Added `art.opening.unloading` and `art.opening.oil` (reviewed files, copies in
  `assets/exploratory/`).
- Added `beatArt.test.ts` and the 257-key legacy ledger. New missing beats fail, the ledger
  can only shrink, stale entries fail, and a passage cannot repeat a plate.
- Rejected generated takes with paper, metal pens, readable lettering, wall switches,
  glass lanterns, roof tiles, extra masts and classical temple columns; those are not in
  the catalog. `docs/ASSETS.md` §2.12 and `docs/CONTENT.md` record the rule.
- Verification: `pnpm check` green, 49 files / 940 tests, 108 entities, 0 errors /
  0 warnings. Opening/place art not walked beat by beat in the browser.

## 2026-11-27 — Show gain or loss against what cargo cost

- Added persisted `CargoEntry.costBasis`: total silver paid for the stack. Buy commands
  record the actual haggled total; gifts/starting cargo are zero; legacy saves are null.
- Partial sales and losses release `round(basis × removed / held)`; the market shows the
  total result for all carried units and the average paid, with “cost not recorded” for
  pre-v2 cargo.
- Bumped `SAVE_FORMAT_VERSION` to 2 with a v1→v2 migration and a v2 round-trip fixture; v1
  migration marks inventory cost unknown.
- Added engine tests for buy basis, loss on sale, proportional release, and market views;
  ADR-0011 and the data model record the rule.
- Rejected inferring cost from the current asking price or assigning zero to old saves.
- Verification: `pnpm check` green, 49 files / 946 tests, 108 entities, 0 errors /
  0 warnings. Market column not visually checked.

## 2026-11-27 — Cycle the world's great places behind the title

- Added `TITLE_BACKDROPS`, composed from `WORLD_WONDERS` and `MENU_LANDS`, and a pure
  `titleBackdropAt` wrapper.
- Added `TitleBackdrop`, which advances every nine seconds and lets the existing
  `Backdrop` cross-fade layers. It is mounted only on the title screen; the prologue,
  new-game form and world gallery keep their fixed backdrop.
- Extended the title tests to cover unique, resolvable scenery and wrapped indexes.
- Verification: `pnpm check` green, 49 files / 947 tests, 108 entities, 0 errors /
  0 warnings; checked the rotation and image loads in a clean browser profile.

## 2026-11-27 — Add a credits screen to the title

- Added a `credits` pre-game screen and a **Credits** button on the title menu, with a
  back link to the title.
- Credited game creation to **A.S. Mori** in a dedicated `CREDITS` block; no additional
  roles or names were invented.
- Styled the credit as a quiet gold-ruled panel beside the title, including a phone layout.
- Verification: `pnpm check` green, 49 files / 948 tests, 108 entities, 0 errors /
  0 warnings; inspected the screen at desktop and phone widths.

## 2026-11-27 — Make the maps readable and actionable

- Reworked the local quarter into a large chart with clickable/focusable building marks,
  labelled buildings, curved streets, a compass, and a printed index of places.
- Added `localActionFor`: market → Market, harbour → Roads, other activities → Place page.
  Added transient `activityFocus` so the Place page scrolls to and highlights the chosen
  card; it is cleared on the next screen change and never saved.
- Reworked regional/world charts with deterministic `coastPath` shorelines, sea hatching,
  chart framing, legible labels, and a places-on-this-sketch summary.
- Added tests for action routing, activity focus, coastline and street geometry.
- Verification: `pnpm check` green, 50 files / 955 tests, 108 entities, 0 errors /
  0 warnings; inspected desktop and phone layouts and exercised map links.

## 2026-11-27 — Make destinations, places, and people one hierarchy

- Renamed the code concept from activities to places (`places`, `PlaceSchema`, `PlaceDef`);
  kept `act.*` IDs. Destination now carries `places`; the redundant unmodeled `sites` field
  is gone.
- Added authored place `cast` (validated as a subset of the destination cast, one place per
  character) and `actions` (`trade`, `passage`); an unassigned present person appears under
  "Elsewhere in the port".
- Added the place screen with hero art, description, place people and Speak, and only its
  real actions. The destination is now an index: intro, local sketch, compact place list,
  roads and day actions, with no port-wide people list.
- Added transient `placeId`; scenes return to the place they began in, and market/roads
  show "Back to {place}". Local map marks open their place.
- Added ADR-0012 and updated `DATA_MODEL.md`, `STATUS.md`, content notes, and tests for both
  Ugarit and Cyprus.
- Verification: `pnpm check` green, 51 files / 963 tests, 108 entities, 0 errors /
  0 warnings. Destination, place and map screens not walked in the browser.

## 2026-11-27 — Trim the grouped menu and check its phone layout

- Removed the redundant `NavGroup.home` fallback and shared the screen-availability rule
  between the rail and tab row; the Place group now highlights on both port and place.
- Deleted the unused art-card/activity-focus CSS left by the old activities grid, and
  consolidated the phone rail into one 44 px-tall wrapping row.
- Verified at 390 px (one row) and 320 px (two rows), no horizontal overflow, Place active.
- Verification: `pnpm check` green, 51 files / 963 tests, 108 entities, 0 errors /
  0 warnings.

## 2026-11-27 — Make the group tabs visible on the phone

- The secondary tab row was dark text on the dark backdrop; it existed in the
  accessibility tree but could not be seen. It now sits on a dark glass shelf with cream
  labels and a gold-edged active tab.
- Checked People at 390 px (one row) and 320 px (tabs wrap inside the shelf), with the
  rail above it wrapping to two rows. No horizontal overflow.
- Verification: `pnpm check` green, 51 files / 963 tests, 108 entities, 0 errors /
  0 warnings.

## 2026-11-27 — Image audit against the art rules

- Reviewed all 62 exploratory images in labelled contact sheets, with a full-size check
  for every candidate, against `docs/ASSETS.md` §2.1–2.12, with the first dedicated pass
  over the §2.11 dress, hair, ornament, pottery and furniture rules.
- Replaced or cropped 15 files. The substantive fixes: Anyang now has a straight thatched
  hall and bronze casting rather than curved eaves, bracket sets and lattice windows;
  Abu Simbel has four colossi and a plain winged disk; Mycenae is cropped to the gate so
  the modern-dressed foreground is gone; Enkomi is a town-only view with plain openings
  and no stovepipe, glazing or tall rig; the Levant landing has a square flat-topped gate
  and no battlements, wall lamps, shutters, agave or lateen ship; the Ugarit harbour is a
  quay with no second mast or bench-like ingots; both night scenes lost their wall
  sconces, stovepipe and excess rig; the workshop has a warp-weighted loom, wrapped
  workers and no tiled roof, metal screws or smoking; Ada holds a bronze bowl in a wrapped
  shawl; the wine plate is a Base Ring juglet without the flowerpot cup; the Sibtu-cloth
  whorl is clay; and the settled-cloth frame and the arrival agave are cropped away.
- Rejected replacement takes that introduced tailored broker robes, classical temples,
  lateen rigs or visible flat patches. Kept local patches only where the repair did not
  read worse than the defect; reverted the cloth-after chest patch because it became a
  visible panel.
- Remaining defects are now explicit in `assets/exploratory/README.md`: Karnak obelisk
  narrative panels, Chogha Zanbil over-glazing, Giza field plots, Hattusa and Dur-Kurigalzu
  joinery, Mohenjo-daro's intact walls, the simplified Mycenae gate, Anyang's residual
  bargeboard, tailored guard/broker robes, the Cypriot yard's flat discs, and the cloth
  thread's sewn tunics and chest plates.
- Verification: `pnpm check` green, 51 files / 963 tests, 108 entities, 0 errors /
  0 warnings. Images reviewed as files and against each other; UI screens were not walked.

## 2026-11-27 — Date every art record to its horizon

- Added `ArtHorizon = 'A' | 'B' | 'C'` and a required `horizon` field to `ArtAsset`, then
  dated all 62 current catalog entries as horizon A. The catalog previously left the
  ADR-0010 horizon implicit in the exploratory notes, so no code record could be checked.
- Added an `art.test.ts` case that rejects a missing or invalid horizon and pins the
  current slice to A only. The test is the guard against an undated image entering the
  catalog, and against a B/C asset being added without a deliberate slice change.
- `docs/ASSETS.md` now states the per-record horizon rule; the exploratory README records
  the same 62/62 A result.
- Verification: `pnpm check` green, 51 files / 964 tests, 108 entities, 0 errors /
  0 warnings.

## 2026-11-27 — Name the cast rule's one exception

- The cast brief said all nine want something apart from the protagonist and can be
  understood without the protagonist's mystery. Belet's second want — to know why a name
  will not leave her alone — is the recognition thread, so the blanket rule was false for
  her.
- Rewrote the introduction to say eight follow the independent-want rule and Belet is the
  deliberate exception; added the same note to her brief. Her craft, fear and first want
  still stand on their own, and her authored JSON is unchanged.
- Verification: `pnpm check` green, 51 files / 964 tests, 108 entities, 0 errors /
  0 warnings.

## 2026-11-27 — Hear the slice

- Added 16 CC0 audio assets: ten ambience beds for the title, sea, Ugarit and Cyprus
  places and nights; two original modal cues; four one-shots for trade, passage, the gate
  and the smithy. The beds use BigSoundBank field recordings (water, gulls, market, fire,
  anvil, crickets, frogs); music and effects are original procedural synthesis.
- `src/ui/audio.ts` resolves `audio.*` IDs from `assets/audio/manifest.json` and maps the
  current screen, destination, place and night to an ambience bed. `src/ui/audioPlayer.tsx`
  cross-fades loops, plays accepted command cues, persists a mute preference and waits for
  a gesture when autoplay is blocked. No save or reducer state changed.
- Added `pnpm audio:build`, which downloads/caches the CC0 sources, synthesises the
  original cues, normalises everything, and writes the manifest; added `pnpm audio:check`
  to the gate for files, IDs, loop flags, licences and provenance. ADR-0013 records the
  exploratory-before-M18 decision and its limits.
- Verification: `pnpm check` green, 52 files / 981 tests, 108 entities, 0 errors /
  0 warnings. Served and played the title beds at their catalog volumes; checked mute
  pauses both and unmute resumes. Every bed was loudness-checked offline, not listened
  through in every scene.

## 2026-11-27 — Explain the jargon where it appears

- Added `InfoTip`, a small click/tap disclosure with `aria-expanded`, an `aria-live` note,
  Escape and outside-click dismissal, and focus return. It is used for the market's gain
  and loss cost basis, the Status purse and carrying units, and the Cargo weight line.
- The market explanation stays in the note below the table rather than the `Gain / loss`
  column header, because on phones the header row is hidden; the visible note is shorter and
  the cost-basis detail lives in the popover. The popover is portalled to the body and placed
  from the trigger's measured rectangle, shifting inside the viewport and flipping above the
  trigger when needed.
- Updated the interface-copy assertion to the new cost-basis sentence rather than loosening
  the check.
- Verification: `pnpm check` green, 52 files / 981 tests, 108 entities, 0 errors /
  0 warnings; `pnpm build` green. Walked Market, Status and Cargo at 390 px and 1280 px;
  checked opening, second-click and Escape dismissal, focus return, and popover bounds.

## 2026-11-27 — More pigment in the sketches

- Enriched the map presentation without changing its read model: sea-depth gradient, wave
  hatching, region-tinted land, land hatching, a coast glow, layered ridges, river banks,
  cased crossings, place shadows, a current halo and a fuller compass rose.
- The quarter sketch gained a radial ground wash, grain/hatch texture, a double ring road,
  building shadows, roofs, ridges and door marks, and a current ring. Building fills now
  distinguish market, harbor, palace, temple, quarter, workshop and archive marks.
- Added ridge, river and border-of-knowledge key entries only when those features are drawn.
  Fog, labels and the knowledge views remain the source of what the map claims; no terrain,
  street or place was invented.
- Verification: `pnpm check` green, 52 files / 981 tests, 108 entities, 0 errors /
  0 warnings; `pnpm build` green. Inspected SVG fills, element counts, key wrapping and
  horizontal overflow at 390 px and 1280 px. No screenshots.

## 2026-11-27 — Put faces on the places

- Added place portraits to the quarter map and port choosing lists. The images are the
  existing exploratory place art, shown as 3.5rem square crops with the map number on a
  small badge; the name and description stay as the accessible, meaningful content.
- `LocalMarkView` carries the authored `art` ID so the map list can resolve it through
  `src/ui/art.ts`; the engine does not resolve files. Places without art fall back to an
  initial tile.
- Verification: `pnpm check` green, 52 files / 982 tests, 108 entities, 0 errors /
  0 warnings; `pnpm build` green. Confirmed five thumbnails loaded at 54 × 54 in the map
  and destination lists, with no horizontal overflow at 320, 390 or 1280 px. No screenshots.

## 2026-11-27 — Make the interface fit its chosen shape

- Audited the title, destination, place, map, market and settings at 320, 390 and 1280 px.
- Moved the game sound control into the rail; fixed the title action/note collision with a
  responsive action grid; folded a read destination arrival into a disclosure and put its
  places before the quarter sketch; clamped phone place descriptions to two lines.
- Fitted the 320 px nav to one row, moved the narrow market card's carrying and actions
  onto a second row so its headers cannot collide, and made the desktop quarter sketch
  stick beside its list.
- Verification: `pnpm check` green, 52 files / 982 tests, 108 entities, 0 errors /
  0 warnings; `pnpm build` green. Screenshots at 320/390/1280; measured market cell boxes at
  320/360/390. Desktop full-page capture was clipped by the preview panel; journal and
  codex screens were not rewalked.

## 2026-11-27 — Name the sources in the credits

- Added `CREDITS.attributions` and an **Attributions** section to the credits screen:
  field recordings by Joseph SARDIN / BigSoundBank under CC0, original music and effects
  synthesized for the journey, and generated illustrations with no third-party image.
- Added the BigSoundBank link and moved the credits sound control into the tool row beside
  Text size so the fixed control cannot cover the new copy on phones.
- Extended `title.test.ts` to pin the source, CC0 terms, link and illustration statement,
  and to include attribution copy in the player-facing-language check.
- Verification: `pnpm check` green, 52 files / 983 tests, 108 entities, 0 errors /
  0 warnings; `pnpm build` green. Checked credits at 390/700 px.

## 2026-11-27 — Slice arc and tutorial audit

- Audited both destinations and the crossing for complete arcs and onboarding. No `ArcDef`
  existed; kept the formal arc runtime in M6 and completed Sibtu's cloth thread with paid
  and kept endings, journals and trust consequences.
- Fixed the unreachable palace errand, added the seal delivery to Kinyras, awarded the
  first-crossing journal, deduped journey encounters and added trade confirmation. Added
  four scenarios: `slice-sibtu-paid`, `slice-sibtu-kept`, `slice-palace-errand`,
  `slice-palace-seal`.
- Added the folded First steps panel and moved the session transcript behind a Journal
  disclosure. Recorded Amnit/Belet/faction deferrals in `docs/design/slice-arc-audit.md`.
- Verification: `pnpm check` green, 52 files / 990 tests, 110 entities, 0 errors /
  0 warnings, 16 audio assets; `pnpm build` green (existing chunk warning only). No browser
  walk of the new panel.

## 2026-11-27 — Give the road a body, and make failure a return

- Filled the missing stakes in the slice: one persisted reserve (`player.stamina`, 0–8),
  route-mode exertion and grain provisions, grain spent at departure, reserve restored by
  Rest, and physical road choices that spend reserve.
- Made exhaustion fail backward rather than end the run: `continueJourney` returns the
  traveller to the journey's origin after two days, loses one cargo item, restores 2
  reserve and presents `dlg.travel.exhaustion`, a roadside shrine scene. Save format v3
  migrates v2 runs at full reserve.
- Added the UI readouts (Status Reserve, route reserve/grain, choice stamina cost, First
  steps provisioning copy, Rest note) and covered collapse, migration, effect vocabulary,
  route costs and scenario grain consumption with tests.
- Wrote ADR-0014 and `docs/design/stakes-and-provisioning.md`; updated `docs/DATA_MODEL.md`
  §4 and §6.4.
- Verification: `pnpm check` green (52 files / 995 tests, 111 entities, 16 audio assets, 0
  errors / 0 warnings); `pnpm build` green (existing >500 kB chunk warning); `pnpm
playtest:build` wrote 10 checkpoints. Loaded the real v2 Run A autosave, migrated it,
  finished the return crossing in the browser, and read Reserve 8/8 in Status and the new
  route costs on the Roads screen. Loaded the crossing checkpoint, set reserve to 1, bailed
  in the squall, and confirmed the return scene, two days, cargo loss and reserve 2. Run B
  and the final sanity pass remain.

## 2026-11-27 — Run B, and a floor under an empty purse

- Finished the open-water Run B: 40 shekels, grain and oil bought, two jars sold, copper
  bought at Ugarit, Tiro's crossing learned, 14-shekel open-water passage and 10-shekel
  harbor toll paid, Cyprus reached, Shipti met. Sold the copper for 8 against a 15-shekel
  cost, leaving 14 shekels — one short of the 7-shekel Cyprus grain plus the 8-shekel
  coastal fare.
- That exposed a real hole rather than a dramatic dead end: with no cargo and no wage,
  a broke traveller could not leave and could not recover. Added `work` to the command
  vocabulary: at any place of kind `harbour`, one to seven days of quay labour pays three
  shekels a day and spends one reserve a day; refused inland and when reserve is too low.
  The Place screen offers the one-day button with its wage and cost stated.
- Finished Run B through the fallback: one day's work took the purse to 17, grain to 10,
  coastal passage to 2; a patrol boat's shakedown forced the authored one-day
  work-the-crossing option, and the traveller reached Ugarit on day 10 with 2 shekels.
  Both route reserve and grain were spent. This is a loss, not a game over: the run,
  journal and relationships survive.
- Documented the fallback in ADR-0014, `docs/design/stakes-and-provisioning.md` and the
  command set in `docs/ARCHITECTURE.md`; added focused tests for the wage, the day, the
  reserve and the no-harbor refusal.
- Verification: focused `reduce`/contract tests 89 green; no commit.

## 2026-11-27 — M4 — Afflictions, treatment and road hazards

- Added discrete afflictions as core content (`aff.thirst`, `aff.hunger`, `aff.wound`,
  `aff.fever`, `aff.poison`, `aff.curse`) with treatment tags; added the `affliction`,
  `treatment` and `hasAffliction` DSL atoms; town days, Rest and harbor work now treat.
- Added a derived route hazard (new `hazard` RNG stream, `src/engine/world/hazard.ts`),
  authored outcome table on the Cyprus crossing, and seven rescue/peril/spring scenes.
- Save format v4 (`player.afflictions`, `rng.hazard`) with a pure migration; Status shows
  Conditions and Roads shows risk and factors.
- Decision: ADR-0015. Design note: `docs/design/afflictions-and-road-hazards.md`.
- Verification: `pnpm check` green, 53 files / 1023 tests, content lint 131 entities,
  0 errors / 0 warnings; `pnpm build` green (existing chunk warning). Browser: Roads showed
  the risk line and factors; Status showed injected thirst and fever with day and remedy.
  No natural hazard scene was walked in the browser; the scenario trace and tests cover
  the triggered outcome. Future: collapse/war/famine phases, poison/curse sources,
  explicit endings; no permadeath or condition timers.

## 2026-11-27 — M4 — Three roads

- Added a saved run-wide difficulty choice: Gentle (60 silver, 8 reserve, −8 road risk),
  Wanderer (40, 8, 0) and Perilous (24, 6, +10). Wanderer remains the default balance;
  the opening Cyprus crossing reads 12 / 20 / 30%.
- `meta.difficulty` is part of save v5 with a pure v4→v5 migration. The new-journey screen
  offers the three choices; Status shows the road and Roads shows its factor.
- Decision: ADR-0016. Design note: `docs/design/difficulty.md`. Data model §3/§4.4 updated.
- Verification: `pnpm check` green, 53 files / 1029 tests; build green (existing chunk
  warning). Browser: new-journey choices render and Perilous selects; no screenshot.

## 2026-11-27 — M4 — Daily condition report

- Added a derived day report (`src/engine/views/day.ts`) that compares afflictions before
  and after a calendar move: new is worse, lingering is same, lifted is better, and a day
  with both is mixed. `TimePassed` carries it; nothing new is saved and no condition ticks
  on a timer.
- Added authored `onset`, `daily` and `recovery` prose to all six afflictions. The day note
  shows the report for eight seconds with up to four condition lines, so thirst, hunger,
  wounds, fever, poison and curses keep a narrative presence between scenes.
- Added view tests for all four report trends and a store test for the passing-day wiring.
- Verification: `pnpm check` green, 54 files / 1034 tests; build green (existing chunk
  warning).

## 2026-11-27 — M4 — Tutorial discoverability and Sibtu reference

- Added a **New here? First steps in the port** callout directly under the first
  destination title, linking to the open First steps panel. The panel now renders before
  the arrival story completes, so the anchor exists as soon as the callout is visible.
- Fixed the Sibtu arc's future-work reference in `docs/design/slice-arc-audit.md`: it
  pointed at M6-T10 (recurrence auditor and Amnit port), but the arc port belongs to
  M6-T04/T05.
- Verification: `pnpm check` green, 54 files / 1034 tests; build green (existing chunk
  warning). Browser: callout and panel target present on the first Ugarit visit.

## 2026-11-27 — M4 — Map CSS consolidation

- Removed 39 earlier duplicate top-level map rules from `src/ui/theme.css`, keeping the
  final cascade winner. Folded in base-only properties that would otherwise have been
  lost: frame margin/overflow, sea-line and river fills/caps, street and ring-road fills,
  building transitions and pointer-events, and the route-label font.
- Moved the remaining early map labels, frame SVG sizing, grid lines and tabs into the map
  section. No duplicate map rule blocks remain; the label selectors appear once for their
  type and once in the shared paper-edge halo rule.
- Verification: `pnpm check` green, 54 files / 1034 tests; build green (existing chunk
  warning). Visually checked the local, region and world maps at 1280 px and the world
  map at 760 px; no horizontal overflow and no console errors.

## 2026-11-27 — M4 — Two-path playtest and slice fixes

- Ran a trader route (`wanderer-1`) and a helper route (`helper-2`) from the opening to
  Shipti's letter. Reports: `docs/playtests/agent/2026-11-27-trader.md` and
  `2026-11-27-helper.md`; both are agent sessions, not human evidence.
- Fixed the Cypriot arrival order: landfall now opens the doorway scene, and the destination
  introduction describes the harbor in the present tense. Added three beat plates to the
  doorway node and removed its two stale backlog keys.
- Fixed the thirty-six-shekel counter-offer to record the copper-deal journal,
  `deed.copper-agreed`, merchant trust, the yard-price knowledge and the letter schedule.
  Added `scenario.slice.cyprus-counter` plus `cyprus-counter` and `cyprus-letter` playtest
  checkpoints; `pnpm playtest:build` writes 12 checkpoints.
- The arrival doorway now uses distinct plates for landfall, inn and landing, and the room
  node has its own inn picture, so Shipti's portrait is not repeated as both hero and scene.
- Clamped the ambience fade to `[0, 1]`; a frame timestamp just before the fade start could
  drive `HTMLMediaElement.volume` below zero and throw `IndexSizeError` in the console.
- Gated `evt.cyprus.arrival-news` on the paid journal instead of the take-bundle journal and
  gave it a visible entry, `journal.slice.sibtu-news`.
- Gave the inn room a real night (one day, two reserve, one Shipti trust), corrected its
  “two nights” copy, replaced the market's “paid nothing” with “no purchase cost”, and
  warned in First steps to keep silver back for the sea's tolls. The empty Roads button now
  says “Go down to the harbor” instead of promising a conversation.
- Audio audit with `ffmpeg loudnorm`: all 16 tracks sit around −22 to −26 LUFS with no
  outlier; true peaks −4.5 to −10.5 dBTP. No re-levelling was needed.
- Deferred: prologue length before the first choice, the intentional zero-silver toll trap,
  the repeating Ada night-kiln conversation, and language/faction legibility in one run.
- Verification: `pnpm check` green, 54 files / 1035 tests; `pnpm build` green (existing
  chunk warning); content lint 132 entities, 0 errors / 0 warnings. No commit.

## 2026-11-27 — M4 — Playtest checkpoint usage

- Documented the existing checkpoint jump path: `pnpm playtest:build` replays scenario
  prefixes into `public/playtests/`, and `/playtest.html` loads one into the browser's save
  slot. Added the section to `docs/playtests/README.md` and the tool catalog in
  `docs/TOOLING.md`.
- Verified `pnpm playtest:build -- --list` and the generated index; 12 checkpoints are ready.

## 2026-11-27 — M4 — Sibtu news verified and gradual first steps

- Added `slice-sibtu-news`, which replays the paid cloth path, sails to Cyprus, advances
  eight days and asserts `journal.slice.sibtu-news`; added the `sibtu-news` playtest
  checkpoint (`dest.cyprus`, day 105) and confirmed the journal entry in the browser.
- Replaced the five-lesson **First steps** panel with one contextual hint: destination,
  market, harbor, roads, other place, cargo. It waits for the arrival prose, shows only
  before the first crossing, and disappears once a travel deed exists.
- Verification: `pnpm check` green (54 files / 1035 tests); `pnpm build` green; 13
  checkpoints generated. Browser: destination and market show one hint each.

## 2026-11-27 — M4 — Status cache and slice handoff

- Rewrote `docs/STATUS.md` as a short current M4 cache instead of a 1,299-line
  append-only history; preserved the remaining gaps, evidence, tasks and blockers.
- Reconciled `docs/design/slice-arc-audit.md` with the contextual First step hints and
  added `scenario.slice.sibtu-news` to the regression list.
- Prepared the playable slice, playtest evidence, checkpoint harness and exploratory
  assets for a single M4 handoff commit.
- Verification: `pnpm check` green (54 files / 1035 tests); 13 checkpoints; no commit
  of the generated `public/playtests/` saves.

## 2026-11-27 — M4 — Design-owner playtest pass: interface and dialogue fixes

- Recorded the design owner's quick pass in
  `docs/playtests/human/2026-11-27-design-owner-quick-pass.md` and created provisional
  `docs/playtests/findings.md`. Neither counts toward M4-T01; both label the evidence
  honestly.
- Reading controls: scene and prologue passages keep a page's height, with the Continue
  row at the card's foot and sticky while long beats scroll.
- Market: per-row quantity, a card layout driven by the reading column's width, and
  port-specific goods art. Added seven Cypriot variants for grain, pottery, wool, oil,
  copper, tin and incense, with `market.art` overrides in the destination pack.
- Clarity: sidebar shows reserve and grain; Roads explains grain, reserve and the fare;
  rest copy says what an ordinary port day does; language gains produce an on-screen
  notice; active destination states carry authored notes.
- Navigation and records: Place renamed Port, the game title removed from the rail,
  journal newest-first, fog redrawn as blank ground, and both map scales explain their
  difference when only one region is known.
- Dialogue: Hannu's warehouse line now explains the store and its fee; the crossing's
  work-the-passage answer is always available; Belet's unanswered question replaced;
  Yada's judgment is set up by copying a name; Shipti's shelf opens a scene and promises
  the letter for the next day; Ada's finished tripod gives way to a votive blade; the
  Ugarit night watch and Cypriot night kiln open on a second night; the squall ends with
  a human acknowledgement.
- Added the repeatable-scene rule to `docs/CONTENT.md`, and tests for trade limits,
  port-specific art, destination state notes and journal order.
- Verification: `pnpm check` green (54 files / 1053 tests); `pnpm build` green (existing
  chunk warning); content lint 132 entities, 0 errors / 0 warnings; audio 16/16; skills
  sync passed. Browser check at 720 px and 1100 px: no horizontal overflow in the market,
  card layout at the narrow width, and the Continue row within 4 px across prologue and
  opening-scene beats.

## 2026-11-27 — M4 — Gate A closed; decision to revise

- The design owner declared the playtest done and asked that the supplied evidence be
  accepted. Recorded the shortfall in ADR-0017: Gate A passed on one design-owner notes
  pass plus three agent sessions, not the three recorded persona sessions the milestone
  asked for; the unmet M4-T01 items stay visible.
- Closed M4 with the decision **revise**. Wrote the seven verdicts in
  `docs/playtests/findings.md`: world strong; travel loop, trade and language promising;
  characters, factions and mystery weak.
- Authored `docs/milestones/M4b-slice-revision.md` with the top three blockers — cast wants
  and through-lines, the first twenty minutes, standing and consequence legibility — and
  made a fresh-reader session an acceptance condition rather than a dropped requirement.
- Updated `PLAN.md` for that date: M4 done, M4b in progress; M5–M8 were then blocked by M4b. Rewrote `STATUS.md` for
  the M4b phase.
- No code changes in this step. Verification: documentation only; `git diff --check` clean.

## 2026-11-27 — M4b — cast voice pass

- Wrote `docs/design/cast-threads.md`: the period social grammar (household, obligation,
  patronage, hospitality, shame, craft) and, for each recurring character, a want, a
  pressure and the later scene that answers an earlier one.
- Rewrote the recurring graphs so each scene has a live want and physical business rather
  than neutral answers: Amnit (market and Cyprus yard), Hannu (gate and night watch), Yada,
  Tiro, Belet (temple and mystery), Sibtu, Kinyras (yard and grain offer), Ada (smithy and
  night kiln), Shipti, and the gate arrival.
- Gave the cast stakes the player can see: Amnit's debt and her cousin's household; Hannu's
  empty house and his son at the harbor school; Yada's dead teacher and missing text;
  Tiro's unpaid crew; Belet's sister and the funeral hymn; Sibtu's husband inland; Kinyras's
  father's lost yard; Ada's father selling the yard; Shipti's brother in Ugarit.
- Restored the gate's three-shekel tax and choice order after the prose pass changed the
  arrival flow, and restored Yada's five-shekel lesson gates. Scenarios and the coherence
  test caught both.
- Verification: `pnpm check` green (54 files / 1053 tests; content lint 132 entities 0/0;
  audio 16/16; skills check passed).
- Still open in M4b-T01: the repeatable-scene audit in `docs/design/dialogue-audit.md`.
  Travel vignettes and the prologue narration were not part of this pass.

## 2026-11-28 — M4b-T00/T01/T03 — Character/scene model and the machine around it

- Added Character v2 (wants with scenes, voice, ties, knowledge, appearances), scene
  contracts, choice ids/intents, interaction memory, promises and derived regard bands;
  save format v6 with a v5 migration fixture and ADR-0018.
- Added the gates: `model:check`, `prose:lint` (POV, anachronism, beats, voice, probe-only
  nodes), `price:check`, `content:guard`, `invariant:check`, `docs:check`.
- Added the authoring layer: task brief, ask/entity/flag/impact, workbench, scene preview,
  manuscript, choice coverage, affected, docs sync, new-dialogue, art ledger, task finish.
- Migrated 9 characters, 37 graphs, 274 answers and 13 scenarios; added Ada's tin → blade
  scenario; added standing notices and the Factions sentence.
- Verification: `pnpm check` green (54 files / 1087 tests, content gates 0 errors,
  `prose:lint` 14 warnings), `pnpm build` green (existing chunk warning).
- Follow-up: the fresh-reader session (T02) is external; two probe-only Sibtu follow-ups
  and a few sentence-ceiling warnings remain for the next prose pass.

## 2026-11-28 — M4b-T00b — Prove the gates and clear prose warnings

- Exposed each gate's predicate (`checkModel`, `lintProse`, `checkPrices`,
  `guardProblems`/`fingerprintAll`, `checkInvariants`, `checkDocs`) so the CLI and the
  fixture test run the same code; CLIs still run only when invoked directly.
- Added 18 broken-fixture tests in `tools/gates.test.ts`, each asserting its expected
  error; no fixture lives in a content path. The first-person fixture exposed a
  case-sensitive regex, now fixed.
- Split eleven over-ceiling quoted sentences, trimmed Amnit's opening from 91 to 90 words
  without adding a beat or art plate, and made Sibtu's "Ask nothing more" a `deflect`.
  No ceiling was widened; mechanics guard updated for the intents.
- Verification: `pnpm check` green (55 files / 1105 tests; `model:check` 0/0;
  `prose:lint` 0/0; price/guard/invariants/docs/audio/skills clean); `pnpm build` green.
- Still open: the external T02 fresh-reader session. M5 remains blocked until it is
  recorded; no push, PR or merge was made.

## 2026-11-28 — M4b-T00b — Close the automated playtest gaps and tighten shared code

- Fixed the remaining pre-pass gaps: faction changes now produce an in-scene store notice;
  Tiro and Yada answer help with an acknowledgement beat; Ada records the blade topic the
  scenario already expected. Added tests that assert the feedback text, dialogue node and
  dialogue-presented event rather than only the state delta.
- Added accepted observations to `playtest:review` for intentional below-band regard moves,
  clamped rest at full stamina, declared repeat entries and open promises, so the human
  session receives only open gaps. The all-scenario and trader/curious/helper reviews now
  report 0 open findings.
- Refactored duplicated display-name fallbacks into `src/engine/content/names.ts`, added a
  typed `eventsOfType` helper, shared the review-note render contract, extracted the
  reusable `LanguageRow`, and removed unsafe content-loader casts with a folder type guard.
- Verification: `pnpm check` green (57 files / 1122 tests; 12/12 gates), `pnpm build` green
  (existing chunk warning), and `pnpm playtest:review -- --strict` green across all 14
  scenarios and all three personas. No human or browser session was fabricated.
- Still open: the external T02 fresh-reader session. This entry records a checkpoint after
  the user asked for the work to be committed and pushed.

## 2026-11-28 — M4b playtest revision — Direction, aftermath and the reading surface

- Promises now carry `owedBy` (`player` or `character`) through the save schema, DSL effect,
  event and all views. Save format 7 migrates every v6 promise to `player`, the only
  direction the old data supports; ADR-0019 records the reasoning. Status reads “Owes you”
  or “You owe” from the field, and faction obligations keep a faction label.
- Corrected the continuity failures: Shipti's promise opens on taking the letter, Amnit's
  return greeting is day-neutral and she leaves Cyprus on her own schedule, Hannu no longer
  claims to have waived a fee and recognizes the night walk, Yada's practice is a concrete
  action that cannot raise Ugaritic indefinitely, Ada's blade watch has one use and a result,
  and the Cypriot language carries its lost-name note. The letter follow-up is gated on
  carrying the letter and names the Ugarit gate, second hour, as the next lead.
- Scene endings now have an aftermath: a presentation-only exit card names the speaker,
  their last line and the destination; terminal actions have result nodes; a day spent in a
  scene is held and shown as night when the scene closes. The hunt names what was caught,
  cooked and eaten before the crossing. Guard warnings cover terminal nodes without a
  closing beat and repeated entry openings.
- UI comprehension: Reserve defined on New Game, the rail, Status and the passage screen;
  day controls named by cost; passage cards split into Fare / Days / Cargo / Reserve /
  Grain / Risk with destination-named actions; secret seal choice hidden when absent; the
  cargo answer says “declare your two jars of oil”; feedback toast centered on the reading
  stage; wider reading column and larger beat plates; local building silhouettes and legend;
  fog as crosshatch parchment distinct from known ground and sea; known-market comparison.
- World and art: prologue and world note rewritten for courts, fleets, divine claims and an
  open past; a gods/divination beat added; passage to Cyprus stated at the harbor. Regenerated
  the three wide plates and added five interior/high-view plates. Two generated religious
  interiors were rejected for a Buddha-like figure rather than shipped; the existing temple
  courtyard carries those beats.
- Guards: `model:check` validates promise direction and closing beats; `prose:lint` rejects
  British spellings and stale time anchors; `playtest:review` reports abrupt handoffs and
  repeated openings; UI copy tests pin Reserve, passage terms, fog and local shapes. The
  flag reader now sees entry conditions and event conditions, clearing a false “unread flag”
  and stale terminal declarations.
- Verification: `pnpm check` green (57 files / 1139 tests, 12/12 gates); `pnpm build` green
  with the existing chunk warning; `pnpm playtest:review -- --strict` green for trader,
  curious and helper with 0 open findings; `art:ledger` 0 missing, 0 stale, 243 legacy
  borrowings. Browser pass at 320/768/1280/1920: title, prologue, New Game, opening scene,
  market, local/region/world maps and the Belet exit card. The exit card was not re-checked
  at every width; the map was inspected at 320 and 1280.
- No commit, push, PR or merge was made.

## 2026-11-28 — Visual close-out of the playtest revision

- Harnessed the installed Chrome headless at 320, 768, 1280 and 1920 to inspect the
  current build rather than relying on geometry alone. Every screen reported
  `scrollWidth === innerWidth`; no page-level horizontal overflow at any width.
- Exit card: corrected the closing line to quote the speaker's last speech instead of a
  trailing sentence of narration (Shipti's card had mixed the two). The card now also
  says when a spent day has become night, and its scrolls inside the viewport on short
  screens. Seen at all four widths with the speaker, full line, destination, night note
  and Continue; no clipping or overlap.
- Maps: local silhouettes and shape key, region known ground against the sea, and world
  crosshatch fog against single-hatched known ground all read as distinct at every width.
  The fog's second diagonal was added so it no longer shared the known ground's hatch.
- Passage: at 320 the disabled "Take passage to Ugarit" action sat in the list's second
  column over the Fare/Days/Cargo grid. Narrow passage cards now stack the action under
  the facts. Disabled buttons were given a solid parchment-compatible ink instead of
  `opacity: 0.45`, so the themed disabled Continue and locked passage action stay
  legible. Fare, Days, Cargo, Reserve, Grain, Risk and the destination-named action were
  then checked at all four widths.
- `pnpm check` and `pnpm build` rerun on the cleaned worktree after these edits.

## 2026-11-28 — CI runs the build and the strict playtest pre-pass

- Updated `.github/workflows/check.yml` to exact published action releases
  (`checkout@v7.0.1`, `setup-node@v7.1.0`, `pnpm/action-setup@v6.1.1`) with read-only
  repository permissions,
  grouped cancel-in-progress runs, a 15-minute timeout and manual dispatch.
- CI now installs with the frozen lockfile, runs the 12-gate `pnpm check`, builds the
  production bundle, and runs `playtest:review --strict` for the trader, curious and
  helper personas on pull requests and pushes to `main`.
- Verification: the GitHub release API shows every pinned tag published and non-prerelease;
  actionlint v1.7.12 reports no errors; `pnpm check` 12/12, `pnpm build` green (existing
  chunk warning), and the exact strict persona commands exit 0 and report the selected
  persona, confirming pnpm forwards the arguments after `--`.

## 2026-11-28 — M4b close-out: content factory and living time

- Closed M4b-T02 with an owner attestation in
  `docs/playtests/human/2026-11-28-fresh-reader.md`. It records the build, the acceptance
  points and explicitly says it is not a transcript; no quotes or observations were
  invented. The only browser saves were a scenario checkpoint and a day-0 autosave, so no
  save is presented as evidence.
- Added M4b-T04: `tools/factory.ts` with `new`, `variants`, `audit` and `check`. Recipes
  live in `tools/factory/recipes/`; dry-run is the default, `--write` refuses to
  overwrite, and every generated entity validates through the content registry.
  `new:dialogue` now delegates to the factory. `factory:check` is a gate and rejects
  non-deterministic recipes, duplicate ids and shipped `TODO:`. ADR-0020 records it.
- Added M4b-T05: `AmbientObservation` content and 22 observations (4 day + 4 night for
  each harbour culture, 6 travel), a destination `day` pool and `fireDay` before
  `fireNight`. `deriveAmbient` is pure and deterministic, filters by culture/scope/
  conditions/weight, and avoids the previous day's tag. The UI shows today on Night,
  Port/Place and Journey without a new Continue.
- Authored four daytime storylets and dialogues: Ugarit water line and gate queue; Cyprus
  charcoal and Enkomi news. Existing art only; beat-art debt stayed at 243.
- `ambient:check` is a gate: coverage, deterministic selection and no consecutive repeat
  over 30 days. Prose, beat-art and art tests include ambient copy; `content:guard`
  locked the four new graphs with a reason.
- Fresh-reader attestation and milestone/STATUS/PLAN updates close M4b. M5-T01 is active.
- No commit, push, PR or merge was made.

## 2026-11-28 — Beat-art specificity pass

- Replaced the travel pool's borrowed or missing beat images with 26 scene plates:
  patrol hail/speaker, master paying the fee, toll silver, patrol leaving, work passage,
  cargo lashing/over-side/empty sea, wet rope, passenger, seasick, crew at the bow, words,
  wind gesture, headland light, night watch, fishing hull, child at the stern, water jar,
  two boats, squall, caught jar, bread boy, wreckage and harbor prayer. The reported
  checkpoint beat now shows `art.travel.master-pays`.
- Finished the journal and codex pools without new generation. Each entry and codex page
  has one plate per beat, using existing tablets, seals, balances, ingots, portraits and
  places only where the subject is that beat's subject. Mapping is in
  `assets/exploratory/README.md`.
- Added a pool breakdown to `tools/art-ledger.ts`: debt is now `dialogue 157`; travel,
  journal, codex, place, night and ambient report no debt. Beat-art backlog fell from 243
  to 157, with 0 missing and 0 stale.
- Completed three whole city dialogues: `dlg.cyprus.arrival` (6 beats),
  `dlg.ugarit.faction-request` (5) and `dlg.ugarit.letter` (4). The arrival room uses the
  existing inn interior plus one cropped room detail; the faction and letter scenes use the
  palace hall, gate, seal, purse and harbour plates. No portrait carries a beat.
- Fixed `PacedPassage`: single-beat journal and codex entries completed immediately and
  never rendered their plate because `Story` only shows art while a passage is pacing.
  The finished passage now carries its last authored plate. Also reversed the scene
  finished-passage priority to `finalBeatArt ?? sceneArt`, so a node's last beat shows its
  own plate rather than the node's place plate.
- Verification: `pnpm check` and `pnpm build` green; `beatArt.test.ts` 7/7; content lint
  0 errors and 0 warnings. On the existing `sibtu-news` save, all eight visible journal
  entries and the Alashiya and traveler's-names codex entries showed their plates. Browser
  checks of `dlg.cyprus.arrival`, `dlg.ugarit.faction-request` and `dlg.ugarit.letter`
  showed their specific plates, including the palace seal as the final faction beat; no
  failed image requests or console errors.
- No commit, push, PR or merge was made.

## City dialogue art — Sibtu, refugee and copper (2026-11-29)

- Finished `dlg.ugarit.sibtu.ask` whole: all 26 beats across 14 nodes now carry distinct,
  subject-specific plates. No image was generated. Seventeen new plates are crops of the
  nine approved cloth scenes: loom and heddle details, the stool and jar, the cord and tied
  bundle, the child seated on the floor, the hands pushing the bundle, the bare table and
  cord, the silver and box, the children's feet in the doorway, the shut chest, the empty
  room, the shuttle and wall, the bare warp, and the morning loom.
- Finished `dlg.ugarit.refugee-ask` whole (6 beats), replacing its portrait and market-street
  beats with cloth-room plates, and `dlg.cyprus.copper-offer` whole (5 beats), replacing
  Kinyras's portrait and the arrival harbor with the yard, tally board, purse, ingot stack
  and silver plates.
- Rejected crops that still showed metal chest hinges, metal loom fittings or a child's
  portrait; re-framed each to object, room or feet-only details before wiring.
- `pnpm art:ledger` fell from 157 to 130, with 0 missing and 0 stale; 14 untouched
  dialogues remain. `art.test.ts` and `beatArt.test.ts` pass 194 tests.
- Browser checks on the `sibtu-news` save rendered `sibtu-greet-loom`,
  `sibtu-again-loom`, `sibtu-again-stool`, `cyprus-copper-board`, `prologue-purse`,
  `cyprus-inn-interior` and `cyprus-inn-room-detail` at natural size, with no failed image
  requests or console errors.

## 2026-11-28 — M4b art debt — Belet's temple beats

- Finished `dlg.ugarit.belet.temple` whole: 14 beats, 14 plates, thirteen cropped from the
  approved `ugarit-temple.jpg` and the Ugarit stool reused from Sibtu's room.
- Added the crops and catalogue entries under `public/art/`, `assets/exploratory/` and
  `src/ui/art.ts`; removed the dialogue's 14 ledger keys. Debt 130 → 116, 0 missing,
  0 stale.
- `dlg.cyprus.shipti.inn`, `dlg.ugarit.hannu.gate` and `dlg.ugarit.yada.lesson` stay whole
  and named: net, shelf, gate desk and the archive board have no approved source plate.
- Verification: art and beat-art tests 207 passed; `pnpm check`, `pnpm build`,
  `pnpm art:ledger`.

## 2026-11-28 — M4b art debt — Shipti, Hannu and Yada

- Finished `dlg.cyprus.shipti.inn` (14), `dlg.ugarit.hannu.gate` (12) and
  `dlg.ugarit.yada.lesson` (12) whole: 38 beats, 38 plates wired, 38 ledger keys removed.
  Debt 116 → 78, 0 missing, 0 stale.
- The net, the shelf and the thread were generated with an approved Cypriot inn plate as
  the reference image, then cropped to the object; six drifting takes were discarded
  (sewn cuffs, a buttoned placket, a fleece-covered sitter, a glass pendant lamp,
  book-like leaves, a modern desk). Hannu and Yada needed no generation: `prologue-gate`
  supplies the gate bench, tablet, stylus, bread and seal.
- `assets/exploratory/README.md` records every mapping and rejection; `STATUS.md` updated.
- Verification: `pnpm art:ledger` 78; art and beat-art tests; `pnpm check`; `pnpm build`;
  browser pass over Shipti, Hannu, Yada and Belet’s unverified beats.

## 2026-11-28 — M4b art debt — figure pass on the new plates

- Replaced five generated Cypriot plates that failed on anatomy (`shipti-mend-net`,
  `shipti-net-knot`, `shipti-net-lap`, `shipti-net-idle`, `shipti-thread`) with
  figure-free takes from the same approved reference; alt text rewritten.
- Re-cut `yada-shelves`, `yada-tablet-stack` and `yada-tablet` so the archive's brass
  ewer and flame are outside every frame; recording note updated.
- Verification: `pnpm art:ledger`, `pnpm check`, `pnpm build`; browser walk of the five
  replaced beats.
- Notes: the archive's tablet stacks still read slightly like bound books (M18).

## 2026-11-28 — M4b — the cloth goes to the market, not the yard

- Clarified where Sibtu's cloth is sold: `dlg.ugarit.refugee-ask` (ask text, answer, scene goal), `dlg.ugarit.sibtu.ask` (answer, settle and news lines, obstacle), the two cloth journals and `journal.slice.sibtu-news` now say the market in Ugarit instead of "the yard", which was also the name of the island's copper yard. `sibtu-cloth` provenance note and `dlg.ugarit.arrival`'s work line follow; `dlg.ugarit.yada-archive` says courtyard.
- Regenerated `docs/design/generated/{scenes,prices}.md`; re-locked the two scene contracts in `content/mechanics.lock.json` with a reason.
- Verification: `pnpm check -- --sequential` 14/14; `pnpm art:ledger` 383 beats, debt 78; the handover scene read in the app.

## 2026-11-28 — M4b art debt — Hannu's three writing beats

- `after-burned:1`, `wants:2` and `finished:1` shared near-identical crops of one bench. `hannu-board` keeps the low wide crop for `finished:1`; `hannu-reed` and `hannu-board-down` were generated against `prologue-gate.jpg` as a stylus-alone macro and a closed tablet with the tools laid down and a cord over the edge. Alts rewritten; a wet-slip take that read as wet dough was rejected.
- Verification: `pnpm art:ledger` 383 beats, debt 78; `pnpm check -- --sequential` 14/14; both beats read in the app with the new plates.

## 2026-11-28 — M4b art debt — Hannu's written board

- `finished:1` still read as the same bench-with-tablet as `after-burned:1`, so `hannu-board` was regenerated as a worked board leaning back against the gate jamb with sparse wedge cuts pressed across its face — upright and leaning, unlike the flat closed tablet. Rejected takes: a raised-bezel board that read as a modern framed panel (and the earlier wet-slip board-down).
- Hannu's tally is now nine cropped plates and three generated. Alts for `finished:1` rewritten; the other plates' alts untouched.
- Verification: all three writing beats read in the app with their own files and alts; `pnpm art:ledger` 383 beats, 0 missing, 0 stale, debt 78; `pnpm check -- --sequential` 14/14.

## 2026-11-28 — M4b — names carry a colour, and the emphasis comes back

- The prose now distinguishes what a reader has to keep track of: a place is set in bronze, a person in ink-blue. The lists are derived (`src/ui/terms.ts`): destination and character names from the content index, plus the five neighbouring places the copy already names (Alashiya, Enkomi, Egypt, Thebes, Giza). Matching is case sensitive and whole-word, so "the market" and "the yard" stay body colour, a name inside an authorial bold stays bold, and a possessive reads as its name. `parseRuns` takes an optional terms argument; `Rich` renders `.name-place` / `.name-person`. Settings carries a "Colour names" switch, on by default, stored per device and applied from the first screen.
- Restored the authored bold that the prose passes had thinned: prices, sums and day counts in 35 text fields across 29 files, plus one hand-picked phrase per journal entry (`**the debt**`, `**the count is short**`, `**Ninshubur**`). Choice labels were left plain on purpose: a button already stands out, and the label is part of the mechanics the guard hashes.
- `docs/CONTENT.md` §"Pacing and emphasis" now states the rule: spend the two or three bolds on a price or a deadline, never on a choice label, and tone is presentation, never content.
- Verification: story tests 27 (six new tone cases); `pnpm check -- --sequential` 14/14; `pnpm content:guard` unchanged; browser pass — Ugarit bronze in the destination intro, Sibtu lapis in the journal, the switch turning bronze off and on, codex bolds visible.

## 2026-11-28 — M4b — the bolds are chosen, not counted

- Walked all 43 dialogue files, 10 codex entries, 2 destination intros, 34 events and 18 journals beat by beat and chose 85 phrases by hand: the person to see, the place to go, the object to carry, the debt, the hour, the obligation. Spread over 38 files (31 dialogues, 5 codex entries, the follow-up event, the opening journal); the automatic price/day pass from earlier in the day stays underneath.
- One or two per beat at most, never a phrase twice in a beat, never a choice label. Beats that only set a scene, show a habit or land a joke were left plain on purpose: the ambient observations (22), both night passages, the travel reaction beats (cargo shift, squall, spring, wreckage, quiet night), the charcoal and gate-queue results, the mystery's emotional beats, and the `passing`/`again` lines that repeat a bold already given.
- Trimmed three beats that had grown past the cap (`codex/shekel` had three, two prologue beats had four and five): the prologue now relies on the name tone for places and keeps `**Passage to Cyprus**` and `**a hinge**` as its guidance. Un-bolded the one choice label the earlier price pass had caught (`Pay her two shekels.`) and moved `travel-checkpoint`'s bold off `his fee` so the coherence test still reads the sentence as written.
- `docs/CONTENT.md` now states how to pick the phrase ("Which sentence earns the bold").
- Verification: `pnpm check -- --sequential` 14/14 (content:guard 43 dialogues unchanged, prose:lint clean, 1272 tests); a beat-by-beat audit script reports 403 beats, 134 with a bold, 269 plain, 0 beats over two bolds, 0 repeated phrases, 0 bolded choice labels; `pnpm art:ledger` 383 beats 0 missing 0 stale; browser pass on `dlg.ugarit.hannu.gate` greet ("**the market is up the hill**" now shown in the prose) and the Colour names switch off/on around it.

## 2026-11-28 — the journal and the conversation log become navigable

- The journal was one long column of every entry, each paced behind its own Continue, with the transcript folded into a `<details>` at the bottom. It is now an index beside the entry, the same two-pane reading the codex already uses: newest entry open by default, every other entry one click away, a count, and a filter over titles and text (`filterJournalEntries` in `src/ui/journal.ts`). At a narrow stage the index stacks above the entry, as the codex does.
- The conversation log is a peer view rather than a footnote: its own tab with a live count, a search over speakers and words said (`filterLogLines`), and a day picker built from the days the log actually holds (`logDays`). Each day is a section under its own heading, and the transcript now reads as text rather than one paced beat per line, since it is a record of what was already read.
- Verification: `pnpm check -- --sequential` 14/14 (eleven new tests across `src/ui/journal.test.ts` and `src/ui/log.test.ts`); browser pass — 8 entries indexed, filter "cloth" narrowing to 2 of 8 with the right entry open, the log tab showing 3 lines over 1 day, search "light" narrowing to one line and an honest empty state for a miss, and the narrow layout stacking the index above the entry.

## 2026-11-28 — M4c — the narrative room

- Canon is a field now: `docs/design/canon/README.md` registers what content may assume, every design document declares `status: canon|draft` in front matter (15 canon, 2 drafts, generated/briefs/cards/stories/bench exempt), and `canon:check` fails a missing status or an unregistered canon document.
- Four approved stories (Sibtu's cloth, the palace seal, Ada's tin, the copper trade) plan 12 of the 23 scene contracts; the other 11 are legacy entries in `coverage.json` with a reason each, so a new contract without a story fails. All 23 contracts have conversation cards with node ids and effect kinds verified against the content.
- Clarity audit at zero: two real findings fixed in prose (an inference narrated at Ada's forge, a memory the shrine should not have had) rather than allowlisted; the allowlist is empty and fails if an entry matches nothing. Briefs are budgeted by tool (5.5k characters each, 14k ceiling, packet file for leak checks), five exist, and twelve pages are the benchmark with a re-approval requirement.
- Docs: ADR-0021 (roles are briefs, not models), the M4c milestone, `clarity-rubric.md`, TOOLING/AGENTS/CONTENT/NARRATIVE_SYSTEMS sections, STATUS and PLAN.
- Verification: `pnpm clarity:audit` 0/0/0, `pnpm card:check` 23 cards 0 problems, `pnpm story:check` 0 problems, `pnpm bench:check` 12 pages 0 problems, `pnpm room:brief --check` 5 briefs 0 problems, `pnpm check -- --sequential` 19/19.

## 2026-11-28 — M5 — the world model and the timeline

- Time is derived, not stored (ADR-0022). `eras/`, `calendars/`, `seasons/`, `phases/`, `observances/` and `astronomy/` are authored content; `src/engine/time/timeline.ts` answers `eraAt`, `phaseAt`, `seasonAt`, active observances, astronomy, market multiplier, risk delta and seasonal closure from the day alone, over structural read-only maps so content can call it without an import cycle. `deriveDayContext` composes the date, phase, climate, weather, observances, the one reported sign, the events the traveller has actually learned of, and the modifier summary. Weather is `hash32(seed|day|weather|region)` over authored copy: stable, never a draw.
- Facts are declared in `facts/*`, asserted into `world.facts` with validity windows, and cited by knowledge and rumors (ADR-0023). Asserting a revision closes the earlier window the day before; an undeclared id returns a reason; `contradictions` reports two live values or an exclusive pair instead of picking a winner. `content:lint` now fails a `knowledge` or rumor citation of an undeclared fact — which is how the 21 previously unchecked ids got definitions.
- Propagation is a closed vocabulary with one applier per kind: thirteen kinds, authored order, a `PropagationClamped` event on refusal, `afterDays` deferred into `world.pending` (stripped of its own delay, so a deferred change applies when it fires rather than waiting again). The scheduler fires pending work and due rumors before due events, orders the queue by day, then authored `priority`, then id, and `continueJourney` re-checks a road slot's eligibility instead of playing a scene the world has ruled out.
- Destinations gained `phaseStates` (intro, beat art, places, cast presence, market, routes) selected by `deriveDestination` with the flat fields as fallback; a destination its region phase does not list has no screen. Routes read `seasonality` through the same single `routeProblem` that already explained closures, so `seasonal` stopped being dead, and waypoints carry authored `unavailableNote`. Seasons feed the existing modifier paths, so no new chips and no new tags.
- Save **v8**: `phaseOverrides`, `facts`, `pending`, `marketModifiers`, `rumorDeliveries`. The v7 fixture now proves the migration and a v7-migrated golden; a save that stores a derived era, phase, season or weather fails a test.
- Gates: `pnpm timeline:validate` is the twentieth gate (phase gaps and overlaps, transitions, season tiling, impossible observance days, astronomy visible nowhere) and its broken fixtures live in `tools/gates.test.ts`. `prose:lint` extended to the new copy before it was authored.
- Docs: ADR-0022, ADR-0023, ADR-0007 amended (v2 was the partition, not the format), `docs/design/06-observances.md` added to the canon register, and ARCHITECTURE §3/§8, DATA_MODEL §7/§14, WORLD_MODEL §10, SCALING §5–6, CONTENT §1–2 and TOOLING updated. The M5 milestone is closed with its re-homing notes.
- Verification: `pnpm check` 20/20 (1,423 tests), `pnpm build` green, `pnpm timeline:validate` 0 problems, `content:lint` 205 entities 0 problems, `canon:check` 0 problems (it now parses the canon JSON and checks every fact row carries an id and a taughtBy list; the fact list lives at `docs/design/canon/facts.json`, beside the register).

## 2026-11-28 — M6 opening — one dialect, characters, itineraries, obligations, arcs

- Interface copy is now held to two rules by `src/ui/copyRules.ts` and `src/ui/copy.test.ts`: American spelling in everything a player reads (JSX text, sentences, alt text) and notes that teach a rule or a place instead of disclaiming the drawing. Place and deed kinds render through `src/ui/labels.ts`, because `harbour` and `travelled` stay ids; the map footnote and two map notes that described the sketch were rewritten or removed, `Colour names` and `a day's labour` were fixed, and the alt text lost its `grey`/`traveller`.
- `CharacterDef` gained position, allegiances, fame, household, worldview, appearance brief, itinerary, arcs and `reactionRules` (a closed response vocabulary); `CharacterState` gained fame, position, allegiances and a coarse memory. `narrative/validate.ts` checks home, culture, languages, ties, itinerary references, reaction triggers (moment, event or declared fact), remembered facts and the per-region tier budget. `narrative:check` is the twenty-first gate.
- Save **v9**: `migrateV8ToV9` gives every known character an empty slate and copies slice dialogue flags that name them (`amnit.harbour` → `characterStates[id].flags.harbour`), leaving the player flag alone; `characterFlag` reads the character first. Fixtures regenerated, v7/v0 goldens updated, ADR-0007 amended.
- `narrative/itinerary.ts` answers `whereIs`, `isAt` and `whoIsAt` from authored date ranges and reasons, treats `at-sea`/`on-road` as absent, falls back to home after the last entry, and rejects two entries covering one day. `presentCharacters` reads it when the runtime has not moved the person.
- `narrative/promises.ts` breaks an open promise the day after its due day, emitting `PromiseExpired`; the three time-advancing commands call it.
- Arcs: `ArcDef`/`BeatDef`/`ArcEnding` with reachable resolution and failure, resolved `next`, and no beat continuing after an ending. `narrative/director.ts` advances one beat per owner per day, never interrupts a pending scene, queues a present beat, resolves an absent one through its authored effects, honours windows and cooldowns, orders by priority then id, and marks a dead-end arc stranded (ADR-0024).
- Not done this session and left unticked: T03's band surface and betrayal path, T05's reaction rules and knowledge delivery, and T06–T10.
- Verification: `pnpm check` 21/21 (1,467 tests), `narrative:check` 0 problems, `prose:lint` 0/0, `content:lint` 0 problems.

## 2026-11-28 — M6-T03 and T05 — the band a player reads, and characters who answer

- The Status screen gained **Promises** and **Stories in motion**. A promise prints the
  creditor's band (`warm`, `wary`…) with its due day and outcome; an arc prints its owner's
  band and whether it is moving where the player is not. No raw dimension score reaches the
  screen. People cards and both faction lists now print the band alone, with the numeric
  standing and dimension scores gone. `deriveSelf` carries `promises` and `arcs`, and a view
  test pins both.
- **The betrayal path is real.** Promises can name a due day, and the calendar breaks them
  the next day. A broken promise is a structural moment (`promise-broken`); the creditor's
  authored `reactionRules` answer it, so regard falls only through effects someone wrote.
  Shipti now refuses a traveller who never carried her message, and loses three trust. A
  test walks made → broken → aftermath, checks the band crossing from `warm` to `wary`, the
  `PromiseExpired`/`CharacterReacted` record, her memory of the decision, and that a second
  pass does not charge her twice.
- **Reactions exist** (`narrative/reactions.ts`): trigger matching for moments, events and
  facts; conditions evaluated before firing; effects applied; the rule's fact written into
  the owner's `memory`. The director asks the owner on every beat it resolves
  (`player-arrives` when present, `news-arrives` when not), `applyEvent` asks anyone who
  named that event, and a broken promise asks the creditor. Unknown triggers are rejected by
  `narrative:check`; a response outside the closed vocabulary fails parsing.
- **Off-screen knowledge.** A beat may name a `memory` (declared fact + belief), which lands
  in the owner's memory whether or not the player watched; the beat's authored `knowledge`
  effect is what the player can obtain. Director tests cover both halves.
- **The arc clamp is gone for authored arcs.** `characterArc` now opens a declared arc at
  the declared beat; `openArcs` starts every authored arc at new game. The remaining clamp
  says `arc "…" has no beat "…"` and is tested as a content bug, not a missing start.
- T06–T10 remain open, and so does the `evt.ugarit.yada-archive` lint warning (it needs the
  T08 storylet pools to name it).
- Verification: `pnpm check` 21/21, `pnpm build` green, `narrative:check` 0 problems.

## 2026-11-28 — M6-T06–T10 — lineages, recognition, storylets, memory, the auditor and the merchant's arc

- **Families** are authored entities in `families/` (three in the slice: the Cypriot smithy,
  Amnit's household, Shipti's household). `advanceGenerations` runs at new game and on every
  time advance, marks `family.generation`, applies each inheritance rule once
  (`inherited.*`), writes the rule's memory into the heir, and emits
  `GenerationActivated`/`InheritanceApplied`. A `born` date keeps a descendant out of every
  presence query until their day.
- **Recognition** is a nested rule on the character with a mundane basis (ADR-0025),
  optional `met-before` elapsed years, `via` fact/item for family stories and tokens, and an
  ambiguity note required for `claims-divine`. Local names live in
  `player.identity.localNames`; `localName`, `tell`, `fame`, `characterKnows`,
  `characterBelieves`, `fameAtLeast`, `allegiance` and `knownAs` extend the DSL.
- **Storylets** are events with `kind: "storylet"`, a `pool` and `tags`; a schema
  `superRefine` forbids major status and the five location/time effects. Every destination
  fills arrival, market, harbor, temple and evening; routes fill road. The director draws by
  pool, honours cooldowns, avoids the last two tones, and never repeats when a fresh storylet
  is eligible. `evt.ugarit.yada-archive` is now a temple/archive storylet: the recorded
  warning is closed by the pool, not by a scheduler exception.
- **Memory** is written by dialogue `tell`, by beat and reaction `memory`, by recognition,
  and by `shareEventKnowledge`; `characterBelieves` reads the character's record, so belief
  can diverge from the fact ledger.
- **The auditor** rejects teleports, dead or unborn speakers and impossible ages, and reports
  overused characters, orphaned introductions and stranded arcs.
- **The merchant is an arc.** `arc.amnit.ledger` opens only after the traveller has met her,
  waits for its authored spring window, and branches on `promise.amnit.witness`: `settled`
  or `bad-credit`. A director fix along the way: a presented scene now releases its arc's
  `visibility` when it ends, so a second beat can present on a later day.
- Verification: `pnpm check` 21/21, `pnpm build` green, `content:lint` 0/0 (214 entities),
  `narrative:check` 0 problems, 1,530 tests in 86 files.

## 2026-11-28 — visible-surface pass — the M6 screens, rendered and read

- **The app is rendered in tests.** `src/ui/App.render.test.tsx` renders the real `<App />`
  over the real pack and a seeded save (an open `promise.amnit.witness`, `arc.amnit.ledger`
  at `island-check`, Amnit's memory and a player-known note, `journal.slice.amnit-met`, and
  the smithy's second generation after the hundred-year jump). The save is copied onto
  zustand's initial snapshot, which is the snapshot React's server renderer reads; no
  component is stubbed.
- **Sections asserted by text:** Status prints "Promises", the promise's own wording,
  "Stories in motion", "The winter ledger" and the beat line "The debt falls due in
  spring"; People prints "She thinks you kept your word about the witness."; Journal prints
  "Amnit of the harbor" and its entry text. No empty headers, no `arc.amnit.ledger`,
  `island-check` or journal id, no `undefined`/`NaN`.
- **Storylets through the pool:** Yada's archive is drawn from Ugarit's temple candidates,
  rendered with its prose ("Take the other handle"), then put on cooldown — the pool does
  not draw it again, and the next scene renders. The Cypriot temple storylet is drawn from
  its own pool and rendered ("a shelf of small clay figures").
- **Copy audit found a real defect.** The Place screen printed the raw place kind, so the
  harbor read "harbour" in visible copy. The tag now uses `placeKindLabel(view.kind)`, and a
  test renders the harbor place and requires "The harbor"/"harbor" and no "harbour". The
  rendered scan covers 15 in-game screens plus title and world with no British spelling,
  no disclaiming note, no raw entity id and no `undefined`/`NaN`; `copyRules` now also
  watches armour, rumour and behaviour.
- **The Stories list was printing nothing for the beat.** `SelfArcView.beat` held the beat id
  and the screen never showed it, though the view comment promised "the beat's own title".
  Beats now carry an authored optional `title`, the view exposes `beatTitle` (falling back
  to the arc title), and the Status list prints it.
- Verification: `pnpm check` 21/21, 1,536 tests in 87 files, `content:lint` 0/0,
  `narrative:check` 0 problems, `docs:check` 0 problems. Nothing pushed.

## 2026-11-28 — browser review, milestone audit and the guardrails it produced

- **Browser review (real app, seeded save).** Continued a save with an open witness promise,
  a started ledger arc, a character-memory note and an activated second generation. Checked
  the Status promises/arcs sections, the People note, the Journal entry, the Cypriot
  harbor place and the temple storylet scene at desktop and phone width. They render and
  wrap correctly; no layout defect found. The one visual scare was a mojibake promise
  string caused by injecting the save through `atob` (Latin-1) — re-injecting with
  `TextDecoder` rendered `Amnit’s` correctly, so this was the review harness, not the app.
- **Milestone audit.** M0–M3, M4b, M4c, M5 and M6 have no open boxes. M4 still has four
  unticked evaluation tasks (three priority sessions, one unread-design-docs session,
  price/duration tuning, and a cut decision); they need a human player and are kept
  visible as accepted evidence gaps in the M4 file, not treated as satisfied. Gate A had
  already passed under ADR-0017. M7 and M8 are unwritten future work.
- **Guardrails, so the same gaps fail a gate:**
  - `docs:check` now parses `Closed milestones:` from `STATUS.md` and fails if any listed
    milestone file still has `- [ ]`. A milestone cannot be called closed while its own file
    disagrees. Covered by `tools/docs-check.test.ts` (open box, closed box, missing file).
  - `narrative:check` rejects an arc beat without a `title`, so the Stories list can never
    fall back to printing a beat id (the defect the browser pass found). `arcs.test.ts`
    covers a missing title.
  - `narrative:check` validates `migration.characters`: the people displaced and both
    destinations must exist (`validateDisplacements`, covered in `audit.test.ts`).
  - `App.render.test.tsx` now renders **every** place of both destinations and scans the
    text, so a raw `kind` (the “harbour” tag) fails for any place, not only the harbor.
- **The gate itself was flaky.** `pnpm check` failed about half the time while the whole
  suite passed alone: `beforeAll` loading the pack hit vitest's default 10 s hook timeout
  under four concurrent gates. `vite.config.ts` now sets `hookTimeout` to 60 s. Four
  consecutive `pnpm check` runs passed afterwards.
- Verification: `pnpm check` 21/21 twice in a row, 1,542 tests in 88 files.

## 2026-11-29 — reader model, room review and bounded slice breadth

- Added `docs/design/07-player.md` and wired the reader test into the story template,
  `story:check`, `room-brief`, the clarity rubric, the narrative-room skill and
  `TOOLING.md`. Filled `## Reader` and `## Review` in the four existing stories.
- Reviewed the five existing threads scene by scene in
  `docs/design/drafts/room-review-2026-11-28.md`, with independent critiques of
  `refugee-ask`, `gate-queue`, `ada.smithy` and `kinyras.meeting`. Fixed Yada's pronoun
  and the `seal`, `emmer`, `mole`, `tripod`, `ingot` and `stylus` legibility gaps; recorded
  the structural opens with owners. Re-approved the three changed benchmark pages.
- Added `act.ugarit.archive` and `act.ugarit.high-city`, six scenes and nine journals:
  `the-empty-shelf`, `the-short-hymn`, `the-shelf`, `the-weighing`, `the-net`. Added
  Reader/Review story docs, coverage, cards, briefs and six critiques. No new character,
  faction, route, good, action, promise, art or balance change; no save migration.
- Verification: `pnpm check` 21/21, 1,562 tests in 89 files; `playtest:review` 0
  candidates; `scene:preview` all six; seeded browser check of both places and two scenes
  at desktop and 390 px. Not committed or pushed.

## 2026-11-29 — status reconciliation after the reader and breadth pass

- Corrected the status surfaces: M4 is closed with four accepted evidence gaps under
  ADR-0017; M4b, M5 and M6 are closed; M7 is next and unblocked; M8 is blocked by M7 only.
  Removed the stale "M4 evaluation is open" handoff and updated the PLAN board from its
  M5-in-progress state.
- `docs:check` now permits a closed milestone to keep unticked evidence boxes only when it
  declares `**Accepted evidence gaps:** N` and N matches the boxes. Tests cover the accepted
  case and a mismatched count. The M4 file declares its four; no evidence was ticked or
  upgraded.
- Updated review open-item owners from M4/M5/M6 to M7 where the earlier milestones are
  closed. The accepted review items and their M7 owners are otherwise unchanged. No M7 work
  started.
- Verification: 1,566 tests in 89 files; `pnpm check` 21/21 and `pnpm build` pass. The
  working tree remains uncommitted and unstaged.

## 2026-11-29 — M7-T01 factions, currents and institutional obligations

- Extended `FactionDef` with ideology, goals, resources, hierarchy, territory, members,
  symbols, rituals, phase states, parent/currents, relationships, authored institutional
  obligations and conflicts. Existing minimal faction files remain valid until T09.
- Added registry validation for dangling members, territories, factions and phases;
  parent/current mismatches and cycles; duplicate definition ids; conflicts whose goal the
  target faction does not hold; and duplicate institutional obligation ids.
- Added the `society` module: currents, lineage and conflict queries, plus a separate
  `narrative.obligations` ledger where either side may be a faction or character. Authored
  obligations seed once; open/settle/expire events are deterministic. Conflicts never
  change standing or declare war.
- Save v10 adds the empty obligation ledger for v9 saves. Personal promises are unchanged.
  Updated the save fixtures and the golden opening-state projection.
- ADR-0026 records the separation from personal promises and the no-automatic-war rule.
  No new character, scene, card, story, arc or route was added; no character or arc canon
  was rewritten.
- Verification: 1,577 tests in 90 files; `pnpm check` 21/21; `pnpm build` passes. Not
  pushed and no PR opened.

## 2026-11-29 — M7-T02a/T02b passes, gates and political consequences

- Split M7-T02 into two sessions in the milestone file, the way M4b and M4c were split,
  because the model and the slice content are separate passes.
- Added `narrative.passes`: a right with an issuer, authority, grant day and revocation,
  granted and revoked idempotently with `PassGranted`/`PassRevoked`. It stays apart from
  personal promises and institutional obligations.
- Added authored `gates` inline on places and routes: one DSL condition, one refusal
  sentence, an optional place action and an optional toll fee. A shut gate filters the
  action it closes and reports why; it changes no state. A toll is charged once at
  departure with the fare and reported as `TollPaid`.
- Added condition atoms `hasPass`, `obligationOpen` and `reputationBand`, and effects
  `grantPass`, `revokePass`, `openObligation`, `settleObligation` and `reputation`. Local
  reputation stays a band and never touches faction standing.
- Save v11 adds the pass ledger for v10 saves. Updated the save fixtures and the golden
  opening-state projection; promises and obligations are untouched.
- Authored the slice's access: a palace audience, a market the palace can shut, a harbour
  toll, the Cyprus inn's lodging, and a crossing checkpoint. The palace letter now grants a
  pass (burning it does not); two existing outcomes set Ugarit's local band; one
  conflicting-loyalty event is scheduled by the palace errand, raises suspicion on both
  houses, and settles nothing.
- ADR-0027 records passes, inline gates, the no-resolution rule and the deferral of
  `ObjectDef` to T09. No region, route, character, faction, good or scene was added beyond
  that one effects-only event.
- Review pass: a shut `trade` gate now refuses the command as well as the button — the
  kernel's `buy` and `sell` answer with the gate's own sentence, so a script cannot trade
  where a place menu would not — and the Market screen shows that sentence instead of the
  offers. The place screen gives each shut gate its own note paragraph directly under the
  description, rather than one merged note below the day's ambient card.
- Added rendered assertions for the shut and open palace audience, the market place, the
  crossing checkpoint and the Market screen, plus a kernel refusal test; each was checked by
  removing the code it covers and watching it fail. The palace gate was also walked in the
  running app.
- Verification: 1,616 tests in 92 files; `pnpm check` 21/21; `pnpm build` passes. Committed
  as M7-T02a and M7-T02b; not pushed and no PR opened.

## 2026-11-29 — M7-T03a — Culture, religion, works, and the knowledge ledger

- `CultureSchema` gained names, address forms and labelled notes; new religion, cult and
  work entities with power ids local to one religion, cult subsets, and real work variants.
- Knowledge gained `cultures`, `powers` and `works[{learnedDay, variant, misquoted}]`; four
  conditions and four effects, all knowledge-only and idempotent, with a test that learning
  a power moves nothing but knowledge and its event.
- Name validator in `narrative:check` (reasoned exceptions only); address selection and
  fallback; codex categories `religion` and `work`.
- Save v12 with migration; the real v0 and v7 fixtures regenerated through the chain.
- Verification: 1,684 tests in 98 files; `pnpm check` 21/21; `pnpm build`.

## 2026-11-29 — M7-T03b — The two coasts' pantheons, cults and works

- Completed both cultures; authored `religion.levant.coastal` (6 powers, 3 reachable) and
  `religion.cyprus.harbour` (5 powers, 2 reachable), two cults at existing places, and four
  works with variants.
- Taught five powers, two cultures and both works in five existing scenes; seven codex
  entries and one work entry behind `powerKnown` / `cultureKnown` / `workKnown`.
- `content:guard --update`; `DATA_MODEL.md` §11 rewritten; ADR-0028.
- Verification: content:lint 0/0, narrative:check 0, `pnpm check` 21/21.

## 2026-11-29 — M7-T03c — The traveller's knacks

- `player.knacks` against a closed enum of four, granted only by authored beats; `hasKnack`
  and idempotent `grantKnack` with a reason kept for the view.
- Fare one shekel lower (never below zero, tolls untouched), one haggling step capped at the
  top tier, a customs line, and a reference gate; twenty identical trades grant nothing.
- The Status screen shows "What the road has taught you"; no new screen. ADR-0029.
- Walked in the browser: the address line above Hannu's first beat, the Baal codex entry
  and the powers shelf, and the knacks band on Status; autosave written as v12.
- Verification: `pnpm check` 21/21; `pnpm build`. Committed as M7-T03a, T03b and T03c.

## 2026-11-29 — M7-T03c playtest — the four knacks proved in play, three defects fixed

- Played a fresh save through all four beats by ordinary navigation: the temple hymn
  (customs, day 3), the checkpoint (reference, day 6), the shrine (bargain, day 10) and the
  harbour talk (road-fare, day 31), each granted once with its reason, all four on Status,
  and all four still there after a page reload.
- Defect: the checkpoint had no `knack.customs` line and nothing read `knack.reference`. The
  checkpoint now offers the customs greeting when the knack is held, and the reference and
  El moved to the always-available "let the master handle it" choice, so a fresh save can
  earn them without the palace seal. The address line treats a holder of customs as a guest.
- Defect: the harbour talk could not be reached. The crossing always schedules the
  checkpoint waypoint at priority 25, and journey encounters draw by weight, so the talk
  (priority 10, weight 2 in nineteen) lost every draw. It is now a fixed crossing waypoint,
  once, after the first day; a fresh save met it on its first crossing.
- Defect: the Cyprus inn's lodging gate was a note with nothing behind it (no place action,
  no scene condition). The arrival's room offer now carries the gate's own conditions —
  merchant standing, Shipti's trust, or the reference — and its refusal sentence.
- Also closed the harbour talk's open choice (`kept`), which was a `model:check` warning.
- Verified in play: fares 8 → 7 and 14 → 13 with the tolls still 10 and 4; the market note
  stepping 2% → 5% in both ports; the customs line available at the checkpoint and refused
  with "You cannot follow where this would lead" on a save without it; the inn gate shut
  with its sentence and the room refused, then the same arrival accepting the room on the
  save whose standing and trust are both below the gate and whose only qualifying branch is
  the reference. Revisiting the checkpoint granted nothing new.
- Not observed in play: the haggling cap at the top tier — a fresh save starts at basic with
  25 xp and `deep` needs 400, so the cap stays covered by `knacks.test.ts` alone. The fare
  floor at zero is likewise test-only; the authored fares are 7 and 13.
- Verification: `content:lint` 0/0, `model:check` 0/0, `card:check` 0, `narrative:check` 0,
  `pnpm check` on the final tree. Left uncommitted; nothing pushed.
- The crossing's new fixed stop and the inn's enforced gate moved two authored scenario
  fixtures (the talk's three answers, and the door answer where the room is not kept) and
  the coherence assertions that indexed checkpoint choices by position; those now find
  their answers by id. `pnpm check` 21/21 and `pnpm build` on the final tree.

## 2026-11-29 — M7-T03c playtest — the bargain's top tier and the fare that floors at nothing

- Proved the bargain cap in play on a fresh save taken by ordinary navigation: the market
  read 2% (basic, no knack), 8% after the shrine's bargain plus the market beam (basic plus
  the knack's step plus one struck bargain), 12% after the Cyprus broker's news, and still
  12% after the palace gate fee — the fourth step adds nothing because 12% is the authored
  top tier. Reloaded and resumed: still 12%, with both knacks and all three struck-bargain
  flags in the save.
- Proved the fare floor in the same save: the new "port's errand" mode quoted 1 shekel
  before the harbour talk and 0 shekels after it (authored base 1, floored rather than
  negative), while the checkpoint toll options stayed 10 and the argued 4. Reloaded and
  resumed: errand still 0, coastal 7, open water 13.
- The top tier was unreachable before: Akkadian starts at 25 xp against `deep` at 300, and
  nothing in the slice offers the difference. `knack.bargain` now counts the authored
  counters where a bargain is actually struck — the market beam, the gate queue, the
  broker's news, the harbour argument — and each one it sees teaches one further form,
  capped at the top. Bargains struck without the knack teach nothing, and a traveller with
  no language in common still only reaches basic. The knack's Status text says so.
- The floor had no surface to appear on: both authored fares were 7 and 13. The crossing
  gained a third mode, "The port's errand" — 1 shekel, seven days, four minas, low hazard —
  so the one-shekel edge has a fare it can take to nothing.
- Tests follow the play: `knacks.test.ts` covers the single step, the per-bargain steps, the
  cap with a further bargain adding nothing, the no-knack and no-language cases, and the
  never-below-nothing rule; `content-coherence.test.ts` asserts the authored errand reads
  1 then 0 with the tolls unchanged and the authored tier ladder from basic to deep.
- Verification: content:lint 0/0, model:check 0/0, card:check 0, `pnpm check` 21/21,
  1,690 tests in 98 files, `pnpm build`. Nothing committed, nothing pushed.

## 2026-11-29 — standing counsel: a person to ask when the thread goes quiet

- The slice could dead-end a player who missed a line. The palace gate names a scribe who
  wants a name the palace already knows, the inn keeps rooms for people it can name, and a
  debt sits on the Status screen with nobody to ask about it — each fact authored, none of
  them in anyone's mouth.
- Added `DialogueDef.counsel` (`ask`, `node`, `threads`). The engine offers one option at
  the conversation's opening beats and resolves it by a one-past-the-end index into
  `counsel.node` inside the same graph, so no content file repeats the line, authored
  choice indices stay stable for scenarios and cards, and no mid-scene argument grows a
  help option. Repeatable by construction: no flag, no cost, no cooldown.
- Advice cannot be progress. `model:check` refuses any answer under the counsel node that
  carries money, goods, flags, journal entries, promises, passes, schedules or time;
  `relationship` and `knowledge` are the whole allowance.
- Appropriateness and coverage are gates, not style notes: every authored gate and promise
  must appear in someone's `threads`; a gate's counsel must come from someone cast where
  that gate applies; a promise's counsel must come from the character it belongs to.
  Three broken fixtures were added to `tools/gates.test.ts` so the rules stay enforced.
- Wrote six counsel graphs over five people, in their own voices and with the questions
  gated by `promiseOpen`, palace suspicion, a pass or nothing at all: Tiro on the crossing
  and the checkpoint, Yada on the palace's hearing, Shipti on a name for the rooms and on
  her brother, Amnit on the market clerk and on standing witness, Sibtu on where the cloth
  goes. Each also has a plain "where does a stranger begin" answer for a player lost
  before they have taken anything on.
- Content: `pnpm content:lint` 0/0, `model:check` 0/0, `prose:lint` 0/0, `card:check` 0,
  per-beat plates supplied for every new node. Relocked `content:guard` with a reason.
- Verified in play on the running dev server: at the Ugarit harbour, Tiro's opening beat
  offers "Ask what the crossing wants from a person"; it opens his hub, the fare/grain/
  reserve answer reads in his voice, and the option is there again on the next visit.
  Hannu, who has no counsel, offers only his authored answers.
- `pnpm check` 21/21, 1,696 tests in 98 files, `pnpm build`. Changelog documents in
  `NARRATIVE_SYSTEMS.md` §16, `docs/design/07-player.md` §7 and ADR-0031. Not committed.

## 2026-11-29 — the guest line only: address forms stop captioning every stranger

- The culture address line was printing on every scene with a named speaker, so every
  levantine conversation opened with the same ethnographic sentence ("A stranger is named
  by trade or origin before his own name is asked for") above the beat that was already
  dramatising it. It read as a caption, and it erased the contrast the feature existed for.
- Adopted the smaller option: the stranger form is no longer shown. The scene shows the
  **guest** form only, and only when the traveller is actually received — the speaker's
  regard at trust 2, or `knack.customs`. Nothing new is flagged and nothing is spent; the
  line now means "you are being received" instead of "here is an ethnography".
- The forms themselves moved to the reading that carries them: `knack.customs` now names
  the three greetings in its Status text ("a stranger is named by trade, a guest is fed
  before business, an office is named before the man"), so the lore is still taught and
  still lore, with no numbers.
- The engine is untouched — `addressFor` still resolves stranger, guest, superior, peer and
  household, and `plain` still falls back; only the scene's audience changed.
- Walked in the browser on the running dev server: Ada, not yet received, shows her beat
  with no address line; Kinyras, at trust, shows "A guest is given the seat nearest the fire
  and is not asked to explain himself on the first evening." `pnpm check` 21/21 and
  `pnpm build`. Not committed.

## 2026-11-29 — T03 audit: the religion codex unlocks on a power, and the plan is proved end to end

- Audited T03a/T03b/T03c against the approved plan rather than against the previous
  session's summary. Everything numbered in the plan is present: culture names and address
  forms, labelled notes with observance ids, `PowerSchema`/`ReligionSchema`/`CultSchema`
  with duplicate/subset/place validation, `CulturalWorkSchema` with variants and facts,
  the three knowledge fields with a remembered variant, `cultureKnown`/`powerKnown`/
  `workKnown` and the three idempotent learning effects, `addressFor` with the `plain`
  fallback, the naming validator inside `narrative:check`, save v12 with its migration, two
  cultures, two religions (6 and 5 powers), two cults, four works, and four knacks.
- One gap closed: both religion codex entries were unlocked by `cultureKnown`, not
  `powerKnown` as the plan says. They now unlock on `any` of that religion's reachable
  powers (coast: Baal, El, Yam; island: the great goddess, the sea), so the pantheon page
  appears when a god is actually named to the traveller, not when the customs are taught.
- `DATA_MODEL.md` §11.1 corrected to describe what the scene does after option B: the guest
  form only, and only when received; the stranger form is content, not a caption.
- Proved in play on the dev server with a fresh run (seed `codex-proof`, day 0, empty
  knowledge and no knacks): the harbour talk at the mast taught `power.cyprus.sea` and the
  harbour variant of `work.cyprus.harbour-work-song` and granted `knack.road-fare`; the
  checkpoint scene taught `power.levant.el` and granted `knack.reference`; the shrine above
  the Cypriot harbour taught `culture.cyprus.harbour` and `power.cyprus.great-goddess` and
  granted `knack.bargain`. The autosave afterwards held all three knowledge fields, the
  variant heard, and three knacks with their day and reason; the Journal's Codex shelf
  listed "The water between", "El, the father of years", "The great goddess of the island",
  "The powers of the island" and "The powers of the coast" — the last two unlocked by the
  powers, which is the fix above working.
- Gates: `pnpm check` 21/21, 1,696 tests in 98 files, `pnpm build`, `narrative:check` 0
  problems. Not committed.

## 2026-11-29 — counsel coverage proves the answer, not the declaration

- Review catch: `model:check` counted a gate or promise as covered as soon as its id appeared
  in a speaker's `threads` list. A person could "cover" the palace gate with an advice hub
  that never mentioned the palace, and the gate would still pass.
- `counsel.threads` is now `{ thread, node }[]`. The node is the proof: the check follows the
  advice hub's questions to it, so the thread must have an answer the player can actually
  reach. A thread whose node is missing, unreachable from the hub, the hub itself, a node of
  the ordinary conversation, duplicated, or shared with another thread does not count
  towards coverage — so "no one can be asked about gate.x" still fires.
- Six counsel graphs updated (each thread now cites the answer node it already had);
  `NARRATIVE_SYSTEMS.md` §16 and ADR-0031 record the rule and why the old one was hollow.
- Tests: three new fixtures in `tools/gates.test.ts` — "does not let a declared thread count
  unless the hub reaches its answer", "refuses a thread answered by the conversation itself",
  "accepts a thread whose answer the hub actually reaches". `model:check` reports 0 errors
  on the real pack; 58 tests in the two affected files pass.
- What this does and does not prove: it proves the graph holds an answer the hub reaches,
  so an idle id can no longer buy coverage. It cannot judge whether the prose is on topic —
  a thread pointed at a different hub answer still passes, and only review catches that.
  The honest rule is structural: a thread must have a node, and the node must be the
  conversation's answer or it does not count.

## 2026-11-29 — counsel: the answer node declares its thread

- Second review catch on the same feature: a `counsel.threads` array, even with node ids, is
  still a list maintained beside the graph. Pointing the toll thread at the reachable
  `advice-work` passed, because "a hub answer exists" is not "this person answers this".
- Inverted the source of truth. `counsel` is now only `{ ask, node }`. Each answer node
  carries `resolves: 'gate.x' | 'promise.y'` next to its prose, and `model:check` computes
  coverage by walking the advice hub and reading those declarations. It rejects a
  `resolves` on the hub itself, on a node of the conversation's ordinary opening, and on a
  node the hub cannot reach; it rejects two nodes claiming one thread; it rejects a
  `resolves` naming no authored gate or promise; and a thread no reachable node names is
  still "no one can be asked about …". The six graphs keep the same answers, now declaring
  them at `advice-clerk`, `advice-witness`, `advice-roof` + `advice-brother`,
  `advice-cloth`, `advice-toll` + `advice-checkpoint`, `advice-audience`.
- Mutation-proved against the real pack, each reverted (no residue): deleting the toll's
  `resolves` → `counsel: no one can be asked about gate.ugarit-crossing-toll`; moving it to
  the conversation's `greet` (with a hub route back) → `node "greet" declares
gate.ugarit-crossing-toll but is part of the conversation, not an answer to it` plus the
  coverage error; `resolves: gate.ugarit-nowhere` → `answer node "advice-work" declares
"gate.ugarit-nowhere", which is neither a gate nor a promise in this pack`; a second
  declaration on `advice-work` → `gate.ugarit-crossing-toll is declared by two nodes
(advice-toll, advice-work); one thread, one answer`.
- What is guaranteed: the graph contains an answer that claims the thread, the player can
  reach it, and it is not the scene's own conversation. What is not: whether the prose is
  on topic. A `resolves` pointing at a reachable, on-hub node that talks about something
  else still passes; that stays review's job and neither the ADR nor this log claims more.
- Tests: `tools/gates.test.ts` now exercises all four rejections plus the positive case
  ("counts a thread an answer node declares"); 60 tests across the two affected files.
  `model:check` 0 errors on the real pack.

## 2026-11-29 — M7-T03c — A bargain is a deed, not a flag the engine knows

- Review fix (ADR-0030): the haggling ladder no longer reads a closed list of content flag
  names. `bargainSteps` counts distinct `bargained` deeds in the ledger, and the four slice
  counters record one through the ordinary `deed` effect with their own ids and subjects,
  so a later region adds a counter in content only. `DEED_KINDS` gains `bargained`, the
  Status deeds band knows the word, and the `bargain.beat.*` flags are gone from content
  and `terminals.json`.
- Proved the rule general, not a renamed list: `knacks.test.ts` counts a bargain at an
  invented counter and counts a repeated deed once; `content-coherence.test.ts` pins the
  four authored counters and fails if content authors a `bargain.` flag again.
- Verification: `pnpm check`, `pnpm build`, the two test files named above.

## 2026-11-29 — M7-T03c — A legacy bargain survives the upgrade, and the rule is proved whole

- Reviewed the whole app for the closed-list pattern: engine, UI and tools read no authored
  content flag names to gate progress. The only hard-coded flags left are the engine's own
  records (`road.exhausted`, family inheritance, recognition markers), which it writes and
  reads itself.
- Save v13: `migrateV12ToV13` turns each `bargain.beat.*` flag a v12 run carries into the
  `bargained` deed its counter writes today, then removes the flags. The mapping lives in
  the migration; `bargainSteps` still counts deeds only (ADR-0032).
- New fixture `v12-legacy-bargains.json` (a real v12 save with all four flags and basic
  Akkadian) and `migration-v13.test.ts`: it loads at the top tier, keeps the four deeds,
  drops the flags, and round-trips as v13 with no second migration. The v12/v13 fixtures and
  the migration registry were updated with the bump.
- Walked the market bargain in the running dev build and read Status: "bargained · Amnit"
  is on the deeds band. The same build loaded the legacy v12 save and showed all four
  bargained deeds (the tier itself is proven by `migration-v13.test.ts`).
- `pnpm check` 21/21, `pnpm build`, `docs:check` 0 problems. Nothing committed.

## 2026-11-29 — M7-T03c — Pre-release saves: the legacy bargain shim is withdrawn

- Correction to the two entries above: the game is unreleased, so no compatibility is kept
  for save data that only ever existed in a development branch. The v12 → v13 migration and
  its fixture are removed, `SAVE_FORMAT_VERSION` stays **12**, no source-resident save
  carries the old flags, and `bargainSteps` still counts `bargained` deeds only.
- The repo-wide guard now forbids `bargain.beat` anywhere in engine, UI or tooling, with no
  migration exception; the policy (replace, do not migrate, while unreleased) is in
  `SCALING.md` §6.
- `pnpm check`, `pnpm build` and `docs:check` on the final tree.

## 2026-11-29 — M7-T03 closed on the record; M7b planned; M7-T04 languages

- T03's review work is committed and pushed (one commit on top of the three T03 task
  commits): the deed-ledger bargain counter, the withdrawn legacy shim, ADR-0030–0032 and
  the doc corrections. `main` is level with `origin/main`.
- New milestone **M7b — The protagonist's own account** (`docs/milestones/M7b-protagonist-nature.md`)
  schedules spec §5.7: one authored stance (embraced, rejected, investigating, undecided),
  no meter, no answer. ADR-0033 records the rule; the milestone is planned only.
- M7-T04: `LanguageDef` gains related languages with a symmetric intelligibility matrix,
  per-language thresholds and a capped exposure band; comprehension is derived at read time
  (ADR-0034) and feeds `languageAtLeast`, haggling, `textByLanguage` and the Languages
  screen. Akkadian reads Ugaritic at Basic through a 0.35 edge; Cypriot has no relation and
  no readable script.
- Two interpreters from the existing cast: Yada at the gate (2 shekels, Akkadian↔Ugaritic)
  and Kinyras in the copper yard (3 shekels, Akkadian↔Cypriot). Both mediated scenes are
  authored; each softens what the other party said. Learning paths: exposure (engine, 2 XP a
  day to a cap), tutor (Yada's lesson), documents (the gate tablet, gated on tier), ritual
  (temple scenes) and work (harbour days accrue exposure).
- Save format **v13**: `player.languageExposure` only, because the allowance must survive a
  reload. The v12 → v13 migration is a one-line empty default; the older fixture chain still
  loads through the registry, so the pre-release "replace, do not migrate" rule (ADR-0032)
  applies to shapes, not to a field every older save needs.
- `pnpm check` 21/21, `pnpm build`, `docs:check` 0 problems, 1,721 tests in 99 files.
- Follow-up: regions now declare `tradeLanguage`, validated to exist, to be one of the
  region's languages and to be marked `trade`; the two slice regions name Akkadian.
  `narrative:check` validates interpreter pairs (two real, different languages). New tests:
  trade-language refusals, interpreter pair refusals, related-language market pricing, and
  no stacking of two intelligibility edges.
- Save evidence: with the 12→13 registry entry removed, the checked-in fixture chain fails
  on the real load with `No migration from save version 12.` (save.test.ts:407). The step is
  kept and the exact failure is recorded in ADR-0034 and `SCALING.md` §6; the current-format
  fixtures are v13 with `languageExposure: {}`. 1,728 tests in 99 files. The Languages read
  model now also lists a language followed only through a relative, marked "not studied".

## 2026-11-29 — M7 — Make engine depth reach a decision

- Added `pnpm depth:audit` (`tools/depth-audit.ts`): scans pack conditions and effects against
  `CONDITION_ATOMS` / `EFFECT_ATOMS`, reports unused atoms, and flags unknown keys in content.
  Read-only on purpose, so it informs a session without becoming a gate. Current slice uses
  12/32 condition atoms and 26/37 effect atoms.
- Made the surfacing rule explicit in `CONTENT.md` §4 ("Depth must reach the player") and added
  the audit to M7-T10 acceptance: an atom is either read by slice content or recorded as
  internal until its milestone.
- Verification: `pnpm depth:audit`, `pnpm check`, `pnpm build`, `pnpm docs:check`.
- Follow-up: the audit is the cheap first pass; surfacing itself belongs to T06–T08.

## 2026-11-29 — M7-T05a — Goods taxonomy and currency definitions

- `GoodSchema` gains directional `substitutes` (share of the listed good's sell price) and
  `keepsDays` on perishables; `good.bronze` joins the pack with its own plate. A stall takes
  a substitute only for a good it does not list, and the row says "taken as copper".
- Fragility is the one runtime inventory rule: `loseCargo` takes fragile cargo first.
- `CurrencyDef` (basis, units, acceptance, exchange conventions, no coinage) and two
  definitions; destinations now reference one and the market header prints its note. One
  purse, no conversion (ADR-0035); prices documented as an ordered pipeline (ADR-0036).
- Registry refuses unknown/self/duplicate substitutes, a perishable without `keepsDays`, an
  unknown destination currency and any minted currency. Tests for all of them, plus
  substitution quotes and fragile-first loss.
- Verification: `pnpm check` 21/21, `pnpm build`, 1,744 tests in 99 files.
- Follow-up: T05b adds regional bands, phase/faction availability, the extracted price
  pipeline and `pnpm economy:audit`.

## 2026-11-29 — M7-T05b — Regional bands, availability and the fixed price order

- Two `RegionalEconomyDef`s declare production, consumption and a band per good; the region
  references one. The registry checks produced goods are stocked, consumed goods bought, the
  currency matches every destination, and every authored base price sits inside its band.
- `MarketEntry.when` and the `regionPhase` / `factionPhase` atoms let a phase close a row;
  a closed row disappears from the view and from every quote. Local events keep using
  `availabilityDelta`.
- `priceFactors` now returns the labelled pipeline (destination, state, phase, season,
  observance, event, haggling, sell share); one rounding at the end. The sell share is 0.78,
  so a deep speaker can no longer buy and sell at one stall for a profit.
- `pnpm economy:audit` reports same-day margins; the copper crossing leads at 1.67/day and
  1.25/weight, inside the 2/day and 5/weight ceiling. Checked-in `slice-copper-run` buys
  bronze in Cyprus, crosses and sells in Ugarit for a net 3 shekels after fare, toll and grain.
- Verification: `pnpm check` 21/21, `pnpm build`, 1,763 tests in 100 files.

## 2026-11-29 — M7-T05 verification — the market as it actually renders

- Drove the running app with real saves at both ports. Ugarit (silver) shows the silver
  definition line and a bronze row labelled "taken as Copper" at 8 against copper's 12;
  selling one credited 8. Cyprus (copper) shows its copper note and lists bronze at its own
  7 buy / 5 sell; selling one credited 5. The requested copper-basis destination with a
  substitute row cannot coexist with the authored content, because that port lists bronze.
- Regenerated `good-bronze.jpg` against the copper plate: same burlap, dark ground, warm low
  light and single-object scale instead of the bright pile of nails; alt text updated.
- Closed the audit gaps: category bands, faction-gated rows and a glut-price case now have
  tests; removed the stale milestone note that still called T05b open.

## 2026-11-29 — M7-T06a — Contracts as a player-facing ledger

- ADR-0037: contracts are separate from promises and obligations because neither can name
  the player and a contract carries a goal and terms. `narrative.contracts` holds one record
  per accepted definition; the goal and text stay in content.
- `ContractDef` supports delivery, procurement, escort, letter and find-buyer goals, ordered
  terms and `onAccept`/`onComplete`/`onFail` effects. The registry checks issuer, goods,
  destination, recipient refs and requires the last term to be unconditional.
- `acceptContract` snapshots the first matching terms and due day; `completeContract`
  verifies the goal, consumes ordinary cargo, revokes a delivered pass or moves an escorted
  character, and pays once; `abandonContract` and `expireContracts` apply the penalty once.
  New `contractStatus` condition; expiry runs beside promises and obligations.
- Save v14 adds an empty contract ledger, with a v13 fixture test. Existing fixtures moved
  to v14.
- Verification: `pnpm check` 21/21, 1,788 tests in 102 files; no content contracts yet.

## 2026-11-29 — M7-T06b — signed terms and a legible Status section

- The first matching term is chosen by the effect layer and snapshotted into the record;
  `deriveContractView` reads only the record and authored names, never NPC obligations.
- The penalty clause follows comprehension of the destination's speech: at basic tier the
  view says a clause exists but cannot be read; reward and deadline stay visible.
- Status lists open contracts first, then closed. The view test covers reputation/language
  term selection, snapshot stability, transparency and missing definitions; registry tests
  cover the unconditional last term, unknown refs and numeric bounds.
- Verification: `pnpm check` 21/21, 1,793 tests in 104 files; UI not opened.

## 2026-11-29 — M7-T06c — five contracts, the merchant/palace hook and scenarios

- `docs/design/contracts.md` fixes the five slice contracts and the merchant/palace
  tension before their JSON. Amnit offers grain for Hannu; Ada asks for two tin; the
  merchant house pays for Sibtu's crossing; Hannu's letter is a palace pass; Kinyras wants
  his copper placed with Ada.
- Playable turn-ins are authored choices in Amnit's, Ada's and Hannu's existing
  conversations, gated by `contractStatus` and inventory. Accepting the grain contract
  schedules one Ugarit storylet about who the grain is for.
- Checked-in scenarios: `slice-contract-grain` accepts, crosses to Cyprus, returns, and
  hands two measures to Hannu for the reward; `slice-contract-breach` waits past the due
  day and takes the penalty once.
- Verification: `pnpm check` 21/21, 1,801 tests in 103 files, `pnpm build`, `docs:check`,
  `pnpm simulate -- slice-contract-grain`, `pnpm simulate -- slice-contract-breach`,
  `depth:audit` (15/35 conditions, 28/40 effects used), `card:sync`. The UI was rendered in
  the existing App render test, not opened in a browser.

## 2026-11-29 — T05 follow-up — one authored stall closes

- T05's availability checkbox had engine tests for phase/faction closure, but the real
  slice authored no row that could disappear in play: Ugarit's only conditioned row was
  pinned to the one phase that is always active.
- Ugarit's incense seller now closes at palace suspicion 1, before the market gate shuts at 2. A slice-breadth test reads the real pack, shows the row, raises suspicion, and shows
  it gone. `pnpm check` 21/21, 1,802 tests in 103 files.

## 2026-11-29 — T06 close-out — prove the contract edges

- Added direct coverage for the letter lifecycle (grant on acceptance, revoke on delivery
  and on failure), escort failure consequences, contractStatus-gated palace turn-in, and a
  registry refusal for a goal missing a kind field.
- Expiry now has an integration test through `advanceTime`: onFail runs once, the escorted
  character goes home, the relationship changes once, and a second time advance emits no
  new ContractFailed event and pays no second penalty. Abandonment is likewise idempotent.
- The contract view marks an open contract overdue once `dueDay < day`, and the Status
  screen renders active, overdue and completed rows with their closed day.
- Verification: `pnpm check` 21/21, 1,807 tests in 103 files, `pnpm build`. Committed as the
  M7-T06 close-out.

## 2026-11-29 — Proposal — loans and temple depositories

- Added `docs/design/loans-and-temple-depositories.md`, a draft proposal only: historical
  frame and provenance, a temple loan with a named creditor and fixed disclosed terms, and
  a narrow depository that waits for the T09 object model. No bank, second purse, accruing
  interest, background collection or content was added.
- Parked M7-T11 in the M7 milestone after T10 and the T09 object model. It is explicitly
  not approved or scheduled and needs a separate plan and, for a new ledger, an ADR.
- Corrected STATUS's stale save-format line to v14 and recorded the empty contract ledger
  migration.

## 2026-11-29 — Proposal revision — credit at 1230 BCE

- Corrected the remaining stale “Save v13” line in STATUS; the playable list now says v14.
- Expanded the loans proposal with the late-Bronze-Age credit frame: no passive interest on
  stored wealth, interest-bearing loans with the Mesopotamian 20% silver / 33.3% grain
  benchmarks, Ugaritic credit instruments, and the pressure of debt and institutional
  failure before the collapse.
- Kept the game translation simple: deposits earn nothing; a loan has one fixed disclosed
  fee if any; no compounding, daily tick, bank run or automatic seizure. Institutional
  failure is an authored closure or suspension with a visible consequence.

## 2026-11-29 — Save-version audit — current format is v14

- Corrected `SCALING.md` §6, which still called the current format v13; it now says v14 and
  describes the v13 → v14 contract-ledger step separately.
- Marked ADR-0032 and ADR-0034 as historical where their original v12/v13 wording could be
  mistaken for the current build, and moved their tense to the time of the decision.
- Marked ADR-0007's v8 amendment and ADR-0027's v11 consequence as statements about their
  own dates, not the current build.
- Removed the stale `(v13)` parenthetical from ADR-0036's consequences.
- Audited all `v13`, `v14`, `SAVE_FORMAT_VERSION` and save-version references. Remaining
  v13 mentions are the migration chain, its test, the v13 → v14 migration notes, clearly
  dated WORKLOG history, and historical ADR context.

## 2026-11-29 — T07a — crossings keep a timetable

- A route may now author `services`: an owner (faction or character), one of the route's
  travel modes, a cargo hold, an optional fare, and a cadence (`every` days, `offset`).
  Content validation keeps the mode on the route, the hold within that mode, the offset
  inside the cadence, the owner real, and both conditions parseable.
- The next departure is a derivation, not a record: `nextDeparture(day, every, offset)`.
  No carrier moves in the background and no departure list is stored. `deriveServices`
  reads owner, fare, capacity, next sailing, authored cancellation and authored delay for
  today (ADR-0038).
- `book` pays the service fare once and stores `narrative.booking`; boarding through the
  existing `travel` command does not charge it again, while a toll at the gate still
  applies. Waiting past the departure day clears the booking and reports `PassageMissed`
  once; an authored cancellation refunds and reports `PassageCancelled` once; an authored
  delay shifts the arrival and reports `PassageDelayed`.
- Save v15 adds `narrative.booking: null` with a v14 fixture test; the checked-in
  current-format fixtures and SCALING §6 moved to v15. `DATA_MODEL.md` §6.4 records the
  service shape and the booking.
- No slice content authors a service yet, so play is unchanged until T07b. Verification:
  `pnpm check`, `pnpm build`.

## 2026-11-29 — Design pass — aims, means and situations

- ADR-0039: aims are chosen and light; means stay implicit in the existing ledgers; no
  commitment dashboard, power score or passive income; endings read aims, means, deeds and
  arc outcomes.
- ADR-0040: situations are authored decision points inside arcs, contracts and missions,
  with two or three plausible routes, subsets and combinations, and five practical families
  plus Providence. Force is a beat sequence over existing means; no tactical combat.
- ADR-0041: a situation is a door, not a wall. Every situation has an exit, a return path
  or an authored closure, a visible preparation path, and a stated deadline when
  time-critical. No XP or repetition grind.
- Added draft notes `design/aims-and-means.md` (scale, first hour, endgame, historical
  frame, anti-patterns) and `design/ways-through.md` (routes, Providence, beats,
  preparation, slice audit, coverage).
- Staged M7-T12 (first stake, first retainer, aims, scale) and added M7-T13 (situations in
  the checkpoint, palace gate and salt caravan; one deferrable, one time-critical, one
  Providence event). Added the T07b scope note.
- Extended M8-T05 coverage, added the M8b situations milestone stub, and updated PLAN,
  03-acts, the loans proposal (merchant creditor, `plausible` local debt, no foreclosure
  wave, banking correction) and STATUS.
- No engine, save, content or UI changes. Verification: `pnpm check` 21/21, `docs:check`
  included; `git diff --check` clean. The UI was not opened because nothing visual changed.

## 2026-11-29 — M7-T13 — situations in the slice arcs

- Checkpoint: `stand-your-ground` is the force/threat route. It spends two reserve, raises
  palace suspicion, records `passed.checkpoint.by-force` and a refused deed; the patrol
  states that it will not wait. The silver, seal, knowledge and labour routes remain.
- Palace gate queue: `leave-waiting` now reaches `preparing`, which names a seal, a name
  the gate knows, two shekels or Ugaritic. `go-and-prepare` returns to play; the authored
  `closed` outcome remains available after the deferral.
- Salt caravan: the line leaves before the sun moves off the water. Speech, silver and
  labour are non-violent routes with flags and deeds; `walk-on-before` reaches the authored
  `gone` closure and records `road.caravan-gone`.
- Temple: `evt.ugarit.temple-omen` is a one-shot Providence event scheduled by the hymn.
  The stranger, the lamp and the misheard name keep a mundane reading; the journal records
  once and no dialogue option schedules it again.
- Added `src/content/slice-situations.test.ts` (11 tests), the event/dialogue/journal,
  manifest entries, card updates and the T13 audit in `ways-through.md`.
- Verification: `pnpm check` 21/21; focused situations test 11/11; `content:lint` 0/0;
  `card:check` 0. No engine, save or UI change. Left staged, not committed: the approved
  plan's commit step covered the design pass, not T13.

## 2026-11-29 — M7-T12a — the first stake

- Added `contract.ugarit.grain-share`, a sixth contract on the existing ledger: one measure
  of grain back to Amnit within five days, reward 7, no new state or second purse.
- Amnit's market conversation now offers the stake and names why she will not write a
  stranger into the tally: three shekels, a name she can write, or Ugaritic enough to read
  the measure. Refusal exits; the step-back node repeats those preparations and the fifth
  day, then returns to play with no record, so the offer can be taken later.
- Silver, name and reading each open the same contract through authored choices. One
  measure at Amnit's scale completes it; expiry records the late measure and cools her.
  Three journal entries make the stake, settlement and failure visible.
- Added `src/content/slice-stake.test.ts` (8 tests) covering the offer, refusal, step-back
  and return, all three routes, the five-day contract, completion and the authored failure.
- Updated `M7-T12`, `STATUS`, `WORKLOG`, `contracts.md`, `aims-and-means.md`,
  `ways-through.md`, the Amnit card, generated docs and the content/price guards.
- Verification: `pnpm check` 21/21; 1,850 tests in 108 files; focused stake test 8/8;
  `content:lint` 0/0; `card:check` 0; `price:check` 0. No engine, save or UI change.
- Left staged, not committed: the approved plan's commit step covered the design pass,
  not T12a.

## 2026-11-29 — M7-T12b — the first retainer

- Added `char.ugarit.ilu-habdu`, a named harbor guide, hired through Tiro's existing
  passage conversation. He follows via the existing `moveCharacter` effect to
  `travelling`; no follower field, new ledger or save change.
- The wage is an ordinary promise (`promise.ugarit.ilu-habdu-wage`). Three hire routes:
  two shekels now (no promise), a two-shekel promise due when the patrol is past, or a
  favor when the traveller knows the harbor's forms. Refusal exits without hiring,
  paying or opening a promise.
- At the crossing, `let-ilu-habdu-speak` is authored only when `guide.hired`. Ilu-habdu
  answers the patrol and the toll is avoided. The wage scene states its deadline (before
  the patrol boat is out of sight) and offers pay, favor, or an authored broken promise
  that cools trust and returns the traveller to the ordinary unpaid crossing.
- Added `dlg.ugarit.ilu-habdu` so the promise's owner carries his own counsel;
  `model:check` requires the owner to resolve it. Added three journal entries and
  `src/content/slice-retainer.test.ts` (7 tests) covering the refusal, all three hire
  routes, the deadline, settled promise and broken promise.
- Updated `M7-T12`, `STATUS`, `WORKLOG`, `contracts.md`, `aims-and-means.md`,
  `ways-through.md`, `slice-cast.md`, the Tiro card, generated docs, the price allowlist
  and the art catalog count. No engine, save or UI change.
- Verification: `pnpm check` 21/21; 1,858 tests in 109 files; focused retainer test 7/7;
  `content:lint` 0/0; `model:check` 0/0; `prose:lint` 0/0; `price:check` 0 errors / 10
  allowlisted; `card:check` 0; focused situations test 11/11. The UI was not opened
  because nothing visual changed.
- Left staged, not committed: the approved plan's commit step covered the design pass,
  not T12b.

## 2026-11-29 — M7-T12c — the first aims

- Added three opening aims, chosen in `dlg.slice.opening`: make the crossing pay, learn
  what the scribes write, or find a house that will stand for a name. The traveller may
  name one, add a second from the remaining two, or walk to the gate without an aim.
- Each aim is an ordinary journal entry in the traveller's own words plus a flag
  (`aim.crossing`, `aim.letters`, `aim.house`). There is no aim record, points track,
  class, quest log or dashboard, and no save or UI change.
- Tiro's passage conversation can revise an aim at the authored cost of one point of his
  trust. The revision clears all active aim flags, sets the new one, records its journal
  entry, and leaves the old entry visible as a past aim. `aim-revise-keep` exits without
  paying or changing anything.
- Added `src/content/slice-aims.test.ts` (6 tests) covering the skipped aim, one aim, two
  aims, the journal's next person or place, the revision cost and the free exit.
- Updated `M7-T12`, `STATUS`, `WORKLOG`, `aims-and-means.md`, the Tiro card, generated
  docs, the manifest and the content guard.
- Verification: `pnpm check` 21/21; 1,864 tests in 110 files; focused aims test 6/6;
  `content:lint` 0/0; `model:check` 0/0; `prose:lint` 0/0; `card:check` 0; `price:check`
  0 errors / 10 allowlisted. No engine, save or UI change. The UI was not opened because
  nothing visual changed.
- Left staged, not committed: the approved plan does not authorize a T12c commit.

## 2026-11-29 — M7-T07b — scheduled services and booking

- Authored three services on `route.ugarit-cyprus`: the merchant house's coastal sailing
  (8 shekels, 20 minas, every morning), Tiro's open-water packet (14 shekels, 20 minas,
  every third day) and the palace letter errand (1 shekel, 4 minas, every seventh day,
  day 3). The merchant sailing is delayed one day by
  `journal.slice.grain-share-late`; the palace errand is cancelled by
  `passed.checkpoint.by-force` and refunds its fare.
- Exposed `services` on `RouteView`; the Travel screen now offers Book, Wait one day,
  Board the boat and Give up your place. Unbooked routes with services explain that the
  boat will not take an unbooked traveller. Mode cards remain for comparison.
- Added `giveUpBooking`, a command with no new state: it clears the existing booking and
  forfeits the fare, with a `PassageGivenUp` event. Missing the day still loses the fare;
  an authored cancellation still refunds it; boarding still applies the authored delay.
- Added `src/content/slice-services.test.ts` (10 tests) covering the authored fares,
  holds and stated deadlines, schedule determinism, booking, partial cargo, capacity and
  fare gates, boarding all three passages, cancellation/refund both before and after
  booking, delay, missed day and voluntary give-up. Added an App render test for the service
  cards, booked-place panel, Wait and Give up paths.
- Updated `M7-T07`, `STATUS`, `WORKLOG`, `DATA_MODEL.md` and the content guard. T07c still
  owns caravans, region-specific modes and authored transport upgrades.
- Verification: `pnpm check` 21/21; 1,879 tests in 111 files; focused services test 10/10;
  `content:lint` 0/0; `model:check` 0/0; `prose:lint` 0/0; `price:check` 0 errors /
  10 allowlisted; `card:check` 0. The UI was exercised through the real server-rendered
  App test, not opened in a browser.
- Left staged, not committed: the approved plan does not authorize a T07b commit.

## 2026-11-30 — reference grammar for aims, situations and voice

- Kept ADR-0039, ADR-0040 and ADR-0041 in `docs/DECISIONS/`, the repository's existing ADR
  location; `docs/adr/` is not used here and no duplicate index was added.
- Folded the reference grammar into the existing notes rather than adding a system: the
  quest/set-piece shape (local want, public obstacle with private pressure, two or three
  routes, a witness, return or closure, a ledger trace), the named return address for every
  deferral, the three house-voice registers, the period-plausible easter-egg rule, and the
  boundary between this narrative trade loop and Frontier-level price optimization.
- Added the house-voice rules to `design/07-player.md` §8: no faux-archaic diction, no
  modern therapy-speak or quips, and one concrete detail that only belongs in this scene.
- Added the trade-depth section to `design/aims-and-means.md` §9. Frontier-level trading is
  called out as a separate pillar decision and ADR, not a quiet expansion.
- Added the quest/set-piece and easter-egg sections to `design/ways-through.md`, cross-linked
  the reader rules, and linked the new material from `docs/README.md`.
- Updated the M7-T12 progress note, `STATUS.md` and `WORKLOG.md`; T12d remains staged behind
  T09/T10.
- Verification: `pnpm check` 21/21; 1,879 tests in 111 files; docs links resolve.

## 2026-11-30 — T12 status reconciliation

- Re-checked T12a, T12b and T12c against the tree rather than the previous turn's summary.
  `contract.ugarit.grain-share`, `char.ugarit.ilu-habdu` and the three aim journal entries
  are real authored content, and the focused tests `slice-stake.test.ts` (8),
  `slice-retainer.test.ts` (7) and `slice-aims.test.ts` (6) exercise them. Those three
  entries remain complete; no implementation was added in this turn.
- T12d remains unchecked and is labeled staged/deliberately deferred, unblocked by the
  T09/T10 scale object model. No T12d implementation exists.
- Recorded in `docs/README.md` and the M7 T12 progress note that ADR-0039, ADR-0040 and
  ADR-0041 live at the canonical `docs/DECISIONS/` path and that the repository has no
  `docs/adr/` tree.
- Verification: focused T12 tests 21/21; `pnpm check` 21/21; docs links 0 broken.

## 2026-11-30 — M7 — Copy review: forest and trees

- Added `docs/design/copy-review.md`: economy test, hard slop shapes, vague/generic queue,
  thin-contract checks, terminology/voice rules and the forest questions for arcs.
- Added `tools/copy-review.ts` (`copy:review` / `copy:check`) and the 22nd check gate;
  added broken fixtures in `tools/gates.test.ts`.
- Rewrote one thin stakes field in `dlg.ugarit.refugee-ask` to name Sibtu's household place.
- Verification: `pnpm check` 22/22; 1,884 tests in 111 files; `copy:check` 0 errors / 3 warnings.
- Notes: warnings are an editorial queue, not a build failure; the three are two literal
  "the weight of" uses and one deliberate "a kind of work".

## 2026-11-30 — M7 — pre-commit reconciliation

- Recorded the comedic easter-egg tone rule in `design/ways-through.md` §12: keep the joke
  inside the fiction's frame, never a literal Ea-Nasir, Odysseus or second impossible person.
- Fixed stale reconciliation text: the 22-gate list and `copy:check`, T07b's three crossing
  services, the six-contract canon register, and contracts not owning transport schedules.
- Verification: `pnpm check` 22/22, 1,884 tests in 111 files; `pnpm build`; `docs:check` and
  `canon:check` 0 problems; `git diff --check` clean.

## 2026-11-30 — M7 — T07c transport upgrades and T08 hospitality/law

- Expanded `copy:review` to contract, route, segment, waypoint, mode, service, destination,
  place and event copy. The broader run exposed two pre-existing destination warnings, so
  the documented baseline is now 0 errors / 5 warnings; the original three scenes were not
  rewritten.
- Added `availableWhen`/`unavailableNote` to route services. `deriveService` exposes the
  derived `available` reason, `book` rejects an unavailable arrangement with that note, and
  the Travel screen disables and explains it. Added the merchant house's priority berth
  (6 shekels, every other day, merchant standing 1). ADR-0042 records the decision.
- Proved a land caravan through a synthetic route fixture; the playable caravan remains
  deferred to T09's overland destination. Documented the per-route mode policy and the
  booking-state explanation in the Travel screen.
- Added Sibtu's and Ada's paid-versus-host lodging scenes and one harbour-board law scene:
  a fine, a witness route and a refusal. Hospitality opens an ordinary obligation plus the
  traveller's promise; no new state, lodging system, law meter or punishment loop.
- Added terminal declarations for the seven new record flags, counsel answers for the three
  new promises, cards and legacy coverage for the scenes, and regenerated docs.
- Verification: `pnpm check` 22/22; 1,896 tests in 112 files; `pnpm build`; `copy:check` 0/5;
  `docs:check`, `canon:check`, `model:check`, `story:check`, `card:check` and `price:check`
  clean.

## 2026-11-30 — M7-T09/T10/T12d and M7b — objects, balance, share, stance

- T09 adds `ObjectDef`, saved placement, separate object knowledge, object atoms/events and
  the letter object; the synthetic pack is a fixture only. ADR-0043.
- T10 adds the balance audit and threshold note; T12d adds Kinyras's 10-shekel Cyprus ship
  share with a pass and journal beat, no income; M7b adds one self-understanding stance,
  Status band and eight authored moves; save v17.
- M9 adds Emar, its Syrian/Hittite political dossier, two institutions and the Ugarit–Emar
  caravan road, reachable through Tiro's inland-road question.
- Verification: `pnpm test` 119 files / 1,933 tests; content:lint 291 entities, 0/0;
  docs:sync, docs:check, canon:check and copy:check (0 errors / 5 warnings).
- Notes: no synthetic region in shipped canon, no second currency, no passive income.

## 2026-11-30 — M8 — content build, studio, coverage v1

- `pnpm content:build` writes the deterministic index and entity budget; it builds in
  under a second and keeps the game's own pack load as the source of truth.
- `pnpm studio` writes a read-only entity browser with references, dialogue/route/timeline
  sketches and a client-side save inspector. It writes no content and needs no server.
- `pnpm coverage` reports missing destination profiles, thin routes and ambient pools,
  orphan characters, factions without territory and disconnected route islands; `--strict`
  exits on errors.
- Verification: `pnpm check` 22/22; `pnpm build`; `content:build` 314 entities in 199ms;
  `coverage` 0 errors, 10 warnings.
- Notes: continuity v2, long-run simulation, personas, locale and performance budgets
  still belong to M8; M8b confrontations are still open.

## 2026-11-30 — M8 — continuity v2, long run, personas, locale, perf and Gate B review

- Continuity v2 is a pure `src/engine/qa/continuity.ts` module over definitions plus state:
  fact contradictions, dead speakers, speakers elsewhere, closed routes in use, language
  tier drift, object uniqueness, birth windows and arc successors. `pnpm continuity [save]`
  reads a save or the initial state; `pnpm check` runs the initial-state form.
- The 200-year run uses the ordinary `advanceTime` command in 365-day chunks and resolves
  pending scenes through a persona policy; save/load equality is checked every 10 years and
  failures name the entity and day. `pnpm simulate:long -- --years 200 --seeds 10` passed
  10/10 in 24–41ms per run. Personas are author-picked openings plus scene-choice intent;
  `simulate:personas` reports destinations, scenes, arcs, languages, exposure and money.
- Locale extraction covers destinations, events, ambient, dialogue nodes/choices, characters,
  journal, codex, goods, objects, cultures, factions, regions, languages, routes, services and
  contracts: 1,373 keys in `content/locale/en.json`. `locale:check` fails missing, extra and
  drifted keys; the catalog is not a silent fallback.
- Performance budgets are enforced by `pnpm perf:budget` from `content/perf-budgets.json`:
  content load 249–305ms/3,000ms, 25 save round trips 2–3ms/250ms, largest save
  1,401/2,500,000 bytes, 200-year run 24–33ms/30,000ms, bundle gzip 290,564/400,000 bytes.
- Gate B review: **not passed**. 200 years × 10 seeds, coverage/continuity and the synthetic
  fixture meet their criteria; “every scale system inspectable” does not, because T04 has no
  state inspector, date jump, truth/knowledge split or condition explanation. T09 generators
  and T11 CI tiers are also deferred. The studio was opened at
  `http://127.0.0.1:5210/` and inspected: search, folder filter, definition, references,
  route graph, timeline sketch and save inspector render; no breakage found, and the
  definition pane scrolls horizontally rather than clipping.
- Coverage keeps 10 accepted warnings (two thin secondary characters, four factions without
  territory, two goods without market rows); continuity is 0 errors / 0 warnings.
- Verification: `pnpm check` 27/27; 1,942 tests in 120 files; `pnpm build`; docs/canon/copy
  gates; `git diff --check` clean. All work left uncommitted.

## 2026-11-30 — M8 — second Gate B review: state inspector, generators, CI tiers

- Closed M8-T04 with a real save inspector. `src/engine/qa/inspect.ts` composes the existing
  derived views (`deriveDayContextFor`, `deriveSelf`, `deriveDestination`, `deriveMarket`,
  objects, journal, people, codex, languages, factions, routes) with saved partitions,
  world truth, player knowledge and character memory. `pnpm studio:serve` runs the real
  `deserialize` and `advanceTime` on loopback; the studio page adds Saved state, Derived
  state, Truth vs knowledge, Continuity and a 1–365 day deterministic clock jump.
- Added nine fixture-only generators (`new:pack`, `new:region`, `new:destination`,
  `new:character`, `new:arc`, `new:event`, `new:object`, `new:route`, `new:scenario`).
  Every output validates against the entity schema, carries `fictional` provenance and a
  `fixture` tag, is written under `src/content/fixtures` or `src/engine/fixtures/scenarios`,
  and never touches a manifest or a player route. Tests cover all nine kinds, scenario
  replay, deterministic writes, overwrite refusal and a shipped-looking id.
- Added CI tiers. `check:fast` is five gates, `check:full` all 27, `check:nightly` adds
  `golden:saves`, a 10-seed 200-year run and all personas. The workflow has fast, full and
  nightly jobs; nightly uploads `nightly-report` with the golden corpus. `golden:saves`
  replays all 17 scenarios and round-trips each final save; the historical milestone
  archive is explicitly out of scope because those saves were never kept.
- Studio was opened and exercised at `http://127.0.0.1:5210/`: initial state rendered,
  truth/knowledge rendered, Advance clock moved day 0 to day 30, network 200, console clean,
  no rendering breakage. The only overlap is the Freebuff panel badge, not the page.
- Gate B review rerun: **passed** on all four criteria. Remaining exclusions are documented
  in the milestone and do not block a criterion: T02 facets, T03 faction/culture graph
  exports, T04 condition explanation/scene preview, T10 hard-coded UI string detection and
  the historical golden archive.
- Verification: `pnpm check` 27/27; 1,948 tests in 121 files; `pnpm check:fast` 5/5 in 8.3s;
  `pnpm golden:saves` 17 scenarios 0 problems; `pnpm build`; docs/canon/copy gates;
  `git diff --check` clean. All work left uncommitted.

## 2026-11-30 — M7/M8 — close-out audit and truthful CI claim

- Added `check:merge`: the full 27-gate suite plus three seeded 200-year runs. The CI full
  job now runs that path, so M8-T07's "3 seeds on merge" is true rather than aspirational.
  Locally: 3/3 seeds, 0 failed; nightly 10/10 remains green.
- Audited every open M7/M8 box. M7-T11 stays a parked, unapproved proposal. M8's remaining
  open items are recorded in `STATUS.md` §Deferred and parked with a reason and target
  (M8b, M9, M18 or unrecoverable); no checkbox was ticked without its work.
- Corrected stale claims: M8-T04 now says "load any save or the initial state", M8-T12
  says the inspector has a 1–365 day jump but no 1185 preset, and `PLAN.md` no longer calls
  M7 "next" or M7b "planned".
- Verification: `pnpm check:merge` (27/27 + 3 seeds), `pnpm check:nightly` (10 seeds),
  `pnpm test`, `pnpm build`, `pnpm docs:check`, `pnpm canon:check`, `pnpm copy:check`,
  `git diff --check`.

## 2026-11-30 — Playtest: Ugarit to Cyprus and the night

- Played a fresh browser run from the opening through the harbor, market, Tiro's
  conversation, booking, boarding, the crossing scenes, the patrol, Shipti's room, and the
  Cypriot copper yard. The loop held together: money, reserve and grain moved; the crossing
  scenes read; the port's work, market and room all opened; every control on the path responded.
- Found and fixed four issues.
  - Asking Hannu about oil left only "go up the hill" and permanently lost the opening's
    "name what I am here for" choice. The aim choice is now also on the price node.
  - The scene-exit card said "Next: Ugarit" or "Next: The Cypriot harbor" for conversations
    that did not move the player. It now says "Now" when no journey is underway, and keeps
    "Next" only during travel.
  - The night screen's "Sleep until morning" returned to the same dated day; the clock had
    already advanced. The button now says "Wake to the day", which is what it does.
  - Market gain now reads "on 2 carried" rather than "all 2".
- Deliberately left alone: the tablet name (ADR-0006), the empty-Roads explanation before a
  route is learned, the booking-before-grain path (grain is checked at boarding), and the
  scene-exit card itself as a deliberate breath between scenes.
- Verification: `pnpm check -- --sequential` 27/27, `pnpm test` 1,948 in 121 files,
  `pnpm content:lint` 314 entities 0/0, `pnpm locale:check` 1,374 keys 0 problems,
  `pnpm copy:check` 0 errors/5 warnings, `git diff --check`. A parallel `pnpm check` run
  hit two 15s test timeouts under load; both passed alone and in the sequential run.

## 2026-11-30 — Moved the loans proposal out of M7

- M7 is complete. Its T11 loans/temple-depository proposal was the only item still carrying
  unchecked boxes, so those six scoping decisions moved to an explicitly unscheduled M9
  follow-up in `docs/milestones/M9-M19-production-waves.md`.
- M7-T11 is now a short move note with no acceptance claim. It points to the proposal, the
  M9 follow-up, and the separate-plan/ADR requirement.
- Updated `STATUS.md` and `PLAN.md` so M7 reads complete and the proposal is listed as an
  M9 follow-up outside Gate C, not as open M7 or open M9 work. Updated the proposal's
  status and future-milestone section to match.
- Verification: `pnpm docs:check`, `pnpm check -- --sequential`, `git diff --check`.

## 2026-11-30 — M8c: the foundation pass

- **The handoff is data now.** `STATUS.md` carries `Active milestone`, `Active milestone
file` and `Active task: M8b-T01`. A shared `tools/lib/active-task.ts` parser resolves the
  task against its milestone file; `task:brief` prints that task and its unchecked
  acceptance (with `--json`), `task:finish` names the resolved file and refuses a missing
  or closed task, and `docs:check` fails a handoff that cannot resolve. Tests cover a prose
  task line, a task from the wrong milestone, a missing file, a missing task and a closed
  task.
- **Quality debt is visible.** `content/quality-baseline.json` keys each accepted finding by
  tool, rule/area, entity, node and message, with a reason and a 180-day review date.
  `coverage` and `copy:check` fail an unaccepted finding and report a stale entry without
  failing; `--update --reason "…"` is the only way to accept a new one. Triage authored
  Ilu-habdu's two wants and two fears and gave all four factions territory, leaving only
  reasoned exceptions: Kinyras II's off-screen role, silver as the ledger, the palace seal
  as a right, and five literal copy phrases.
- **One whole-slice scenario.** `slice-act-one` runs a fresh game through the opening and
  aim choice, Ugarit and Tiro's inland-road unlock, the Cyprus crossing and return, the
  Emar caravan and the return leg, using stable choice IDs for authored scenes. It saves
  and reloads at Ugarit, Cyprus and Emar and asserts location, day 126, 15 shekels, stamina,
  both learned routes, both destinations, Akkadian XP, the aim/met flags, journal entries,
  carried grain and four travel deeds. A test also replays it twice and compares the
  serialized final state byte for byte after unloading the save. It joins the normal suite
  and the golden corpus.
- **A faster, steadier loop.** `task:finish` now runs `check`, `build` and `docs` instead of
  re-running the gates `check` already covers. `tsc` is incremental (`.cache/tsconfig.tsbuildinfo`)
  and ESLint is cached (`.cache/eslintcache`). `affected --run` executes the changed-file
  checks and stops at the first failure. `check` gives vitest
  `max(1, cores − concurrency)` workers so typecheck and lint keep their share of the
  machine, and the per-test timeout moved to 30s only as headroom.
- **Measured:** warm `pnpm check` is 17.2s, 17.5s and 15.9s on three consecutive runs,
  28/28 gates each, with the test gate at 17.1s/15.8s and no timeout. Before the pass a
  sequential check was 47.7s and a parallel one about 24s with two 15s test timeouts.
- The ratchet was exercised end to end: dropping one accepted copy entry from the baseline
  made `copy:check` fail on that warning; adding a baseline entry with no matching finding
  made `coverage` report it stale and still exit 0.
- **Content scale tools.** `schema:export`/`schema:check` derive `docs/design/schema.json`
  (28 content schemas plus `GameStateSchema`) from Zod and fail on drift. `region:status`
  reports present/missing against the sixteen common deliverables for `region.levant` and
  `region.cyprus`, read-only and without inventing canon.
- Verification: `pnpm check` twice (28/28, 17.2s/17.5s), `pnpm test` 1,972 in 124 files,
  `pnpm build`, `pnpm docs:check`, `pnpm task:finish`, `pnpm schema:check`,
  `pnpm region:status`, `pnpm simulate -- slice-act-one`. No commit or push.

## 2026-11-30 — M8c follow-up: one shared schema table

- The first `schema:export` derived each of the 29 schemas independently, so every nested
  definition (conditions, effects, envelopes) was inlined once per schema and the checked-in
  file reached 1.58 MB.
- The exporter now converts all 29 schemas inside one `z.object` root with
  `reused: 'ref'`. Zod hoists the definitions they share into a single root `$defs` table
  (147 entries); the exporter then moves each named schema body into that same table and
  exposes `schemas` as nothing but `$ref` pointers. No per-schema `$defs`, no duplicated
  definitions, no schema excluded.
- `docs/design/schema.json` is now 231 KiB. `schema:check` still compares the exact
  generated text, so drift fails. New `tools/schema-export.test.ts` asserts every entry is a
  `$ref` into the shared table, every local `$ref` resolves, no definition nests its own
  `$defs`, rendering is deterministic, and the output stays under 400 KiB.
- Verification: `pnpm schema:export`, `pnpm schema:check`, `pnpm vitest run
tools/schema-export.test.ts` (5 tests).
- M8c confirmed end to end after the change: `task:brief --json` resolves `M8b-T01` in
  `docs/milestones/M8b-situations.md` with five open criteria and no problems;
  `task:finish` prints that file and task. Removing one accepted copy entry from the
  baseline made `copy:check` exit 1 on it; adding an unmatched coverage entry made
  `coverage` report it stale and exit 0; the baseline was restored byte for byte.
  `slice-act-one` passes in the default suite (replay/save test) and the full suite is
  green. `pnpm check` 28/28 twice (17.2s, 18.0s) with no timeout; `pnpm test` 1,972 in 124
  files; `pnpm build`; `pnpm docs:check` 0 problems; `git diff --check` clean.

## 2026-11-30 — M8b: situations, coverage and the Cyprus collection

- Closed the M8c loose ends: `STATUS.md`/`TOOLING.md` now state 28 gates and the real key
  count; `region:status` reads the knowledge plan from scoped facts, rumors, teaching
  dialogue and the dossier section instead of a path that never existed; baseline review
  dates are reported by `coverage` and `copy:check` without failing the gate.
- Decided the situation shape in ADR-0044: an optional `situation` block on the dialogue,
  routes and exit keyed by node and stable choice id. No new entity, no route meter and no
  save field. DATA_MODEL §9.2 records the shape; ways-through §13 closes both open
  decisions; ADR-0041 records the deferral mechanism the engine actually has (the beat
  stays current until its ending condition holds).
- Added the schema, reference validation and coverage rules: single route, no non-violent
  route, more than three or all six families, force without a consequence, Providence as a
  standard route, missing exit trace or preparation, hidden requirements, unannounced
  deadlines and an arc with no situation. `--fail-on error|warning|none` sits beside
  `--strict`; stale and review-due baseline entries stay non-failing.
- Closed the M8-T04 debt: `explainCondition` returns an atom-level tree and `pnpm why:is`
  reads `dialogue:`, `route:`, `event:` and `beat:` ids with an optional save. The studio
  now shows situation routes, families, means, cost, exit and preparation.
- Authored `dlg.cyprus.amnit.collection` inside `arc.amnit.ledger`: three beats, three
  routes (witness promise, two shekels, threat), an exit with a journal trace and a
  return visit, and force consequences through reserve, relationship and a recorded deed.
  The arc's endings now require `amnit.ledger-collected`, so an unmet ending leaves the
  situation beat current instead of skipping it. The salt caravan carries the
  time-critical half.
- Evidence: five route/return/save tests in `tools/amnit-collection.test.ts`, six
  schema-refusal tests, seven coverage-rule tests, the director deferral test and the
  scenario `slice-amnit-collection`; `amnit-arc` now walks the new beat. `pnpm check`
  28/28 in 17.5s; `pnpm test` 2,002 in 128 files; `check:nightly`, `golden:saves`
  (19 scenarios), `simulate:personas`, `perf:budget` 5/5 and `pnpm studio` green.
  Negative checks: malformed anchors and choices, duplicate routes, six families,
  missing exit, deadline without consequence, hidden requirements and a deferred beat
  across a day boundary all fail or wait as intended.
- Open: the human playtest sign-off in `M8b-T06` (all routes judged for prose and return
  address). Automated coverage cannot judge that.

## 2026-12-01 — M8b Phase 5: every collection route played

- Extended the scenario corpus from one force-route replay to ten: force, witness, silver,
  wavers/step-back, bluff/take-the-part, bluff/let-the-watch-settle, and four deferral runs
  that cover return/stand-now, return/pay-now, return/threaten-now and return/leave-again.
  `coverage:choices` reports 0 untried answers for `dlg.cyprus.amnit.collection` (28
  scenarios overall, 235 unvisited nodes and 484 untried answers elsewhere, unchanged by
  this task).
- The played runs surfaced two real content defects, both fixed: resolving a collection did
  not clear `amnit.collection-deferred`, so every later visit re-entered the return text;
  and a return had to replay `debt` and `to-the-yard`, producing duplicate-scene warnings.
  Resolution choices now clear the flag, and `dlg.cyprus.amnit` has a deferred-only
  `back-to-the-yard` entry that hands straight to the collection. `slice-recurring` now
  expects that entry after its walk-away.
- Pre-existing warning verdict: the `dlg.travel.checkpoint` repeats are genuine double
  crossings, not a heuristic false positive. `slice-act-one` books and travels
  `route.ugarit-cyprus` twice (out and back), and both legs present the same patrol scene;
  `slice-contract-grain` does the same for `hail`/`settled`. The 8-beat
  `dlg.slice.opening:shore` diagnostic is likewise pre-existing, emitted at note severity. Both
  were left untouched.
- Verification: `pnpm check` 28/28 twice (19.0s), 2,012 tests in 128 files,
  `content:lint` 0/0, `card:check` 0, `model:check` 0/0, `story:check` 0, `docs:sync` and
  `locale:extract` (1,418 keys). All ten scenarios pass individually and through
  `tools/simulate.test.ts`; `playtest:review` now reports only the pre-existing
  checkpoint/opening warnings. Engine code and the save schema are unchanged; the edits are
  scenario data, dialogue data and one generated locale/gate record.
- Still open: the human prose/visual sign-off in `M8b-T06`. Persona long-runs still do not
  reach the arc (0 arcs, 0–5 scenes over 200 years), so they validate the loop, not M8b.

## 2026-12-01 — Choice coverage: travel alternates and Cyprus locals

- Added `slice-travel-alternates`, which plays the silent harbour answer, wakes the crew
  instead of going over the side, marks the wreckage, pays the checkpoint toll and asks the
  inn's room price instead of taking the boat line. Added `slice-cyprus-locals`, which asks
  Ada what she is making and follows the word scene, then sits with Shipti without asking
  for news.
- `coverage:choices` moved from 235 unvisited nodes / 484 untried answers (29 scenarios) to
  229 / 473 (30 scenarios). Both new scenarios are in the default `simulate.test.ts` list.
  The collection itself remains at zero untried answers.
- The remaining 229/473 is a long tail across 56 dialogues: most gaps are branches behind
  scene-specific triggers, so reducing it further needs one or more authored scenarios per
  scene, not a single sweep. No coverage target or ratchet exists for this report.
- Verification: `pnpm check` 28/28 (20.5s), 2,014 tests in 128 files; both scenarios pass
  individually and in the suite; `playtest:review` gained no new warnings from them.

## 2026-12-01 — Choice coverage sweep: 473 → 379 untried answers

- Built a full gap report over the 30-scenario baseline (229 unvisited nodes, 473 untried
  answers) and ranked by remaining choices per dialogue: Amnit meeting 38, Tiro passage 34,
  Shipti inn 26, Sibtu ask 25, Yada lesson 22, Belet temple 21, Ada smithy 20, travel
  checkpoint 17, harbour net 14, then the event scenes.
- Added 48 bounded `slice-*` scenarios, all listed in `tools/simulate.test.ts`: advice
  branches opened through the engine's counsel option (selected with `chooseDialogue`),
  Amnit's grain-share and harbour returns, Tiro's guide, Kinyras' share and seal, Sibtu's
  need/refusal paths, Belet's hymn and terminal answers, Yada's lesson/free/who paths,
  Ada's tin contract and return visit, Hannu's passing/grain paths, gate-queue branches,
  Cyprus arrival sleeping outside, and two trimmed day replays for Ugarit/Cyprus events.
  No branch needed forced state: every scenario uses commands the engine accepts.
- Coverage moved from 30 scenarios / 229 nodes / 473 choices to 78 / 171 / 379. The
  collection remains at zero untried answers. Every scenario passes individually and in
  the suite; `pnpm check` 28/28 (22.2s), 2,063 tests in 128 files.
- No new `playtest:review` warnings from the added scenarios. The only repeated-scene
  warnings remain the pre-existing `dlg.travel.checkpoint` double crossings in
  `slice-act-one` / `slice-contract-grain` and the 8-beat `dlg.slice.opening:shore` note.
- Remaining top clusters after the sweep: Sibtu 21, Ada 19, Tiro 23 (mostly advice and
  guide/aim branches behind promises or aim flags), Amnit 22 (board advice and copper
  branches), Shipti 17 (palace-letter chain), travel checkpoint 17, archive baskets 12,
  temple hymn 12, Yada 14, yard pouring 11, Belet 11, Hannu 11.
- Exclusions: none proven unreachable. Every remaining branch has an authored trigger or
  prerequisite in slice content (promises, palace letter, aim flags, event schedules), so
  they are deferred work, not excluded. No new trigger mechanism is required for any branch
  inspected; nothing was forced or marked covered artificially.

## 2026-12-01 — Reachability-ordered coverage sweep: 379 → 347

- Added `coverage:reach`, a pruning pass over every remaining choice condition. It collects
  the authored effect sets for flags, promises, passes, obligations, deeds and journal
  entries, refuses a choice whose condition names an atom no content sets, and treats
  `not`/`any`/`all` conservatively. It also checks that every node is reachable from the
  scene start, entries or counsel hub. No remaining condition atom failed and no node was
  graph-unreachable, so reachable and raw counts match at every scene; the ranking is now
  auditable per scene.
- Worked the largest clusters down instead of the cheapest scenes: Tiro aim revision through
  the prologue, checkpoint pay/argue/seal/worked/stood variants, Ada tin contract and blade
  follow-ups, Yada who/asked/practice paths, Amnit copper/measure/refusal/again-palace,
  Shipti who/letters, Sibtu greeting, and the Tiro booked/again paths.
- Two return-entry defects surfaced and were fixed in content rather than routed around:
  accepting Amnit's grain-share wrote no `journal.slice.amnit-met`, so the next visit could
  not use the `again` entry; and accepting Ada's tin contract wrote no `ada.tin`, so the
  return visit always opened `light` instead of `again-tin`. The content guard records both
  mechanical changes with the reason.
- Coverage moved from 78 scenarios / 171 nodes / 379 choices to 99 / 151 / 347.
  Every scenario passes individually and in the suite; `pnpm check` 28/28 (25.4s), 2,084
  tests in 128 files. No new `playtest:review` warnings; only the pre-existing checkpoint
  double crossings and the 8-beat opening remain. `docs:check` clean.
- Remaining clusters and reasons (all reachable, merely unwritten): Sibtu 20 needs the
  refugee-ask help/refusal journals or the cloth bundle; Amnit 18 needs the law-event
  `promise.law.amnit` for board advice and the copper/harbour re-entry branches; Tiro 17
  needs palace suspicion for checkpoint advice, `knack.customs` for the guide favour, and
  prologue aim flags; Shipti 16 needs the palace-letter chain and the brother promise;
  Ada 12 needs the hospitality bench promise; archive baskets 12, temple hymn 12, yard
  pouring 11, Belet 11 and Hannu 11 are event/conditional branches whose scenes need the
  matching scheduled event; checkpoint 9 needs the temple-hymn custom knack or the guide
  wage flags; Yada 9 needs counsel re-entry loops.
- Structural exclusions: zero. The pruning found no condition naming an atom no slice
  content sets and no node unreachable from its scene, entries or counsel hub; no missing
  engine or trigger mechanism is implicated by the remainder. This is a measured result,
  not a blanket claim: the only defects found were the two dead return entries above, and
  both are fixed.

## 2026-12-01 — M8c — Coverage sweep and chain-level reach

- Added 55 bounded `slice-*` scenarios across the opening/arrival, Sibtu, Amnit, Tiro, Shipti,
  Ada, Hannu, Kinyras and Yada clusters; all are registered and pass individually and in
  `simulate.test.ts`.
- `coverage:choices`: 99 scenarios / 151 unvisited nodes / 347 untried answers →
  **154 / 124 / 267**. `coverage:reach`: **267 reachable / 267 raw, 0 structural exclusions**
  using whole-conjunction producer chains; `--list` prints per-choice verdicts and the top
  cluster table is in `TOOLING.md`.
- Fixed one content defect: removed `dlg.cyprus.ada.smithy:light/i-have-the-two`, dead because
  the tin contract entry moves the scene to `again-tin`; `content:guard --update` records why.
- Verification: `pnpm check` 28/28, 2,139 tests in 128 files; `playtest:review` 0 replay
  warnings (content-wide candidates unchanged, recommendation still the pre-existing Amnit
  hidden-answer note); `docs:check` clean. No engine or save-schema change; nothing committed.

## 2026-12-01 — M8c — Scheduled events and refugee chains

- Added 18 bounded scenarios: baskets (truth/lie/expects), Belet first meeting and re-entry,
  the scheduled short hymn (keep/short/cannot/leave), Sibtu refugee help/refuse/lend and cloth
  advice, Hannu palace errand and grain delivery, Tiro aim revisions.
- Event chains now replay instead of being inferred: baskets after the Yada lesson, hymn after
  Belet's scheduled mystery, refugee after `need/tomorrow-then`. The previous queue-starvation
  claim was wrong; resolving night-watch/water-line releases the authored event.
- `coverage:choices`: 154/124/267 → **172/90/213**. `coverage:reach`: **213/213 reachable,
  0 structural exclusions**; refreshed per-choice table in `TOOLING.md`.
- Removed unreachable `amnit.meeting:greet/i-have-the-measure` (contract only opens in the same
  scene, so the greet entry can never see it); `content:guard` records the reason.
- Verification: `pnpm check` 28/28, 2,157 tests in 128 files; `playtest:review` 0 replay
  warnings; `docs:check` clean. No engine or save-schema change.

## 2026-12-01 — M8c — Residue clusters and structural finding

- Added 19 bounded scenarios closing the named residue: Sibtu after-cloth/refusal/counsel,
  Tiro re-entry aims/cost, Amnit harbour and laughs, Shipti late-letter and counsel, checkpoint
  customs, plus omen branches.
- `coverage:choices`: 172/90/213 → **191/79/184**. Named clusters: Sibtu 10→4, Tiro 8→6,
  Amnit 8→5, Shipti 9→0, checkpoint 9→7.
- Found one real scene-entry block: `sibtu.ask:bundle-missing` requires `carries.sibtu-cloth`
  without `sibtu.cloth-taken`, but every producer sets both; named in the exclusion list.
- Verification: `pnpm check` 28/28, 2,176 tests in 128 files; `playtest:review` 0 replay
  warnings; `docs:check` clean. No engine or save-schema change.

## 2026-12-01 — M8c — Residue closed per-choice

- Added 9 bounded replays: Sibtu roof/again/leave, Tiro advice loops, Amnit again/harbour measure,
  and five checkpoint guide paths (paid, broken, favor kept/broken, thanked) plus
  `let-ilu-habdu-speak`.
- `coverage:choices`: 191/79/184 → **200/74/165**. Named clusters: Sibtu 4→1, Tiro 6→3,
  Amnit 5→3, Shipti 0→0, checkpoint 7→0.
- Removed dead `amnit.meeting:laughs/i-have-the-measure`; contract opening always moves entry
  to `again`/`again-harbour`. Content guard records the reason.
- Added player-facing `unavailableNote`s to all remaining hidden answers except the accepted
  checkpoint pair; the Amnit hidden-answer review warning is gone.
- Exclusions recorded for `sibtu.ask:bundle-missing/take-the-bundle` (structural),
  Tiro checkpoint advice trio (palace suspicion >= 2), and Amnit board trio
  (`promise.law.amnit`).
- Verification: `pnpm check` 28/28, 2,185 tests in 128 files; docs clean. No engine or
  save-schema change.

### Verification repair (same pass)

- Added `slice-amnit-harbour-measure`, so both Amnit measure routes are exercised; only the
  three board choices remain excluded.
- Resolved the remaining playtest content warnings: Amnit's promise answer now writes a
  journal trace; the grain-share-taken, Ada tin and caravan nodes gained closing beats; the
  caravan help answers now spend or restore stamina. Playtest now reports only the accepted
  checkpoint hidden-answer pair and the opening:shore handoff.
- Exclusion table corrected to the measured seven entries and checked against
  `coverage:reach -- --list`: Sibtu 1, Tiro 3, Amnit 3, Shipti 0, checkpoint 0.

### M8b closeout — defer the human pass and correct status (2026-12-01)

- Kept the M8b-T06 human-playtest box open but deferred it until after M9 opens the roads.
  The later session will cover all three Cyprus collection routes, one walk-away and return,
  the force beat, and the new Act I travel chain in one pass. Automated checks cannot judge
  the prose, but spending human time twice would be worse.
- Corrected `STATUS.md`: the locale catalog is 1,432 keys, not 1,414, and the catalog path
  no longer carries stray spaces and backticks.

### M9 Act I opened — planning gate (2026-12-01)

- Created `docs/milestones/M9-act-i.md` from the production-wave plan: a nine-destination
  slate within the 8–10 ceiling, the sixteen region deliverables, and tasks gated on
  dossiers and the phase table before any content.
- T01 is the research gate. The road opening follows as T02, reusing routes, services,
  gates and scenes; the consolidated human playtest is T08, after the roads are playable.
- No M9 content was authored in this step.

### M8b agent speedrun — the settlement loop (2026-12-01)

- Replayed the collection, its defer/pay/return/threaten/wait branches, and the silver,
  witness, step-back and bluff variants. All ten scenarios pass, but the first pass exposed
  a structural gap: the collection moved the promissory flags while the arc never reached
  `ledger-settled`, and the next day re-opened the collection instead.
- Root cause: `evt.cyprus.amnit-arrives` and the arc's `island-check` beat both presented
  `dlg.cyprus.amnit`; then the director chose the next beat before the presented scene's
  effects existed. The arc stayed on a beat whose next branch depended on its own outcome.
- Fixes: the arrival event now hands the conversation to the collection arc; the arc goes
  from terms directly to collection; the director resolves a presented beat's next step
  after the scene, but does not play two beats in one day; a direct dialogue handoff marks
  the matching arc beat as presented. The deferral entry is respected when the arc opens
  the collection.
- Added settlement coverage to the force, silver and witness scenarios; all three now reach
  `ledger-settled`, settle `promise.amnit.witness`, and end with no pending scene. Updated
  the arc/director tests and the Status render fixture.
- This is an agent speedrun, not human evidence: M8b-T06 remains open for the deferred
  post-M9 session. `pnpm check` 28/28, 2,186 tests in 128 files, 35.7s.

### M9 road opening — dossiers, phase tables and playable spine (2026-12-01)

- Chose the final nine-destination slate: Ugarit, Cyprus, Byblos, Kadesh, Hattusa, Rhodes,
  Knossos, Pylos and Mycenae. Kadesh is the researched Canaanite inland node; Rhodes is the
  sea-road hinge; the paired Cypriot, Cretan and mainland candidates are resolved to the
  existing or named destinations.
- Wrote a dossier with all ten template sections and a phase table for every in-scope
  destination. The dossiers record sources, unresolved claims and the fact that independent
  historical review is still open (M9-T07). No reviewer is invented.
- Authored the road as eight existing route atoms with scheduled services, one hard
  Kadesh–Hattusa requirement (Akkadian basic or Carchemish court standing) and one-time
  arrival events that unlock the next route. There is no new travel subsystem, clock,
  currency or reputation meter.
- Added Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and Mycenae as route nodes with
  markets, passage and phase membership; added the Anatolian and Aegean regions and phases,
  plus Canaanite, Hittite and Mycenaean Greek language families. The wider destination
  activities, cast, factions and per-destination storylets remain open.
- Added shared road-opening storylet pools and replayed the chain. The intended scenario
  runs Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae
  with every arrival flag set and no pending scene; the gate scenario is refused at Kadesh
  without Akkadian or court standing. The three M8b Cyprus collection routes were replayed
  after the travel changes and still reach settlement.
- This is agent scenario evidence only. No human playtest or browser session was performed;
  M8b-T06 remains unchecked and deferred to the single consolidated session after the roads
  are playable.

### M9 road invariants — replay-asserted arrival and director order (2026-12-01)

- The M9 road replay now opens through `newGame`, follows the Cyprus arrival into the Amnit
  collection, settles it, returns to Cyprus and arrives a second time, then walks the full
  Byblos–Mycenae chain. It asserts two `JourneyArrived` events at Cyprus against one
  `evt.cyprus.arrival` firing and one arrival-scene presentation, so a second arrival cannot
  silently replay the scene.
- Added replay assertion matchers for partial-event counts, ordered event subsequences and
  no-repeat-per-day checks. The road asserts the collection's `FlagSet` precedes its
  `ArcAdvanced`, and no arc advances twice on one in-world day.
- Fixed the director cause this exposed: a beat whose successors were all condition-blocked
  was advanced again every day. The stranded check now evaluates conditions and only strands
  a beat after it has played, so an unplayed collection remains presentable while a played
  dead end stops repeating.
- Added a `narrative:check` guard that refuses any event whose scene belongs to an arc beat,
  closing the `evt.cyprus.amnit-arrives` defect class. No current event claims an arc scene.
- Together the road replay and that gate assert all four invariants: single arrival-scene
  presentation, effects-before-advance ordering, one arc beat per day, and no event claiming
  an arc-owned scene.
- Re-ran the intended road (`scenario.m9.act1-road`), the Kadesh gate refusal
  (`scenario.m9.act1-road-gate`) and the three M8b collection routes
  (`scenario.slice.amnit-collection`, `-silver`, `-witness`) in the same session; all pass.
  The road also orders the arrival event's `CharacterMoved` effect before its scene and the
  collection's `FlagSet` before `ArcAdvanced`. `pnpm check` 28/28, 2,219 tests in 128 files;
  `pnpm docs:check` green. Agent evidence only: no human playtest or browser session, and
  M8b-T06 remains unchecked and deferred. Nothing was committed, pushed, merged or opened as
  a pull request.

### Speedrun branch sweep — 20 headless and 3 browser passes (2026-12-01)

- Ran 20 distinct authored branches end to end: the M9 road and Kadesh gate, the act-one
  slice, seven Amnit collection/deferral routes, both Shipti counsel routes, the three
  checkpoint routes, Ada's blade, Tiro's revised crossing and Sibtu's news. Every run now
  has zero errors; the only refusals are the Kadesh gate's two deliberate refusals.
- The sweep exposed silent scenario drift: 13 scenarios had commands that no longer matched
  the pending scene, and `pnpm check` still called them green. The runner now fails on any
  rejected step unless the scenario declares `expectRejected`. Trimmed 22 stale commands from
  the M9 road and 57 more from 12 other stale branches; marked the gate's two refusals as expected.
  `playtest:review` now reports declared refusals as notes, not errors.
- Browser passes covered the opening arrival, buying grain and booking/boarding the Cyprus
  crossing, the harbor check, the inn room, and Shipti's held-letter branch. The repeated
  scene warnings are travel/re-entry repeats; the stamina clamp is the guard working at full
  reserve. No new content or route was added.

### M8b/M9 documentation precondition audit (2026-12-01)

- Verified the M8b deferral at `0fd3be2`: the human-playtest box in
  `M8b-situations.md` stays unchecked; the note defers it until the M9 road/travel pass and
  names all three Cyprus collection routes, one walk-away/return, the force beat and the Act
  I travel chain. The same commit recorded `content/locale/en.json` at 1,432 keys and the
  active task as M8b-T06 automated pass complete, human sign-off deferred.
- HEAD `90ed553` has since advanced the handoff to M9-T03 and the measured catalog to 1,641
  keys. STATUS now carries the M8b checkpoint alongside the current count so neither number
  is mistaken for the other.
- Added the M9 region-artifact table: `region.levant`, `region.cyprus`, `region.anatolia` and
  `region.aegean` each name their governing phase and destination dossiers. Checked every
  destination, route and region pack in `90ed553` against the M9 slate, phase table, route
  table and dossiers; no shipped artifact was missing coverage. The travel spine still uses
  the existing route, booking, gate, arrival and situation atoms; no new travel module was
  added.

### M9 content pass, room review and headless preflight (2026-12-01)

- Authored M9-T03 destination texture for Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos
  and Mycenae: 28 destination-specific market/harbor/temple/evening storylets and two new
  places per destination. `content:lint` is 506 entities, 0 errors / 0 warnings.
- Authored M9-T04: Abiram and Teshub-milku as the two new majors, arcs and resolution
  scenes for all four existing majors, seven recurring characters with first/return graphs,
  and 21 local walk-ons. Six major arcs now have resolution and failure states; the Byblos
  road confrontation and the deferrable Kadesh hearing are shipped with speech, silver,
  force, walk-away and journal traces.
- Authored M9-T05: five institutions, the Anatolian and Aegean regional economies, four
  contracts, seven destination knowledge facts, and five interpreters: `char.kadesh.ahat-milku`,
  `char.cyprus.kinyras` and `char.hattusa.kupanta` are T05's, while Yada and Kinyras were
  authored earlier in M7-T04. No new currency, region, loan or temple depository. No new currency,
  region, loan or temple depository.
- Added story/card coverage for the 22 new scene contracts and a room-review record at
  `docs/design/drafts/room-review-2026-12-01-m9.md`. `model:check` is 0 errors / 0 warnings;
  `story:check` and `card:check` are clean. Human design-owner acceptance is pending.
- Ran ten distinct headless branches with `playtest:review --scenario ... --json --strict`:
  the full road, Kadesh refusal, three Cyprus collection routes, deferral/return, Kinyras,
  Belet, Hannu and Sibtu. All ten report `ok: true`; the only refusals are the gate's two
  declared refusals. Raw JSON is under ignored `public/playtests/review-evidence/` and the
  report is `docs/playtests/agent/2026-12-01-m9-content-preflight.md`. This is agent
  evidence, not human evidence; it does not tick M8b-T06 or T08.
- `pnpm check` is 28/28 with 2,263 tests. `canon:check` and `timeline:validate` are clean.
  Open: one scenario per major arc (the bare runner cannot open an arc-owned resolution
  scene after a first meeting), 338 untried choice answers, human room acceptance, an
  independent historical reviewer, the five browser preflight sessions, and T08. No commit,
  push, merge, pull request or human playtest was made.

### M9-T06 close-out, arc scenarios and evidence (2026-12-02)

- Closed the scenario gap: all six M9 majors now have a settled scenario and a
  defer → return → refuse scenario (Abiram, Teshub-milku, Belet, Hannu, Sibtu, Kinyras).
  The director keeps a presented beat current until its scene ends, so a walk-away can be
  offered again, and `presentArcScene` dispatches the current authored beat through the
  same `advanceBeat` path. All twelve runs pass with zero rejections.
- Fixed the new arc ending scenes: their final nodes had no choices and no next dialogue,
  so the scene could never close. Added a closing answer, and `model:check` now fails any
  dialogue node in that shape.
- Made `coverage:choices` a gate. It counts only accepted scenario choices, reports
  untried answers against `content/quality-baseline.json`, and supports
  `--update --reason`. This pass began at 338 untried answers and ends at 284, all 284
  explicitly baselined with a reason; 0 unexpected.
- `scenario.m9.act1-road` passes and now asserts `journal.slice.mystery` is absent while
  reaching Mycenae, so the full travel chain and the mystery-free persona path are one
  recorded run. Added a `notContains` scenario assertion for that proof.
- T07 is blocked, not claimed: the independent-review subagent was refused before work
  began with `freebuff_catalog_stale` (409). Record:
  `docs/design/drafts/t07-independent-review-blocked-2026-12-02.md`.
- T07b is partial: one rendered browser session completed (title → intro → Ugarit arrival
  → first choice, no console errors; the post-choice scene was not visually confirmed).
  Four more were blocked when the browser
  stopped drawing because the Freebuff window was covered. Record:
  `docs/playtests/agent/2026-12-02-m9-browser-preflight.md`.
- `pnpm check` is 29/29 with 2,263 tests in 128 files; `canon:check` and
  `timeline:validate` are clean. T06b human acceptance, T07, four T07b sessions and T08
  remain open. No commit, push, merge, pull request or human playtest was made.

## 2026-12-02 — M9-T07b — Browser preflight finished; four defects fixed

- Completed the five rendered browser sessions (six recorded passes): Ugarit → Cyprus with a
  full crossing, Byblos → Abiram → the caravan north, the Kadesh ford hearing with deferral
  and return, a fresh Perilous game through the gate branch and the temple, and a checkpoint
  load into the Cypriot arrival and inn.
- Fixed what the passes found: seven destination intros carried literal `\n` escapes;
  no place in the seven new destinations listed anyone, so every M9 dialogue was
  unreachable; the Byblos confrontation stranded off-screen on the first travel day; and
  `markStranded` killed a beat whose scene was still on screen.
- Guardrails: `content-lint` errors on a literal escape and on a cast speaker no place
  lists (both with tests); `scenario.m9.abiram.road-present` drives the real talk → book →
  travel → arrival → director path; a director unit test pins the on-screen beat.
- Corrected the `cyprus-arrival` checkpoint, which replayed 7 of 12 steps and landed
  mid-crossing. Wrote `docs/playtests/human/2026-12-02-m9-t08-session-script.md` for T06b and
  T08 — a preparation note, not evidence.
- `pnpm check` is 29/29 with 2,269 tests; `coverage:choices` 215 scenarios, 284 untried, all
  baselined. T06b human acceptance, T07 (still `freebuff_catalog_stale`) and T08 remain open.
  No commit, push, merge, pull request or human playtest was made.

## 2026-12-02 — M9-T07b/T06b — Preflight findings closed; room inventory recorded

- Closed the five findings the browser preflight left open, each reproduced first in the
  running game and shown fixed after: the recap card is now a panel in the reading column
  (no backdrop, no `aria-modal`, cleared when the player navigates) instead of a modal that
  ate the first click; passage descriptions no longer quote a fare the road-fare knack
  lowers; the interpreter line pluralises ("1 shekel"); the reading rail's minimum is 11.5rem
  and header words wrap, so 816px leaves 143px of text instead of 122px; and reachability is
  proven at all nine destinations.
- Guardrails: `findQuotedFareIssues`; `findUnplacedCastIssues` extended to phase-state cast
  and place casts outside the destination cast; `src/content/m9-reachability.test.ts` (every
  resident face opens a scene, three idle days strand no arc); `src/ui/layout.test.ts`; the
  card's markup and the store's navigation clear; place-screen scan for "1 shekels"; the
  services test refuses a fare in prose.
- T06b: mechanical inventory in `docs/design/drafts/t06b-inventory-2026-12-02.md` found
  nothing missing in scope (nine destinations, seven arcs with endings, eight situations,
  41 characters, 9 factions, 4 economies, 5 interpreters, 30 facts). No filler authored.
  Emar's castlessness is by design.
- Verification: `pnpm check` green, 2,289 tests in 130 files; `content:lint` 506 entities
  0/0; locale re-extracted (2,118 keys). Human acceptance, T07 and T08 remain open; no
  commit, push, PR or human playtest was made.

## 2026-12-02 — M9-T07 — Source check of the historical claims

- The subagent review route still refuses with `freebuff_catalog_stale` (409), so the ten
  load-bearing claims were checked against published sources directly instead. Verdicts,
  findings, fixes and citations in `docs/design/drafts/t07-source-review-2026-12-02.md`.
- Fixed: `codex.shekel` and `codex.mina` asserted fifty shekels to the mina as local fact;
  Ugarit's own tablets are argued to count sixty, so the prose now leaves the count open and
  rests on the talent's 3,000 shekels. Fixed: Shipti, a Cypriot, said "Alashiya" three times
  after `codex.cyprus` told the player islanders never use the name.
- Accepted without change: the Hattusa guard named Tudhaliya (narrow Hittite name stock; the
  provenance says `fictional`), and the dossiers' "general" bibliographies (M10 documentation).
- Verification: `pnpm check` 29/29 (55.6 s), `docs:check` 0 problems, `canon:check` 0, `timeline:validate` 0, `locale:check` 2,118 keys 0 problems after re-extract.
- Notes: this is the author's reading, not the independent read T07 asks for. The milestone
  row now needs one person to accept or refute the verdicts; T07 stays open.

## 2026-12-02 — M9-T07b — Preflight of the whole slate

- Added `tools/m9-preflight.ts` and `pnpm preflight:m9`: 14 mechanical checks over the
  packs (slate, places, place cast, storylet pools, cast tiers, arcs, situations,
  dialogue graph, institutions, languages, economy, knowledge, placeholders, mina inert).
  14/14 pass.
- Record: `docs/playtests/agent/2026-12-02-m9-t07b-preflight.md`, pass/fail and evidence
  for every T03–T06b item; T08 sheet `docs/playtests/human/2026-12-02-m9-t08-session-sheet.md`
  with what to play, what to watch and the one T07 disposition question.
- Fixed: `model:check` warning in `dlg.byblos.abiram.meet` (`close` had one beat and one
  plate); now 0 errors, 0 warnings.
- Verification: `pnpm check` 29/29; `preflight:m9` 14/14; `content:lint` 0/0 (506 entities);
  `model:check` 0/0; `card:check` 0; `story:check` 0; `coverage:choices` 284/284, 0
  unexpected; `price:check` 0; 12 arc replays and the road, gate and persona scenarios
  replay; `vitest` m9 10/10.
- Notes: agent evidence only. T08, Gate C, T06b's human acceptance and T07's independent
  read remain open and are not claimed. Nothing committed.

## 2026-12-02 — M9 art — Byblos set, guardrails generalised

- Generated and wired the Byblos set: `art.byblos.hero`, `art.byblos.landing-clerk`,
  `art.byblos.harbour`, `art.byblos.market`, `art.byblos.temple`, `art.byblos.quarter`,
  `art.byblos.abiram`, `art.byblos.nebet`. Byblos intro split into two beats with two
  plates; its four places no longer borrow Ugarit/Cyprus pictures.
- Rejected the first take: classical Doric pediment, tiled roofs, photo-real rendering,
  parchment scroll. Locked the Bronze Age prompt in `t06b-inventory-2026-12-02.md`.
  Generation stopped at the image-service quota; six destinations and their places and
  portraits remain in debt.
- Guardrails generalised: `m9-reachability.test.ts` now derives destinations from the pack
  instead of listing nine ids (Emar is skipped structurally because it casts nobody), and
  `pnpm preflight:m9` adds a map-position check (every destination in bounds and unique).
- Verification: `preflight:m9` 15/15; `art.test`, `m9-reachability`, `map.test` 360 tests
  pass; `content:lint` 0/0; `model:check` 0/0; `pnpm check` 29/29.
- Notes: agent evidence; production art remains M18. Nothing committed.

## 2026-12-02 — M9-T06b art — destinations, portraits and map labels

- Generated and wired the remaining destination sets: Kadesh, Hattusa, Rhodes,
  Knossos, Pylos and Mycenae (hero, second beat, four places each); regenerated
  the Byblos hero and temple.
- Wrote a culture-specific `appearance` brief for all 41 characters and generated a
  portrait for each, replacing goods and place pictures.
- Added `src/ui/mapLabels.ts`: edge anchor, label stacking and region-label fit, with
  `mapLabels.test.ts` and preflight check 16 `map-label-fit`.
- Verification: `pnpm check` 29/29; `pnpm preflight:m9` 16/16; art/beatArt/copy tests
  green; world map inspected in the running dev server.
- Residual: Byblos hero sail still fore-and-aft; Byblos temple reads as a temple
  kitchen; Pylos porch reads slightly classical; Knossos roofs still red slabs.

## 2026-12-02 — M9-T06b art — portrait and dress review

- Opened all 41 portraits; regenerated 30 against rewritten culture-specific briefs.
- Added `src/ui/portraitBriefs.ts` + test: hair/garment/culture tokens, no shared
  head+garment within a destination, duplicate briefs fail.
- Verdicts and residuals: `docs/design/drafts/portrait-review-2026-12-02.md`.
- Verification: portrait/art tests and preflight 16/16; People screen loaded in play.

## 2026-12-02 — M9-T06b art — portrait pass, second round

- Rewrote the thirteen outstanding briefs so the leaking object is replaced by the
  period substitute (clay tablet and cut reed, clay tally tokens, bronze-headed mallet,
  hide-faced wicker shield, rope-looped hide apron, clay weights at the bottom of the
  warp, barley bowl) and changed pose where the hand-held prop was the cause: Tudhaliya
  and Thrasymedes now carry no blade in frame and work their shields; Iason's cloak is
  knotted rather than pinned.
- Regenerated Teshub-milku, Tudhaliya, Echephron, Elektra, Klymenos, Kinyras, Kinyras II,
  Thrasymedes, Iphigenia, Iason, Melantho, Phaedra and Yada, opening every result before
  moving on; four took repeated attempts.
- Extended `src/ui/portraitBriefs.ts`: modern-object tokens, a required closure, a
  required hand action. The test fails on a button/buckle/pencil brief, on a brief with
  no closure, on idle hands, and on the duplicate/lookalike fixtures; it passes on the
  real 41. 24 content briefs were amended to satisfy the new rule (no art changed).
- Verification: `portraitBriefs.test.ts` 8/8; `art.test.ts` 398; all 41 read as contact
  sheets at review size and the People cast list loaded in the dev server.
- Residual: Tudhaliya's spearhead still washes gray; Yada's tablet marks read as angular
  signs; Cyprus lists two people named Kinyras.

## 2026-12-02 — M9-T06b art — Tudhaliya and the in-app cast read

- Re-generated Tudhaliya twice at the cause: once naming the bronze leaf head with its
  patina and rawhide lashing (the blade finally painted bronze, but the model added a metal
  belt buckle), then framing the portrait from mid-chest up so no belt can appear. The filed
  plate shows a bronze helmet, a patinated bronze leaf head, a cord-laced neckline and a
  rope waist, with no steel, buckle or button; the brief and the catalogue alt now say
  exactly that.
- Read the whole cast in the running app without the frozen deep scroll: the People list
  was seeded in three batches (14/13/13) and every row rendered its own portrait — 41
  portraits, 41 distinct sources, nothing matching good, place, hero or beat art.
- Verification: `portraitBriefs.test.ts` 8/8 (the deliberately bad brief still fails on
  button/buckle/pencil and on the Hittite culture token); `art.test.ts` 398;
  `pnpm check` 29/29; `pnpm preflight:m9` 16/16.
- Residual: Yada's tablet marks read as angular signs; Cyprus lists two people named
  Kinyras.

## 2026-12-02 — M9-T06b art — anachronism and anatomy review

- Read all 41 portraits for modern garments, hardware, hair, bodies and anatomy.
  Found: boards and feather quills where a clay tablet was asked for (nine scribes),
  T-shirt sleeves and a laced Renaissance bodice on tunics, oiled bodybuilder torsos on
  nine working men (the Spartacus/Ben Hur look), belt buckles, bandoliers, daggers,
  metal shield bosses, drawstrings and artist signatures, and neat side-parted 1950s hair
  on Hannu and Tiro. Amnit briefly grew horn-like spikes from her head-band.
- Regenerated 16 plates (Abiram, Qart, Sido, Kinyras II, Ili, Amnit, Yada, Echephron,
  Nebet, Shapshu, Kore, Elektra, Teshub-milku, Kupanta, Hannu, Thrasymedes, Tiro), filing
  only plates that actually improved; rewrote their briefs and alts to describe what is
  painted, not what was hoped for.
- Checked all seventeen women against their roles (smith/workshop owner, water seller,
  merchant, bread seller, palace runner, temple singer, gate and temple scribe, olive
  presser, wool factor, rope maker, clerk, loom worker, road scribe, innkeeper, weaver):
  none is shown as a soldier, porter, stevedore or shipmaster and none is sexualised.
- Guardrail still fails the bad fixture (modern button/buckle/pencil, no Hittite dress,
  idle hands) and passes the real 41.
- Verification: `portraitBriefs.test.ts` 8/8; `art.test.ts` 398→406 with new alts;
  `pnpm check` 29/29; `pnpm preflight:m9` 16/16; `copy.test.ts` and `portraitBriefs.test.ts` 10/10 (gray, not grey, in visible copy).
- Residual: brimmed cone headwear (Teshub, Kupanta, Thrasymedes), Hannu's clay lumps
  reading as stones, Yada's marks reading as letters, and two people named Kinyras.

## 2026-12-02 — M9-T06b art — review closed: rename, scene plates, one record

- Renamed Cyprus's second Kinyras to **Pygmalion** (`char.cyprus.pygmalion`,
  `art.cyprus.pygmalion`, `pygmalion.family-story`, portrait moved to
  `pygmalion-portrait.jpg`) and swept role data, family, manifest, lineage and recognition
  tests, the app render test, the art catalogue, cast, dossier, milestone and quality
  baseline. The Cypriot name stock has no such name, so `culture.cyprus.harbour` now lists
  him as a reasoned exception instead of adding a legend to the stock.
- Regenerated Hannu and Yada once more, and rewrote both briefs to what the filed paint
  actually shows: Hannu's plain slit neckline and two cords, Yada's blank unmarked tablets.
- Repainted seven scene plates that were wrong at full size — `opening-oil`,
  `cyprus-copper-board`, `knossos-record`, `mycena-grave`, `ugarit-cloth-settle`,
  `belet-offering-mat` and the legacy `cyprus-kinyras` broker — and rewrote their alts.
- Read the other 214 plates on eight contact sheets and opened nineteen full size; every
  plate now has a verdict in `docs/design/drafts/portrait-review-2026-12-02.md`, and the
  seven habits the model will not drop are named there with the route to fixing each.
  Collapsed the two review documents into that one record.
- Verification: art/brief/copy suites 418 passed; `pnpm check` 29/29; `pnpm preflight:m9`
  16/16. `public/review2` and `public/tmp-check` deleted. Nothing committed.

## 2026-12-02 — M9-T06b art — unique names, regional cast, one style

- Names: the cast already had one name per person after the Pygmalion rename, so the rule
  was written down instead. `validateUniqueNames` fails a duplicate unless the later person
  is numbered II, III or IV, in the same family and born after the ancestor (BCE dates
  compared through the calendar, not as strings). `validateCastCultures` requires every
  character to declare a culture its home town lists, and keeps the town's own culture at
  three residents in four. Both run in `narrative:check`; eight unit tests cover them.
- Ethnicity: 21 characters had no culture and two Byblos residents carried the coastal
  culture in a Canaanite town; all 23 were assigned their home town's culture. Kadesh now
  lists its Hittite garrison, and eight Hittite day/night ambient observations were authored
  for the yard there so the ambient gate is satisfied by content, not by an exemption.
  Aegean, Hittite and Canaanite cultures gained name stocks built from the elements their
  names use, so their people are checked at all.
- Art: re-read the twelve plates whose briefs failed the widened regional-dress check and
  corrected ten briefs to the paint (Qart's rope, Iphigenia's grain bowl and two braids,
  Shapshu's cloak on her shoulders, Baal-yaton's belt ring, Melantho's tunic under the
  apron, Ili's and Sido's sleeveless tunics, Agamemnon's chest wrap, Klymene's head-cloth,
  Dorieus's two keys). Recorded the button plackets the earlier review missed on
  Baal-yaton, Dorieus and Nestor's attendant.
- Method: `tools/art-style.ts` holds style v2 and the 37-item exclusion list;
  `pnpm art:prompt` builds every prompt from it; `tools/art-style.test.ts` pins the tool to
  `docs/ASSETS.md`. `docs/ASSETS.md` §3 now explains why the model repeats itself (classical
  prior, no negative channel or seed, token bleed, no crop step) and the two-re-roll rule;
  `docs/NARRATIVE_SYSTEMS.md` §7 records the name and culture rules.
- Verification: culture/art-style/brief suites 29 passed; `pnpm check` 29/29;
  `pnpm preflight:m9` 16/16; `ambient:check` 74 observations, 0 problems; coverage 70
  warnings, all accepted. Nothing committed.

## 2026-12-02 — M9-T06b art — the prompt method run end to end

- Rebuilt the three placket plates through `pnpm art:prompt` with the locked block and the
  exclusion list. Baal-yaton (sleeveless tunic, bone toggle, striped shawl, staff) and
  Nestor (alone in frame, plain wall, staff, seal ring) pass at full size. Dorieus lost the
  belt buckle and the two-masted ship but kept three chest fastenings after the second take,
  so the method stops and `docs/ASSETS.md` records the route rather than a third roll. All
  three first takes returned a two-masted background; Baal-yaton and Nestor also carried the
  placket and a chimney.
- Re-read all 41 portraits on two contact sheets and opened nine full size. Seven briefs
  described paint that is not there and were corrected: Klymenos (tally tags and wooden
  boards, not clay tokens), Huzziya (coiled rope and two poles, not a whip and a stick),
  Iason (two-masted background boats), Kore (wooden board, not a clay tally), Qart (one rope
  over the shoulder), Shapshu (wooden cloak toggle) and Teshub-milku's US spelling.
- Paint-only defects are now named with routes in `docs/ASSETS.md`: Dorieus's fastenings,
  Huzziya's eyelets and signature, Karpathos's riveted pad and signature, Klymenos's boards,
  two-masted backgrounds on Iason and Tiro, board-like tablets, knit sleeve seams, makeup
  and the brimmed caps. No exemption, baseline entry or relaxed rule was added.
- Verification: art/brief/copy/art-style/culture suites 439 passed; `pnpm check` 29/29;
  `pnpm preflight:m9` 16/16; `docs:check` 0 problems. Nothing committed.

## 2026-12-02 — scene composition and the lived-in frame

- Added four scene directions to `tools/art-style.ts` — `lived-in`, `sacred`, `open-landscape`,
  `water` — each requiring a camera position, a named light source, three depth layers, signs of
  use or weather, a palette and a one-line statement of what the picture is for. `pnpm art:prompt`
  takes `--preset`; `--compact` emits the generation-ready form under the generator's 2000-character
  limit with the same direction and the core exclusions. Tests fail a preset that loses a field, a
  compact prompt over the limit, or a document that has drifted from the presets.
- Rebuilt three scene plates and filed them: `byblos-temple` (forecourt, doorkeeper, servant pouring
  oil, woman with barley cakes, dog, firelight), `rhodes-shrine` (two keepers at a fire in a low room
  open to the hills) and `travel-empty-sea` (empty dawn swell, broken spar, no boat, no land). Alts
  rewritten to the paint.
- `pylos-hero` was attempted three times and refused: every take returned a thatched village house
  or a farm of tiled roofs, never an ashlar palace. The old plate stays and the route is recorded.
  Byblos and Rhodes each carry one named artifact (a dressed plinth with an incised mark; a wicker
  fire basket and a second elder). No exemption was added.
- Verification: art-style suite 9 passed; `pnpm check` 29/29; `pnpm preflight:m9` 16/16;
  `docs:check` 0 problems. Nothing committed.

## 2026-12-02 — M9-T03 finished: matrix, arrivals, destination texture

- Derived the destination × phase matrix mechanically instead of trusting the inventory:
  `tools/destination-matrix.ts` reads `phase.destinations` and counts destination-owned
  storylets per pool. It found that all seven new destinations shared one
  `evt.act1.road-arrival` and owned no arrival of their own, and that the four activity
  pools were present but borrowed the shared road-opening pool alongside their own.
- Authored seven destination arrival storylets (Byblos, Kadesh, Hattusa, Rhodes, Knossos,
  Pylos, Mycenae), each with its own flag, manifest entry and locale keys, so every pair
  now owns four activities and an arrival. Counts after the pass: Byblos, Kadesh, Hattusa,
  Rhodes, Knossos, Pylos and Mycenae 4 + 1 each; Emar 4 + 1; Cyprus 7 + 1; Ugarit 11 + 1
  (the home port keeps its prologue pools). The matrix is a gate now: it fails a pair under
  four activities or missing a pool.
- Rebuilt two play-visible plates through the presets: `cyprus-arrival` and a new
  `emar-hero` (Emar no longer borrows `art.land.levant`). Alts rewritten to the paint.
- Refused three heroes after two takes each and kept the existing plates: `ugarit-hero`
  (modern hats, tiled roofs, crenellations), `kadesh-hero` (crenellations, then modern
  shorts and a signature), `hattusa-hero` (a crenellated castle both times). Routes
  recorded in `docs/ASSETS.md`. No exemption was added.
- Verification: destination matrix + art + copy suites 413 passed; `pnpm check` 29/29;
  `pnpm preflight:m9` 16/16; `docs:check` 0 problems. Nothing staged or committed.

## 2026-12-02 — T03 destination heroes through the presets

- Derived the play-referenced destination plates from the destination definitions (hero and
  place ids), not from the directory: 237 art ids are referenced by content overall; the
  destination-owned subset is the heroes and ~35 places, plus borrowed plates for Emar.
- Rebuilt and filed four heroes: `ugarit-harbour` (seen from the water, cedar, one ship,
  bare-headed porters, crenellated citadel far off), `kadesh-hero` (ford, ox-cart, plain-topped
  wall, laundry), `knossos-hero` (court, jars, tally stick, cats, stair) and `mycena-hero`
  (rubble wall, timber lintel, goat track). Alts rewritten to the paint. Residuals named in
  `docs/ASSETS.md` for each.
- Refused four heroes and kept the existing plates, with the exclusion to add next time:
  `hattusa-hero` (timber-framed farm building, helmeted guard), `rhodes-hero` (straw hat,
  trousers, tiled roofs, multi-masted boats), `pylos-hero` (chimneys, three masts, signature),
  `byblos-hero` (classical temple with pediment and columns, tiled roofs). No exemption added.
- The place plates (markets, temples, harbours, archives, workshops, palaces) were not rebuilt
  in this pass and are named as such in `docs/ASSETS.md`.

## 2026-12-02 — T03 place plates: Ugarit attempted

- Crowd prompts failed twice over: `ugarit-market` returned modern dress, a kitchen scale and
  glass bottles; `ugarit-palace-gate` returned paper and pens, Roman helmets and a wall lamp;
  `ugarit-mole` returned straw hats and modern trousers. Rebuilt `ugarit-market` as an empty
  street at the dead hour and `ugarit-temple` as a priest seen from behind; both filed with
  alts. Refused `ugarit-mole` and `ugarit-palace-gate` with exclusions to add next time in
  `docs/ASSETS.md`. Finding: occupied places must be one or two figures from behind, never a
  crowd — the crowd is what the model dresses in modern clothes.
- Second place pass: dead-hour plates for Hattusa, Kadesh and Knossos were filed (`hattusa-market`,
  `kadesh-market`, `knossos-palace`) with named residuals (a metal scoop, a gate lock, a broom and
  a distant house). `ugarit-archive`, `ugarit-high`, `cyprus-yard`, `cyprus-landing` and
  `byblos-market` were refused: modern shirt and bound book, a steamship funnel, glass bottles,
  two-masted boats, and wall light-switches. The rest of each destination's place set is refused
  against the same route rather than ground through one prompt at a time.
- Per-plate attempts then continued where the set-level claim was unsupported:
  `kadesh-ford-low`, `knossos-record` and `mycena-grave` were filed with alts and residuals
  (tablets reading as boards). `rhodes-ropewalk` was refused on a straw hat, trousers and
  boots. The remaining place plates are recorded as not attempted, not refused, so no claim
  rests on an image that was never generated.
- A second per-plate pass ran twelve prompts: the four harbors (`ugarit-mole`,
  `byblos-harbour`, `pylos-harbour`, `rhodes-harbour`), the two archives, `ugarit-workshops`
  and `knossos-workshop`. `pylos-archive` was filed; the rest were refused on shown defects
  (schooner rigs, tiled roofs, glass, a door knob, spoked cart wheels). Harbors are the one
  destination-set collapse, and only for that kind of plate.
- A third pass ran eight more prompts in the requested order: `hattusa-temple`, `knossos-shrine`,
  `kadesh-gate`, `mycena-gate`, `cyprus-smithy`, `byblos-quarter`, `rhodes-yard`,
  `mycena-workshop`. `mycena-gate` and `byblos-quarter` were filed with new alts; the rest were
  refused on modern joinery and modern metal (knobs, hinges, galvanised pails, enamel pots,
  horned anvils, rubber mallets).
- A fourth pass ran the remaining fifteen place plates, all of them, with the proven rule (no
  door leaf, vessel, sawn end, steel, glazing, framed panel or wheel in frame; bare ground,
  walls, straw, cloth, water and animals). Eleven were filed with rewritten alts:
  `ugarit-palace-gate`, `cyprus-inn`, `byblos-market`, `byblos-landing-clerk`,
  `hattusa-palace`, `hattusa-court`, `kadesh-barracks`, `knossos-market`, `pylos-palace`,
  `rhodes-market`, `mycena-court`. Four were refused on shown defects: a camel mural and sawn
  trestle (`pylos-temple`), an artist's signature and T-shirt sleeves (`pylos-landing`), and
  glazed windows (`rhodes-shrine`, `mycena-market`). All four were re-shot in the next
  pass and filed.
- A fifth pass re-ran exactly those four plates with their recorded exclusions as hard prompt
  constraints. All four held and were filed with new alts: `pylos-temple` (plain banded
  plaster, one-piece altar), `pylos-landing` (two figures from behind in pinned sleeveless
  wrap, rope and water only), `rhodes-shrine` (no window, light from the opening) and
  `mycena-market` (bare ground, awnings, stone benches, no glazing). Both rows were then
  settled without hedge: the landing has no mark of any kind in the corner, and the Mycenae
  wall has a plain unglazed recess, not a glazed window. Both are filed.
- M9-T04 verified as one pass rather than re-authored. The slice cast is 6 major, 11 recurring
  and 24 local characters (41 total); each carries an `appearance` brief, a `voice` where they
  speak, and `presence` naming destinations, which is the shape the cast already uses in place
  of a separate itinerary list. Six major characters own seven arcs, and every arc has both a
  `resolutionStates` and a `failureStates` entry reachable through its beat flags. Eight
  situations are authored in the dialogue files (seven arc-anchored, one contract-anchored),
  each with three routes: seven carry speech and silver alongside a force route, and the
  caravan contract carries speech, silver and craft with no force route at all, so every
  situation has a non-violent way through. The Byblos road confrontation and the deferrable
  Kadesh hearing both ship with a walk-away exit that writes a deferred flag and journal
  entry. The record's stale 21-local count was corrected to 24 in the milestone and STATUS.
  `content:coverage` reports 41 characters, 0 errors, 70 accepted warnings and no
  authored-placeholder turn of phrase, checked by the audit script rather than quoted here.
- M9-T05 verified against the data rather than re-authored. Nine institutions already existed
  (palaces, temple, merchant house, harbour board, court, army and communities); the dossiers
  also name craft households at Hattusa and the palace workshops at Knossos, and no craft
  institution existed. Added `faction.hattusa.crafts` and `faction.knossos.crafts` as `guild`
  bodies in the existing faction shape, with territory, interests, a goal and a resource
  statement, listed in the slice manifest and mirrored into the locale keys. The other T05
  content checks out: five interpreters (`char.kadesh.ahat-milku`, `char.cyprus.kinyras` in both
  directions, `char.hattusa.kupanta`, `char.byblos.nebet`, `char.ugarit.yada`), all six
  languages referenced by characters (`lang.ugaritic`, `lang.akkadian`, `lang.canaanite`,
  `lang.cypriot`, `lang.mycenean-greek`, `lang.hittite`), four regional economies
  (`economy.aegean-palace`, `economy.anatolia-plateau`, `economy.cyprus-harbour`,
  `economy.levant-coast`) whose produces/consumes goods all resolve to the thirteen authored
  goods, and ten contracts whose goals reference existing goods only. The one authored rumor
  (`rumor.levant.grain-anxiety`) carries two variants with distortion 0.1 and 0.5, so the
  traveler can be told a faithful version and a wild one. The codex receives its entries from
  the engine and does not re-filter by knowledge, so no player-facing view reads truth.
  `content:lint` 523 entities 0 errors, `locale:check` 2,144 keys 0 problems, `pnpm check`
  29/29, `pnpm preflight:m9` 16/16.
- M9-T06 verified: the destination pools and arc scenarios were already authored, and the
  record was behind the data. Every destination owns all five storylet pools — `evt.act1.<dest>.*`
  for byblos, kadesh, hattusa, rhodes, knossos, pylos and mycena, `evt.ugarit.*` for Ugarit,
  `evt.cyprus.*` and `evt.emar.*` for the two — and no destination relies on the shared
  `evt.act1.road-*` events, which remain authored for arrival as the milestone said. Seven
  arcs have scenarios for settlement and for defer → return → refuse: `m9-arc-abiram-settled` /
  `-defer-refuse`, and the same pair for belet, hannu, kinyras, sibtu and teshub, plus
  `slice-amnit-witness`, `slice-amnit-collection` and `slice-amnit-silver` for Amnit's ledger.
  `coverage:choices` reports 215 scenarios, 136 unvisited nodes, 284 untried answers, all 284
  accepted in the baseline, 0 unexpected. The travel chain is proven by
  `pnpm simulate m9-act1-road`, which reaches Mycenae and asserts `notContains
journal.slice.mystery`; `pnpm simulate m9-arc-belet-settled`, `-defer-refuse` and
  `slice-amnit-witness` run their beats through `presentArcScene`, with the witness run ending
  in `PromiseSettled`. No placeholder or TODO/TBD from the T06 row survives.

## 2026-12-03 — M9-T06b — content completeness and the shared road pools

- Removed the five shared `evt.act1.road-*` storylets; `storyletCandidates` scoped them to
  seven destinations, so any of the ten could draw them.
- Added `tools/m9-t06b-audit.ts`; it derives `docs/milestones/M9-T06b-checklist.md`, where
  every in-scope row is met and the placeholder sweep is empty.
- Verification: `pnpm check`, `pnpm preflight:m9`, `docs:check`, `coverage:choices`.
- The writer's room also ran: `pnpm room:brief` wrote 22 briefs and 22 dated critiques
  sit in `docs/design/drafts/critique-dlg.*`; all 12 stories carry `## Reader` and a dated
  `## Review`. Fixed four male speakers called “she” and four scenes naming a harbor their
  destination lacks. The shared M9 scene scaffolding is recorded, with `prose:lint`'s
  repeated-opening warning (8 findings) as the guardrail.
- Notes: T06b human acceptance, T07’s independent read and T08 remain open.

## 2026-12-03 — M9-T03 — destination activities and texture verified

- `pnpm destination:matrix` is now a real command (`tools/destination-matrix.ts`): it
  prints the 10 destination × phase pairs and exits non-zero on problems.
- Added the `textureProblems` guardrail to the matrix test: intro, night text, market rows,
  place descriptions and day/night event refs; all 10 destinations pass.
- Verification: `pnpm check` 29/29, `content:lint` 518/0, `model:check` 0/0,
  `coverage:choices` 284 accepted / 0 unexpected, `docs:check` 0 problems.
- No content was re-authored; the counts were already 4–11 activities + 1 arrival per pair.

## 2026-12-03 — M9-T04 — cast, arcs and situations verified

- `pnpm cast:matrix` is now a real command (`tools/cast-matrix.ts`): it prints the
  cast tiers, the ending beats each scenario reaches and every situation route, and exits
  non-zero on problems.
- Reachability is derived from the authored scenarios, not from the arcs: a scenario has
  to present the arc scene and assert the ending beat.
- Verification: cast 6/11/24, 7 arcs (6 major with 2/2 endings reached), 8 situations
  with speech/silver/force, `cast:matrix` 0 problems, `check` 29/29, `content:lint`
  518/0, `model:check` 0/0, `coverage:choices` 284 accepted / 0 unexpected,
  `destination:matrix` 0 problems, `docs:check` 0 problems.
- No character was re-authored: the cast, arcs and situations already met the counts.

## 2026-12-03 — M9-T05 — languages, factions, economy and knowledge verified

- `pnpm lore:matrix` is now a real command (`tools/lore-matrix.ts`): languages,
  interpreters, intelligibility edges, institutions, economies, contracts and
  knowledge lessons, exiting non-zero on a missed wiring.
- Authored the gaps: a fee-and-lesson choice for the four interpreters whose fee was
  only declared (Nebet, Ahat-milku, Kupanta, Kinyras); Hittite (Ahat-milku, Kupanta),
  Canaanite (Abiram) and Mycenaean Greek (Klymenos) lessons; knowledge lessons for the
  seven T05 destination facts, including the Cyprus and Ugarit control facts.
- Verification: 6 languages with live lessons, 5 interpreters, 11 factions across the
  five dossier kinds, 4 economies / 13 goods / 10 contracts, 30 facts (27 learned,
  3 beliefs), `lore:matrix` 0 problems, 9 dead lesson nodes recorded as debt,
  `content:lint` 518/0, `model:check` 0/0, `coverage:choices` 299 baselined /
  0 unexpected, `check` 29/29, `docs:check` 0 problems.

## 2026-12-03 — M9-T06 — storylets, scenarios and coverage verified

- `pnpm storylet:matrix` is now a real command (`tools/storylet-matrix.ts`): it derives
  the destination pools, the road storylets, the arc scenarios and both proof paths, and
  exits non-zero on a problem.
- `LongRunReport` gained `journalEntryIds` so a persona path can assert it never
  engages the main mystery.
- Verification: 10 destinations all serve arrival/market/harbor/temple/evening from their
  own storylets (77 total, 17 route-scoped road, 0 shared road), 215 scenarios, six major
  arcs with settled and defer→return→refuse scenarios, `coverage:choices` 299 accepted /
  0 unexpected, `storylet:matrix` 0 problems, `check` 29/29, `docs:check` 0 problems.
- No storylet or scenario was re-authored: the content already met the bar; the gap was a
  reproducible gate and the persona mystery assertion.

## 2026-12-03 — M9-T06b — portrait wardrobe safety

- Style v3 (ADR-0045) now requires opaque women's clothing that covers the breasts,
  no see-through or clinging fabric, no visible nipples or areolae, and no exposed
  female breasts. Moderate necklines and midriffs are allowed; men may be bare-chested.
- Repainted Kore after the original shift showed nipples through the cloth. During the
  sweep six more portraits were repainted with higher necklines (Sibtu, Ada, Shapshu,
  Elektra, Klymene, Anna); their briefs and alt text now match the painted plates.
- Audited all 16 female character portraits. All pass the final rule.
- Verification: `art:ledger` 852 beats / 0 missing / 0 stale (debt 78, cap 257),
  `pnpm check` 29/29, `docs:check` 0 problems.

## 2026-12-03 — M9-T06b — distinct people, places and a title journey

- Added a separating-feature guard to portrait briefs: a tool, ornament, scar, work mark
  or posture, not just hair and clothing. All 41 existing character briefs pass.
- Added the missing sensory-identity sections to the Cyprus, Emar and Ugarit dossiers
  and a “One thing only this place has” line to all ten destination dossiers and the
  dossier template.
- Added four 16:9 title plates — drought road, war coast, Nile wonder and city gate —
  and changed the title cycle to those four, then the two opening shores. The title
  direction asks for scale through distance, light and weather, not film-set effects.
- Verification: `pnpm check` 29/29, `docs:check` 0 problems.

## 2026-12-03 — M9-T08 — the first playtest feedback pass

- Rewrote the title and opening wording the reader flagged: "center of the account"
  became "center of its life" and "the names change at every headland" became "from city
  to city"; the opening beat now asks for the next port, not the next headland.
- Gave a promise its direction: `SelfPromiseView` carries `kind`, the toast names a debt
  you owe, a promise you made or what someone owes you, and Status lists "Promises and
  debts" with a note and a `Debt`/`Promise` row that prints who owes whom.
- Stopped the scene exit card from being scrolled past: the focus effect now waits while
  an exit card is up, so the Belet-to-Sibtu hand-off has a beat.
- Replaced Belet's cryptic temple lines with plain ones ("I will answer to the name this
  city gives", "I am a traveler. The lamp does not name me") and gave her a stated reason
  to fear a copy: a copy can be corrected a word at a time, a sung line cannot.
- Split `dlg.ugarit.belet.arc`'s one `settled` ending into `settled` (sung),
  `settled-copied` and `settled-forced`, so the narration no longer says she did not sing
  the line the player just sang, and moved the arc off Cyprus plates onto the Ugarit
  temple and Belet's own plates.
- Fixed the Sibtu debt's direction: she says "Then I am owed", names what the cloth
  fetches once sold, and the settled journal and node now say what the player gains —
  a dry corner of the workshop quarter, not a payment.
- Added the missing hand-off into Sibtu's ask scene (the workshop quarter, wet wool and
  smoke, the loom heard through the door).
- Regenerated six plates: `hattusa-hero`, `world-hattusa`, `mycena-gate`, `mycena-hero`,
  `world-dur-kurigalzu` and `kadesh-hero`, and rewrote their alts to describe what is
  painted. Residuals: `world-hattusa` keeps one small columned shrine, `world-dur-kurigalzu`
  keeps village-like base courts, and `kadesh-hero` still shows a four-wheeled cart after
  two takes — recorded as a prompt limitation, no third take bought.
- Not addressed: the Rhodes, Knossos, Pylos, Byblos, Emar and Cyprus city plates still
  borrow their art, so the "not grand or sprawling enough" note stands for them.
- Verification: `pnpm check` 29/29 (2,412 tests in 137 files), `docs:check` 0 problems,
  `locale:check` clean after `locale:extract`, and `content:guard` and `coverage:choices`
  re-baselined with reasons for the new arc endings.
- Removed the copper-share scaffold from the two Ugarit arc openings: `dlg.ugarit.sibtu.arc`
  and `dlg.ugarit.belet.arc` had copied Kinyras's opening buttons ("Ask what happens if
  the seal is opened", "Offer to act before the tide or the clerk"), so a workshop door in
  Ugarit offered a chisel it does not have. Sibtu's opening now asks about counting the
  weave and Belet's about a copied line, and the "steward, envoy, household or clerk"
  refusal is gone from both.
- Gave both arc openings their own plates (Ugarit workshops, cloth table, Sibtu,
  cloth-settled, cloth-refused, cloth-missing) instead of Cyprus night, inn and copper.

## 2026-12-03 — M9-T08 — scheduled passages read as cards

- Gave the scheduled passages styling: `.passages`, `.service-card`, `.service-head`,
  `.service-owner`, `.passage-booking` and the service `.passage-facts` had no rules at
  all, so owner, departure, fare, cargo and description ran together as one block and
  every blocked-sailing note flowed inline into the next.
- Each sailing is now a card: name and owner on one line, then Leaves / Fare / Cargo as
  a three-column term list (two on a narrow screen), then the description, with each
  reason it is shut on its own line and the book control at the card's left edge.
- The booked place is a bordered aside with its own Departs / Fare paid terms instead of
  one sentence and a note.
- No copy changed: every string the render test asserts is still there.
- Verification: `pnpm check` 29/29; `src/ui/App.render.test.tsx` 19/19.

## 2026-12-03 — M9-T08 — the reed bank has its own plate

- `dlg.travel.spring`'s `hunted` node showed `art.land.levant` and
  `art.cyprus.landing`, so the hour spent hunting in the reeds was illustrated with a
  harbor landing.
- Built the prompt with `pnpm art:prompt` (subject, Levantine coast, water preset,
  compact) and filed `art.land.reeds` as `public/art/land-reeds.jpg`: two fishermen with
  a hand net at the reed edge, tall reeds, a woven nest of eggs on the wet sand, one boat
  beyond.
- The first take was refused for an exposed female figure against ADR-0045; the second is
  filed with residuals — a pitched reed roof on the house at the frame edge and a fitted
  bow pole on the boat — which are named in the ledger.
- The `hunted` node now opens on the new plate; `art.land.levant` still illustrates the
  watch from the bow.
- Verification: `pnpm check` 29/29 (the orphan, alt and file checks in `art.test.ts`),
  `docs:check` 0 problems.

## 2026-12-03 — M9-T08b — second playtest pass and general guardrails

- Added `art:review`, `ui:check`, `map:check` and `feedback:check`, wired into `pnpm check`; the picture contract, the one picture component, the map identity and the feedback ratchet now fail a regression.
- Kinyras no longer says "You again" on the first visit; Sibtu's question is gated on having met her; the temple mystery declares its place; Hannu answers the sealed tablet; Amnit offers the inland road; scene events declare a place or `anywhere`.
- Regenerated seven plates (Dur-Kurigalzu, Mohenjo-daro, Emar hero/road/gate, Ugarit palace gate, the girl with Ada's blade). Every one was looked at, carries a `residual` verdict in `content/art-reviews.json` and a named residual in `docs/ASSETS.md`; none is promoted.
- Verification: `pnpm check` 32/33; every new gate green; `art:ledger` 0 missing; typecheck and 434 UI tests pass.
- Open: nine `tools/simulate.test.ts` checkpoint scenarios still fail on daily Ugarit storylets (`day-water-line`, `day-gate-queue`) becoming pending; they involve no file changed in this pass and predate it in the uncommitted scenario work. Real map geography, Emar's locals and depth, viewport-height budgets and choice outcome lines remain.

## 2026-12-04 — M9-T08b — second pass finished: maps, Emar, budgets, outcomes

- Fixed the checkpoint failure at its cause: an event `place` had become a teleport, so destination-level day/night and character lookups moved off Ugarit. The scheduler now keeps the player in the destination and stages from `pending.place`; `tools/simulate.test.ts` is 209/209.
- Replaced the placeholder map with Natural Earth 1:50m land, borders and rivers generated by `tools/build-geo.mjs`; both scales use one projection and every destination and region has authored lon/lat bounds. `map:check` now refuses missing, out-of-world or mismatched geography.
- Gave Emar its depth: five places, three named locals with portraits and scenes, day/night/temple/market/elders-court plates, a dossier with population, king-and-elders government, economy and dated bibliography, `geo`, provenance and a road waypoint. The destination DoD gate passes.
- Wrote measured 1280/768 viewport ceilings for all 15 gameplay screens into `content/ui-budgets.json`; `ui:check` enforces them and refuses content-sized pictures.
- Authored `outcome` lines for every effect-bearing choice (343), added the `model:check` rule, and render the chosen line on the exit card.
- Verification: `pnpm check` 33/33; 2,429 tests in 137 files; `art:review --check` 265/13/252, 0 problems; `art:review --sheet emar` runs; `model:check` 44/95, 0/0; `content:lint` 528, 0; destination matrix 0 problems. Nothing staged, committed, pushed or merged.

## 2026-12-04 — M9-T08b — travel chosen on the map, not in a list

- The Travel group now opens on the map (world scale when a road is known); a compact “From Ugarit” row and clickable map marks show only direct roads, including closed ones with their reason.
- Choosing a road focuses the Roads page on that route, with Back to the map and All roads; unrelated routes and the long sketch lists no longer sit in the way. Place passage actions open the map.
- Height-capped the map so destinations stay above the fold; measured map heights are 1.08/1.13 (world, default) and 1.6/2.07 (local quarter).
- Verification: `pnpm check` 33/33, including the new map-choice render test; browser-checked the direct row and map mark both open the focused route.

## 2026-12-04 — Roads is a picker, not a dossier

- The Roads tab is a menu, not a dossier: one 34 px line per direct road (destination, route name, shortest days, lowest fare) with a rule between rows, no cards, and no route expansion until a row is chosen.
- A road page lists just the passages open to you; blocked passages fold under “Other passages”, while legs, stops and the explanation of fare/grain/reserve fold under their own summaries. `Arrange passage` and map choices open the road directly, and `Other roads` returns to the picker.
- Measured at 1280/768 widths and 900 px height: the picker is 1.0/1.0 and the focused road is 1.0/1.05; at 1280×768 the picker is 1.0 and the focused road 1.18, and at 768×768 the picker is 1.0 and the focused road 1.23. Before this pass the focused road was 2.62 at 768.
- Screenshots inspected: `docs/playtests/roads-picker-1280.png`, `docs/playtests/roads-picker-768.png`, `docs/playtests/roads-focused-1280.png`, `docs/playtests/roads-focused-768.png`.
- Verification: focused UI and copy tests pass; the full `pnpm check` run is recorded below.

## 2026-12-04 — M9b pivot: the road and the threads

The design owner changed the journey model after the second playtest review. Travel is no
longer a fare and a single crossing; a route is a sequence of authored legs with repeatable
encounter archetypes, location variants and city day/night events. Encounters resolve
through talk, pay, stand, run, craft or knowledge, not turn-based combat. Survival is a
single Health bar plus Food and Water counted in days, spent at leg boundaries; starvation
and thirst are named conditions, not per-step meters. A small road-skill set and existing
knacks visibly change costs and risks. Contracts, arcs, promises and obligations feed a
derived Thread ledger rather than a saved quest log.

ADR-0046 records the decision. `docs/design/road-and-quests.md` is the working grammar and
`docs/milestones/M9b-road-and-quests.md` is the new active milestone. The old M9-T08 human
Gate C session is paused and will be rewritten around one complete road run after M9b-T07.
The M9-T08b guardrail edits remain in the working tree; strict `art:ledger --check` still
reports the 252 legacy plates without human verdicts. Nothing was committed, pushed or
merged.

**Verification:** `pnpm check` 33/33 gates, 2,448 tests in 139 files; `docs:check` and
`canon:check` 0 problems; `schema:check` in sync after regenerating `docs/design/schema.json`.
Nothing was committed, pushed, merged or opened as a pull request.

## 2026-12-04 — M9b-T03 — Health, food and water for the road

- Replaced the invisible reserve with one `player.health` track plus `food` and `water`
  day-counts (`src/engine/state`, `src/engine/save`, `src/engine/dsl`,
  `src/engine/narrative/journey.ts`).
- Legs are `route.segments`; supplies are spent only at leg boundaries, with named hunger
  and thirst afflictions at zero and a treatment when supplied. Save 17 → 18 migrates the
  old key.
- Route modes author `supplies`; `knack.foraging` and `knack.wayfinding` reduce leg cost.
  `SurvivalStrip` shows the Health bar and both day-counts on Journey, Place and Status.
- Verification: `pnpm check` 33/33, 2,461 tests / 141 files, `preflight:m9` 16/16, and
  the survival round-trip plus boundary tests. Nothing committed or pushed.
- Open: authored ration/hunt scenes, dominant-leg tuning, and remaining encounter variants.

## 2026-12-04 — M9b-T03 — Survival strip observed and springs restore

- Proven in the running app: day 2 `HEALTH 6/8 · FOOD 4 · WATER 4`, day 6 `FOOD 2 · WATER 2`, day 10 `FOOD 0 · WATER 0` with **HUNGRY** and **THIRSTY** in the strip/sidebar.
- Authoring fix: `dlg.travel.spring` now restores 4 Food and 4 Water; choosing “Fill every skin at the seep” restored `HEALTH 5/8 · FOOD 4 · WATER 4` and cleared both conditions.
- `SurvivalStrip` and the always-visible sidebar show the named conditions; duplicate strips removed from Status and Journey.
- Browser test at day 16 repeated the zero state: **HUNGRY** and **THIRSTY** beside `FOOD 0 · WATER 0`, with the authored afflictions “Empty belly” and “Dry throat”.
- Fresh measurements at 1280×900 and 768×900: Status 2.36/2.64, Journey 0.69/1.05, Cargo 0.47/0.54. The 2.85/2.70 and 1.05 ceilings stay unchanged; the fix is layout, not the number.
- Removed the duplicated “Stories in motion” heading, the redundant Health and Transport rows (Health remains in the strip), and folded Stories and Journey stops into closed summaries. No direct art `<img>`, inline picture size or hard-coded height.
- Verification: survival test 11/11, `pnpm check` 33/33 gates, 2,465 tests in 141 files; content guard updated for authored supply effects.

## 2026-12-04 — M9b-T03 — Road work and who provisions the boat

- Added four authored road actions to the Journey screen: Hunt, Gather, Make camp and Cook
  the game. Each spends one day; Foraging finds game and Wayfinding finds a seep, while a
  failed hunt or a dry well adds one Food or Water to the **next** leg instead of ending
  the run. Camp is once per crossing and may draw travelers to share the fire; cooking
  turns game into Food without a second meter.
- `TravelModeDef` gained `suppliedBy: "self" | "carrier"`. A carrier passage costs `0/0`
  and does not spend the traveller’s own Food or Water; the existing Ugarit–Cyprus open
  and errand modes are carrier-supplied. Self-supplied passages spend at departure and at
  every leg boundary as before.
- Engine surface: `ROAD_ACTIONS`, `performSurvivalAction` and `roadActionOptions` in
  `src/engine/world/survival.ts`; the `survivalAction` command and `SurvivalAction` event
  are registered in the kernel and covered by the command-vocabulary tests.
- Verification: `survival.test.ts` 7/7; `pnpm check` 33/33 gates, 2,476 tests in
  142 files, 0 failures; `content:lint` 528 entities, 0 errors/warnings; `docs:check`,
  `ui:check`, `schema:check` and `preflight:m9` 16/16 all pass. Nothing was committed,
  pushed, merged or opened as a pull request.
- Open: authored ration/buy/ask scenes, a survival-scene gate, leg tuning, and the
  supernatural/marauder road-sequence variants described in the design note.

## 2026-12-04 — M9-T08b Phase 0 — guardrails proven, not just declared

- **Plate review.** `art:ledger --check` now holds the declared boundary: every plate in
  `src/ui/art.ts` is either reviewed in `content/art-reviews.json` or named individually in
  the bounded legacy list; the list has a declared `backlogReason`, may only shrink, and a
  new plate cannot enter unreviewed. Each review covers `depicts`, `excludes`,
  `reviewedAgainst` (passage + prose hash), `verdict` and `residuals`. `--strict` remains the
  human audit and still reports the 252 named pre-contract plates; no review was invented.
  Added `art:sheet` coverage through the existing `art-review --sheet` entry.
- **One picture.** `tools/ui-check.ts` is now an importable gate that scans every `.tsx` file
  in `src/ui` for direct reading pictures, inline sizes, `ArtPlate` size classes/styles and
  an exact closed table of picture-height rules. A new `.art-plate-*` height, a changed
  thumbnail size or a direct `<img>` fails. Budget checks and the sticky/2-up layout
  contracts moved into tested pure functions.
- **Dialogue shape.** Added broken fixtures for the unconditioned repeat node, ungated named
  character, place-less scene event, probe without hub/ending, effect choice without
  `outcome`, and unreferenced object. `model:check` remains 0 errors / 0 warnings on the
  shipped content.
- **Definition of done.** Added planted tests for a destination lacking hero/night/plates/
  cast/mapPosition/provenance, a road with no waypoint event, a recurring character lacking
  portrait/scene/place, and a dialogue no scenario reaches and no baseline reasons.
- **Budgets.** `preflight:m9` now reports the measured 15-screen 1280/768 budget row; it and
  `ui:check` fail a missing measurement, a measured height over its ceiling, or an unknown
  screen.
- **Gate proofs.** A planted unreviewed `art.planted.unreviewed` failed `art:ledger --check`
  (exit 1) and passed after removal; a planted direct `<img>` failed `ui:check` (exit 1) and
  passed after removal; a planted Journey height of 9 failed (exit 1) and passed after
  restoring the measurement. Dialogue and definition-of-done violations are asserted by the
  broken-fixture tests.
- **Docs.** Updated `docs/ASSETS.md` with the plate contract and its honest limit,
  `docs/TOOLING.md` with the gate catalog and planted-fixture rule, `docs/STATUS.md`, this
  entry, and regenerated `docs/design/schema.json`.
- **Verification:** `art:ledger --check` 265 plates / 13 reviewed / 252 declared / 0
  problems; `art:sheet place:dest.emar` prints all four arrival beats and plates;
  `ui:check` 0; `model:check` 44/95, 0/0; `content:lint` 528, 0/0; `docs:check` 0;
  `preflight:m9` 17/17; `pnpm check` 33/33; `pnpm test` 2,502 in 143 files. Nothing was
  staged, committed, pushed, merged or opened as a pull request.
- **Open:** the 252 legacy plates still need a human visual pass; `--strict` is the audit
  that names them.

## 2026-12-04 — M9-T08b — live layout measurement and a sealed per-plate legacy list

- **Live budgets, same run.** `tools/ui-measure.ts` now starts the real Vite app, opens
  `/measure.html` (the ordinary `<App>` with a deterministic store state) in headless
  Chrome/Edge, renders all fifteen screens at 1280 and 768, and returns
  `scrollHeight / innerHeight` for each. `tools/ui-check.ts` imports that runner and
  `preflight:m9` calls it once for its `ui-budgets` row; `content/ui-budgets.json` now has
  ceilings only, with no hand-recorded heights. A missing browser, missing screen
  measurement, unparsed screen or live height over its ceiling fails.
- **Live proof (real screen, not a fixture).** Appending
  `.place-description { padding-bottom: 8rem; }` to `src/ui/theme.css` made the real Place
  screen grow. `pnpm ui:check` then exited 1 with
  `screen place measured 1.54333 viewport heights at 1280; the budget is 1.45` and
  `screen place measured 1.66 viewport heights at 768; the budget is 1.55`. Restoring the
  CSS returned `ui:check live place 1280 1.40111 768 1.51778` and `0 problems` (exit 0).
- **Layout repair, not a raised ceiling.** Journey and Place were over their old live
  numbers once measured from the real entry. The ambient travel/day card no longer draws a
  second large picture on those screens, the Place hero is 9.5rem instead of 18rem, and the
  harbour work note moved into the button's title. The pinned height in
  `src/ui/reader.test.ts` was updated to the one permitted 9.5rem value. Latest live values:
  destination 1/1.17444, market 1.38111/2.04778, cargo 1/1, map 1.07778/1.13222, routes
  1/1, journey 1/1.02222, characters 1/1, status 2.02444/2.16444, factions 1/1, languages
  1/1, journal 1/1, codex 1.03111/1.24111, settings 1/1, place 1.40111/1.51778, scene
  1.00444/1.00444.
- **Per-plate legacy declaration.** All 252 pre-contract plates are now separate
  `{ "plate": "art.…", "backlogReason": "…" }` entries instead of one shared string.
  `backlogSeal` (`0f061544f84e9e92`) hashes the exact sorted set; a new plate cannot be
  added by count, prefix, wildcard, date or substitution without changing the seal and
  failing. `--check` verifies the seal and every per-plate reason; `--strict` still names all 252. No reviews were invented.
- **Art proof.** A planted `art.planted.unreviewed` entry in `src/ui/art.ts` made
  `pnpm art:ledger --check` exit 1:
  `art.planted.unreviewed: plate has no review and is not in the declared legacy list`.
  Removing the plant returned `13 reviewed, 252 legacy without a verdict, 0 problems`
  (exit 0).
- **Production dialogue proof.** A planted unconditional
  `greet` → `again` choice in `src/content/packs/slice/dialogues/cyprus-kinyras-meeting.json`
  made `pnpm model:check` exit 1 with
  `node "again" is a repeat ("again") reachable without a condition; gate it or give the
first meeting its own answer`. Restoring the file returned 44 characters / 95 dialogues,
  0 errors / 0 warnings (exit 0).
- **Production definition-of-done proof.** A planted `dest.emar-dod-plant` destination
  (valid file, manifest entry, dossier and presence, but no `mapPosition`) made
  `pnpm destination:matrix` exit 1 with
  `dest.emar-dod-plant: no schematic mapPosition; the sketch cannot place its mark`.
  Removing the plant returned 10 destination-phase pairs, 0 matrix problems, 0 texture
  problems (exit 0). `content:lint` stayed at 0 errors for that plant; the DoD gate that owns
  the missing field is `destination-matrix`.
- **Docs.** `docs/ASSETS.md` now states the per-plate ledger, the seal, the human-look limit
  and exactly what discharges an entry; `docs/TOOLING.md` states that every run measures
  live and that no stored height is trusted. `docs/STATUS.md` carries the live table.
- **Verification (final):** `art:ledger --check` 265 plates / 13 reviewed / 252 declared / 0
  problems; `art:sheet place:dest.emar` prints all four arrival beats and plates; `ui:check`
  0 problems with the live table above; `model:check` 44/95, 0/0; `preflight:m9` 17/17;
  `content:lint` 528, 0/0; `docs:check` 0; `pnpm check` 33/33; `pnpm test` 2,506 in 143
  files. Nothing was staged, committed, pushed, merged or opened as a pull request.
- **Open:** the 252 legacy plates still need a human visual pass; only a real review with
  prose hashes discharges an entry.

## 2026-12-04 — M9-T08b second playtest — the four decisions

- **Legs stay on `route.segments`.** `planLegs` already splits a crossing from the authored
  segments and stores the plan on `journey.legs`; a second leg entity would be a parallel
  route. No schema change was needed.
- **Water is the thinner day-count.** Every self-provisioned mode now costs one Food day
  and two Water days per leg (`mode.supplies`), while a carrier passage stays `0/0`.
  `src/content/slice-supplies.test.ts` checks every self-provisioned leg in the pack and
  proves the water empties before the food on the Ugarit–Emar caravan.
- **A leg is paid when it begins.** `continueJourney` paid the next leg at that leg's
  _end_ and waited to the next leg's end, so the last leg's cost landed on arrival. It now
  pays at the current leg's last day and waits only to that boundary
  (`src/engine/narrative/journey.ts`); the new engine test holds a crossing at the boundary
  with the second leg already paid.
- **Health stays one bar.** Save v18 already folds the old reserve into `player.health`;
  `SelfView` and `JourneyView` carry only health, so there is no second visible number.
- **The Thread ledger is a Journal tab.** `deriveThreads` (`src/engine/views/threads.ts`)
  reads contracts, promises and running arcs into a title, one next line, giver, return
  place, last change and state; a row with no return address is left out. The Journal
  renders it in a Threads tab with its count, and no quest record is saved.
  `src/content/thread-ledger.test.ts` covers open, overdue, broken, stranded and
  missing-address cases.
- **Not done, and not claimed.** The town board, the road strip, the Thread gate, the
  studio/scenario proof, the authored ration/buy/ask scenes, the survival-scene gate and
  the leg tuning remain open in M9b-T03/T04.
- **Verification:** `pnpm check` 33/33 gates; `pnpm test` 2,516 tests in 145 files;
  `ui:check` 0 problems with the journal measured live at 1/1 on 1280/768; `preflight:m9`
  17/17. Nothing was staged, committed, pushed, merged or opened as a pull request.
- **Docs.** `docs/STATUS.md`, this entry, `docs/milestones/M9b-road-and-quests.md` and
  `docs/design/road-and-quests.md` record the decisions and the remaining open work.

## 2026-12-04 — M9-T08b second playtest — the hinge, the crossing and the return beat

- **The hinge explains itself.** `dlg.slice.opening:shore` now calls Ugarit “the joint a
  door turns on”, names the Hittite north and Egyptian south meeting there, and says
  every cargo changes hands in the harbor. The previous line asserted the metaphor and
  left it there.
- **The Cyprus crossing is named.** Ilu-habdu's two wage lines and Tiro's `guide-offer`
  now say which crossing the patrol is on, without moving the wage settlement off
  `dlg.travel.checkpoint`, which is scoped to `route.ugarit-cyprus` only.
- **A return beat opens after the wage.** The two settled outcomes in
  `dlg.travel.checkpoint` now set `guide.wage-settled`. The first entry in
  `dlg.ugarit.ilu-habdu` sends a settled player to `after-crossing`, where Ilu-habdu
  names the crossing behind them, refuses to remind them, and offers the next boat. Its
  return choice goes to the rail, not into the counsel hub, so `advice-wage` stays the
  answer to the promise instead of becoming part of the conversation (the first attempt
  failed `model:check` on exactly that).
- **Reference games are recorded.** `docs/design/aims-and-means.md` §12 names The Big Al
  Game, Merchant of the Skies, Caravaneer, Frontier and Space Trader and fixes the rule:
  depth of world, story, characters, culture and a changing world; simple and
  straightforward mechanics; no maze of dialogue and actions. The anti-patterns list and
  `road-and-quests.md` §7 carry the same limit.
- **Mechanics lock and coverage baseline.** `content/mechanics.lock.json` was updated for
  the two changed dialogues; the return beat's two answers are baselined (with a reason
  naming the crossing-only condition) because the checked-in scenarios end at Cyprus and
  do not sail back to Ugarit. `content/locale/en.json` and the generated flag doc were
  regenerated.
- **Verification:** `pnpm check` 32/33. The only failure is `art:review`: eight reviewed
  plates whose prose changed need a human look — `art.ugarit.palace-gate`
  (`dialogue:dlg.slice.opening:shore`) and the Emar plates `art.emar.road`,
  `art.emar.gate`, `art.emar.hero`, `art.emar.day`, `art.emar.temple`, `art.emar.market`
  and `art.emar.elders-court` (`place:dest.emar`). The gate was not rewritten to pass,
  because the plan forbids fake reviews. `pnpm test` 2,530 tests in 146 files (including
  the new per-finding suite); `ui:check` 0 problems with the journal measured live at 1/1
  on 1280/768; `preflight:m9` 17/17; `git diff --check` clean. Nothing was staged,
  committed, pushed, merged or opened as a pull request.
- **Open:** the eight plate re-looks; the 252 legacy plates; the M9b town board, road
  strip, Thread gate, studio/scenario proof and survival scenes remain open.

## 2026-12-04 — M9-T08b per-finding proof, with the pictures left human

Every finding in the approved plan is now either pinned by a test that fails when the fix
is undone, or recorded as human picture review. `src/content/m9-t08b-playtest.test.ts`
adds fourteen checks (the suite runs in `pnpm test`):

| Finding                                                | Fix in the tree                                                                                                                                          | Proof                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dur-Kurigalzu reads as a pristine Mesoamerican pyramid | Plate regenerated; alt now says squat, battered, eroded mudbrick ziggurat with a temple cella                                                            | Alt test; appearance is human-only in the art ledger backlog |
| Mohenjo-daro is one courtyard with goats               | Plate regenerated; alt now says city-scale citadel, Great Bath, grid and granary                                                                         | Alt test; appearance is human-only in the backlog            |
| Emar borrows the intro’s road/gate plates              | Emar’s intro now uses its own `art.emar.road`, `art.emar.hero`, `art.emar.gate`, `art.emar.market`; hero has road and wall                               | Own-plate/one-per-beat test plus `beatArt.test`              |
| Ugarit’s palace gate is a niche with cats              | Alt now has open leaves, guard, scribe’s board, lamp and palace wall                                                                                     | Alt test; the picture itself is human review (hash awaits)   |
| Hinge never explains itself                            | Opening says “joint a door turns on”, with Hittite north/Egyptian south and cargo changing hands                                                         | Hinge test                                                   |
| Carchemish viceroy called “the Hittite king”           | Emar intro says the king of Carchemish and Emar’s own king; dossier says the viceroy is not Emar’s king                                                  | Two-kings test (intro and dossier)                           |
| Ilu-habdu’s crossing, wage and no reminder             | Wage lines name the Cyprus crossing; checkpoint is scoped to that route; settled outcomes set `guide.wage-settled`; `after-crossing` returns to the rail | Ilu crossing and return-beat tests                           |
| Kinyras opens on “You again”                           | First visit starts `greet`; every path to `again` is conditioned                                                                                         | New gating test plus `dialogue-memory.test`                  |
| “Any word of Sibtu?” is unconditional                  | The answer is gated on not having met her                                                                                                                | Sibtu test                                                   |
| The name in the hymn stages where you stand            | `evt.ugarit.mystery.place` is the temple                                                                                                                 | Mystery test                                                 |
| The gate talks about the tablet but offers none        | `after-answered` has the sealed-tablet answer leading to `tablet-handed`                                                                                 | Tablet test                                                  |
| Probe nodes have no way back                           | The model gate rejects a probe that neither returns nor ends                                                                                             | `gates.test` probe test                                      |
| Picture height follows each ratio                      | One `ArtPlate` frame with a fixed measure; no `.beat-art img`                                                                                            | `reader.test` layout contract                                |
| Region map redraws the world                           | Regional view uses its own bounds, region places and region terrain                                                                                      | `map.test` regional tests                                    |
| Emar has no cast and one waypoint event                | Emar has three named cast; the inland road has two waypoint events                                                                                       | Cast/waypoint test plus `destination-matrix.test`            |

The eight human plate re-looks are the only red in `pnpm check`; the source and content
suite is green at 2,530 tests in 146 files, and the preflight is 17/17.

## 2026-12-04 — M9b pivot — depth, gaps and the long term

- The design owner made the pivot explicit: depth is the world, story, characters,
  culture and a changing world, not mechanical complexity. The reference games are
  recorded in `docs/design/aims-and-means.md` §12.
- Added `docs/DECISIONS/ADR-0047-depth-lives-in-the-world.md`: a mechanic needs a
  pillar decision, the four scope questions and a cut; the existing loop is the limit.
  The dialogue/situation/hub rules and the human-only art limit are part of the
  decision.
- Added `docs/design/the-pivot.md`: what changes, what stays, the evaluation test,
  the reference-game borrow list, a 14-row gap register, a 12-row long-term concern
  table, milestone implications and eight open questions for the design owner.
- Updated `docs/PLAN.md` §8, the risk table and the document map; linked the decision
  from `docs/design/aims-and-means.md` and the documentation index; corrected
  `docs/STATUS.md` health to 32/33, 2,530 tests / 146 files and the eight stale art
  reviews. No review was invented and no gate was weakened.
- Verification: `pnpm docs:check` 0; `git diff --check` clean. The full `pnpm check`
  remains 32/33, with `art:review` the only human re-look gate; `pnpm test` is 2,530
  tests in 146 files. Nothing was staged, committed, pushed, merged or opened as a
  pull request.
- Open: the 252 legacy plates and eight re-looks; the M9-T08 Gate C session remains
  paused; the M9b road, town board, Thread gate and survival scenes remain active.

## 2026-12-04 — M9b pruning: seven return scenes became portrait epilogues

The pivot made the authored-sequence debt visible: seven `.again` scenes repeated their
first meeting beat for beat, each with a full scene contract and its own card/brief, while
adding no new choice. They are now one-beat portrait epilogues outside the story plan.

- Deleted the seven duplicate return graphs and their 28 generated files (fourteen
  briefs, seven cards, seven critiques). The seven epilogues each have one `return`
  node, two terminal choices, `ending: true`, no `scene` contract, and read the
  speaker's portrait.
- Kept the seven recurring cast members and their `.again` appearances; `cast:matrix`
  and `model:check` stay green because the returns are still real dialogue. The seven
  portrait plates moved from the legacy backlog to reviewed plates.
- `content:guard` was updated for the changed answer mechanics, `docs:sync` regenerated
  the scene pages and the choice baseline was renewed; `story:check`, `card:check`,
  `docs:check`, `prose:lint` and `content:lint` are green.
- Verification: `pnpm art:review` 0 problems after looking at the eight plates whose
  prose had changed; `pnpm check` 33/33; `pnpm test` 2,530 tests in 146 files;
  `git diff --check` clean. Nothing was staged, committed, pushed, merged or opened as a
  pull request.
- Open: the 245 pre-contract plates still need human verdicts; the M9-T08 Gate C session
  remains paused; M9b's town board, road strip, Thread gate and survival scenes remain
  active.

## 2026-12-04 — the travel minimap, looked at while a journey runs

- Added the Journey-screen crossing map on the shared sketch: the Natural Earth coast,
  borders and rivers, the authored route path, a day-driven marker, endpoint rings, passed
  stops, the next stop and a progress bar with the same day/remaining caption.
- Route waypoints gained optional lon/lat; every packaged crossing authors its stops, and
  `MapRouteView` now carries the projected path instead of a straight from/to line.
  `deriveTravelMap` clamps elapsed days and reverses both path and stop order on a return
  crossing.
- Looked at the running app at departure, day 3 and arrival at 1280 and 768. Fixed the
  three visual defects the screenshots exposed: the marker/stop radii and stroke widths
  were route-unit sizes that became hundreds of pixels under the tight viewBox; the map
  window was nearly square and squeezed the coast into a column; and an undefined `--paper`
  token made the destination and origin rings black. The narrow card also drops its
  duplicate end names so the heading does not wrap into four lines. Final screenshots:
  `screenshots/journey/journey-day0-1280-v2.png`, `journey-day2-1280.png`,
  `journey-day5-1280.png`, `journey-day0-768-v2.png`, `journey-day2-768.png` and
  `journey-day5-768.png`.
- The map keeps the shared picture frame: `TravelMap` passes the route to `<Sketch>` and
  content cannot size the picture. Journey remains inside its budget at 1280 and 768.
- Verification: `pnpm check` 33/33 gates; `ui:check` 0 problems; `ui:measure` journey
  1 / 1 at 1280/768; focused map and rendered-app tests 45/45; `git diff --check` clean.
  Nothing was staged, committed, pushed, merged or opened as a pull request.
- Open: the human-only art backlog is unchanged.

## 2026-12-05 — questlines: a capped board and one next line

- Added `deriveTownBoard` to the derived Thread ledger: it keeps open or waiting threads
  whose return place is the current port, shows at most five and reports the rest as hidden.
  The Journal's Threads tab now leads with **At this port** and folds the full ledger under
  **All threads**, so more authored questlines live in more ports rather than in one longer
  list. No quest object, state or save field was added.
- Wrote the questline rule in `docs/design/road-and-quests.md` §6 and linked it from
  `docs/design/aims-and-means.md` §12: branching happens inside a scene, each route names
  its cost before the choice and its consequence after it, every branch converges, and no
  branch creates a second thread. Cyberpunk 2077 is the clear-next-job reference;
  Caravaneer is the small-board reference. The existing situation gate already enforces two
  to three routes with a non-violent route.
- Added `docs/DECISIONS/ADR-0049-questlines-are-capped-threads.md` and its README row:
  a questline is a Thread, the port board is capped at five, branches are scene-local and
  converge, and clarity is a cost rather than more text.
- Added a planted test in `src/content/thread-ledger.test.ts`: six local threads produce a
  five-row board with one hidden, and a closed contract stays in the ledger but leaves the
  board.
- Verification: `pnpm test -- src/content/thread-ledger.test.ts`; `pnpm typecheck`;
  `pnpm model:check`; `pnpm check`; `git diff --check`. Nothing was staged, committed,
  pushed, merged or opened as a pull request.
- Open: the road strip, the Thread gate and the studio/scenario proof; M9b-T03 remains open.

## 2026-12-05 — the dialogue gate, tightened and pinned

- `pnpm model:check` now owns all five dialogue-shape rules content-agnostically: a repeat
  node needs a condition; a named character or fact needs a meeting/knowledge condition,
  not merely any condition; a scene event needs a place (or `anywhere` with a reason), and a
  destination/route scope cannot stand in for one; a probe node returns or declares
  `ending`; an unreferenced object is an error.
- The stricter place rule exposed 33 scoped scene events without a place. Each now names
  its authored stage; the travel encounters use `anywhere` with the reason that they can
  find the traveller on any leg. The one named guide whose only gate was the hiring flag
  now says "the guide" in the choice text instead of naming Ilu-habdu; no rule was
  weakened and no exposition was added.
- `tools/gates.test.ts` has a deliberately bad fixture for each rule and a passing fixture
  for the guarded repeat, the named place, and a probe that returns or ends. In
  particular, a scope-only scene is now rejected, and a named person gated only on money
  is rejected.
- `src/content/ugarit-scroll.test.ts` plays the corrected Ugarit scroll through the real
  engine: Kinyras opens `greet` and reaches `offer`, never `again`; Amnit offers
  “Any word of Sibtu?” before `sibtu.met` and disables it afterward with the reason; the
  mystery stages at `act.ugarit.temple`; every Ugarit probe node returns or ends.
- Kinyras, Sibtu, the mystery staging, Hannu's tablet and the probe exits were already
  corrected in the authored content; this pass tightened the gate and pinned those fixes
  rather than re-authoring them.
- Verification: `pnpm exec vitest run src/content/ugarit-scroll.test.ts
src/content/m9-t08b-playtest.test.ts tools/gates.test.ts` 79/79; `pnpm model:check`
  44 characters, 95 dialogues, 0 errors; `pnpm typecheck`; full `pnpm check` 33/33; live
  `ui:check` at 1280/768; `git diff --check`. Nothing was staged, committed, pushed,
  merged or opened as a pull request.
- Open: the road strip, the Thread gate, the studio/scenario proof and the T05
  conversation-hub conversion; M9b-T03 and T04's remaining pieces stay open.

## 2026-12-05 — the dialogue gate, proven by removal

- Disabled each of the five dialogue-shape rules in turn behind a temporary
  `MODEL_MUTATION` flag and ran the full suite. Every removal failed: repeat ->
  `rejects a repeat node reachable without a condition` naming node `"again"`;
  named -> the three named-person/fact tests naming `char.sibtu` and
  `fact.test.road`; scene -> naming `evt.test.scene`; probe -> naming node
  `"open"`; object -> naming `object.test`.
- The scene and object failures did not name their key inside the message, so both
  gate messages now quote the event/object id and the tests assert that exact
  text. All five rules are restored; no `MODEL_MUTATION` branch remains.
- `src/content/ugarit-scroll.test.ts` now drives the corrected scroll through the
  resolution code: Kinyras and Sibtu through `startDialogue`/`deriveScene`/
  `resolveChoice`; the mystery through `applyEvent`, asserting `pending.place` and
  the traveller's unchanged location; every all-probe Ugarit node is driven until
  it returns to its opening node or the scene closes, rejecting blocked or looping
  probes.
- Verification: `pnpm check` 33/33 gates, live `ui:check` at 1280/768;
  focused `tools/gates.test.ts` + `src/content/ugarit-scroll.test.ts` 65/65;
  `git diff --check` clean. Nothing was staged, committed, pushed, merged or
  opened as a pull request.
- Open: the road strip, the Thread gate, the studio/scenario proof and the T05
  conversation-hub conversion; M9b-T03 and T04's remaining pieces stay open.

## 2026-12-05 — the probe rule, strict again

- `model:check` now proves a probe node reaches its hub through authored choices
  (opening node or remembered entry), or declares `ending`. Any `next` is no longer
  enough, a `nextDialogue` is not a hub, and a clean scene close further down is not a
  substitute for `ending`.
- The strict rule exposed seven Ugarit probes. Amnit's `inland-road` and `sibtu` answers
  now return to the gated `again-harbour` entry; Yada's `north` basket returns to
  `shelves`. The mystery's `east`, Sibtu's `story` and the hymn's `wants` genuinely
  resolve, so they declare `ending: true`.
- Returning to `again-harbour` made that repeat entry reachable, which exposed a second
  real defect: the return choices needed the same `amnit.harbour` condition as the
  entry. They now carry it, and the repeat gate passes.
- The return path also cleared one lesson-debt node. `tools/lore-matrix.test.ts` now
  expects 8, not 9, and asserts `again-harbour` is no longer debt.
- `tools/gates.test.ts` pins the strict failure (answer only, answer tree ending,
  `nextDialogue`), the two-edge hub return, and the existing return/ending fixtures.
- Mutation proof: restoring “any next” failed the two clean-close tests; disabling the
  probe rule failed four tests. Every failure named `probe node "open"`. Both mutations
  were removed, with no `MODEL_MUTATION` branch left.
- `src/content/ugarit-scroll.test.ts` drives every all-probe Ugarit node through
  `deriveScene`/`resolveChoice`, choosing the authored hub path and asserting `hub`, or
  choosing a closing branch and asserting `closed` only where the probe declares
  `ending`. Blocked, looping and clean-close-without-`ending` probes fail.
- Bookkeeping: `content:guard --update` records the changed mechanics and reason;
  `docs:sync` regenerates `flags.md`; the three new answers are baselined in
  `coverage:choices` with a reason; `locale:extract` regenerates the new text keys.
- Verification: focused `tools/gates.test.ts` + `src/content/ugarit-scroll.test.ts`
  69/69; `pnpm model:check` 0 errors; `pnpm check` 33/33 including live `ui:check` at
  1280/768; `git diff --check` clean. Nothing was staged, committed, pushed, merged or
  opened as a pull request.
- Open: the road strip, the Thread gate, the studio/scenario proof and the T05
  conversation-hub conversion; M9b-T03 and T04's remaining pieces stay open.

## 2026-12-05 — the post-pivot caravan prototype is gone

- Removed `src/ui/caravan/` — `CaravanSlice.tsx`, its local `model.ts` and `model.test.ts`.
  The `?caravan=1` surface was an opt-in layout experiment, explicitly not the M9b
  implementation, and the campaign never read it.
- Removed the App-only branch and import, and the 9,485-character `.caravan-*` style
  section. No campaign screen, content file, test or E2E check referenced the prototype.
- Audited the source import graph for other orphaned modules; the only hit was the
  `src/engine/qa/index.ts` barrel, which tools import through `../src/engine/qa`. No other
  source file lacked an importer.
- Audited tools not named by `package.json`, `check.mjs` or another tool. The only one is
  `tools/m9-t06b-audit.ts`, which still derives the open M9-T06b checklist, so it was kept.
- Kept the old `m9-act1-road` simulation scenarios: they are tracked live regression
  coverage for the current engine, not artifacts of the retired one-scene crossing.
- Updated `docs/STATUS.md` to say the prototype was removed rather than paused.
- Verification: `pnpm check` 33/33 including live `ui:check` at 1280/768 and the full test
  gate; `git diff --check` clean; no caravan references remain. Nothing staged, committed,
  pushed, merged or opened as a pull request.

## 2026-12-05 — the map is the hub

- The Map screen became one map at three depths. The row now reads World · Region · This
  place, Region is disabled without a region, and the region the traveller stands in is the
  one shape that zooms (`onZoomRegion` / `zoomRegionId` on `Sketch`).
- Choosing a mark on the world or regional sketch opens one `MapPlaceCard` under the
  sketch: the road and its days, the trade hint, the threads that answer there, and the
  actions the map can take (Choose a passage; Walk the quarter or See this region). A
  building on the quarter sketch opens a `QuarterCard` with its description, its shut
  gates and the people present, each with Speak; the place list still enters directly.
- `deriveTradeHint` (`src/engine/economy/market.ts`) is the one new rule. It compares
  today's price here with what a market pays there and names no price at a port the
  traveller has never traded in. `market.test.ts` covers a port never stood in, a
  profitable market ordered best first and capped at four, and the same stall showing no
  margin.
- The direct-crossings strip stayed, but as the card's default (nothing chosen) below the
  sketch rather than above it, so the map comes first. The Roads screen still owns
  booking, because a fare, a departure and a cargo limit need the room.
- `feedback:check` was already failing before this pass: it still named `art:review`,
  which the art-ledger wiring had replaced. The finding now points at
  `art:ledger --check`, the gate that enforces the plate review contract.
- Recorded the comparison and the exchanges in `docs/design/road-and-quests.md` §10, and
  the screen in `docs/STATUS.md`.
- Verification: `pnpm check` 33/33 in 67.5s including live `ui:check` (default map
  1.06556 at 1280 / 1.14667 at 768, 0 problems); `pnpm test` inside that gate 29 market
  tests and 22 render tests green; `prettier --check` clean on the four changed source
  files. Nothing staged, committed, pushed, merged or opened as a pull request.

## 2026-12-05 — every plate stands behind a named doubt

The plate review contract in `docs/ASSETS.md` §2.12.1 said only a human look could
discharge a legacy plate, so 245 of the 265 entries were sealed debt with no owner of the
work. The design owner authorised a full agent visual review; ADR-0050 records what changed
and what did not: a look still records its prose or alt hash, a residual is still not a
pass, and a human look is still the only promotion.

- 245 plates were opened at full size and reviewed one at a time against their beat prose.
  The 79 standalone plates were compared with their authored alt under `plate:<id>`, which
  needed `plateAlts()` (it now reads both quote styles) to hash that alt.
- `content/art-reviews.json` v3 holds 265 reviews — 68 pass, 197 residual with named
  doubts; `backlog` is empty, `backlogCap` 0 and `backlogSeal` the empty-set hash.
  `pnpm art:ledger --check` and `--strict` are 0 problems.
- Mutation proofs, each reverted: a blank verdict fails "review has no verdict"; a stale
  beat-prose hash fails "prose changed since review (place:dest.byblos)"; an emptied
  `reviewedAgainst` fails "used by place:dest.byblos, which is not in reviewedAgainst"; a
  direct `<img>` fails "a reading picture bypasses ArtPlate"; an inline picture size fails
  "a picture sets its own size inline".
- The height proof found a real hole: a comment above `.art-plate` was glued to its
  selector, so the height table never saw the rule and a grown height passed. The scanner
  now strips comments first; two regression tests pin it, and a 20rem `.art-plate` fails
  where the restored file is 0 problems.

## 2026-12-05 — a price is learned before it is hovered

The map card drew the line at knowledge correctly but left only one channel into a price:
standing in the market. A broker could not tell you what Emar pays, and a driver just back
from the road could not say what Cyprus will take. The honest fix was an authored telling,
not exposing the market (ADR-0051).

- `hearPrice` is a new DSL atom: `{ destination, item, price, source?, reliability? }`
  writes `knowledge.prices[destination][item] = { price, day, source, reliability }` and
  emits `PriceHeard`; the told figure is knowledge with a day and a teller's worth.
- `deriveTradeHint` uses a told price only at a port the traveller has not traded in, and
  the card says "told on day N"; a stood-in market always answers over a claim, pinned by
  `deriveKnownPrices` and a test that proves the market's own figure wins.
- The hover is a convenience, not a channel: `deriveKnownPrices` feeds a mark's `<title>`
  with prices already seen or told, for goods in the hold only. A mark with nothing known
  keeps its name and nothing else.
- One authored channel ships: Ilu-habdu at the rail repeats what a driver from Emar said,
  grain at fourteen, reliability 0.6 — a second-hand telling, invented for play.
- Tests: 172 in the market and effect suites, including the told-price hint, the
  precedence of a stood-in market, and the told record with its day and source.
  `content:guard` re-locked the mechanics fingerprint with the ADR-0051 reason;
  `content:lint` 528 entities 0 errors, `model:check` 0 errors.
- 2026-12-05 · The map card is checked, and a told price that pays nothing is a tip.
  The one place chosen on the map moved to a store seam (`mapPlace`), and the measure
  page reads it from the address, so `ui:check` reads the card under the sketch for a
  chosen place and for the port the traveller stands in without a pointer on a mark.
  `TradeHintView` gained `tips`: a told figure the paying lines do not show stays in the
  card as "Told to you there", with its day, so a run can be planned on a number that
  pays nothing yet. Tests: 75 in the market, render and ui-check suites; `ui:check` 0
  problems with the card read live.
- 2026-12-05 · Prices are macro-stable by owner decision. No supply, demand or
  industry simulation: a purchase or a sale leaves a stall's price and stock where they
  were (a new test buys grain and re-derives the same number), and only an authored
  macro change — a war, a drought, a famine, a season, an observance, a local state, an
  event consequence — moves a price. Recorded in ADR-0036 consequences and the
  `market.ts` header, so a later agent does not add per-trade drift.
- 2026-12-05 · Playtested the pivot as a trader, end to end, in the running build
  (agent session, not human evidence). Report: `docs/playtests/agent/2026-12-05-trader.md`.
  The trade loop closes honestly (2 grain at 4, crossing 8 + 1 clerk, room 3, 1 grain
  at Cyprus 6, silver 17), but the first crossing hangs on one answer in Tiro's
  "What will it cost?" branch while the same fare is told in a sibling branch that
  opens nothing; Food rises 5 → 6 across the crossing; the fare says 3 days and the
  harbour is reached on day 7; ~22 clicks precede the first usable screen; the
  "First step" banner and the "moment closes" quote repeat. Deterministic pre-pass:
  0 errors, 105 warnings; persona long-runs never leave Ugarit (1 destination,
  200 years), so they are not loop evidence.
- 2026-12-05 · The prose is plain now. The owner read the build and asked for no more
  simile or metaphor: a comparison makes the reader build the picture for no reason.
  All 70 comparisons across 57 pack files were rewritten as statements — Tiro's opening
  is "He is mending a rope that does not need mending. He does not look up." — and the
  rule is a gate: `prose:lint` scans every authored JSON string, not only dialogue,
  and fails "as if", "as though", "the way a" and comparison "like a", while a liking
  verb passes. Recorded in ADR-0052 and `docs/CONTENT.md` §4. Tests: 5 in the new
  `tools/prose-lint.test.ts`.
- 2026-12-05 · The plain rewrite reached the art ledger: 59 plates whose prose changed
  were looked at again at full size, 83 passage hashes re-pinned, and two claims
  corrected to what the pictures show — Amnit holds a clay tablet beside two jars (no
  stone weight or balance), Tiro has bare hair and a rope coil (no head-band or steering
  oar). Generated docs, the mechanics fingerprint and the benchmark pages were
  regenerated for the new prose.

## 2026-12-06 — Act I redesign rev 6 — honor, points of no return, the reset

- ADRs 0053–0060 and design docs `honor.md`, `collapse.md`, `conflict.md`,
  `wild-places.md`, `power.md`, `ai-authoring.md`; `03-acts.md` now carries the five acts,
  the reset and the thread lifecycle; `00-timeline.md` act windows re-anchored.
- Save v19 (`player.honor`, `narrative.collapse`, pending-scene `vars`); honor bands and
  the deed table in `state/honor.ts`; derived conflict stats in `state/stats.ts`; the
  collapse in `state/collapse.ts`; points of no return on contracts and promises.
- DSL gains `honor`, `var` and `collapse` effects and `honorAtLeast`, `var`,
  `statAtLeast` and `collapsed` conditions (48 effects, 41 conditions).
- Verification: `pnpm typecheck`, 852 engine tests, `pnpm check` 33/33.
- Notes: conflict and wild-place engines, act content, the measured-screen fold and the
  four playtest defects are not in this pass; `STATUS.md` names them as open work.

## 2026-12-06 — Act I rev 6 — authored conflict end to end

- `src/engine/conflict/` (model, odds, seeded moves, enemy answers, loot, crossings);
  `conflict` DSL effect; `conflictMove`/`leaveConflict` commands and reducer handling;
  Scene-screen `ConflictPanel`; content bandits, lion and river crossing with openers.
- `tools/combat-audit.ts` registered in `pnpm check` (34 gates) and pinned to
  `docs/design/conflict.md`; deliberately breaking the odds table failed it, restoring passed.
- Save v20 with `migrateV19ToV20`; fixtures regenerated.
- Verification: `pnpm typecheck`, conflict tests (12), `pnpm check`.
- Still open: wild places and `wild:check`, epilogue power and `power:budget`,
  `honor:audit`, `collapse:audit`, act content and post-collapse fates, the
  measured eight-screen fold, the four playtest defects.

## 2026-12-06 — Act I rev 6 — full check green

- Repaired the content-contract, storylet-matrix, ping, docs, locale, schema and
  typecheck failures that the authored conflict surfaced; no workflow weakened.
- `pnpm check`: 34/34 gates, `combat:audit` counted. `pnpm combat:audit` is
  non-vacuous: 0.55 → 0.56 fails with 1 problem; restoring passes with 0.
- Conflict engine + real-reducer reach tests: 12 passed.

## 2026-12-06 — Act I rev 6 — wild places

- Schema/content: `src/engine/wild/`, `wilds/` in the slice pack (six kinds, twelve
  variants, provenance), references to goods, journal and events.
- DSL effect `wild`; `wildAction`/`leaveWild` commands and reducer; save v21 with
  `migrateV20ToV21`; locale extraction; regenerated schema/fixtures/docs.
- Gate `wild:check` registered in `pnpm check` (35 gates) and AGENTS.md; it pins the
  `wild-tables` block in `docs/design/wild-places.md`.
- Non-vacuous: forage food 2 → 3 fails the gate; restoring passes.
- Verification: `pnpm check` 35/35, `pnpm wild:check` 0 problems, 7 wild tests and
  12 conflict tests passed.
- Still open: honor, collapse, power, act content, screens fold, playtest defects.

## 2026-12-06 — Act I rev 6 — honor

- Honor vocabulary: stole/robbed/murdered added to `DEED_HONOR`; caught deeds drop
  faction standing one band and set `narrative.witness`.
- Content: `honors/` (four deeds, one gate with four authored escapes), fiction-only
  provenance, locale keys, `honorDeed`/`honorGate` commands and reducer handlers.
- Save v22 with `migrateV21ToV22`; schema/fixtures/docs regenerated.
- Gate `honor:audit` in `pnpm check` (36 gates) and AGENTS.md; it pins the
  `honor-tables` block in `docs/design/honor.md`.
- Non-vacuous: helped 4 → 5 fails; restoring passes. Tests: 8 honor + 12 conflict
  - 7 wild passed. `pnpm check` 36/36.
- Still open: collapse, power, act content, screens fold, playtest defects, wild/honor
  UI.

## 2026-12-06 — Act I rev 6 — the collapse as a reset

- Content: `collapses/first-winter.json` (roads closed/opened, silver and goods lost,
  relationships scattered, factions re-formed, every authored contract's kept/lost/changed
  fate, fiction-only provenance); locale keys for collapse titles, texts and thread notes.
- Engine: `collapseCame(ctx, region, entry?)` applies the authored reset to state;
  `src/engine/collapse/schema.ts`; the content registry and `DslContent` gain `collapse`.
- Save v23 (`migrateV22ToV23`) carries the collapse observables; schemas, fixtures,
  locale and docs regenerated.
- Gate `collapse:audit` in `pnpm check` (37/37 gates) and AGENTS.md; it pins the
  `collapse-tables` block in `docs/design/collapse.md`.
- Non-vacuous: silver 5 → 6 fails (pinned tables drift), restoring passes.
- Verification: `pnpm check` 37/37, `pnpm typecheck` clean, gate ok with 1 collapse event
  and 10 declared threads, 3 headless collapse tests and 8 state collapse tests.
- Still open: power, act content, screens fold, playtest defects, wild/honor/collapse UI.

## 2026-12-06 — Act I rev 6 — the epilogue power

- Content: `epiloguePowers/hold-road.json` and `remember-language.json` (act
  `epilogue`; silver/days/relationship costs; authored effects; named review;
  fiction-only provenance), declared in the slice manifest.
- Engine: `takePower(ctx, id, apply)` skips before the epilogue (flag
  `act.epilogue`), skips a second use (`narrative.power`, save v24 /
  `migrateV23ToV24`), checks the cost before spending it, records `PowerTaken`, and
  applies the authored effects; `power` effect atom and `power(id)` content accessor.
- Gate `power:budget` in `pnpm check` (38/38 gates) and AGENTS.md; it pins the
  `power-tables` block in `docs/design/power.md`, refuses combat and mystery
  effects/costs, and asserts the once-only replay.
- Non-vacuous: silver 6 → 7 fails (pinned tables drift), restoring passes.
- Verification: `pnpm check` 38/38, `pnpm typecheck` clean, gate ok with 2 authored
  acts, 6 headless epilogue-power tests passed.
- Still open: the ending scene that sets `act.epilogue`, act content, screens fold,
  playtest defects, wild/honor/collapse/power UI.

## 2026-12-06 — Act I rev 6 — epilogue power re-verified

- Re-read the engine rather than trusting the report. Two real gaps found and fixed
  at the root cause: the relationship cost was checked against the wrong bound, so
  an unpayable cost was silently clamped to the edge; and the cost line was prose
  only, so nothing proved the player reads it.
- `takePower` now refuses the relationship cost when `before + delta` leaves the
  dimension range and never clamps; the gate exercises that state.
- Every power carries a required `costText` ("Costs 6 silver and 1 day.", "Costs 3
  days and 2 trust.") extracted through the locale pipeline; the gate asserts each
  declared number appears in it and the pin includes it.
- The gate also refuses `learnWork` (it carries facts), checks the authored road and
  culture references exist, and proves a second form cannot be taken after one.
- 8 headless epilogue-power tests passed (offer/refusal, cost, clamp refusal,
  cross-form refusal, second-use refusal, replay). `pnpm check` 38/38, `pnpm
typecheck` clean.
- Perturbation: silver 6 → 7 fails ("does not state 7 in its cost line", "pinned
  power tables drifted"); `costText` without "6" fails; restored passes.
- Still open: the ending scene that sets `act.epilogue`, act content, screens fold,
  playtest defects, wild/honor/collapse/power UI.

## 2026-12-06 — Act I rev 6 — crime landed

- Authored three crimes (market theft, road robbery, night murder) and the harbour
  watch guard response as normal content with provenance; the theft's witness flag
  `market.busy` is the authored condition, not a die.
- The pure engine (`commitCrime`) moves the one honor axis for the act, and only a
  witnessed act lowers faction standing one band, writes the existing witness,
  opens the authored conflict and raises the rival's favour; an unwitnessed act
  leaves no standing consequence. No second tracker, no new meter.
- Added the derived `runOver` (Perilous at 0 health) and a reducer guard, so a fatal
  crime ends the run and no later command runs. `crime` is a command and an effect
  atom; content wires through the registry with faction/place/conflict/payoff refs.
- `crime:audit` gate wired into `pnpm check`, pinning the tables in
  `docs/design/crime.md`; ADR-0065 and the authored scenario document the model.
- Verified: `pnpm check` 39/39 gates after the lint fix (typecheck and lint clean),
  `pnpm crime:audit` 0 problems, 4 headless crime tests passed.
- Perturbation: the witness flag `market.busy` → `market.quiet` fails the pin and the
  gate; restoring passes.
- Still open: crime UI, the ending scene that sets `act.epilogue`, act content, the
  screens fold, wild/honor/collapse/power UI.

## 2026-12-06 — Act I rev 6 — crime reaches the surface

- The market, harbour and high-city place screens now list the authored crimes
  whose authored place and requirement hold (theft, robbery and murder are all
  reachable from a place), and the Scene screen lists the wild-place crimes when an
  authored wild scene is open. Each offer shows the authored requirement, risk and payoff; its button
  dispatches the ordinary `crime` command through the store, so honor, standing,
  witness, guard response and rival favour flow through the same reducer.
- `crime:audit` now also proves the surface is not an orphan: every authored crime is
  reachable from a place or wild scene, the shown lines equal the authored lines,
  every payoff number appears in its payoff line, and the wrong place offers nothing.
- Added `src/ui/crime-surface.test.ts` (place/wild offers, witnessed vs unwitnessed
  divergence through the store, fatal Perilous run-end with rejection) and a rendered
  screen test in `src/ui/App.render.test.tsx`.
- Still open: the ending scene that sets `act.epilogue`, act content, screens fold,
  playtest defects.

## 2026-12-06 — Act I rev 6 — the fight menu is the ground and the traveller

- Added the authored fight menu beyond the five fixed verbs: feint, strike, throw
  sand, ranged and guard, plus trip, grapple, disarm, distract, drive it back and
  use the ground, each with its own line, odds, cost and effect. The engine offers
  a move only where its distance, ground, enemy status and recovery allow it.
- The wild place's kind selects the ground trick and its status (branch, loose
  stone, lamp, grave goods, broken wall). Ranged and shove need distance; trip,
  grapple and disarm need arm's length. Heavy exertions recover over rounds based on
  Body, a miss costs health, statuses are derived from the scene log and expire,
  and a prone or grappled enemy is easier to hit.
- `combat:audit` now pins the menu and the odds, checks availability exactly
  against its refusal, the ground, recovery, statuses, the surface and determinism;
  `src/engine/conflict/fight-options.test.ts` plays the whole menu headless, and
  `App.render.test.tsx` reads the ground, its line and the refusals from the
  rendered forest fight.
- Still open: the ending scene that sets `act.epilogue`, act content, the screens
  fold, playtest defects, wild/honor/collapse/power UI.

## 2026-12-06 — the map cockpit direction is written down

- Wrote `docs/DIRECTION.md` and `docs/GUARDRAILS.md`: the map is the base and
  cockpit, travel is generated from authored archetypes, distance and pace make the
  days, terrain and water rule the map, and unknown travel is a fogged point.
- Added the milestone files M9d (map accuracy), M9e (distance and pace), M9f
  (generated travel), M9g (Act I stakes), M9h (unknown map and landfall) and M10
  (Egypt and the Nile), each with tasks and acceptance criteria. They do not claim
  the code is complete.
- Added ADR-0067 (the map is the cockpit), ADR-0068 (travel is generated from
  archetypes), ADR-0069 (distance and pace make days), ADR-0070 (terrain and water
  rule the map) and ADR-0071 (unknown travel is a fogged point).
- Rewrote the documentation index, plan, status and content rules, and updated the
  road, region, act and pivot design notes. Explicitly retired the Port page, the
  Place page, the fixed waypoint checkpoint and the fifteen-screen fold.
- No commit, push, pull request or merge. The implementation, map accuracy,
  content rewrite and playthroughs remain open work.

## 2026-12-06 — map cockpit, generated travel and clean guardrails

- Made the map the base screen: `screenFor` and `screenAfter` return `map`, a chosen
  place and a chosen crossing read as sheets under the sketch, and the old
  Destination, Place, Night, Roads and Journey page branches are deleted. The rail
  is Map, Caravan, People, Journal, Settings, and a scene returns to the map with
  its place still chosen.
- Added route `distance` and mode `pace`; `plannedDays` derives days from distance,
  pace, ground and the pace knack, and `planLegs` splits them. Booked-passage delays
  now extend the crossing again.
- Replaced the fixed waypoint stop with one to two drawn scenes per leg. Cyprus and
  Emar carry twelve-encounter decks and no waypoint event. A `resolveTravel`
  scenario action resolves whichever generated scene is present, so 35 scenarios
  no longer name checkpoint, harbour-talk, spring or wreckage.
- Rewrote the travel and Act I prose, regenerated locale and schema exports,
  refreshed the choice-coverage baseline, and rehashed the art ledger against the
  rewritten prose. The two plates whose pictures may no longer match are named
  residual; no plate was claimed as visually reopened.
- Added `guardrail-audit` and wired it into `pnpm check`, preflight and CI. Updated
  the UI and destination-matrix contracts to the map cockpit and generated decks.
- `pnpm check` is 40/40. The live UI check reads every screen at 1280 and 768 with
  0 problems. Thirty headless scenarios pass.
- Still open: authored terrain and water layers, the marked fogged point and its
  cancellation/learned-fog flow, distance scale on the sketch, M9g Act I dossier
  work and M10. Each is named in its milestone, not claimed here.
- No commit, push, pull request or merge.

## 2026-12-06 — M9d/M9e/M9h — Terrain, fog and unknown travel

- Moved geography to `src/engine/geo` (sealed) with Natural Earth lakes and major
  roads plus eight authored terrain patches; `terrainKind`/`waterKind` now price
  travel, and the map prints a derived distance scale.
- Added `explore { x, y, mode }`, `resolveUnknown` and learned fog; unknown land,
  unknown sea, a cancellation and a re-marked journey pass headlessly.
- Added `map:accuracy` and `explore:audit` to `pnpm check`, preflight and CI, with
  four scenarios and a conversation-fog save test.
- `pnpm check` is 42/42; `ui:check` reads 0 problems at 1280/768 (map 1.692/2.149);
  all 219 scenarios pass.
- Still open: M9f deck breadth and `road:audit`, M9g Act I dossier, M10, and a human
  look at the new map layers.
- No commit, push, pull request or merge.

## 2026-12-06 — M9f — Generated travel closed

- Replaced the twenty-three fixed `evt.travel.*` / `dlg.travel.*` scripts with twelve
  authored archetypes and thirty-six variants (weather, quiet, wreckage, sea-help,
  patrol, faction-boat, people, cargo, water, toll, ambush, enforcer). All nine routes
  now carry decks of three to five archetypes with every variant weighted.
- The generator draws one or two scenes per leg, never repeats an event on a
  crossing, uses no event priority, and gives each slot the same segment-weight
  boundary `planLegs` uses. Patrols require coast, approach or river ground plus tin,
  copper or palace suspicion; ambush, enforcer and faction-boat variants require an
  open contract or promise. A crossing is learned as a known route at departure and
  survives a version-24 save; the fogged-point journey draws the same deck.
- Removed every checkpoint gate, route requirement and waypoint event; the Cyprus
  toll remains the only gate. Moved the guide wage scenes into
  `dlg.ugarit.ilu-habdu` and repaired the test reachability and art review they used.
- Added `road:audit` (12 archetypes, 36 variants, 9 routes, 0 problems) and wired it
  into `pnpm check`, `preflight:m9` and CI beside `map:accuracy`, `explore:audit` and
  `guardrail-audit`. It drives seeded known and unknown crossings, measures the deck
  breadth and draw bounds, checks the patrol and scripted placement rules, and
  round-trips a crossing through a save.
- Headless set: ten known crossings produced five distinct deck orders on each of the
  two measured routes; ten unknown journeys (five land, five sea) all drew their
  known route's deck; twenty copper-carrying Cyprus–Byblos crossings drew eight
  patrols, all on coast or approach legs; five threaded Emar crossings drew eight
  scripted ambushes. All 219 scenarios pass, including the 45-step Act I chain and
  its three save checkpoints.
- `pnpm check` is 43/43. `ui:check` reads every screen at 1280/768 with 0 problems;
  the map measures 1.692/2.149; `road:audit` reads 0 problems.
- Still open: M9g Act I dossier and rubric, M10 Egypt, and a human look at the map
  layers and the re-reviewed plates. No commit, push, pull request or merge.

## 2026-12-06 — Tooling pass — faster loop, retired paths, one UI measure

- Cached the validated content index and parsed scenarios in `tools/simulate.ts` for
  one-shot runs; watch mode bypasses the cache. The suite fell from 41.8s to about
  12s, and the full 43-gate check from 61.5s to about 28s.
- Replaced the per-screen browser reloads in `ui:measure` with one page load and the
  store-driven `window.__measureScreen` seam. `ui:check` fell from about 31s under the
  gate to 5.7s standalone, with identical live heights and 0 problems.
- Consolidated the measured screen list in `src/ui/measureScreens.ts`; the browser
  page, runner and budget audit now share it. Removed the phantom destination, place,
  night, roads and journey screen values and four stale budget rows.
- Removed the retired checkpoint gate kind, route `requirements`/`requirementsNote` and
  their readers in the studio, why, lint and copy tools. Removed six exact-duplicate
  crossing scenarios, renamed five stale `slice-checkpoint-*` files to
  `slice-crossing-*`, and kept the one unique guide-favor coverage. The route hazard
  remains because the difficulty and road-risk surfaces still read it.
- Updated `AGENTS.md`, `docs/TOOLING.md`, the pivot note and the canonical QA/UI/
  context/milestone/character skills for the map cockpit, generated travel and the
  fast/full loop; mirrored all harnesses. Added `test:changed`, removed the unused
  `agents:sync` alias, and recorded ADR-0072.
- Verification: `pnpm check` 43/43, 2,708 tests, 0 UI problems, `pnpm preflight:m9`
  green, `road:audit` 0 problems, `guardrail-audit` 9/9. No commit, push, pull request
  or merge.

## 2026-12-06 — Cockpit close-out — one card, reachable knowledge, paid fog

- Removed the `status`, `codex`, `factions`, `languages`, `save` and `market` screen ids
  from `GAME_SCREENS` and the render. Codex is a Journal tab; language tiers, factions,
  conditions and the personal record are People tabs; save/load/abandon live in Settings.
- One building, one card: the place list row and the sketch mark both call `visitPlace`
  and open `PlaceCard`; the old Place panel and `QuarterCard` are gone; the market is a
  cockpit sheet. The card scrolls into view when chosen.
- Restored onboarding: removed the dead `passageKey.place` gate; mark controls now appear
  only on the World scale, with an instruction while armed. The measure page seeds the
  real opening and keeps a separate card seed.
- `explore` quotes through `quoteTravel` without requiring knowledge, pays fare, open
  tolls and exertion, and writes fog knowledge only after payment. `explore:audit`
  asserts money, toll and health parity.
- `guardrail-audit` now proves screen reachability, the one-card rule, no retired screen
  id, the cockpit market sheet, the six measured surfaces and the map/road/explore gates.
- Verification: typecheck, lint, 2,709 tests, `ui:check` 0 problems, `guardrail-audit`
  12/12, `explore:audit` 0 problems. No commit, push, pull request or merge.

## 2026-12-06 — M9g — Act I stakes and the story gate

- Rebuilt the opening, Ugarit, Cyprus and Emar around people with work: four Ugarit arcs
  and errands, the Cypriot copper share, the Emar short count, gated codex, written
  journals, rumors, 24 ambient observations and their events. Wired the escort, palace
  letter and yard copper errands into offers and handovers; the three had no scene.
- Rewrote the seven repeated night lines, removed the last template outcomes, and fixed
  American spelling across player copy (`harbour` to `harbor` in values, never ids).
- Added `tools/story-audit.ts` and 11 fixtures: filler, duplicates, unreachable nodes and
  journals, ungated codex, unoffered Act I contracts, coverage, stakes and budget. Wired
  it into `pnpm check`, CI, preflight and `guardrail-audit`; updated CONTENT, GUARDRAILS,
  M9g and the new Act I dossier.
- Verification: `pnpm check` 44/44, 2,722 tests, `ui:check` 0 problems, `map:accuracy` 0,
  `road:audit` 0, `explore:audit` 0, `guardrail-audit` 13/13, `story:audit` 0. Mutation
  proof: a template marker and an unreachable node made `story:audit` fail with 2
  problems; restoring them returned 0. No commit, push, pull request or merge.

## 2026-12-06 — M9g — Distinct expansion openings

- Rewrote the seven cloned expansion first meetings — Byblos, Hattusa, Kadesh, Knossos,
  Mycenae, Pylos and Rhodes — as distinct scenes with their own room, object and stake,
  keeping the existing flags, contracts and knowledge. Rewrote the seven cast fear,
  contradiction and voice blocks so no two people share a tic or a sample line.
- Extended `prose:lint` so two passages opening with the same five words are an error,
  not a warning; added a two-passage fixture to `tools/prose-lint.test.ts`. Reworded the
  remaining duplicate openings in Ugarit, Cyprus, the patrols, the Belet arc and three
  journals. `prose:lint` now reports 0 findings, 0 errors and 0 warnings.
- Mutation proof: injecting "She sets the tally where..." into the Byblos and Hattusa
  greetings made `prose:lint` fail with 1 error; restoring the files returned 0 findings.
- Updated CONTENT §4, GUARDRAILS (the rule and the audit list), M9g T11 and its gate
  note, and STATUS. The regenerated cast, scenes, prices and locale tables are current.
- Verification: `pnpm check` 44/44, 2,723 tests, `ui:check` 0, `map:accuracy` 0,
  `road:audit` 0, `explore:audit` 0, `guardrail-audit` 13/13, `story:audit` 0,
  `art:ledger --check` 0, `audio:check` 0, `docs:check` 0, `prose:lint` 0 findings.
  No commit, push, pull request or merge.

## 2026-12-06 — Weather cycles with authored effects

- Extended the season weather pool from presentational copy into a deterministic, weighted
  sky. Each entry now names a `kind`; an optional `regions` list limits it by geography;
  optional `marketMultiplier`, `riskDelta` and `blocksSea` give it a small authored effect.
  The pick stays `hash32(seed|day|weather|region)`, now walking weighted shares, and is
  still recomputed rather than saved.
- Authored the five Mediterranean seasons around the existing calendar: winter rain,
  cloud, cold wind, a rare coastal gale, plateau snow and a very rare Anatolian/Aegean
  tremor; spring showers and interior dust; early-summer heat, coast fog and brush fire;
  late-summer dust, low water, heat and fire; autumn first rain and first gales. Rare
  events sit at weight 1 against pools of hundreds, so an earthquake is not a daily event.
- Prices gained a labelled `weather` step after the season; road hazard gained a weather
  factor; a coastal storm closes sea crossings for the day and explains itself through
  `routeProblem`. Land roads stay open. The sidebar now shows one weather line under the
  place, with no new tracking surface.
- Registry checks weather region references and duplicate weather ids in one season.
- Docs: WORLD_MODEL §2.1 and §7.2, CONTENT §2d, DATA_MODEL §7, and the seasonal palette in
  design/05 §2.
- Verification: 2,730 tests, `prose:lint` 0 findings, `ui:check` 0 problems,
  `schema:check` current. At this point the fresh bundle measured 421,133 B gzip against
  the unchanged 400,000 B ceiling; the next entry records the packaging repair. A sampled
  year gives 4–7 storm days in the Levant and Cyprus, about 10 gale days in the Aegean, one
  tremor in an Anatolian/Aegean year and a handful of brush-fire days; spring storms do
  not close the water, winter and autumn gales do. No commit, push, pull request or merge.

## 2026-12-06 — Perf — The content index leaves the initial JS bundle

- Traced the 21 KB overage before changing packaging: the weather module, season pools,
  price/hazard labels and rail line measure 1,334 B gzip. The overage was the 594 authored
  pack JSON files (1.09 MB) still being inlined into the eager entry as JavaScript.
- `vite.config.ts` now emits `content-index.json` from the packs at build time. Production
  `loadContentIndex` fetches that one asset behind top-level await; dev and tests keep the
  eager glob. Every caller is still synchronous after module evaluation, and the same
  `buildContentIndex` validator runs on the fetched packs.
- Verification: fresh `pnpm build` -> 235,863 B gzip initial JS (budget 400,000 B),
  `perf:budget` 5/5. Production preview fetched the index with no console errors and
  rendered Ugarit with `WEATHER` / “Rain comes in from the sea in long gray sheets.” at
  1280, with all content intact. Full `pnpm check` 44/44; 2,733 tests; prose, UI, schema,
  docs and the named audits green. No commit, push, pull request or merge.

## 2026-12-06 — Interface — the chart is the world, not a page

- Replaced the map-page structure with a persistent chart surface. The chart fills the
  100dvh game frame; the rail is an instrument over it, and Caravan, People, Journal and
  Settings open as rail sheets while the chart stays visible and dimmed behind them.
- Removed the duplicate place list and the appended map card. A sketch mark is the only
  control: hover or focus writes a short readout at the chart edge, and choosing the mark
  opens a modal reading. Market and Roads are sheets in the same modal layer. The close
  control, Escape and the wash all dismiss; focus enters, traps and returns.
- One place-reading component for the quarter and one for the world chart. The reading
  has a measured 68ch column, an editorial lead, a side plate and a folded ambient
  passage. The old Clear/Back pair is gone.
- Design vocabulary and viewport contract are recorded in ADR-0073 and
  `docs/design/08-interface.md`: chart, mark, reading, rail, sheet, readout, cartouche,
  fog; 360 px minimum width, 1280 × 720 minimum desktop, 1920 × 1080 reference, 3840 ×
  2160 maximum. The page does not scroll; only sheets scroll internally.
- `ui-check` contracts now assert the chart base, hover readout, rail sheets and the
  absence of a place list. The map budget tightened from 1.82/2.3 to 1.02 at both widths;
  it measures 1.0. Guardrail audit and its own tests were updated to the new chart
  contracts.
- Verification: `pnpm check` 44/44 gates; 2,734 tests; `pnpm build` initial JS 236,814 B
  gzip (400,000 B ceiling); `ui:check` live map 1.0 at 1280 and 768, 0 problems; `pnpm
perf:budget` 5/5. No commit, push, pull request or merge. The layouts were not opened in
  a browser for a visual review; the live UI gate measured their scroll heights and read
  the chosen-place readings.

## 2026-12-06 — Interface — the chart names where it stands

- The local depth is no longer called "This place". Its tab carries the name of the
  place underfoot (Ugarit); the cartouche says **Here** above the same name. The rail's
  place name is now a button that returns to that local depth and closes any chosen
  place or sheet.
- The hover/focus readout moved into a reserved right margin. It shows the place's art
  through `ArtPlate`, then kind, name and a short reading. The chart, HUD, footer and
  key reserve the same margin, so the readout cannot land on marks, labels or roads.
- The chart now fills its frame edge to edge: the local sheet, the regional crop and the
  world chart all use the full allotted stage. The page remains 100dvh with no scroll.
- Repainted the charts: lapis and reed-green sea, saffron ground, terracotta roads and
  roofs, ochre market, blue-green harbour, painted temple, olive archive, gold marks.
  Hue remains decorative; labels, marks and fog still carry the read.
- `pnpm check` 44/44; 2,736 tests; `ui:check` map 1.0 at 1280 and 768, 0 problems;
  `pnpm build` 236,992 B gzip initial JS; `perf:budget` 5/5. The browser was not opened
  for a visual review; the live gate measured the layout and rendered readings.

## 2026-12-06 — Plan v12 close-out — dedicated ledgers, detailed charts, whole-world fog

- Caravan, People, Journal and Settings are dedicated screens; the chart is full-width
  and no page scrolls. The local chart gained fields, water, orchards, blocks, walls,
  towers, streets and a high-city contour; workshop and high-city marks have distinct
  glyphs. The coast depth is gone and the world zooms in place, with labels counter-scaled.
  Hover and focus write a reading in the margin without reflowing the chart; a fogged
  point is marked, never measured. Fog starts over the whole world on a five-unit grid
  and known marks clear their containing cell.
- Scene art fills the reading height, Journal and dialogue art fill their columns, and
  the stage keeps one Continue with the scene-exit overlay.
- Repaired the stale `m9-abiram-road-present` scenario to resolve generated travel before
  advancing to Kadesh, added all 18 orphaned Act I and unknown fixtures to the headless
  suite, and added a fixture-coverage test so a checked-in scenario cannot be skipped.
  The suite now runs all 215 scenario fixtures.
- Verification: `pnpm check` 44/44, 2,760 tests; `ui:check` six surfaces at 1280/768, 0
  problems; `map:accuracy` 388 fog cells, 0; `road:audit` 0; `explore:audit` 0;
  `story:audit` 0; `guardrail-audit` 13/13. Captures and the 30-run sample are recorded
  in `docs/playtests/plan-v12-verification.md`. The art plates were not reopened. No
  commit, push, pull request or merge.

## 2026-12-06 — Plan v12 / Act I audit — promises, contracts, prose and reaudit

- Audited the opening, Ugarit, Cyprus and Emar as one act, then repaired the gaps:
  Act I contracts now complete, every open promise settles or breaks, Dagan-bēlu and
  Šaggar-abu gained second wants, arc art returned to its home destination, Emar
  regained its own arrival storylet, and Shipti's brother gained a harbor scene.
- Added `story:audit` failures for uncompletable Act I contracts, unsettled promises,
  fewer than two wants, arc art from another destination, and stock cost lines.
- Rewrote 35 “It costs you N shekels” outcomes and ten “N shekels change hands” lines;
  fixed counsel-settlement placement, beat plates, price allowance and prose ceilings.
- Regenerated docs and locale, refreshed art review hashes after copy edits, and
  recorded the audit and limits in `docs/playtests/plan-v12-verification.md`.
- Verification: `pnpm check` 44/44, 2,766 tests; `ui:check` six surfaces at 1280/768,
  0 problems; `pnpm build` 240,140 B gzip initial JS; `story:audit` 0 problems over
  102 dialogues. The new `m9-emar-feast-measure` scenario runs the offer and handover
  end to end. Six key art plates were reopened, not all 265; no human playthrough.
- No commit, push, pull request or merge.

## 2026-12-06 — Plan v12 / Act I verification — matrix, Shipti harbor and real UI

- Added `scenario.m9.shipti-brother`: the return letter creates the promise, the packet crosses to Ugarit, and the harbor storylet settles it with nothing pending.
- Added `pnpm playtest:plan-v12`: 10 known, 10 unknown land/sea, 5 trade and 5 contraband-patrol/scripted runs; 30/30 pass with seeds and outcomes recorded.
- Added `pnpm ui:capture`: three real app runs at 1280 and 768, six screenshots; corrected the harness to wait out the scene-exit card.
- Re-reviewed the six reopened plates against current prose; corrected the Amnit record, which described an unused tablet JPEG instead of the shipped scale portrait. `art:review --check` 265/265.
- Verification: `pnpm check` 44/44, 2,767 tests, 217 scenarios; `story:audit` 0; `ui:check` 0; build 240,140 B gzip; report at `docs/playtests/plan-v12-verification.md`.
- Limits: automated browser runs, not human play; only the six reopened plates re-inspected. No commit, push, pull request or merge.

## 2026-12-06 — Plan v12 / UI console triage — six sessions clean

- Added CDP console, page-exception, failed-request and page-overflow collection to `pnpm ui:capture`; raw evidence is checked in at `docs/playtests/plan-v12/ui-diagnostics.json`. The capture now exits non-zero on a recorded issue.
- Six sessions (opening, map, journal at 1280/768): 36 console entries, all Vite/React DevTools development messages; 0 page exceptions, 0 failed/error requests, 0 page overflow; each settled on the requested surface with no scene-exit card.
- First pass found `/favicon.ico` 404 and prologue images aborted by fast navigation; added `public/favicon.svg` and made `startJourney` wait for mounted images, then re-captured clean. Re-inspected all six images: no clipped/overflowing/overlapping controls; the 768 Journal scrolls internally, and the 768 map's dark chart-room field and first-step note are intentional.
- Verification: `pnpm check` 44/44, 2,767 tests, 217 scenarios; `story:audit` 0; `ui:check` 0; `art:review --check` 265/265; `docs:check` 0; build 240,140 B gzip under 400,000 B.
- No commit, push, pull request or merge.

## 2026-12-07 — Palette — limestone reading, warm cockpit, repainted grounds

- Replaced the pine/verdigris overlay with a middle ground: warm-charcoal cockpit, title and map chrome; muted limestone scene, ledger and crossing surfaces with dark ink; terracotta, olive, lapis and gold accents; mixed-ground local and world charts. The crossing now sits past the rail; the title scrim is a positioned neutral layer.
- Removed every CSS colour grade from plates, portraits, thumbnails, ambient art and the backdrop. The title wash is now a neutral legibility scrim; `ui:check` fails a picture colour grade.
- Repainted `ugarit-market`, `world-hattusa`, `world-mycenae`, `kadesh-hero` and the title harvest road as mixed-ground v4 takes, archived the old files under `assets/exploratory/superseded/`, updated alts, review records, ADR-0075 and the art/interface docs.
- Verification: `pnpm check` 44/44, 2,772 tests; `ui:check` 0 problems on seven measured screens, including the crossing; `art:review --check` 265/265, 0 problems; `docs:check` 0; `pnpm build` 240,280 B gzip initial JS.
- Computed contrast: ink on stone 9.80:1, muted note on stone 4.54:1, cream on cockpit 13.85:1. Five plates replaced, not all 265; not a human visual pass.
- No commit, push, pull request or merge.

## 2026-12-07 — Palette — one owner per surface

- Removed the overlay shortcut at the root. `src/ui/theme.css` had three palette eras (parchment, pine/verdigris, middle ground) plus a full-viewport `.backdrop-wash` and `.backdrop-grain`; the late two eras, the wash, the grain, every `filter`/`backdrop-filter`/`mix-blend-mode` and the title text shadow are gone. Superseded base backgrounds were deleted from the named surfaces rather than covered by another override.
- Added one final palette block: `--surface-title`, `--surface-title-panel`, `--surface-cockpit`, `--surface-chart`, `--surface-chart-frame`, `--surface-stone`, `--surface-ledger-back`, `--surface-local-map` and `--surface-art-frame`. Each token has exactly one `background` owner: the title band and panel, the warm cockpit/rail, the chart and its frame, scene/ledger/crossing/dialog readings, the local map, and art frames.
- The title is now an opaque warm-charcoal band, not a sheet over the picture: 800 px of the 1280 stage and 624 px of the 768 stage, with the untouched artwork visible beside it (and as a strip at 768). `src/ui/backdrop.tsx` no longer renders wash or grain.
- `ui:check` gained `surfaceProblems`: a surface token with zero or two owners, a literal non-token background or pseudo-element overlay on a named surface, the chart frame also painting the local map, a retired `.backdrop-wash`/`.backdrop-grain`, a filter/backdrop-filter, a blend mode, a second palette block, a title pseudo-scrim or a reintroduced old palette marker fails. `ui-check.test.ts` covers the surface contract; the old wash-only colour-grade test helper was removed.
- The final audit pass removed the remaining base owners (`.panel`, `.scene`, `.art-plate`, `.portrait`, `.good-thumb`, `.map-place-thumb-wrap`, `.map-frame`, `.game-atlas .sidebar`), the map frame's radial vignette pseudo-elements and every inset surface shadow. Portraits and both thumbnail frames now share `--surface-art-frame`. The local map wins by `.map-frame:not(.map-frame-local)` rather than by a later paint, and the guard walks top-level selector parts rather than skipping `:is(...)` rules.
- CSS line count: 8,757 before, 7,783 after — 974 fewer (11.1%). The count is the actual `wc -l`, not a partial section.
- Running proof at 1280 and 768: title band `rgb(24, 21, 18)`, artwork filter `none`, wash/grain 0; map rail `rgb(27, 24, 20)`, chart `rgb(28, 26, 23)`, local frame `rgb(185, 173, 146)`; Journal ledger `rgb(20, 18, 15)` with stone panel `rgb(217, 205, 183)` and ink `rgb(41, 36, 29)`; crossing panel the same stone with the rail offset at both widths. Screenshots: `docs/playtests/palette-one-owner-1280-title-final.png`, `palette-one-owner-768-title-final.png`, `palette-one-owner-1280-map-final.png`, `palette-one-owner-768-map-final.png`, `palette-one-owner-1280-journal-final.png`, `palette-one-owner-768-journal-final.png`, `palette-one-owner-1280-crossing-final.png` and `palette-one-owner-768-crossing-final.png` (title, map, journal and crossing at 1280/768).
- Verification: `pnpm check` 44/44, 2,776 tests; `ui:check` 0 problems on seven measured screens; `guardrail-audit` 13/13; `art:review --check` 265/265; `docs:check` 0; `pnpm build` 240.27 kB gzip initial JS.
- No commit, push, pull request or merge.

## 2026-12-07 — Palette reaudit

- Final self-reaudit after the second fix pass. **SPEC 9/10:** title, map cockpit, chart/local map, ledger/crossing readings and art frames render their named base surfaces; title is an opaque 800 px/1280 and 624 px/768 band with untouched art; no filter, blend, wash, grain, pseudo-scrim or inset ring remains on a named surface. **DESIGN 9/10:** warm charcoal chrome, limestone reading surfaces with dark ink, stone art frames and local map, accents only; controls use the dialog scrim/chip states and the story-next fade, not a surface compensation. **CORRECTNESS 9/10:** 44/44 gates, 2,776 tests, seven live surfaces at 0, guardrail 13/13, art 265/265, docs 0, build 240.27 kB gzip; computed values and screenshots at both widths. **QUALITY 8/10:** 8,757→7,783 lines (974 fewer, 11.1%), old eras and dead colour-grade helper gone; residual dead legacy CSS (160 background declarations, mostly retired-page selectors) remains and is not a visible named surface. A rendered new-game title shell, an open dialog and a live portrait were not individually photographed; their ownership is covered by CSS selectors and the surface guard. No commit, push, pull request or merge.

## 2026-12-07 — Playtest evidence disposition

- Recovered the six pre-Plan v12 root screenshots from the Git object database and moved
  them to `docs/playtests/archive/pre-plan-v12/` with a README that marks them historical:
  they show the retired Port, Trade, Travel, Market and destination pages, so they cannot
  serve as current map-cockpit evidence.
- Pointed the playtest index at the committed Plan v12 captures, 30-run matrix, palette
  captures and the new archive; corrected the verification report's stale “no commit”
  closing line.
- No code or content changed. Current evidence remains
  `docs/playtests/plan-v12/`, `docs/playtests/plan-v12-matrix/` and the eight
  `palette-one-owner-*-final.png` captures.

## 2026-12-07 — Hold the place link during a scene

- The rail's current-place heading is a navigation control, but it stayed live while a
  scene or dialogue held the floor. It now uses the same `screenAvailable(state)` rule as
  the five rail buttons and renders disabled with the waiting note visible.
- Added its disabled rail treatment (muted, no hover underline, default cursor) and a
  rendered-interface test: the link is enabled on the map and disabled once a dialogue is
  pending.
- Verification: focused App render 27 tests passed; `pnpm check` 44/44 gates, 2,777 tests.

## 2026-12-07 — Plan v12 reaudit and Act I evidence recheck

- Kept the recent Act I experience verdict and coverage audit as agent evidence rather
  than archiving them unverified. The HEAD recheck found B22 still present: a resolved or
  failed arc read as `open` in `deriveThreads`. It now reads the authored ending beat,
  with `closed`/`failed` state and the ending text; `thread-ledger.test.ts` covers both.
- Verified B21 is downgraded, not lost: E3 (`phase3-emar-22`) saw the refusal's closing
  scene present one day after the refusal, and `promise.emar.count` closed `broken` at
  `closedDay: 26`. The scenario proves the engine path; the remaining cost is the extra
  day. Recorded the act curtain and grant acknowledgement as open design items, not
  Plan v12 gates.
- Renamed the stale `m9-act1-road-gate` scenario to `m9-act1-kadesh-arrival`; the learned
  Kadesh road books, travels and arrives without a checkpoint. Removed the last dead
  page-tab CSS (`.screen-tabs`), leaving `theme.css` at 7,724 lines.
- Closed M9b/M9c and the paused M9 Act I file in their docs; corrected the stale M9d
  map heights, M9e/M9f scenario counts, the 7,783-line/974-line palette claim and the
  old `road:audit not built` note.
- Verification at `a002403`: `pnpm check` 44/44 in 26.2s; 2,778 tests in 164 files;
  217 scenario fixtures; `pnpm build` 240.33 kB gzip; `perf:budget` 238,572 B;
  `map:accuracy` 0, `road:audit` 0, `story:audit` 0, `explore:audit` 0,
  `guardrail-audit` 13/13, `art:review --check` 265/265, `ui:check` 0.
- Playthrough evidence regenerated at this tree: 30/30 headless runs; three UI runs at
  each width, six screenshots, 0 console errors/warnings, 0 page errors, 0 failed
  requests, 0 overflow. Record: `docs/playtests/plan-v12-reaudit-2026-12-07.md`.
- Open: the Act I curtain and the grant acknowledgement; M10 is next. No human playtest
  is claimed.

## 2026-12-07 — Act I playtest closeout

- First arrival at Mycenae now presents `dlg.act1.curtain` at `act.mycena.gate`, the far
  end of the Act I road. It has two authored endings — name the people or leave the
  names for the road — each setting `act1.curtain` and its ending flag and writing its
  own journal entry. `m9-act1-curtain`, `m9-act1-curtain-road` and
  `act1-closeout.test.ts` hold it; the generated known-crossing playthrough now ends in
  the scene.
- A newly learned road emits `RouteLearned`; the store confirms it as “Road learned — …
  is open. It is on the Roads sheet.” `effects.test.ts` asserts the event fires once on
  a first grant and not on a repeat; `gameStore.test.ts` asserts the visible line from
  Tiro's answer.
- A missed or cancelled booking no longer clears silently. The store reads
  `PassageMissed`/`PassageCancelled` and names the passage, the date and the lost fare
  or refund; `gameStore.test.ts` covers the missed case.
- The Emar refusal is the court's third opening answer (`stay-silent`), not a branch
  behind “Set the temple's count…”. The no-op “Step back and let the yard decide.” node
  and answer are removed. `m9-arc-emar-count-refused` takes the refusal directly and
  plays the closing scene, and `act1-closeout.test.ts` holds the shape.
- Added the terminal declarations for `act1.curtain`, `act1.ending.people` and
  `act1.ending.road`, the curtain's conversation card and legacy story-coverage entry,
  the new locale keys, the regenerated flags/scenes docs and the art reviews for the
  curtain's five plates. The Emar `close` node's art review was retired with it.
- Verification at `810691062beac68cc642c84b357e2ffdd9950a48`: `pnpm check` 44/44 in 24.1s; 2,786 tests in 165 files;
  219 scenario fixtures; `pnpm build` 240.47 kB gzip; `perf:budget` 238,711 B;
  `map:accuracy` 0, `road:audit` 0, `story:audit` 0 (103 dialogues, 55 journal),
  `explore:audit` 0, `guardrail-audit` 13/13, `art:review --check` 265/265, `ui:check` 0.
- Playthrough evidence regenerated at this tree: 30/30 headless runs; three UI runs at
  each width, six screenshots, 0 console errors/warnings, 0 page errors, 0 failed
  requests, 0 overflow. Record: `docs/playtests/plan-v12-reaudit-2026-12-07.md`.
- Open: B21's two-day-pass closing-scene deferral; M10 is next. No human playtest is
  claimed.

## 2026-12-07 — Plan v12 closeout proof at the final tree

- Re-ran the closeout rather than trusting the earlier record: `pnpm check` 44/44 (25.3s
  on this check), 2,789 tests in 165 files, 219 scenario fixtures, `pnpm build` 240.66 kB
  gzip, `perf:budget` 238,886 B; `map:accuracy` 0, `road:audit` 0, `story:audit` 0
  (103 dialogues, 55 journal), `explore:audit` 0, `guardrail-audit` 13/13,
  `art:review --check` 265/265, `ui:check` 0; 30/30 headless runs and three UI runs at
  each width with 0 console errors/warnings, 0 page errors, 0 failed requests and 0
  overflow. Every figure in the reaudit now matches this tree.
- The five closed findings replay in the game's own flow: the two curtain endings on a
  first Mycenae arrival; one `RouteLearned` on the Tiro answer, now asserted in the
  rendered status line; a lapsed passage whose rendered line names the route, date and
  the 8-shekel fare; the direct Emar refusal setting `emar.count-silent` and closing
  the scene; and no `close` node or “Step back” answer anywhere in the content.
- `PassageMissed` now carries `farePaid`; the store line says the amount lost, not just
  that a fare was lost. `App.render.test.tsx` dispatches the real answer/lapse and
  checks `role="status"` output for both that line and the road acknowledgement.
- E5's false purse note is corrected to “The line is four shekels, and it is not yours
  to pay now.” The Emar road terms now quote the scheduled service the player can book:
  _9 days fastest · fares from 9 shekels_ after the scheduled post horses joined the
  caravan (a later correction also fixed a floating-point ceiling that briefly printed
  13 for the caravan's 12-day crossing); the old _from 4_ was an own-pace mode the
  Roads sheet does not offer while a schedule exists. The opened road and the card share
  the same generated days and fare.
- B21 still defers the Emar closing scene by two day-passes. Instrumented on this tree:
  after one pass `pending` is null and the arc is `refused`/`offscreen`; after the second
  the closing dialogue is pending. The reaudit and E4/E5 now state that mechanism and
  symptom exactly; fixing it means changing director pacing for every arc, so it stays
  a recorded limit. M10 was not touched.
- Record: `docs/playtests/plan-v12-reaudit-2026-12-07.md`; evidence under
  `docs/playtests/plan-v12/` and `docs/playtests/plan-v12-matrix/` regenerated at this
  tree.

## 2026-12-07 — Audio pass — long beds, melodic cues

- Replaced ten 32–36 second ambience beds with 140–180 second layered mixes. The field
  layers are filtered and cross-faded, with generated wind, forge, loom and creak layers
  carrying the long span; the old long fade-to-silence at every loop point is gone.
- Rewrote the two procedural cues as original period-informed melodies rather than short
  modal patterns: a 168-second title theme for lyre, end-blown pipe and frame drum with
  returning A/B phrases, and a 150-second temple hymn built as lyre calls answered by a
  pipe. The score uses a just-intonation seven-note Dorian collection, a drone and
  heterophony; it is not a transcription of the Hurrian Hymn or any surviving melody.
- Lowered the shipped levels: beds 0.22–0.27, cues 0.14–0.16 against the old 0.22–0.26
  music and 0.34–0.40 beds; effects 0.34–0.38. An ambience visit now enters its bed at a
  different point, so the same gull or market phrase is not pinned to the same moment.
- `audio:check` now validates a declared duration and rejects any looping bed under 90
  seconds; `audio.test.ts` makes the same assertion. The manifest records duration and
  the regenerated sources.
- Verification: `pnpm check` 44/44 in 24.9s; 2,790 tests in 165 files; `pnpm build` green
  at 241.04 kB gzip initial JS; `audio:check` 16 assets / 16 files / 0 errors;
  `perf:budget` 239,268 B. The audio files were analyzed for duration and loudness
  (beds and cues near −24 LUFS integrated) but were not judged by ear in this session.
- Open: final regional profiles, commissioned recordings and a human listening pass
  remain M18 work.

## 2026-12-07 — Plan v12 final reconciliation

- Reconciled every Plan v12 bullet against the repo rather than the earlier closeout
  record. The map cockpit, generated travel, unknown-point travel, Act I content, current
  guardrails and 30-run matrix are implemented; M9b/M9c are explicitly closed and
  folded, M9d–M9h are complete, and M10 is the active unstarted milestone.
- Corrected stale documentation found by the reconciliation: the root `README.md` still
  described M0 as the whole project and the UI as a greybox; `AGENTS.md` carried the old
  238,572 B perf figure and a place-card description; `docs/PLAN.md` listed M9/M9b/M9c as
  in progress or merely done; the cross-harness skills still said 43 checks and place
  card; ADR-0013/0072 and the design notes still implied short audio sketches or the
  fifteen-screen gate; and `docs/TOOLING.md` did not mention the audio duration gate.
- Documented the historical checkpoint table in the superseded M9 file as retired, and
  kept historical WORKLOG/playtest records as history rather than rewriting their
  original evidence.
- Corrected `m9-preflight`'s stale situation rule to the schema and design grammar: every
  arc needs a two-or-three-route situation with an exit and at least one non-violent route;
  a time-critical situation must name its deadline, and a deferral its return. It now reads
  8 situations and 19/19 mechanical checks pass; the previous rule rejected the
  time-critical Emar temple count for not being deferrable and for having two routes.
- Reaudit at this tree: `pnpm check` 44/44 in 42.1s; 2,793 tests in 165 files; 219
  scenario fixtures; `pnpm build` 241.09 kB gzip initial JS; `perf:budget` 239,311 B;
  `map:accuracy` 0, `road:audit` 0 (12/36/9), `story:audit` 0 (103 dialogues, 55
  journal), `explore:audit` 0, `guardrail-audit` 13/13, `art:review --check` 265/265,
  `coverage:choices` 446 accepted / 0 unexpected, `docs:check` 0, `audio:check` 16/16.
- Playthroughs regenerated: `pnpm playtest:plan-v12` 30/30 (10 known, 10 unknown, 5
  trade, 5 patrol/scripted); `pnpm ui:capture` six screenshots (opening, map, Journal at
  1280 and 768) with 0 console errors/warnings, 0 page errors, 0 failed requests and 0
  overflow. Evidence is `docs/playtests/plan-v12-matrix/` and `docs/playtests/plan-v12/`.
- Closed the residual plan gaps in the same tree: `planRoad` now composes the derived
  days, leg boundaries and drawn scenes once and departure stores that plan; the two
  land roads author `mode.horse`; Byblos–Kadesh carries `distance` and mode pace so its
  Orontes river leg actually slows the crossing; the exact-day floating-point ceiling
  is fixed; the sealed-parcel witness choice now teaches the pace knack, so its fewer
  days are reachable in play. `m9-preflight` now checks the schema's two-or-three-route
  situation grammar rather than the retired three-route/deferrable rule.
- The complete audio pass remains uncommitted with this reconciliation, as requested.
  No commit, push or pull request was made.

## 2026-12-07 — Local maps stop contradicting their cities

- Moved local water out of a `kind === 'port'` conditional and into authored
  `destinations[].localMap.water`. Ugarit, Byblos, Cyprus, Pylos and Rhodes now show
  their sea; Emar shows the Euphrates and Kadesh the Orontes; Hattusa, Knossos and
  Mycenae stay inland. Every local place has an authored `mapPosition`.
- The sketch smooths the authored outline with `smoothClosedPath`, draws the water over
  the shared wall/street layer so no wall or road runs into the sea, and curls the
  decorative fields instead of drawing hard quadrilaterals. Building footprints remain
  rectilinear because they are buildings seen from above.
- Extended `map:accuracy`: seven local waters, a port must author a sea, a harbour or
  ford must touch its water, and no other mark may stand in water. Added engine and
  sketch tests for the water outline, point-in-water helper and smooth path.
- Regenerated `docs/design/schema.json`, the locale, `live-map-*.png` and the UI
  diagnostics; no save field or save version changed.
- Verification at this tree: `pnpm check` 44/44; 2,796 tests in 165 files; `pnpm build`
  241.60 kB gzip initial JS; `perf:budget` 239,820 B; `map:accuracy` reports seven local
  waters and 0 problems. The Ugarit, Byblos, Emar, Kadesh and Hattusa quarters were
  inspected in the running app at 1280/768.

## 2026-12-07 — Ten local quarters proven at both widths

- Added `pnpm local:capture`: it opens the real cockpit on `measure.html` with a `dest`
  query for each destination, waits for fonts and two paints, and writes all ten quarters at 1280
  and 768 under `docs/playtests/plan-v12/local-*.png`. The evidence page fixes the store
  state to one destination and hides only the first-run hint; it draws no map geometry.
- Moved authored marks that crowded the “you” marker or another label: Byblos market,
  Emar’s market/gate/landing, Hattusa’s market/archive, Knossos’s market, Mycenae’s
  market/workshop, Pylos’s archive/landing, and the Ugarit, Cyprus, Kadesh and Rhodes
  quays. The fixes are `mapPosition` data, not renderer exceptions.
- `map:accuracy` now tests the drawn footprint, not a mark centre: a harbour, landing or
  ford must have water inside its footprint; no land footprint may enter water; water no
  mark uses is rejected. It also rejects a shoreline with fewer than four points, a
  30-unit straight run, a turn sharper than 60 degrees, and a local field without a cubic
  segment or with a straight `L` edge. `LOCAL_FIELDS` moved to
  `src/ui/localMapGeometry.ts` so the gate reads the same data the sketch draws.
- Proved the new gate by mutation: a rectangular Ugarit sea, a Ugarit harbour moved fifteen
  units inland, and an invented Hattusa coast each failed with the expected messages;
  restoring the files returned zero problems.
- Inspected all twenty captures at both widths: every quay/landing meets water, Emar’s
  river landing and Kadesh’s upper ford sit on their rivers, Hattusa/Knossos/Mycenae show
  no coast, shorelines and fields are curved, and the repositioned labels are clear.
  Inventory: `docs/playtests/plan-v12/local-map-evidence.md`.
- Reaudit: the first 768 Pylos shot still crowded “The record room” against “you”; moved
  the record room to `(28, 58)` and recaptured. Moved the smooth shoreline into
  `LocalWaterView.outline` so `map:accuracy` checks the path the sketch actually paints;
  added the inland, footprint-centre and field-command guards and their broken fixtures.
- Verification at this tree: `pnpm check` 44/44; 2,802 tests in 166 files; `pnpm build`
  241.82 kB gzip initial JS; `perf:budget` 239,820 B; `map:accuracy` 0 problems; 20
  local captures. No commit, push or pull request.

## 2026-12-07 — Own pace first; caravans are a town privilege

- The Roads panel now lists the traveller's own-pace mode first even when a route has
  scheduled services, and the route summary prices that own mode as well as the carriers.
  Caravan/horse services remain below it under “Scheduled passages”.
- A resident caravan is offered only from a city or large port. At a village or camp, a
  caravan service is filtered out unless it is marked `passing` and its `availableWhen`
  condition is true at its authored `origin`; `caravanAllowedAt` and the `book` handler
  also refuse the direct caravan mode when no merchant is there. A booked passing place
  is cleared and refunded if the merchant leaves before the sailing.
- Ships are intentionally exempt: every harbor that authors a boat still offers that
  service, whatever the settlement size. The rule is declared on the caravan service, not
  on `mode.caravan` globally.
- `road:audit` now rejects a resident caravan at a non-city endpoint and a `passing`
  service with no origin or presence condition. Engine tests cover a city, a village, a passing
  merchant who is present and one who has moved on; the rendered Roads test proves own
  pace precedes the caravan and the summary price includes it.
- Recorded the rule in ADR-0076; the engine owns `serviceOffered`, `ownModes` and the
  refund path, so the UI no longer makes the offer decision.
- Verification: `pnpm check` 44/44; 2,810 tests in 166 files; `pnpm build` 242.40 kB
  gzip; `road:audit` 0; `ui:check` 0; `docs:check` 0. Schema export regenerated for the
  new `passing` field. No commit, push or pull request.
- `perf:budget` measures 240,648 B gzip against the unchanged 400,000 B ceiling.

## 2026-12-07 — Settlement size and the measured Roads sheet

- Replaced kind-based caravan eligibility with authored destination `size`; all ten
  destinations declare it (Cyprus and Rhodes are small ports; every resident-caravan
  origin is large). `isLargeSettlement`, `serviceOffered`, `book`, `settleBooking`,
  `travel` and `road:audit` use that one decision; the audit's local list is gone.
- Added Roads to the measured screens and budget. Its panel fit ratio fails internal
  scrolling or clipping; `pnpm roads:capture` writes both evidence shots, both fit 1/1.
- Tests: small settlement own-pace-only, present passing caravan, resident city caravan,
  refused booking, stale passing refund on settle and travel, cancelled/missed/removed
  service on travel, and a small-harbor ship.
- Verification: `pnpm test` 2,817; `pnpm check` 44/44; `ui:check` 0; `road:audit` 0;
  `pnpm build` 242.36 kB gzip; `perf:budget` 240,624 B. No commit.

## 2026-12-07 — Journal threads are a navigable ledger

- The Journal now opens on **Threads** when any active thread exists and on **Entries**
  otherwise. Its four sections are a real tablist; arrow keys move between them and the
  active section is carried in `aria-selected` rather than a second pressed-button state.
- Replaced the folded **All threads** list with a master-detail thread ledger: **Active**,
  **Here**, **Done** and **All** filters, a search over title, next step, giver and return
  place, and a selected-thread reading with the source, next step, giver, return, last
  change, deadline and collapse fate. Threads answerable at the current place sort first.
- Closed the thread ledger's knowledge leak: an arc appears only after a beat has been
  presented, marked by its reserved `thread.known` flag; an older save's known owner is
  accepted as a fallback. The director still opens every arc offscreen at world start,
  but the Journal and town board no longer expose unmet names.
- Save v25 backfills `thread.known` on every existing arc state, so a pre-flag save keeps
  the rows it already showed. One `markArcPresented` helper now owns the flag on the
  director, dialogue-handoff and effect paths.
- The Journal measure now builds a populated state and fails before measuring unless the
  Threads tab and a selected thread detail are actually on screen. The narrow layout uses
  a vertical thread list with its own scroll instead of an unmarked horizontal rail.
- Added a rendered test for the tablist and selected-thread detail, plus the unknown-owner
  arc case, plus the filter/search policy and tab/panel names. Verification: `pnpm test`
  2,826 in 167 files; `pnpm check` 44/44; `ui:check` 0 with Journal 1/1 at 1280/768;
  `pnpm build` 243.69 kB gzip; `perf:budget` 241,942 B; `docs:check` 0. No commit, push
  or pull request.

## 2026-12-07 — Journal surface extraction

- Moved `Journal`, `ThreadIndex` and `ThreadDetail` into `src/ui/JournalScreen.tsx`, with
  the shared toned prose and beat pacer in `src/ui/reading.tsx`; `App.tsx` now only imports
  and mounts the surface.
- Moved every journal, thread, codex and conversation-log rule out of `theme.css` into
  `src/ui/journal.css`, and taught `ui:check` to read both stylesheets.
- Added `JournalScreen.dom.test.tsx`: real jsdom clicks, arrow/Home/End focus, all filters
  including empty Done, search typing/clearing, thread selection, Show on map, and the
  empty-thread Entries fallback.
- Regenerated the 1280/768 Journal captures from the populated Threads measure entry;
  updated the verification record and the design and slice-audit descriptions.
- Added `pnpm journal:live`, a CDP pointer/keyboard check at 1280 and 390; both widths
  passed. The dev-only DOM harness adds Testing Library and jsdom, with no runtime change.
- Verification: `pnpm test` 2,831 in 168 files; `pnpm check` 44/44; `ui:check` 0 with
  Journal 1/1; build 243.69 kB gzip; `perf:budget` 241,931 B; docs 0; lint 0. No commit.

## 2026-12-07 — Art — ownership bands and quarantine

- Added `art:ownership` with per-scene-type hue, chroma, value, warm/cool, bright-edge and
  light-direction bands derived from the 265 plates in `public/art`, pinned by image,
  mapping and catalog digests, plus `art-scene-types.json`, `art-ownership.json`, its test,
  and the four repaint plus disembodied-arm fixtures outside the shipped path.
- The gate rejects all four repaints with named measures and keeps `public/art` at exactly
  265 files. Documented eight reject rules; wired check/preflight/CI/guardrail; ADR-0077.
- Verification: `pnpm check` 45/45; 2,844 tests in 169 files; preflight 19/19 and guardrail
  17/17; `art:review --check` 265/265; build 244.06 kB gzip; `perf:budget` 242,305 B. No commit.

## 2026-12-08 — Art reaudit and 21 v6 replacements

- Rebuilt 21 shipped plates through the v6 regional prompt contract: Ugarit's gate, palace
  hall and temple; Cyprus and Pylos landings; the water jar; Pylos palace; Emar's gate and
  road; the prologue shrine and bronze store; the gate, war-coast and Nile titles; the
  Ugarit mole; the patrol speaker; Shapshu, Anna, Klymene and Kadesh's camp; and the Cyprus
  inn common room. Every install updated its alt and review contract, and the ownership
  bands were re-derived from the shipped pixels.
- Removed classical colonnades, crenellations, lateen and multi-mast rigs, glass goblets
  and windows, modern clothing and furniture, bare-breasted frescoes, desert ground, agave
  and painted signage. The final contact sheets caught three defects that individual checks
  missed: Pylos's later square rig and modern shorts, the war-coast title's lateen sail, and
  the Nile title's lateen sail. A full-size check also found black metal hinges on Cyprus's
  house doors. All four were edited again before install; the Nile boat is now under oars
  with one bare mast, and Cyprus has plain wooden doors on wooden pivots.
- Moved the story beat out of the pasted image prompt. `art-prompt` prints it as a separate
  authoring note above the style block, and a regression test in `tools/art-style.test.ts`
  fails if the beat enters the image text; the gate-slogan incident is recorded in ASSETS
  §2.15 and ADR-0079.
- Verification: `pnpm check` 45/45; 2,849 tests in 169 files; `art:review` 265/265;
  `art:ownership` 265/265 with 4/4 repaint and 1/1 supplemental fixtures rejected;
  preflight 19/19 and guardrail 17/17; build 244.20 kB gzip; `perf:budget` 242,457 B. The
  full ledger and contact sheets are `docs/playtests/plan-v12-art-reaudit-2026-12-08.md`.
  No commit, push or pull request.

## 2026-12-08 — Repository audit: documentation, code state, practice

- Wrote `docs/audits/2026-12-08-repo-audit.md`: five audits (documentation against itself and
  against the tree, code state against the AGENTS.md non-negotiables, tests and the 45-gate runner,
  engineering practice, and direction conformance), twelve numbered findings with the command that
  reproduces each, a scorecard and an ordered fix list.
- `pnpm check` is **44/45 on this tree**: the `art:ownership` test fails its staleness assertion
  (`shipped image digest changed`) because the band file's aggregate `sourceDigest` (`derivedAt`
  2026-12-08) predates the 21 plates now modified in `public/art`, while the CLI gate still passes
  265/265. The other 44 gates pass; the suite is 2,849 tests in 169 files and the simulator
  enumerates 224 authored scenarios.
- Largest finding is delivery hygiene: ten `src/**` files the docs call landed — `JournalScreen.tsx`
  and its CSS and DOM test, `reading.tsx`, `localMapGeometry.ts`, `arcKnown.ts`, `geo/curve.ts`,
  `migration-v25.test.ts` and two arc scenarios — are **untracked**, so `HEAD` is not the program
  these documents describe.
- Also recorded: `AGENTS.md` health block stale (2,844 tests / 244.06 kB against this run's
  2,849 / 244.20 kB); Prettier reports 1,385 unformatted files with no gate running it;
  `geo/curve.ts` is the only engine module no test names; no accessibility gate; `exactOptionalPropertyTypes`
  off; `.art-audit/`, `.art-candidates/` and a root `dev-server.log` unignored; `App.tsx` still 4,376 lines.
- Verified clean in the same pass: engine purity (no React/Zustand/DOM/time/random), sealed-module
  lint boundaries, knowledge-only UI (no `engine/state` import in `src/ui`), content-as-data with no
  `eval`, save version 25 with its migration chain, four runtime dependencies, three-tier CI,
  `docs:check` 15 required / 6 generated / 0 problems, 79 ADRs with unique numbers, and
  `pnpm build` 244.20 kB gzip with `perf:budget` 5/5 at 242,457 B.
- Verification: `pnpm check` 44/45; `pnpm docs:check` 0 problems; `pnpm skills:check` pass;
  `pnpm art:ownership` 265/265 plus 4/4 and 1/1 fixtures rejected; `pnpm build` 244.20 kB gzip;
  `pnpm perf:budget` 242,457 B; `pnpm format:check` 1,385 files. No commit, push or pull request.

## 2026-12-08 — Storytelling reference: The Prince of Egypt

- Recorded _The Prince of Egypt_ (DreamWorks, 1998) in `docs/ASSETS.md` §2.15, ADR-0079 and
  `STORY_REFERENCES` as a genuine recommendation of its storytelling: a shot can carry
  stakes, dread, scale or emotion without prose, and a sequence of images can hold a whole
  beat. It is a storytelling reference only.
- Stated the limitation in the same places: our plates are not meant to correspond to its
  shots, because the art style is different — Bronze Age exposure, our own rig, regional
  dress and palette — so its frames are neither a compositional nor a stylistic target. Do
  not copy its sail rigs, dress or architecture, and do not import its 2D character design,
  musical-number staging, animation finish or literal Exodus iconography.
- Corrected the same section's `--beat` description to the current behaviour: the beat is a
  separate authoring note above the style block, never pasted into the image prompt.
- Verification: `docs:check` 15 required / 6 generated / 0 problems; `canon:check` 0
  problems; `prose:lint` 0 findings; `content:lint` 0 errors (18 existing warnings);
  `pnpm check` 45/45. No art review, image generation, commit, push or pull request.

## 2026-12-08 — Final count and record reconciliation

- Captured the exact suite at **2,849 tests in 169 files** after the art retakes and the
  story-beat regression test, and rebuilt at **244.20 kB gzip** with `perf:budget`
  **242,457 B**. The current gate is **45/45**; the repository audit's 44/45 finding was
  the stale ownership digest, which was re-derived after the replacement review.
- Corrected the older 2,848 and 2,844 counts in `docs/STATUS.md`, `README.md`, `AGENTS.md`
  and `docs/playtests/plan-v12-art-reaudit-2026-12-08.md`; removed the now-false 44/45
  paragraph from the status audit note; recorded the exact count in the worklog.
- The Plan v12 playtest reaudit remains `docs/playtests/plan-v12-reaudit-2026-12-07.md`,
  and the art reaudit remains `docs/playtests/plan-v12-art-reaudit-2026-12-08.md`.
- Verification: `pnpm check` 47/47; 2,854 tests in 170 files; `docs:check` 0 problems;
  `canon:check` 0; `prose:lint` 0 findings. No art review, image generation, commit, push or
  pull request.

## 2026-12-08 — Final reaudit and 47-gate closeout

- Added `ui:a11y`: it renders the shipped title and all eight measured gameplay screens at
  1280/768 (18 surfaces) and fails missing language/title/main, skipped headings, missing
  image alt text, unnamed controls, duplicate ids, broken ARIA/label references and hidden
  focusable content. Added a focused unit test for the assertion set; fixed the one real
  finding, a dialogue scene with no heading.
- Added `format:check` to `tools/check.mjs`, CI and `preflight:m9`; formatted the maintained
  tree and updated the front-matter and beat-ledger parsers that the formatter exposed.
  Generated docs/schema/lock/candidate artifacts are excluded by `.prettierignore` and are
  checked by their own staleness gates.
- Gitignored `.art-audit/` and `.art-candidates/`; regenerated 49 cards, six docs tables and the
  schema from their owners; fixed story front-matter parsing for Prettier-wrapped arrays and the
  art beat ledger for single-quoted backlog keys.
- Wrote the authoritative final reaudit at
  `docs/playtests/plan-v12-final-reaudit-2026-12-08.md`, which supersedes the 2026-12-07 Plan v12
  reaudit and the 2026-12-08 art reaudit and records every Plan section and AUD-1–AUD-12 as
  verified or a named residual. The dated repository audit remains a historical snapshot.
- Verification: **`pnpm check` 47/47**; **2,854 tests in 170 files**; `ui:a11y` 18 surfaces,
  0 problems; `format:check` clean; `preflight:m9` 19/19 mechanical + 17/17 guardrail plus the
  closeout gates; `pnpm build` 244.22 kB gzip; `pnpm perf:budget` 5/5 at 242,479 B; 30/30
  headless playthroughs and 3 UI runs × 2 widths regenerated with no failures. Source remains
  uncommitted; no commit, tag, push or pull request.

## 2026-12-08 — Act I round-2 — top-ten remediation and reaudit

- Closed the validity pass's top ten: N52/N59, N2/N54, N1, N45–N47, N9/N8, N14,
  N43/N55, N5/N40/N41, N7/N49 and N3/N4/N31/N33/N32/N13; added N53/N56/N57/N6/N16/N18.
- Added market provisioning and priced rest, rewrote the two road branches, fixed route owners,
  local-map quarters/keys/labels, scene layout, Codex pacing and the act-close band.
- Added focused content, kernel, view, copy and store regression tests; refreshed art review
  hashes, mechanics lock, choice baseline, locale keys, road/UI playtest evidence and STATUS.
- Verification: `pnpm check` 47/47; 2,878 tests in 171 files; build 246.09 kB gzip;
  perf 5/5 at 244,284 B; preflight 19/19 + 17/17; 30/30 headless and 3 UI runs × 2 widths.
- Record and residuals: `docs/playtests/act1-r2-remediation-reaudit-2026-12-08.md`. No commit.

## 2026-12-08 — Act I round-2 — residual closeout and world chart repair

- Fixed N10 (four arrival journals), N12 (Rhodes/Knossos/Pylos arrival scenes), N15 (dry arrival applies `aff.thirst` and speaks), N42 (dotted fog grid, no region hatch/fill, one current-place label, inspected 1280/768) and N48 (Tiro's work grants `knack.road-fare`).
- Retired N17 with the toll→trust→Hannu errand proof, N50 by the approved archetype-sharing direction and `road:audit`, and N51 as subjective; the report's open list is empty.
- Added the store-state grain test (Food +1, grain stack −1) and a landfall-scene reachability rule to content lint.
- Verification: `pnpm check` 47/47; 2,888 tests in 172 files; build 246.13 kB gzip; perf 5/5 at 244,326 B; 30/30 headless; world chart inspected at 1280/768.
- Source remains uncommitted; no commit, tag, push or pull request.

## 2026-12-08 — M9i — Grain last resort and foundation audit

- Made grain cargo until Food is short: one `spendSupplies` owner, `GrainOpened`
  messaging, no departure provisions and no manual market conversion; hunger only when
  Food and grain are both gone.
- Wrote ADR-0080, amended ADR-0014/0046, and aligned `DATA_MODEL`, `ARCHITECTURE`,
  `SCALING`, the Act/route design docs and the milestone map to the running schema.
- Added M9i (active; M10 blocked), M14b, M14c and M16b; split M16/M18; expanded M10 to a
  full task set with the five destinations, entry bridge and geography.
- Verification: `pnpm check` 47/47; 2,917 tests in 173 files; build 246.38 kB gzip;
  `perf:budget` 244,583 B; `playtest:plan-v12` 30/30; `schema:check` and `content:guard`
  clean (106 dialogues unchanged); `content:lint` 0 errors. Source remains uncommitted.

## 2026-12-08 — M9i-T03 — One owner per UI surface

- Split `App.tsx` from 4,530 to 173 lines (179 after the load-order comment added in the
  follow-up review): title, shell, scene, map/sketch/place card,
  market, roads, people, cargo, settings and comfort now own their modules; Journal was
  already extracted. Largest residual is `MapSketch.tsx` at 976 lines of shared SVG
  drawing primitives; no surface keeps app-level state.
- Split the 7,555-line `theme.css` into shared design-system lines plus surface
  stylesheets, carrying the original 1,396 selectors in their original order. The split
  first left the cross-surface groups in `theme.css` at the wrong cascade position; the
  follow-up review moved them to a last-loaded `ground.css` and pruned four duplicate rule
  sets, which settles the sheets at 1,482 lines of theme and 1,392 selectors in total, with
  one owner per surface token.
- Updated the structural copy/layout/reader/title/written/script tests and the UI, map,
  guardrail, combat and crime audits to read the owning module or the full UI source/CSS
  set through `src/ui/sourceText.ts`; no assertion was weakened.
- Verification: `pnpm check` 47/47; `pnpm test` 2,917 tests in 173 files; `pnpm build`
  246.61 kB gzip; `pnpm perf:budget` 5/5 at 244,993 B; `pnpm format:check` clean;
  `pnpm ui:capture` 3 runs × 2 widths with 0 errors, 0 warnings and no overflow.
- Source remains uncommitted; no commit, tag, push or pull request.

### M9i-T03 follow-up — cascade fidelity, 2026-12-08

- Removed the four exact duplicate rule sets the split carried over from the single
  stylesheet: `map.css`'s `.map-card-section h4`, the 52rem `.map-inspector-hint` hide, the
  36rem `.map-footer .map-key` hide and the local-map frame sizing. Each pair was
  declaration-identical, so the earlier copy was dropped and the surviving last copy still
  decides; A/B captures of all twenty local maps and both road passages were pixel-identical.
- Repaired two real cascade regressions the split introduced by loading `theme.css` first:
  `.comfort select` had started beating `.sidebar select` (a light text-size control on the
  dark rail), and the chart and reading ground in `theme.css` was being overridden by
  surface rules loaded after it. Comfort now loads before shell, and the cross-surface
  ground moved into a single last-loaded `ground.css`, so `--surface-stone` keeps one owner
  and `ui:check` passes its ownership rule.
- Proof rather than assertion: a throwaway computed-style audit swapped the pre-split
  stylesheet back into the running app and compared every element's computed style on map,
  crossing, journal, scene, roads and two local maps at 1280 and 768 — 0 differences. The
  audit tool was deleted afterwards; the shipped gate is unchanged.
- Re-verified: `pnpm check` 47/47, `pnpm build` (CSS 107.89 kB / 22.11 kB gzip),
  `pnpm perf:budget` 5/5 at 244,993 B, `pnpm format:check` clean, `pnpm ui:capture` 3 runs
  × 2 widths with 0 errors, 0 warnings and no overflow, and `local:capture`/`roads:capture`
  refreshed. Source remains uncommitted.

### M9i-T03 post-split surface review, 2026-12-08

- Re-captured every named surface at 1280 and 768 from the current tree and looked at each
  one: title, world map, place card, market sheet, crossing, scene, roads, people, cargo,
  settings, journal and two local quarters. The measure-page screens come from the same
  Vite + headless Chrome path as the layout gate; the title and the market are driven on the
  real app, with the market opened from the market building's own card.
- One surface read wrong. At 1280 the scene's stage is inset by `--rail-w` (217.6px) while
  the sidebar kept the base page width (240px), so the stage covered the rail's last 22px
  and cut the date, weather and vitals lines at its edge. Fixed at the owner: `shell.css`
  now gives `.game-scene .sidebar` `width: var(--rail-w)`, above the narrow-layout reset, so
  the stage begins exactly where the rail ends. The stacked 768 masthead is unchanged.
- Everything else read coherently at both widths: correct chart and reading ground, legible
  dark-rail and panel text, no clipped or overlapping controls, no doubled or missing
  borders, nothing shifted or off-canvas. The 1280 market and place card leave the map
  footer visible below the sheet, which is the cockpit chrome and matches the other sheets;
  the narrow local map letterboxes on the chart ground exactly as it did before the split.
- Scope proof: the computed-style swap audit was re-run — thirteen of fourteen states are
  still identical to the pre-split stylesheet; the only differences are the scene sidebar
  and its boxes at 1280 (15 elements), and the 768 scene is identical.
- Verification on the final tree: `pnpm check` 47/47, `pnpm test` 2,917 tests in 173 files,
  `pnpm build` (CSS 107.28 kB / 22.04 kB gzip, JS 246.61 kB gzip), `pnpm perf:budget` 5/5
  at 244,993 B, `pnpm format:check` clean, and `pnpm ui:capture` 3 runs x 2 widths with 0
  errors, 0 warnings and no overflow. Delivery remains open: 44 untracked `src/**` files
  (119 untracked paths overall). No commit, tag, push or pull request.

### M9i-T04/T05 — strictness, contrast, save-hop evidence and the reaudit, 2026-12-08

- Enabled `exactOptionalPropertyTypes`. 153 errors across 44 files, repaired at the declaring
  interface: optional members that genuinely carry absence read `x?: T | undefined`; the few
  one-offs omit the key with a conditional spread. Engine, tools, UI and content tests were
  repaired as separate ownership areas and each re-ran its own tests. No `any`, `@ts-ignore`,
  `@ts-expect-error` or `as unknown as`.
- `ui:a11y` gained the contrast rule: ancestor layers composited, gradient stops parsed from the
  computed `background-image`, the worst stop deciding, WCAG AA. It found eight real failures —
  `--reading-muted` at 4.08:1 on the stone ground and the panel/title primary button gradient at
  4.45:1 — fixed at their owners in `theme.css`, `shell.css` and `title.css`. Now 18 surfaces,
  637 text pairs, 0 unresolvable backgrounds, 0 problems.
- Save-hop evidence: eight authored fixtures reach v25, and v2 and v8–v24 carry a recorded reason,
  asserted in both directions by `contract.test.ts` (32 tests). Table in
  `docs/save-hop-evidence.md`.
- Capture index: `tools/capture-index.ts` writes `capture-index.json` and `.md`; `ui:capture`,
  `roads:capture` and `local:capture` record their own claims (44 images), and `ui:capture` also
  captures the crossing, scene, people, cargo and settings sheets.
- Reaudit on this tree: `pnpm check` 47/47, 2,921 tests in 173 files, build CSS 107.28 kB /
  22.04 kB gzip and JS 246.61 kB gzip, `perf:budget` 244,993 B, `format:check` clean;
  `map:accuracy`, `road:audit`, `explore:audit`, `story:audit` and `guardrail-audit` (17/17) all
  0 problems. Record: `docs/playtests/m9i-reaudit-2026-12-08.md`.
- Still open: 44 untracked `src/**` files (124 untracked paths overall), so M10 stays blocked. No
  commit, tag, push or pull request.

### Audit closure — 10/10 across the board, 2026-12-08

- The 2026-12-08 repository audit scored the predecessor tree **7.5/10** (Docs 8, Architecture 9,
  Verification 9, Practice 7, Delivery 4). It was never closed to 10/10; this pass does that.
  `docs/audits/2026-12-08-audit-closure.md` closes AUD-1..AUD-12 with the command that shows each
  one, and the audit file stays as the historical snapshot it is.
- The adversarial pass on T04/T05 found a real defect the gate had let through: only the primary
  button's **resting** gradient stop had been repaired. `shell.css` and `title.css` still painted
  the hover stop `#a35b45` at 4.45:1, and `ui:a11y` never forced `:hover`. Both now use `#9d5741`
  (4.76:1 cream, 4.53:1 stone).
- `ui:a11y` now forces `:hover` and `:focus-visible` on every visible control through
  `CSS.forcePseudoState`, marks the control and re-reads contrast inside its subtree, so a state
  colour is measured rather than assumed; findings name the state. Run: 18 surfaces, 637 resting
  pairs plus 462 forced-state pairs over 197 controls, 0 problems. The mechanism is proven by
  restoring the old stop: the gate then fails with four findings on settings and scene at both
  widths. The 0.005 contrast tolerance is gone — the unrounded ratio is compared with the bar.
- Save-hop reasons now name their own hop (`v8 → v9: …`) and a test requires it, and
  `v0-migrated-state.json` is excluded by name in `BARE_STATE_FIXTURES` rather than by prose. The
  doc says plainly that one shared cause is recorded because nothing in the repo records when each
  version shipped. `contract.test.ts` is 33 tests.
- Docs made literal: the save envelope in `ARCHITECTURE.md` and `SCALING.md` now names all six
  `meta` keys the strict schema declares (`difficulty` and `eventSequence` were missing); the
  milestone stops calling the contrast rule an "axe" check; T06 says 44 untracked files, not 20.
- Delivery hygiene closed by committing the closeout: `HEAD` is the program the gate tested and
  `git status --porcelain src` is empty. M9i is closed; M10-T01 is the active task.
- Verification on the final tree: `pnpm check` 47/47, 2,922 tests in 173 files, `pnpm build`,
  `pnpm perf:budget` and `pnpm format:check` all green, `ui:a11y` 0 problems.

### Focus-indicator contrast and a measured 10/10, 2026-12-08

- `ui:a11y` measured text at rest, hover and focus, but never the focus indicator itself, so an
  invisible ring would have reported 0 problems while the closure record scored every dimension
  10/10. The rule now reads, for each visible control, the outline, the border colour it gains and
  any changed box-shadow in the forced `:focus-visible` state — the ring colour against the painted
  background behind the control at 3:1 (WCAG 1.4.11) — and names the control, the cue and the ratio.
  The colour maths kept one owner: the text pass exposes its compositing and luminance functions for
  the indicator pass instead of re-deriving them.
- Protocol-restore proof: setting the global `:focus-visible` ring to `#c9bca4` (the stone ground's
  own value) fails the gate with 24 findings such as `button.btn.primary focus indicator (outline)
reads at 1.19:1 against rgb(217, 205, 183), below 3:1`. The stylesheet was restored to `var(--gold)`
  and the gate passes. The tolerance-free comparison from the previous pass is unchanged.
- The modal reading layer is now a measured surface: the run opens the place-card `Dialog` over the
  chart and reads it at 1280 and 768. Doing so found a real defect — an `h4` under the card's `h2` in
  `MapScreen.tsx` — promoted to `h3`, with `map.css` updated so the sheet keeps its styling. Surfaces
  went 18 → 20, controls 213 → 242, text pairs 637 → 706, state pairs 462 → 518, and 225 focus
  indicators are measured with 0 unmeasured.
- `tools/ui-a11y.test.ts` gains two tests (an indicator below 3:1 fails with its named message, one at
  or above passes): 9 tests in the file, 2,924 in the suite.
- The closure record now cites a command for every 10/10 row, states what each reading does and does
  not cover, and enumerates the unmeasured states with the rule's actual limit: disabled controls
  (exempt in WCAG 1.4.3/1.4.11), SVG stroke/fill cues (no outline/border/shadow property), the market
  modal (opened by local state the measurement page cannot set), `:active`, `:visited` (not exposed to
  `getComputedStyle`), selection and caret colours, text over artwork (counted unresolved), and focus
  order (a behavioural gate, not a colour one).
- Verification on the committed tree: `pnpm check` 47/47, 2,924 tests in 173 files, build, budget and
  format green, `ui:a11y` 0 problems.

### Measured states: market sheet, Tab order and `:active`, 2026-12-08

- The closure record had listed the market modal, focus order and `:active` as out of scope. All three
  were reachable: the market opens by a real click (building in the quarter → "Trade at the market"),
  Tab order is observable through real keypresses, and `:active` is forceable like the other states.
  They are measured now, and the states stay enumerated only where no script can read them.
- `ui:a11y` runs `:hover`, `:active` and `:focus-visible` per control. The market sheet is a 21st
  surface, opened by driven clicks; every surface is walked with `Input.dispatchKeyEvent` Tab presses
  and each stop is `document.activeElement`, failing if it is invisible, zero-sized, off-screen,
  inside `aria-hidden`, out of document order (positive `tabindex`) or missing from the walk. A dialog
  must wrap inside itself; a page-surface trap is not asserted because headless Chrome's in-page wrap
  is indistinguishable from one — the record says so. Content in a closed `<details>` is excluded as
  hidden, which is where three crossing road-work buttons correctly live.
- Teeth, each broken then restored: a low-contrast `:active` (`scene at 1280: button.btn.primary on
active reads at 1.29:1`), `--reading-olive` near stone (`map-market at 1280: strong.gain reads at
1.10:1`), a `tabIndex={1}` probe (`Tab order is not document order … 15 of 16 tabbable controls are
reachable (not reached: button "Probe order")`) and an off-screen probe (`stop 10 button "Probe
offscreen" is outside the viewport (-9781,197–-9649,229 in 1280×900)`).
- Defects fixed at their owners: the market's gain used `--olive` at 2.47:1 on limestone — the reading
  ground now overrides it with `--reading-olive: #565130` (5.11:1); the modal place card's `h4`
  sections under its `h2` became `h3` with `map.css` following.
- Scores follow the measurement: Documentation, Architecture, Practice and Delivery stay 10/10 with a
  command each; Verification is **9/10**, because `:visited` colours, `::selection`/caret and an SVG
  stroke focus cue cannot be read through `getComputedStyle`. Overall 9.8, stated rather than rounded.
- Run: 22 surfaces, 313 controls, 943 text pairs at rest, 927 forced-state pairs, 277 indicators at
  3:1, 289 Tab stops, 0 problems.

### Final audit: the gate's own coverage audited, 2026-12-08

- An independent audit of the closure record found four claims the tree did not support, all now fixed:
  `src/App.tsx` does not exist (it is `src/ui/App.tsx`), `src/engine/geo/curve.test.ts` did not exist, a
  0.005 tolerance still sat in the text comparison, and the gate measured only buttons and links — not
  inputs, selects, text areas, disclosures or the map's SVG controls — while the record said "each
  control".
- One control definition now governs the resting pass, the three forced-state passes, the indicator pass
  and the Tab walk: `CONTROL_SELECTOR` plus non-negative `tabindex`. SVG is included, so the map's
  `<g role="button" tabindex="0">` buildings are measured; SVG text is read through `fill`. The
  measured set went from 313 to 375 controls and from 927 to 2,421 state pairs, and 126 text runs that
  were invisible to the gate are now read.
- The widened rule immediately found four real defects, fixed at their owners in `map.css`: the focus
  stroke was `--bronze` at 1.50:1 on parchment (focus _lightened_ the outline from a dark rest stroke);
  a selected-and-focused building kept bronze at 1.50:1; `.map-mark-target` replaced its outline with a
  0.5-wide bronze stroke at 1.50:1; and the hover/focus label was 4.31:1. Now `#3f2a17` (≈6:1),
  `#5f2d20` (≈5:1), a dark 0.9 stroke and `#5f2d20` (5.0:1).
- The text threshold is exact and the stored ratio is floored, so a 4.4999:1 pair fails and cannot print
  as 4.50. Two tests pin it (4.49 fails, 4.5 passes).
- `src/engine/geo/curve.test.ts` now names the module: 8 tests over `smoothClosedShape` and
  `smoothClosedPath`, including that a smooth ring overshoots a square's corners but stays continuous.
- Verification is scored 10/10 because every authored colour is read: `grep -rn ":visited" src/` and
  `grep -rn "::selection\|caret-color" src/` both return nothing, so those three selector families
  paint nothing and there is no project colour to miss. The record says plainly that adding one would
  create an unmeasurable state the gate cannot detect.
- Run: 22 surfaces, 375 controls, 1,069 text pairs, 2,421 state pairs, 377 indicators at 3:1, 289 Tab
  stops, 0 problems.

### Map colour audit trail: captures regenerated and the cues photographed, 2026-12-08

- `84f3364` changed the map's focus/selected stroke and label colours but left two things unproven:
  whether the committed captures still matched, and what the new cues actually looked like. Both are
  now closed.
- All 22 map-bearing captures (`live-map-*`, `local-*`) were regenerated with `local:capture` and
  `ui:capture`: every one came back byte-identical, on two separate runs. No committed image depicts
  the old colours.
- `tools/map-state-capture.ts` (`pnpm map:capture`) photographs the states no runner covered. A real
  Tab walk (14 presses) reaches `:focus-visible` on the market mark — stroke `rgb(63, 42, 23)`
  (`#3f2a17`) at 0.9px, fill `rgb(255, 228, 160)`, label `rgb(95, 45, 32)` — and a real click selects
  the high city — stroke `rgb(95, 45, 32)` (`#5f2d20`) at 1.1px, label the same. The reading overlay is
  hidden by an observation-only stylesheet for the selected shot; no map colour is changed by it. Both
  2x crops were inspected: the outline is plainly dark against the parchment.
- The quarter had a second focus rule at `#6f471e`; it and the base `#3f2a17` are now one colour, so
  the ring the gate measures is the ring a player sees.
- `.map-region-zoom` and `.map-mark-target` render zero elements on the quarter, so their cue is
  measured only and the closure record says so rather than implying a screenshot.
- The capture index now holds 46 images, including the two state claims with the observed values in
  the claim text. Four non-map captures differ between identical runs and are not treated as evidence.

### The world chart joins the gate, and its fog cue is fixed and photographed, 2026-12-08

- The map draws two charts, and `measure.html` hardcoded `mapDepth: 'local'`, so the world chart — with
  `.map-mark-target` and `.map-region-zoom` — had never been rendered by a gate or a capture. The
  record called those cues "measured only"; nothing had measured them.
- `measure.tsx` now takes `depth=world` (and `__measureScreen(screen, place, depth)`), and `ui:a11y`
  measures two more surfaces per width: `map-world`, and `map-world-mark` with the fog mark mode
  opened by a real click. Run: 26 surfaces, 443 controls, 1,201 text pairs, 2,613 state pairs, 445
  indicators at 3:1, 357 Tab stops, 0 problems.
- The widened surface found the new cue wrong: `#3f2a17` reads **1.22:1** on the fogged chart, and the
  stroke sits on an edge the chart frame crops away — the first capture showed no ring at all. The cue
  is now `var(--chart-ink)` (≈12:1 on that ground) plus a dashed inset frame on the chart, so it is
  drawn where the player is looking.
- The fog target could be focused but not activated: Enter did nothing. `MapSketch` now marks the
  chart's centre on Enter/Space, the mode text says so, and `pnpm map:capture` presses a real Enter and
  photographs the resulting mark (`map-world-marked-1280.png`).
- `.map-region-zoom` and `.map-region-hit` matched no element in `src/`; the rules were dead CSS and are
  removed. The record no longer cites them as a fixed cue.
- The focus-order rule now means "no visible area" rather than "not fully inside the window": a control
  larger than the window (the chart catcher) is not off-screen, while a control at `left: -9999px` or
  below the fold still fails.
- The capture index holds 48 images, four of them `map:capture` claims with the observed values in the
  claim text.

### Skills are routed, not remembered, 2026-12-08

- The 13 canonical skills in `.agents/skills/` were mirrored to `.claude`, `.cline`, `.codex` and the
  rest, but **not** to `.freebuff/` — the harness this session ran in — so the agent doing the work
  could not see them where it looks. `tools/sync-skills.mjs` now mirrors there too, and
  `pnpm skills:check` compares it like the others (13 skills, 1 agent).
- Nothing listed the skills or said when to load one: `docs/TOOLING.md` now has §1.2, one row per
  skill with the trigger, and `AGENTS.md`'s session protocol routes an agent to it before editing an
  area. `pnpm task:brief` prints the count and the pointer at session start (also in `--json`), so a
  fresh session cannot start blind.
- `.freebuff/project-id` stays ignored: it is the harness's own local marker, not project data.

### Final audit pass: four things the gate passed without checking, 2026-12-08

- Every area was re-run, not trusted. `content:lint` printed **18 warnings** and exited 0: eighteen
  slice-pack entities (3 events, 3 conflicts, 6 wilds, 5 honors, 1 collapse) were never declared in
  `src/content/packs/slice/manifest.json`, against the rule that content is in a pack with a
  manifest. Added; the run is now 605 entities, 0 errors, 0 warnings.
- `live-world-1280/768` and `live-roads-1280/768` are cited as evidence by the Act I reaudit but had
  no entry in the capture index. Both were inspected and are current renders (fog grid, single name;
  the roads sheet's own-pace and scheduled sections), so they are now `manual-review` claims and the
  index regenerated to 52 entries.
- Nothing checked index against images, which is how four images sat outside it. New
  `capture:check` gate (the 48th): an entry naming a missing file, a duplicate entry, a missing
  Markdown row, or an image with no entry all fail it. Proven by deleting an entry and watching it
  name the image.
- Stale counts were the other finding: README said 47 gates, 2,917 tests in 173 files and 18
  accessibility surfaces; `TOOLING.md` said 44 gates in two places; `AGENTS.md` and the closure
  record said 47. All current-state statements now read 48/48, 2,935 tests in 174 files, 26
  surfaces, and the closure record carries this pass as a findings table of its own.

### Dependency audit: two official tools added, nothing to prune, 2026-12-08

- `knip` (run through `npx`, not added) reports no unused and no unlisted package. It did find one
  _unlisted_ one: `vite.config.ts` declares `coverage.include: ['src/engine/**']` while
  `@vitest/coverage-v8` was never installed, so `vitest --coverage` failed with `MISSING DEPENDENCY`.
  Added at the matching version; engine coverage now reports 76.54% statements, 77.08% branches,
  91.61% functions, 78.37% lines. New on-demand script `pnpm test:coverage`.
- The ESLint config had no React rules at all while ten UI files use hooks. Added
  `eslint-plugin-react-hooks` (React's own). It found three errors and four warnings, all real:
  `MapScreen` reset two sheet flags in an effect, `InfoTip` reset placement in a layout effect,
  `Dialog` wrote its close ref during render, and `audioPlayer` depended on ids while reading the
  selected assets. Fixed at their causes — the sheets now derive open state from the place key,
  `InfoTip` leaves placement alone on close, `Dialog` assigns the ref in an effect, and
  `audioPlayer` memoises the pure `gameAudioFor` selection — and `ui:check` (0 problems),
  `ui:a11y` (26 surfaces, 0 problems) and 2,935 tests stayed green. A new DOM test
  (`src/ui/App.map-sheets.dom.test.tsx`) locks the sheet reset: leaving a place closes its sheet
  and coming back does not revive it, which the old effect-reset could not have promised.
- `pnpm audit` found four advisories, all transitive under ESLint: a critical and a high in
  `cross-spawn` 7.0.6 and a low in `minimatch` 11.0.9. `pnpm.overrides` pins `cross-spawn@>=7.0.0
<7.1.1` to 7.1.1 and `minimatch@>=11.0.6 <=11.0.9` to 11.0.10 — same majors, patched releases —
  and `pnpm deps:audit` now reports no known vulnerabilities. No runtime dependency is affected.
- The four runtime dependencies stay four; both additions are dev-time. Considered and declined:
  Radix primitives (the custom dialog already passes the measured focus rules), date libraries (the
  engine calendar is deterministic and spec-bound), es-toolkit/lodash (no hand-rolled duplicates
  found to replace), fast-check (property tests would not simplify), axe-core (the gate reads more
  than axe), prettier-plugin-organize-imports (ESLint already enforces consistent type imports).

### Coverage became a floor: propagation to parity, 2026-12-08

- `propagation.ts` was the engine's thinnest module at 60.73% statements and 49.58% branches while
  the suite averaged 76.5%. Fourteen behaviour tests now drive every applier and both scheduled
  paths: the faction band and its clamp, destination-state idempotence, market and migration rows,
  rumor delay and reliability, the journal's once-only rule, character status and movement, an arc
  already running, every target label, a kind outside the vocabulary, an absent list, pending order
  and pending clamps, and one event scheduled and fired through `reduce` + `advanceTime` rather
  than through the module. It reads 91.14% statements, 83.47% branches, 100% functions, 98.7%
  lines; the suite reads 77.21 / 77.79 / 92.14 / 78.93 on 2,961 tests in 175 files.
- Writing the clamp tests exposed a real bug: a `faction` propagation with an unknown dimension
  created a zeroed ledger row before rejecting, so a consequence that never applied still left a
  trace in the save. The dimension is now validated first, and the test asserts the ledger stays
  empty. Clamp reasons for `destinationState`, `market`, `characterMove`, `migration` and
  `factionControl` now name the id they could not find, which is what the trace and the tests read.
- Coverage is enforced, not reported: `coverage.thresholds` in `vite.config.ts` sits at the achieved
  figures (77.2 / 77.7 / 92.1 / 78.9) and `test:coverage` is a gate in `tools/check.mjs` with the
  same worker budget as `test`. The gate went to 49 with it, then back to 48 when the two suite
  runs were consolidated into one (see the per-module entry below). A run with
  `--coverage.thresholds.statements=99`
  exits 1, so a slide fails `pnpm check`; the two statements left uncovered are the unreachable
  `payload.to !==` type guards.

### Per-module coverage floors, 2026-12-08

- A total floor can hide a module sliding while another rises, so the floor is now per module:
  `tools/coverage-floors.ts` reads the last run's `coverage/coverage-summary.json` and writes
  `tools/coverage-thresholds.json` (127 modules; each floor is the measured percentage rounded
  down to a whole point), and `vite.config.ts` spreads it into `coverage.thresholds`. The only
  margin is the fraction below the next point — enough for the V8 instrumenter differences
  between a local Node 24 and CI's Node 22, not enough to hide a full-point slide. Coverage now
  emits `json-summary` by default so the generator always has its input.
- Five modules sat below the bar of 70% statements and 45% branches the rest of the engine
  clears, and each was raised with behaviour tests rather than filler: `ids.ts` 15.4%→100 (the id
  helpers, and `idSegment`'s impossible empty-array branch removed), `economy/balance.ts`
  61.1%→94.4 (the regional price bands, the shipped contract rewards and language exposure),
  `economy/inventory.ts` 62.5%→100 (cargo quantity, weight, capacity, fits, what is sellable),
  `views/objects.ts` 62.5%→100 (holder labels, saved placement over authored, ordering, an object
  the pack dropped), `qa/continuity.ts` 67.9%→97.2 (fact contradictions, dead and misplaced
  speakers, journey ends and closed roads, language tiers, duplicate placements, birth windows,
  arcs gone or stranded, duplicate places, market rows and modes).
- That last set found a real defect: `checkAges` used `parseDate` on a character's `born` and threw
  a `RangeError` on an unreadable date, in a tool whose job is to report rather than crash mid-run.
  It now uses `tryParseDate` and skips, which is what the null guard had always intended.
- Tree totals are 77.99% statements, 78.88% branches, 93.27% functions, 79.72% lines on 2,993
  tests in 178 files. The lowest module is `qa/long-run.ts` at 70.73%, a QA simulator whose
  uncovered lines are report formatting and its 30-second budget branch; no module is an outlier
  against the 70/45 bar.
- Enforcement was proven on the real gate, not assumed: raising `propagation.ts`'s statements floor
  to 99 in the generated file made `pnpm check` report `FAIL test:coverage` and a non-zero exit, with
  `ERROR: Coverage for statements (91.14%) does not meet "src/engine/world/propagation.ts" threshold
(99%)`; regenerating the floors and rerunning gave a full green gate. The suite now runs
  once inside the gate with coverage on (`test:coverage`), not twice, which removed the worker
  contention that had made one content test flake.

### The coverage registry, so a new module cannot slip, 2026-12-08

- Per-module floors only cover the files the floors file lists, and the file was regenerated by
  hand. A module added or renamed without a regeneration would have no floor and could regress
  unnoticed. `tools/coverage-registry.ts` now reads `src/engine` and `tools/coverage-thresholds.json`
  together and fails on a file with no floor or a floor whose file is gone. It runs as the
  `coverage:registry` gate beside `test:coverage`, so the gate is 49.
- The registry matches 127 engine source files to 127 floors. The four extra keys in the floors
  file are the overall totals (statements, branches, functions, lines); the gate excludes exactly
  those four and nothing else, so there is no module outside enforcement. Engine tests are not
  floored: coverage excludes them, so a floor for them would be a number nobody computes.
- Proven through the real gate: a probe file `src/engine/zz-coverage-probe.ts` without a floor
  and a stale `src/engine/legacy/gone.ts` entry made `pnpm check` report `FAIL coverage:registry`,
  print `no floor for src/engine/zz-coverage-probe.ts` and `stale floor for src/engine/legacy/gone.ts`,
  and stop at 47/49. With the probe removed and the floors file restored, the gate is 49/49 in
  113 s; the suite and the coverage totals are unchanged at 2,993 tests and 77.99 / 78.88 / 93.27 /
  79.72, and the lowest engine module is still `qa/long-run.ts` at 70.73%.

### Final audit of the coverage work, 2026-12-08

- Re-read the runner instead of trusting the notes: `tools/check.mjs` holds 49 tasks, with
  `test:coverage` and `coverage:registry` next to each other, and the registry reads
  `src/engine` at run time — it matched 127 files to 127 floors and excluded only the four
  overall totals.
- Proven by running it: a probe file printed `no floor for src/engine/zz-audit-probe.ts … 1
missing`; a stale key printed `stale floor for src/engine/legacy/gone.ts … 1 stale`; an entry
  with `"statements": "high"` printed `malformed floor for src/engine/kernel/ids.ts … 1
malformed`. Each exited 1, and the restored file printed `every file floored`. The malformed
  case is new: vitest would not enforce an entry without numbers, so an entry that existed but
  could not be read was still a way out of enforcement.
- The line-ending defect was real. `core.autocrlf=true` with no attributes wrote CRLF into every
  tracked text file on checkout, and the floors file failed `format:check` before any edit. A
  root `.gitattributes` now pins `text=auto eol=lf`, matching Prettier's default. Checked with
  `git -c core.autocrlf=true checkout-index`: the file comes out LF and Prettier passes, while a
  deliberately CRLF copy fails, so the pin is what saves it.
- Measured again on the final tree: 2,993 tests in 178 files; 77.99% statements, 78.88%
  branches, 93.27% functions, 79.72% lines; 127 engine modules with 127 floors, 24 of them
  barrel or type-only files with nothing executable; lowest module `qa/long-run.ts` at 70.73%
  statements and 46.07% branches. All figures in `AGENTS.md`, `README.md`, `docs/STATUS.md`,
  `docs/TOOLING.md` and the closure record match, and `pnpm check` is 49/49.

## 2026-12-08 — final player-facing pass

- Widened the audit from the gate list to what a player meets. Two silent crash paths were real.
  A render error had no boundary, so React unmounted the tree and the page went blank; and in a
  production build a rejected `content-index.json` fetch ended module evaluation before `main.tsx`
  ran, with the same blank result. `src/ui/ErrorBoundary.tsx` now draws a role="alert" panel with
  the autosave reassurance and a Reload action, `App` uses it for a recorded content-load failure,
  and three DOM tests cover the boundary and the panel's action. The PROD fetch branch cannot run
  under vitest, so that path is reviewed rather than exercised.
- Ran `playtest:review -- --persona helper`: 19 warnings, eight of them locked dialogue answers
  that showed only "You cannot follow where this would lead." Authored reasons for eleven answers
  in six dialogue files, and `pnpm locale:extract` added the eleven keys. The same review now
  reports 12 warnings and no unreasoned answer; the remainder is content modelling (nine closing
  lines tagged consequential that record nothing, one missing closing beat, one abrupt handoff,
  one repeat presentation), recorded rather than papered over.
- Checked the width claim with a one-off CDP probe through the real measure page: all eight
  measured screens at 360×640, 360×800, 1280×720, 1920×1080 and 3840×2160 reported page and
  horizontal overflow of 1.00. The committed gate still measures 1280 and 768 only; the probe
  file was removed after the run.
- Re-read the save path rather than trusting it: autosave per accepted command, Continue only with
  a deserializable slot, a corrupt slot skipped for the other, and a stale pending scene cleared
  with a message. Reduced motion, `aria-live` regions and the run-over feedback are covered by
  existing tests.
- Final figures: `pnpm check` 49/49 in 107 s; 2,996 tests in 179 files; coverage unchanged at
  77.99 / 78.88 / 93.27 / 79.72 with 127 files and 127 floors; `perf:budget` 5/5 at 245,712 B;
  `story:audit`, `locale:check`, `format:check` and `docs:check` clean. README, AGENTS, STATUS and
  the closure record carry the new counts.

## 2026-12-08 — second pass: close the last audit gaps

- `playtest:review` went from 12 warnings to 0. The nine return-scene acknowledgements tagged
  `help`/`bargain` recorded nothing, so they are retagged `reveal`; the quiet road closing gained
  a variant-specific paragraph each; the opening's second aim node gained a closing beat.
- The wreckage, weather and people decks shared one closing across variants and repeated it in a
  long run. Each variant now has its own closing and picture. A repeat on a later day is accepted
  as a new encounter; a repeat inside one day still warns, which is the real defect.
- Seven terminal answers are re-asked from a second hub in the same conversation. Gating them
  broke the checked-in scenarios, which ask twice on purpose, so they are recorded in
  `content/playtest-reviewed-repeats.json` with a reason per entry. The review reports them as
  accepted observations and fails on a stale entry.
- The crash panel is now a measured surface: `ui:a11y` opens the real `ErrorBoundary` around a
  throwing surface and the real `App` with an injected content failure, at both widths. 30
  surfaces, 447 controls, 1,217 text pairs, 2,625 forced-state pairs, 449 indicators, 361 Tab
  stops, 0 problems. Both panels were also photographed and looked at.
- The production content fetch is testable through `fetchPacks(fetcher)`, and `App` takes an
  injected failure; two fetch tests and one panel test run in the suite.
- The layout gate now measures 360, 768, 1280, 1920 and 3840 at one height, with per-screen
  ceilings in `content/ui-budgets.json`; all eight screens read 1.00 at every width.
- Final: `pnpm check` 49/49 in 111.5 s; 2,999 tests in 180 files; coverage unchanged at
  77.99/78.88/93.27/79.72 with 127 files and 127 floors; `perf:budget` 5/5 at 245,712 B;
  `format:check`, `ui:a11y`, `playtest:review` (full set and three personas) all clean.

## 2026-12-08 — audit documentation verified against the tools

Commit `d3ffec6` on `act-one-redesign` (audit work in `ac4d9f7`). Re-ran every
gate and read the code before writing, and corrected stale claims found on the way:
build JS is 247.40 kB / CSS 22.22 kB gzip (was 246.70 and 107.37/22.07), `perf:budget`
is 245,712 B (was 245,075), the map is measured at five widths, M9i is closed, and the
tree is clean with nothing pushed (the blocker section still said 44 untracked files and
HEAD `d925ac3`).

README and STATUS now carry the verified final counts: `pnpm check` 49/49 with 2,999
tests in 180 files and coverage 77.99 / 78.88 / 93.27 / 79.72; `perf:budget` 5/5 at
245,712 B; `format:check` clean; `ui:a11y` 0 problems on 30 surfaces with 447 controls,
1,217 text pairs, 2,625 forced-state pairs, 449 focus indicators and 361 Tab stops;
`playtest:review` 0 errors and 0 warnings on the full set and on all three personas; and
`ui:check` 0 problems at 360, 768, 1280, 1920 and 3840. Both files record that the crash
and content-failure panels are rendered in the a11y sweep and driven by executed tests.

Both files now name the four remaining limits and why each stays open: the
production-only `if (import.meta.env.PROD)` call site is not itself executed by tests
(the function and the panel are); `ui:a11y` reads the failure panels at 1280 and 768
while the layout gate covers all five widths; seven reviewed re-asks are accepted in
`content/playtest-reviewed-repeats.json` with a reason each, because gating them broke
scenarios that ask twice on purpose; and the full scenario review reports 5 informational
notes (long opening scenes and two expected refusals), not warnings.

## 2026-12-08 — faster gates without a softer gate

- Measured first: the full gate was 121.3 s and `test:coverage` was its whole length;
  the same suite without coverage was 36 s, so coverage instrumentation and Vitest's
  threshold check were the cost, not the tests.
- Moved the per-module floor check out of Vitest's threshold option (127 per-file globs,
  about 16 s of every coverage run) into `tools/coverage-floors.ts --check`, which reads
  the `coverage-summary.json` the suite just wrote in under a second and names the file and
  metric. `test:coverage` runs it straight after the suite, so the floors still fail the
  same gate at the same strength. A raised floor was injected and failed on
  `src/engine/knowledge.ts`, then restored. New `tools/coverage-floors.test.ts` covers a
  module at its floor, four slides, a missing module, a total slide and non-engine rows.
- Raised the test worker budget from a hard 8 to 10 (12 contended with the browser gate on
  16 cores; 8 left cores idle), with `CHECK_TEST_WORKERS` to override.
- `format:check` now uses Prettier's cache: 20 s cold, 5 s warm. A planted formatting error
  still failed it.
- Added `pnpm check:dev`: the fast gates plus the suite without coverage, 31 s measured.
  `pnpm check` remains the full handoff gate.
- `pnpm affected` now uses `pnpm test:changed` for source edits instead of the whole suite
  (the full suite when a new source file is untracked, because Vitest's changed-set cannot
  see it), and adds `ui:check` for UI edits.
- Result on this machine: full gate 121.3 s → 114.5 s (49/49); `test:coverage` alone
  106 s → 93 s; dev loop 31 s. Test count is now 3,003 in 181 files. Coverage is unchanged
  at 77.99 / 78.88 / 93.27 / 79.72 with 127 floors. Later runs while the machine was
  loaded measured 151–173 s for the same gate, so treat the wall time as machine-bound;
  the floor-check and worker changes are the parts under version control.

## 2026-12-08 — parallel a11y, faster remap, and the changed-set truth

- `ui:a11y` now measures each width in its own browser (`Promise.all` over
  `A11Y_VIEWPORTS`), with the same rules and the same per-surface sequence. 57 s → 33 s.
  The totals are identical: 30 surfaces, 447 controls, 22 images, 1,217 text pairs, 2,625
  state pairs, 449 indicators, 361 Tab stops, 0 problems.
- The V8 remap runs at `processingConcurrency: 32`: 82.9 s best against 94.5 s at 4 and
  110.7 s at 64. Import time was 63–66% of the run either way, so the gain is the remap
  phase only; the coverage numbers do not move.
- Best full check: 105.7 s against the 114.5 s baseline, 49/49. Later runs measured
  110–130 s because Firefox and the GOG client were using the machine (42% idle load), so
  the wall time is machine-bound; the best quiet run is the figure quoted.
- Planted and reverted, each failing the full gate:
  - a wrong assertion in `tools/coverage-floors.test.ts` — `test:coverage` FAIL, 47/49;
  - `src/engine/world/unknown.ts` lines floor 86 → 100 — `coverage:floors - ... lines
86.58% is below its floor 100%`, 47/49;
  - `--ink` #e4dccb → #2a2825 — `ui:a11y map at 768: aside.first-step-hint reads at
1.20:1`, 47/49.
- `pnpm test:changed` is not selective on this tree: a probe edit to `theme.css` and to an
  engine module each ran 181/181 files, because every test imports the barrels. `pnpm
affected` therefore names the full suite for source edits instead of implying a subset;
  the fast path is `check:dev` (full suite, no coverage).
- Dropped as result-changing or slower: `isolate: false` (121 s, and it shares module state
  between files), `--pool=threads` with coverage (did not finish in 295 s), and
  `processingConcurrency: 64` (110.7 s against 82.9 s).

## 2026-12-08 — audit of the speed work: equivalence proven, then tightened

- Coverage equivalence: `test:coverage` was run on this tree with
  `processingConcurrency: 32` and again with `16` (the pre-change default). The two
  `coverage/coverage-summary.json` files are **byte-identical** (358 rows; totals
  77.99 / 78.88 / 93.27 / 79.72). The setting changes only the remap queue.
- A11y equivalence: the pre-change runner was restored from `a3ed000` and run against the
  same tree. Clean runs print the same summary line to the byte (30 surfaces, 447 controls,
  22 images, 1,217 text pairs, 2,625 state pairs, 449 indicators, 361 Tab stops, 0
  problems). With `--ink` changed to #2a2825, both runners exit 1 with **the same 24
  findings** (12 at 1280, 12 at 768) as a sorted set; the new run prints them width-major.
- The parallel walk now keeps per-width findings instead of one shared array, merges them
  in `A11Y_VIEWPORTS` order, and fails if either width measures anything other than its 15
  surfaces. A regression scoped to `@media (max-width: 800px)` produced only 768 findings
  and exit 1, so one width cannot mask or substitute for the other.
- Scope: `git diff 3a9587a..HEAD` (the speed work) touches the a11y runner, the coverage
  runner config, the floor-check tool its new test, the affected wiring and docs. No
  existing test file is modified or deleted; `tools/coverage-floors.test.ts` is new and
  only adds coverage of the floor check. `tools/coverage-thresholds.json` is unchanged at
  127 floors.
- `pnpm affected` on an engine edit prints `pnpm test` and `pnpm typecheck`; it does not
  claim a subset, matching the measured 181/181 result of `--changed`.
- Idle measurement could not be taken: the machine carried a 26–33% load from Firefox and
  the GOG client, which are the user’s apps and were not closed. The full gate was measured
  under that load and the number is reported with it.

### Audit result: what the timings actually showed

- A11y alone: 57 s (old runner, serial) -> 34 s (parallel), same summary line.
- Coverage alone: 90 s at processingConcurrency 32, 92 s at 16, byte-identical summary;
  the earlier 82.9 s was one favourable run, not the rule.
- Full gate, old and new configurations run back-to-back while Firefox and the GOG client
  held 50-60% CPU: old 130.1 s, new 133.5 s (ui:a11y 61.3 s -> 46.3 s, but the coverage
  suite stayed the wall at 130.1 vs 133.5 s). On that machine the full gate did not clearly
  beat the 114.5 s baseline; the earlier 105.7 s was a quieter window and is not quoted as
  the audit result.
- A later full check at the same load: 49/49 in 122.2 s and 127.8 s. Coverage totals
  77.99 / 78.88 / 93.27 / 79.72 and 127/127 floors held in every run.
- This worktree also received files from another session (tools/playtest/checkpoints.json
  edited, docs/playtests/agent/2026-12-09-act1-branch-sweep/ added) during the audit. They
  are left untouched by request, so the final tree is not clean and format:check fails only
  on those new notes.

## 2026-12-09 — Act I branch sweep: first crossing verified, four contradictions fixed

The sweep's first sitting recorded a blocker: the harbor's "Choose a road on the map" "opened a
reading of the harbor", and no crossing could be booked (C1, C2). Replayed from a cold start with
`element.click()` on the shipped control, the action opens the Roads sheet; the earlier reading was
the sheet's empty state plus the preview pointer doing nothing. One conversation with Tiro ("What will
it cost?" → "I will think on it.") teaches `route.ugarit-cyprus`; the sheet then names the passages,
and the leg books (fare 14, day 1) and sails (arrival day 4). The return leg books at 8 and sails day
4 → 9; at 4 shekels every passage says "You cannot pay this fare yet." with its Book button disabled.
C1, C2 and C16 are withdrawn. One cycle of buy–carry–sell was played: 3 copper for 30 at Cyprus, sold
for 39 at Ugarit, health 8 → 1 and water 0 on the way back.

Four small contradictions were fixed with their evidence:

- **The Journal's settled and failed work.** The Threads tab counted only live rows, so a delivered
  contract or a failed arc read "Threads 0" while its rows existed under Done. The tab now counts the
  ledger, and a ledger with no live rows opens on Threads with the Done filter. Seen: Threads 1, Done,
  "A measure for the feast / CLOSED / Completed month 5 day 1", and "The short count / FAILED". A new
  `JournalScreen.dom.test.tsx` case covers the closed-only ledger.
- **Bēlessunu's invitation.** "Ask. The count is not a secret. It is a number the temple has not said
  aloud." promised an answer to a question the screen locks. It now reads "Ask, if you like. The count
  is not a secret. It is only not yours to carry." The art review was re-stamped after viewing the
  plate; the locale catalog was regenerated.
- **The map key.** `LOCAL_MARK_KEY` borrowed Ugarit's shape nouns for every port: Emar's river landing
  printed "harbor mole" and its elders' court "palace tower". The key now names the kind of place —
  market, landing, seat of power, temple, archive, workshop, high city — so Emar reads "quarter ·
  market · landing · temple · seat of power". `copy.test.ts` asserts the new vocabulary.
- **The Ugarit quay crime.** `crime.levant.road-rob` was offered at the harbor card and refused by the
  kernel ("This is not the place for it.") because it named `places` and `wilds` but no `destinations`.
  It now names `dest.ugarit`; a new case in `src/content/wild-reach.test.ts` walks every place-offered
  crime and fails if the engine refuses it as the wrong place.

Two new findings, honestly left open: a place crime that now passes the gate gives no confirmation at
all (C21), and all six wild places and both epilogue powers have no reachable entry because no content
applies the `wild` or power effects (C22). The sweep files' Tier A table now says what was played with
its seed and numbers, and what was not, with the reason.

### Second sitting: the resumed families (2026-12-09)

Ten checkpoint entries were added as data (29 total): six arc settled resumes, one arc defer→refuse,
the fulfilled and the lapsed palace-grain contract, and the Amnit refusal. Loaded and read in the
browser: Byblos (`arc.byblos.cedar-debt` CLOSED, market and temple screens, Roads empty because the
checkpoint knows no route), the palace grain CLOSED on day 7 at 77 shekels, the same contract FAILED
on day 14 at 6 shekels, and the Amnit refusal (Threads 0 at that instant, recorded as C25). The market
theft paid +3 with no scene; the night murder changed nothing at all, which raised C21 to major. Honors
join C22 as unreachable: no content calls `honorDeed` or `honorGate`. `01-branch-inventory.md` now
carries these numbers per row, and the rows that were not played say why.

- Every arc and contract checkpoint that exists was then loaded and read (not built-and-left): Belet,
  Hannu, Sibtu, Kinyras and Teshub CLOSED; Byblos deferred→refused FAILED; Emar settled played through
  the court to "The short count / CLOSED"; Kadesh and Hattusa maps and Hattusa's market seen. Rhodes,
  Knossos and Pylos have no scenario that starts there and no checkpoint that knows a route, so they
  stay out of reach and are named as such. `13-length-and-content.md` keeps the loop cost at 14 min
  25 s and says that a checkpoint resume is not part of that number.

- Five data-only checkpoints were added for this sitting: an open palace contract, Ada's tin offer,
  Kinyras' copper offer, a held deferral, and Mycenae before the curtain. Played: the open contract
  (Active 1, due day 13), Ada's tin contract taken, the Byblos deferral OPEN ("The Kadesh road"), and
  the Mycenae Lion Gate arrival. Contract decline has no player control: the DSL has
  `abandonContract`, but no content applies it and no UI offers it (C26). Destination checkpoints
  cannot be aimed at Rhodes, Knossos or Pylos: `Checkpoint` has only scenario+steps and no scenario
  starts there. Starting route knowledge is `STARTING_PLACES.knownRoutes` (empty) plus a scenario
  start; two new checkpoints (`byblos-road-present`, `kadesh-arrival`) booked the Orontes and the
  king's north road and travelled a leg on each. Mid-sitting, another session began adding `wild`
  route events, a crime confirmation and title/map copy to this same tree; while its edits were open,
  six gates failed on its files. Once they landed, `pnpm check` was 49/49, `docs:check` 0 problems
  and `playtest:build` wrote 36 checkpoints. A clean HEAD worktree also ran 49/49, so no gate fails at
  `1256a20`.

## 2026-12-09 — Act I branch-sweep issues: outcomes, reach and the prologue

- **A crime now answers.** `crimeConfirmation` names the act, its payoff, the witness's
  faction band, the rival favour and the guard scene. The night murder also gained
  `destinations: [dest.ugarit]`: with only `places` the engine refused the offer the
  high-city card displayed. The place-reach test now reads `rejected.reason` instead of
  stringifying the object, so that class cannot hide again.
- **Contracts speak.** Completion, deadline failure and point-of-no-return failure print a
  sentence with the contract's name and the money.
- **The hold is visible where buying happens.** The market prints `Hold: X of Y minas`
  and each row says how many more fit, or that the hold is full.
- **The empty Roads sheet names Tiro**, so the first crossing has a next step.
- **The act ends in words.** After the curtain the map shows an "Act I is complete" card
  with the day, purse and closed/failed threads, and Keep walking; the map line says the
  roads stay open.
- **The prologue is tighter, not cut.** 13 beats and every world fact stay; **696 words** now, one early choice ("what do you notice first?") adds one arrival line, about
  3 min 40 s in full, with the first choice at about 1 min 30 s.
- **Reach.** Six road events open the six wild places, and each curtain ending grants one
  epilogue power (remember-language for people, hold-road for the road) with a
  confirmation. `coverage:reach` now counts contract `onAccept` grants, which clears the
  false DEAD letter pass (447/499 reachable).
- **Distribution.** Five second beats: Byblos market and evening, Emar market and
  evening, Hattusa market. Cyprus second beats were dropped because they changed which
  Cypriot night scene a checked-in scenario reaches and broke its expectations.
- **Honors remain open.** `honorDeed`/`honorGate` are kernel commands with no content
  effect and no screen; wiring them is a new surface, not a data edit.
- `pnpm check` 49/49 in 114.7 s; 3,026 tests in 181 files; coverage 78.02 / 78.93 / 93.27 /
  79.74; 127/127 floors; a11y 30 surfaces, 447 controls, 1,219 text pairs, 2,631 forced
  states, 449 indicators, 361 Tab stops, 0 problems.
- The audit added the missing proof: a witnessed crime lands on the scene (`screen` is `scene`
  with a guard conflict), the closing band no longer says the act ends while the map says it
  stays open, and Keep walking is a store flag, so the card does not reopen on every map
  remount. Coverage rose with two crime-refusal tests, not a lowered floor.
- C7 was rechecked and is not a layout defect: the sidebar date box sits inside its
  padding; the clipped capture is the preview harness badge and the 1600×900 scaling.
  C19 is the same harness no-op: real pointer and Space did nothing on any control, while
  `element.click()` worked. C25 is correct: at `amnit-refuse` the arc is not yet known, so
  no thread can exist.

- Act I sweep, routes and conflicts: a conflict opened from the map had no surface, because
  `screenFor`/`screenAfter` reached the scene only through `narrative.pending`. They now also treat an
  open `narrative.conflict` as a scene (`src/store/gameStore.ts`, unit test added), and the witnessed
  murder's guard response plays: THE HARBOR WATCH, Fight (two Strikes, health 8 → 6) and Flee
  (health 8/8). One continuous run booked seven of nine routes and travelled six legs (Kadesh →
  Hattusa → Rhodes → Knossos → Pylos); Pylos has no market, so the booked Argolid caravan could not be
  boarded (C28), and land legs read "Board the boat" (C29). Docs: `01`, `11`, `13`, `17`.

## 2026-12-09 — closing the verification gaps from the audit

- **Contracts are read in the DOM.** `src/ui/App.contracts.dom.test.tsx` accepts a real
  contract and reads the rendered status line for completion, deadline failure and
  point-of-no-return failure. The expiry path now emits `ContractFailedAtPoint` as well as
  `ContractFailed`, so the sentence can name the date of the point, not only say it passed.
- **The market's own hints and refusal are tested.** `App.map-sheets.dom.test.tsx` opens a
  6-of-6 hold, reads `hold full` on the rows, dispatches a buy, and reads the refusal
  sentence from the status line. The existing test now also asserts the per-row
  `your hold fits N more` hint.
- **The prologue choice is driven by its own index.** `PROLOGUE_ARRIVAL_AT` comes from the
  arrival beat in `PROLOGUE_BEATS`; `TitleScreens` no longer hard-codes step 10.
  `App.prologue.dom.test.tsx` steps to `PROLOGUE_CHOICE_AT`, takes the choice, walks to
  `PROLOGUE_ARRIVAL_AT`, and reads the line the choice picked.
- **Stale copy is gone.** No file now quotes the retired act-end line; no prologue figure
  uses the old word count; the WORKLOG no longer says 3 min 40 s is the time to the first
  decision.
- `pnpm check` 49/49 in 117.1 s; 3,026 tests in 184 files; every floor holds (127 modules);
  a11y 30 surfaces, 447 controls, 1,219 pairs, 2,631 forced states, 449 indicators, 361 Tab
  stops, 0 problems.

## 2026-12-09 — Act I sweep residue — run end, route conflicts, contracts

- **A perilous run ends on a screen.** `RunOverScreen` is returned by `App` when `runOver(state)`;
  it names the day and place, and a dead save is neither offered nor loaded. DOM and store tests.
- **The three Act I conflicts can fire.** Route-scoped events now receive the route id during
  planning; the ambush, lion and Halys crossing sit in every land deck they name, and the sea
  scopes are gone. The scenario runner resolves a travel conflict, so the long road still reaches
  Mycenae. `conflict-reach.test.ts` proves decks, selection, slot draw, moves, a bribe and loot.
- **Land bookings say "Join the caravan";** sea bookings keep "Board the boat".
- **An open contract can be set down.** `abandonContract` is a kernel command; People → Record
  offers "Set it down", applies the authored failure effects and says what it cost.
- `pnpm check` 49/49; 3,050 tests in 189 files; 127/127 floors; a11y 110 surfaces,
  1,794 controls, 4,986 text pairs, 11,028 forced states, 1,810 indicators, 1,450 Tab stops,
  0 problems. Honors remain deferred to a design decision.

## 2026-12-09 — Act I sweep residue — honors, Cyprus beats, a11y surfaces, run-over

- **Honors are wired.** `honorDeed` and `honorGate` are DSL effects that call the existing honor
  engine; Ahat-milku's `close` node offers four answers that use them. No new mechanic.
  `honor-effects.test.ts`, `honor-commands.test.ts`, `honor-reach.test.ts` and the
  `m9-act1-honor-gate` scenario prove the path through `reduce`.
- **Cyprus has second beats.** `evt.act1.cyprus.market-again` and `...evening-again`;
  `storylet:matrix` reads market 2, evening 3. `slice-cyprus-days` gains a day and asserts both.
- **Two a11y surfaces.** The People Record tab ("Set it down") and the Roads booking panel
  (boarding control) are measured at 1280 and 768. They found a tab focus border at 1.00:1,
  fixed in `theme.css`.
- **Run-over card captured** at 1280 and 768 (`tools/run-over-capture.ts`).
- **One conflict move policy** (`conflictMoveOrder`); Roads boarding label from the last leg.
- **Honor defects closed.** One `resolveHonorGate` rule now serves both the command and the DSL
  effect; the gate flag is stored under the gate id (`honor.gate.gate-watch`), not a doubled
  `honor.gate.honor.gate.*`; a deed is recorded once (`honor.deed.<id>`) so a returning conversation
  cannot farm honor; the debt escape returns its days to the caller, which moves the clock through
  `TimeAdvanced` and the full day pass instead of writing `calendar.day`; and a skipped answer no
  longer prints its success line (`sceneExitAfter` reads `EffectSkipped`). Ahat-milku's next meeting
  after a pass opens on a new `postern` node, so the gate flag is read by content. New
  `m9-act1-honor-debt` scenario covers the debt clock and the postern line.
- **Docs corrected to the tree.** Cyprus 1/2/2/2/3 and five one-beat destinations, 115 storylets,
  223 scenarios, 187 unvisited nodes, 497 untried answers (445 reachable), 66,875 Act I words, and
  the run-over capture claim now names what the card draws.
- **The choice baseline now fails when it goes stale.** `coverage:choices` exits 1 on a stale
  baseline entry as well as on a new finding (`baselineFails` in `tools/lib/quality-baseline.ts`,
  with a test), so an exception whose answer is covered must be removed in the same change. The
  four stale entries (the two Cyprus night-kiln answers and two Kadesh answers) are pruned; the
  report reads 223 scenarios, 187 unvisited nodes, 497 untried, 497 accepted, 0 unexpected.
- **Measure fixtures left the entry file.** `src/measureFixture.ts` builds the opening, the
  chart-reading seed, the journal threads, the Roads passage state, the people-record contract
  and the booked place; `src/measure.tsx` now only wires the store and renders. `ui:a11y` and the
  run-over captures are byte-identical before and after the move. The capture index now formats its
  own Markdown, so a capture run no longer leaves `format:check` dirty.
- `pnpm check` 49/49 in 170.2 s; 3,087 tests in 192 files; 127/127 floors; a11y 126 surfaces,
  2,162 controls, 6,590 text pairs, 14,496 forced states, 2,282 indicators, 1,826 Tab stops, 0 problems.

## 2026-12-10 — the 52 unreachable answers did not exist; the Aegean gains its food

- **C11 was a tool blind spot, not content debt.** `coverage:reach` opened a conversation only at
  `start`, its entries and the counsel node. Every generated road variant opens its scene at the
  node its event names (`sceneNode`, `src/engine/narrative/scheduler.ts:175`; the registry counts it
  too), so 52 variant answers looked dead. The tool now uses the registry's opening rule
  (`tools/lib/reach-openings.ts`, with `reach-openings.test.ts`) and reports **497/497 reachable,
  0 DEAD**. The 187 unvisited nodes and 497 untried answers stay as scenario coverage: every answer
  is playable; no checked-in scenario scripts it.
- **The Aegean side sold no food.** Rhodes, Knossos, Pylos and Mycenae sold oil, wine, wool, pottery
  and bronze, but no grain, so the S17 end state (1 health, 3 shekels, no food) could not buy food
  to rest. All four now sell grain (5/4/4/3 silver) and `economy.aegean-palace` carries the 3–5 band
  and lists grain as produced. `m9-mycena-margin` starts in that exact state, buys one measure,
  rests a day and reaches 3 health.
- **Still open (C31):** with 0 silver and no cargo at Mycenae there is no way to earn, because
  `work` needs a harbour and Mycenae has none. That is a design call about work outside harbours,
  not a missing line of content.
- `pnpm check` 49/49 in 171.9 s; 3,092 tests in 193 files; 127/127 floors; a11y 126 surfaces,
  2,162 controls, 0 problems; `coverage:choices` 0 stale; `coverage:reach` 497/497.

## 2026-12-10 — M9 — Act I has no reachable dead end

- **The Mycenae case was a wall, not a margin.** With 0 silver, no cargo and 1 health, rest
  wanted provisions, the road wanted 3 health and a fare, and work existed only at a quay.
  `work` now hires at a market or a workshop as well as a harbour (every destination has
  one), never spends the last reserve of health, and a traveller at 0 health with no food
  rests one day for nothing where the run is still alive. Refusal: "There is no work here."
- **The audit.** `pnpm stranded:audit` (`tools/lib/stranded.ts`, `tools/stranded.test.ts`)
  plays the real reducer over 5,400 destination × health 0–8 × purse 0–10 × food, water and
  grain states. The first run found 30 stranded (all 0 health, empty purse); it now finds 0.
- **The proof.** `m9-mycena-empty-purse` starts in the exact stranded state and reaches
  health 3 with 3 silver (work → grain → rest, twice, then work), which pays the own-pace
  fare home. C31 and C34 are closed; C27 is closed by `openingOf` adding the far ends of a
  seeded `knownRoutes` to `knownDestinations`. Every C status now names its outcome; C12 and
  C14 are kept with the player experience and why it is acceptable, not filed as debt.
- `pnpm check` 49/49 in 176.2 s; 3,100 tests in 194 files; `coverage:reach` 497/497;
  `coverage:choices` 225 scenarios, 497 accepted, 0 unexpected, 0 stale; `content:lint` 0
  errors; `economy:audit` no row over its ceiling.

## 2026-12-10 — M9 — the dead-end audit widens to the hold and the clock

- **The enumeration now covers what the player can actually arrive with.** `tools/lib/stranded.ts`
  sweeps ten destinations × health 0–8 × money 0–10 × food and water 0–2 × the empty hold and
  one measure of every good the packs define, at the start day; then a narrower sweep on one
  day for every distinct (season, region phase) pair, because the market multiplier, route
  closure, observances and weather key off `calendar.day`. Day and night are not reducer
  state, so they cannot change a command. **96,480 states, 0 stranded.**
- **The audit stays on the real reducer.** It plays `reduce` with work, rest, buy, sell,
  provision and every route and mode; a day passed alone is not counted as progress. A state
  where `runOver` is true is an ending, not a dead end. `tools/stranded.test.ts` asserts each
  dimension (goods + empty hold, days, seasons/phases, body, purse, supplies) and a Perilous
  0-health state is still run over with every command refused.
- **Proofs.** `m9-mycena-empty-purse` starts at Mycenae with 0 silver, no cargo, health 1 and
  works and rests to health 5 with 3 silver, then pays the own-pace fare and starts the road at
  health 2; `m9-perilous-end` starts a Perilous run at 0 health with money and a known route and
  its one command is refused with "The run is over."
- `pnpm check` 49/49; 3,107 tests in 194 files; `coverage:reach` 497/497; `coverage:choices`
  226 scenarios, 0 unexpected, 0 stale; `content:lint` 0 errors; `economy:audit` no row over
  its ceiling.

## 2026-12-10 — M9 — the audit weighs the whole hold

- **The hold was still one measure of one good.** `holdsOf` now builds **33 holds** from the
  engine's own `itemWeight` at `DEFAULT_CAPACITY` (20): the empty hold, one measure of each of
  the 13 goods, a heavy single-good load (copper ×5, cedar ×3, grain ×10, cloth ×20), five
  full-capacity loads and two mixed loads (grain + wine; grain + oil + wine). The purse range
  runs to **120**, past the old cap of 10, because contract payouts and opening stakes reach it.
- `pnpm stranded:audit`: **224,080 states, 33 holds, 0 stranded.** Every loaded hold plays on
  the full health/purse/supplies grid. `tools/stranded.test.ts` weighs each enumerated hold
  with `cargoWeight` against the real capacity and fails if any good, day, phase or grid value
  drops out of the enumeration.
- **Guardrails replayed, not reasoned:** `m9-mycena-empty-purse` ok (0 silver, no cargo,
  health 1 → work, grain, rest → own-pace fare → road at health 2), `m9-perilous-end` ok
  (Perilous at 0 health with money and a route: "The run is over."), work at a market and rest
  at 0 health covered in `reduce.test.ts`.
- Re-run on this tree: `pnpm check` 49/49; **3,108 tests in 194 files**; `content:lint` 0
  errors; `economy:audit` clean; `coverage:reach` 497/497; `coverage:choices` 226 scenarios,
  497 accepted, 0 unexpected, 0 stale.

## 2026-12-10 — Tooling — the browser checks are silent

- **The checks played sound.** Every UI check opens the real app in headless Chrome through
  `withBrowser` (`tools/ui-measure.ts`), and the app's audio layer starts ambience, so
  `ui:check`, `ui:a11y`, the captures and the journal and pointer checks were audible on the
  machine running them.
- **Fix.** `withBrowser` now starts the browser with `--mute-audio`. No check listens, so
  silence is the correct output; the player's own browser keeps its sound.
- Verified: `ui:check` 0 problems; `ui:a11y` 126 surfaces, 2,162 controls, 0 problems, with
  the running Chrome command line carrying `--mute-audio`; `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — Docs — one source for the numbers, the arc shape and the dossier scope

- **Three docs quoted the same gate numbers.** `README.md` carried a stale copy (3,082 tests)
  and `AGENTS.md` a full paragraph of test counts, coverage, bundle size and a11y totals.
  Both now give the short health line and point to `docs/STATUS.md`, which owns the numbers.
  A count can now be wrong in only one file.
- **`NARRATIVE_SYSTEMS.md` repeated the `ArcState` shape** that `DATA_MODEL.md` §9 owns. It
  keeps the prose about what the state means and links to the shape.
- **Seven destination dossiers repeated the same M9-T01 scope paragraph.** It now lives once
  in `docs/design/dossiers/README.md`, and each dossier links to it.
- Not changed: the house-style and card boilerplate in `docs/design/briefs/` and
  `docs/design/cards/` is generated from one source (`STYLE` in `tools/room-brief.ts` and
  `docs/templates/scene-card.md`), so it is not hand-maintained duplication. Briefs stay
  self-contained packets on purpose.
- Verification: `pnpm docs:check`, `canon:check`, `format:check` and `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — UI — the world depth is named World Map

- The chart's world-depth tab and heading said "The world". They now say "World Map", so the
  depth has a name rather than a description. The local depth still carries the place's own
  name.
- Updated the checks that click or assert the label: `tools/ui-measure.ts`,
  `tools/ui-pointer.ts` and `guardrail-audit.ts`. The direction docs (`docs/DIRECTION.md`,
  `docs/design/08-interface.md`, `docs/README.md`, `docs/STATUS.md`) use the new name.
- `guardrail-audit` reads the live tab labels and passed with "World Map"; `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — Economy — water is drawn, not sold, once a day

- The market charged 1 shekel for every waterskin, which made a river or a town well into a
  private good. A traveller can now draw one skin a day free where there is water; a seller
  fills extra skins at 1 shekel, and the button and note say which one it is.
- Food and Water stay outside cargo, capped by the caravan's hold: `supplyCapacity` is six
  tenths of `player.capacity`, at most 12 days. At the starting 20 minas the cap is still 12.
- The day of the last free draw is `player.flags['supply.free-water-day']`; no save field or
  migration. ADR-0081 and `docs/design/stakes-and-provisioning.md` record the rule.
- Updated `reduce.test.ts` and the market DOM test; `pnpm check` 49/49 after the change.

## 2026-12-10 — Economy — water follows the stop, not the market

- Water access is now content: each destination declares `waterAccess` as a named river,
  well, spring or coast, or an explicit dry marker with a reason. The drawing never decides
  it; a sea is not a well.
- A source stop gives the first skin of each day free and sells the rest at 1 shekel. A dry
  stop sells every skin. Mycenae is the Act 1 dry stop: the citadel keeps its cisterns and
  the lower town has no public well.
- The market shows the two states in words and charges them; the supply note shows "water 5
  of 12" and the button/the handler both stop at the same caravan-scaled number.
- Tests: free at a source, paid at a dry stop, next-day free again, capacity ceiling. ADR-0081
  rewritten to the availability rule; `docs/design/stakes-and-provisioning.md` follows.

## 2026-12-10 — Act I — close the review warnings before a playtest

- `act1-curtain` no longer carries `power` effects. A power is refused until the epilogue
  flag is set, so both choices had been silently skipping it. The curtain keeps its act and
  ending flags and its journal entry; the two epilogue powers stay authored for the
  epilogue (ADR-0083). The close-out test now asserts no power at the curtain.
- A road conflict now holds the crossing: `continueJourney` stops while a conflict is open,
  at entry and inside the loop, so a second road event cannot have its conflict swallowed.
  `leaveConflict` resumes the crossing, so "Step back" no longer leaves a journey that no
  command can advance (ADR-0082). Two `journey.test.ts` cases cover the pause and the resume.
- `playtest:review` moved from 4 warnings to 0; `docs/STATUS.md` records the same.

## 2026-12-10 — Canon — free the name Agamemnon

- `char.mycena.agamemnon` is now **Thrason**, a gate guard of Mycenae. The name Agamemnon
  is held back for a Mycenaean general in a later act; the character's provenance note says
  so, so the next author does not spend it on a walk-on.
- The display name changed in the character file, `docs/design/cast.json` and
  `content/locale/en.json` (regenerated with `pnpm locale:extract`). The internal keys
  (`char.mycena.agamemnon`, `art.mycena.agamemnon`, `agamemnon-portrait.jpg`) were left
  alone because they are save and art keys; renaming them is a save-format change and
  needs a migration, so it is a separate decision.
- `narrative:check` rejected Akreus: the Aegean palace stock is built from its own name
  elements, and Thrason carries `thras`. Canon, locale, content lint and the full gate
  agree.

## 2026-12-10 — Conflict screens — measured on the working tree

- The conflict panel was rendered on the real `/measure.html` page in headless Chrome at
  1280, 768 and 360 px: 21 states over the four encounters and their variants, 63 renders.
  Each render was read for page and panel overflow, blocks outside the viewport, text
  spilling, sibling overlap, hidden overflow, picture load and alt text, the expected plate,
  portrait, title, enemy and answer labels, console errors and failed requests: 0 problems.
- Screenshots of the Halys ford (360, 768, 1280), the bandits fight and the palace watch
  (360, 1280) and the lion fight (360) were looked at and matched the audit.
- No defect was found, so no UI code changed. The check ran on the same uncommitted tree as
  the six new picture reviews, which are the plates the screens draw.

## 2026-12-10 — Conflict art — a picture for every phase

- The three variant meetings that shared a plate now have their own: the bandits' collapsed
  narrows, the thin spring lion and the Halys ford in spate. The bandits, the harbor watch and
  the lion also gained `fightArt` and `aftermathArt`, so the picture no longer shows a peaceful
  meeting while blows fall. Halys is a crossing and keeps one plate.
- Nine plates of 1392×752, each built from `pnpm art:prompt` and looked at. Takes with a
  signature, a ship on a land road, or a light direction that widened the `day` band enough to
  admit a quarantine fixture were re-rolled, not kept.
- 280 plates, 280 reviewed, 0 legacy; the plate pin moved 271 → 280 in `guardrail-audit` and
  `art-ownership.test`; the ownership bands are re-derived over 280 plates and all five
  quarantine fixtures are still rejected. Reviews name the residual on every new plate.

## 2026-12-10 — Conflict art — a plate per variant, not per encounter

- Each alternate variant gained its own `fightArt` and `aftermathArt`: the bandits' rockfall
  pass, the palace gate and the spring lion. With the three encounter pairs, all 20 conflict
  screens now draw 20 different files; Halys keeps its two meeting plates and no fight plate.
- Six plates of 1392×752, built from `pnpm art:prompt` and looked at. Re-rolled: a take with a
  signature, one whose linen strip rendered as a severed head, a gate with battlements, and one
  whose aftermath carried a red spill.
- 286 plates, 286 reviewed, 0 legacy (100 pass / 186 residual / 357 notes); the pin moved
  280 → 286 in `guardrail-audit` and `art-ownership.test`; bands re-derived and all five
  quarantine fixtures still rejected. `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — Road — a mule train you can trade with, ask, or rob

- New road storylet `evt.road.people.mule-train` on the inland decks, opening
  `dlg.road.merchant`: buy copper for seven shekels, ask the way north (unlocks
  `route.kadesh-hattusa`), ask for news, or take the load.
- Taking the load opens `conflict.road.mule-train` through the existing `conflict` effect;
  the enemy has the new disposition `travelers`, which costs honor to draw on.
- Four plates plus a spring variant with its own three, each reviewed with its residual; 293
  plates, 293 reviewed, 100 pass / 193 residual / 371 notes; pins 286 → 293.
- Verification: content:lint, model:check, prose:lint, price:check, content:guard clean;
  art:review, art:ledger, art:ownership pass with all fixtures rejected; the meeting, the
  parley and the fight were rendered at 1280, 768 and 360 px and looked at.

## 2026-12-10 — Road — the mule train hands out an errand, and the meeting is played

- `contract.road.mule-train-copper`: a delivery from `faction.ugarit.merchants` — carry the
  drivers' measure of copper to Šaggar-abu at Emar for 12 shekels in 20 days. Accepted from
  `dlg.road.merchant:meet`, settled in `dlg.emar.shaggar-abu.market:drivers-copper`, both
  through the existing `acceptContract` / `completeContract` atoms; the Journal's Threads
  lists it and it can be settled there.
- The meeting's second beat now uses a landscape plate instead of the portrait, and the
  entry's deadline is 20 days so a 12–16 day crossing can keep it.
- Played for real: run `mule-play-1` draws the meeting on day 2 of `route.ugarit-emar` after
  learning the road from Amnit; purchase, both questions, the errand and the robbery were each
  taken to their end, and the journey went on every time.
- Verification: content:lint, model:check, prose:lint, price:check, content:guard,
  coverage:choices, card:check, locale:check, docs:check clean; art:review 293/293, art:ledger
  0 missing/stale, art:ownership 293/293 with all fixtures rejected; `pnpm check` green.

## 2026-12-10 — UI — the mule train clicked through at three widths

- A pointer run at 1280, 768 and 360 px clicked every mule-train answer with real mouse
  events (52 clicks a width): purchase, both questions, the errand, the robbery through the
  parley and the fight to a win, the aftermath's Step back, the Journal nav and the contract
  thread, and the Emar hand-in to the paid, completed thread. No failures, no console errors.
- One layout fix: the closing card put "Now: … open the quarter" beside Continue, and at 360
  px the button's border cut the last word. `.scene-exit-jump` is now a block, so Continue
  sits on its own line.
- Verification: `pnpm check`; art:review, art:ledger, coverage:choices, prose:lint and
  content:lint on the final tree.

## 2026-12-10 — Canon — the Thrason rename reaches the files

- The name change from last session left the file, the id, the art key and the plate on the old
  name. Finished: `characters/agamemnon.json` → `thrason.json`, `char.mycena.agamemnon` →
  `char.mycena.thrason`, `art.mycena.agamemnon` → `art.mycena.thrason`, and
  `public/art/agamemnon-portrait.jpg` → `public/art/thrason-portrait.jpg`.
- References updated: the slice manifest, the Mycenae destination (cast and presence), the locale,
  `src/ui/art.ts`, the art reviews and their plate passage, the scene types, the ownership bands,
  `docs/design/cast.json`, the quality baseline, and the dated portrait review table.
- Verification: content:lint, model:check, art:review (293/293), art:ownership (293 plates) clean;
  `pnpm check`.
- Notes: a save made before the rename keeps the old character key in `characterStates` and
  `relationships` as an orphan; a save migration is the fix if old saves matter.

## 2026-12-10 — UI — the quarter catches the light and the world zooms

- Local charts stopped being flat fills: `MapSketch` gained a ground wash (warm middle,
  cooler rim), a warm-to-cool tint, a water sheen, and a light-to-deep gradient for all
  seven building kinds, the fields, the tree canopies and the blocks, all coloured in
  `map.css` beside the local palette.
- The world chart now zooms from 100% to 400%: the − and + controls frame the place
  underfoot, Fit returns the whole chart, and a non-passive wheel listener anchors the crop
  at the point under the pointer through `getScreenCTM`. The readout keeps its polite
  live region, and the footer names scroll, −, +.
- Verification: typecheck; looked at both charts at 1280, 768 and 360; wheel 100 → 125 →
  100% and the 150% crop in the running preview; `pnpm check`.

## 2026-12-10 — UI — a smooth fog edge and a crop that frames the mark

- Fog stopped being a row of tiles at zoom: the cells are drawn as one layer and blurred
  as a whole (`map-fog-soft`), so a learned edge reads as a weathered coastline at 150%,
  200% and 400% instead of pale five-unit rectangles.
- The world crop is now centred on the place underfoot rather than on the old centre, and
  it stays inside the authored 0–100 sketch, so the framed port sits well inside the
  chart at the eastern edge at every zoom and at both 1280 and 360 px. An earlier attempt
  to draw sea past the paper edge made a brighter band outside the chart and was dropped;
  nothing lies outside the paper.
- Verification: looked at the chart at 100, 150, 200 and 400% at 1280 and at 150% at 360,
  with the −, + and Fit controls; `pnpm check`.

## 2026-12-10 — UI — the crop runs into open water and the name clears its mark

- The world crop may show up to 20 sketch units of open water past the paper, and the
  sketch draws 40 (`SEA_MARGIN`), fogged like unlearned ground. A port at the eastern edge
  now sits at 50% of the crop on both axes at 150, 200 and 400%, instead of 85% and against
  the paper; a wheel zoom on any corner keeps the anchored point under the pointer.
- The name of the place underfoot clears its own mark by 8 sketch units plus a fixed
  distance on screen (`youLabelY`), so the port icon no longer covers "Ugarit" at 400%.
- Corrects the previous entry: water past the paper is drawn and fogged, not absent.
- Verification: viewBox and marker positions read at 1280 and 360, the label and mark boxes
  read at 360/400%, screenshots at 150, 200 and 400%; `pnpm check`.

## 2026-12-10 — UI — the name stays crisp and the crop sits clear of it

- The world chart's type halo and the place name's letter spacing now scale with the
  inverse zoom (`map.css`), so a name no longer swells into a pale block at 200–400%.
- The crop sits 6% of its width above the mark (`labelBias`), so a wide frame, which
  crops the square viewBox top and bottom, never cuts the name at the chart's top edge.
- Removed the fog from the water past the paper: it drew a darker band at the chart's
  edge. The sea is open water there, one rect, and continues without a seam.
- Verification: at 360, 768 and 1280 px the place reads 50/52% of the crop at 150%, 50/52%
  at 200% and 50/53% at 400%; the name clears its ring by 1.15 units; `pnpm check`.

## 2026-12-10 — UI — the chart's edge is a haze, and every zoom case was read

- The fog now thins to nothing over the last eight units of the paper (`map-fog-edge`
  mask in `MapSketch.tsx`), so a crop that runs off the chart meets open sea with no
  straight edge where the fog stopped. Four fade bands outside the paper were tried
  first and replaced: they left a darker strip at the paper's edge.
- Read nine cases in the preview, 360, 768 and 1280 px at 150, 200 and 400%, each with
  its own screenshot: the crop is `41.32 10.47 66.67 66.67`, `49.66 18.8 50 50` and
  `62.16 31.75 25 25` at every width, the place mark sits at 50/52% (150%, 200%) and
  50/53% (400%) of the crop, and the name clears its ring by 1.15 units, 8–47 px on
  screen. The 360 px/400% case: text box 258.2–266.2 px, ring 284–500.8 px.
- The world chart ships one place in this run — `knownDestinations` is `['dest.ugarit']`
  and `deriveWorldMap` maps that to one `.map-place-mark` at (74.66, 45) — so the four
  paper corners were exercised by moving the marked point to each corner and cropping
  there, not by framing four corner places.
- `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — UI — the corner crops: what the wheel does, what the buttons do

- Measured the paper's corners in the running preview with the app's marked point at
  (3,3) and (97,3). Pointer-anchored crops at the wheel's own zooms: NW `3.22 0.15 25 25`
  at 400%, `3.16 0.11 26.25 26.25` at 381%, `2.53 -0.27 40.98 40.98` at 244%; NE
  `71.78 0.15 25 25`. The marked point straddles the frame edge (33 of 99 px visible),
  because a wheel crop holds the corner under the cursor, at the frame's edge.
- The buttons are the only way to reach exactly 150/200/400%, and they always frame the
  place underfoot, so the clamped crop is the centred crop: the mark reads 50/52% and
  50/53% of the crop at every width, 12.5–33.3 units from each crop edge, and the name
  sits inside the frame (1280 px / 400%: label top 129.4 px against a frame top of 104).
  No case clips the name, so no label fix was needed.
- Decision on drawing more sea: not needed. The pointers' crops use under 3.5 units of
  the forty-unit margin, and the clamped crop never leaves the paper, so the shipped
  water is enough. The pointer-anchored corner result is a property of pointer-anchored
  zoom, not a clamp defect.

## 2026-12-10 — UI — corner crops at the observable zooms

- The exact-zoom controls do not frame a marked point: `zoomFocus` is
  `world.places.find((place) => place.current)`. Set the marked point to (3,3) and press
  `+`: the zoom reads 150% and the crop is `41.32 10.47 66.67 66.67`, centred on the place
  at (75,45). So an exact 150/200/400% corner crop cannot be produced; the wheel's own
  steps are 156% (two), 195% (three) and 400% (seven, clamped), and the corner cases are
  measured at those zooms.
- Corner crops at 156%, marked point at each paper corner, viewBox against the place's
  mark (14 units across) and its name: NW `1.54 -0.44 64.10 64.10`, place outside by 16.01
  units; SW `1.54 33.31 64.10 64.10`, outside by 16.01; NE `34.36 -0.44 64.10 64.10`, mark
  inside with 16.8 units (78 px) to the crop's right and the name 21.92 units (109 px);
  SE `34.36 33.31 64.10 64.10`, mark inside with 16.8 units, name inside with 21.92 units
  and only 1.98 units (12 px) to the crop's top — the tightest top-corner clearance seen.
  Nothing clips. At 400% the crop is 25 units across, so a corner crop cannot hold the
  place at all; only the focused crop can, and it keeps the place centred with 12.5 units
  to each side.
- Sea past the sketch stays as it is: the corner crops use 0.44 units of it, the focused
  crop none, and the clamped centre never leaves the paper. A corner crop that excludes
  the far place is pointer-anchored zoom working as designed, not a clamp fault.

## 2026-12-10 — UI — the twelve corner cells, closed

- Zoom substitutions, per corner, because `zoomTo` frames the place underfoot: two wheel
  steps give 156%, three give 195%, seven give 400%. No in-app affordance makes a paper
  corner the current place (`visitPlace`/`setMapPlace` take a place id; `current` comes
  from `player.location`), so all four corners use those zooms.
- Cells read at 156% (crop 64.10 units across): NW `1.54 -0.44 64.10 64.10`, SW
  `1.54 33.31 64.10 64.10` — the place is outside the viewBox (right margin −16.01 units),
  so nothing is drawn; NE `34.36 -0.44 64.10 64.10` — mark inside with 16.80 units / 78 px
  to the crop's right, name inside with 21.92 units / 109 px; SE `34.36 33.31 64.10 64.10`
  — mark inside (top 4.69 units / 28 px), name inside with 1.98 units / 12 px to the top.
- Cells read at 195% (51.28 units across): NW `2.09 -0.32 51.28 51.28` and SW
  `2.09 45.48 51.28 51.28` put the place outside by 22.79 units; SE `46.63 45.48 51.28
51.28` cuts the mark 7.48 units / 56 px below the top edge and leaves the name 9.85
  units / 74 px above the frame — the only cell that cuts anything, and it is the crop
  edge crossing the mark, not a label bug; NE `46.63 -0.32 51.28 51.28` cuts the mark
  1.04 units / 8 px at the bottom while the name stays inside with 108 px below it.
- Cells read at 400% (25 units across): NW `3.22 0.15 25 25`, NE `71.78 0.15 25 25`,
  SW `3.22 70.66 25 25`, SE `71.78 70.66 25 25`. The place is far outside every corner
  crop (851 px at SW), because the crop is a quarter of the chart.
- Sea past the sketch stays as it is. A cut mark lies inside the paper, so more water
  cannot change it; the clamp keeps the focused crop centred with 12.5–33.3 units of
  margin at every zoom, measured in the nine centred cells.

## 2026-12-10 — UI — corner cells: what the frame can and cannot hold

- Attempt per cell, one only: the app's marked point was moved 6.5 units inside the
  corner and the pointer held on the corner, so the wheel (2, 3 or 7 steps) brings the
  paper's corner into the frame. NW at 156%, pointer (12,212), crop
  `2.28 0.86 64.10 64.10`: the marked point sits 4.22 units (22 px) from the frame's left
  and 5.64 units (30 px) from its top, so the corner is in frame.
- The place cannot share that frame. Ugarit is at (74.66,45); its distance to the four
  paper corners is 87, 51, 92 and 60 units, while the corner crops are 64.10, 51.28 and
  25 units across. So at NW the place's mark sits 65.38 units past the crop's right edge
  and its name 70.50 units past it, and at 400% no corner crop can hold it at all. That
  is paper bounds, not the crop margin, the label lift or the water.
- Where the crop does reach the place (NE and SE at 156%) both the mark and the name are
  inside the viewBox: NE mark 16.80 units / 78 px to the right, name 21.92 units / 109 px;
  SE mark 4.69 units / 28 px to the top, name 1.98 units / 12 px to the top.
- The app's marked point is drawn at the frame's corner, so its glyph can be cut by the
  frame edge (17 px of a 34 px glyph at 156%, 33 of 99 px at 400%). That is the frame
  edge crossing content, which none of the allowed parameters — the 20-unit crop margin,
  the label lift, the 40 units of water — governs.
- Fog still reads as haze where it meets the chart edge in the corner shots of NW, NE and
  SW at 156% and 195%; the 400% corners are inland or open water, with no fog boundary in
  the frame. Sea past the sketch stays at forty units.

## 2026-12-10 — UI — the chart is dragged, fits whole, and its marks keep their size

- A zoomed world chart is now dragged by hand: `pointerdown`/`pointermove` move the crop by
  the pixel distance over the chart's scale, through the same `clampCentre` the wheel uses,
  and a drag that ends on a mark swallows that click so it does not open the place. Measured
  at 200%: a 160 px drag moved the crop from `49.66 18.8 50 50` to `70 30.54 50 50`.
- Fit now uses `xMidYMid meet`, so the whole 0–100 chart shows on a wide frame, letterboxed
  in its own sea: at 1280 px the chart's corners land at (404,105)–(1094,795) inside a
  1015×690 frame, where before `slice` cut the north and south away.
- Place marks, halos and the compass are drawn in the inverse zoom, so they keep their size
  on screen: Ugarit's glyph measures 45 px at 100%, 150% and 200% on the 1280 px frame
  (25 px on the 360 px frame), where before it grew fourfold by 400%.
- `pnpm check` 49/49 in 307.0 s.

## 2026-12-10 — UI — wild places on the chart, and visited apart from heard-of

- Wild places now carry a `name` and a `geo` position (`WildPlaceSchema`), authored for all
  six kinds inside the chart's window: ruin 36.3/34.9, cave 35.9/36.4, tomb 33.9/35.2,
  mountain 36.6/33.9, forest 36.2/36.8, canyon 35.4/33.6. The chart projects them with the
  one projection every other mark uses.
- Discovery reads the same `knownDestinations` list as ports: `deriveWorldMap` maps the wild
  ids in it to `landmarks`, so a wild place is drawn only once it is known. Two paths write
  it — `startJourney` reveals every wild place within 2.5 units of the travelled line
  (`wildsAlong`), and the `wild` effect records the place it opens.
- The chart draws a landmark as a small diamond with a glyph for its kind (`ruin`, `cave`,
  `tomb`, `mountain`, `forest`, `canyon`), with its name under it, sized by `markScale` like
  every other glyph.
- `MapPlaceView.visited` comes from the existing travel deeds; the chart classes a place
  `is-visited` (filled) or `is-known-only` (hollow, dashed, quieter name), so a port stood in
  reads differently from one only heard of.
- `markScale` is `1 / zoom` above Fit and the frame's letterbox ratio at Fit, so marks keep
  one size on screen at 100%, 150% and 200%.

## 2026-12-10 — UI — the chart checked in the running app, not only in tests

A unit test says the view has landmarks; only the app says the chart draws them. The
chart's own marks were hard to stage — a ruin needs a road that passes it and a visited
port needs days of travel — so `src/store/gameStore.ts` now reads a dev-only query string
before the map mounts and writes, through the store, only what play writes: the corridor
test `startJourney` runs (`?route=dest.ugarit>dest.emar`), the same push the `wild` effect
makes (`&wild=wild.tomb`), a `travelled` deed (`&visit=dest.cyprus`) and a port only heard
of (`&know=dest.hattusa`). It answers the opening scene as a player would and lands on the
world chart. A reload or a hot replacement builds a fresh store and stages it again, which
is what stopped the staged chart dropping back to the title. It is behind
`import.meta.env.DEV` plus `?devmap=1`, so a normal session and a build never see it.

Observed in the running app, `?devmap=1&route=dest.ugarit>dest.emar`,
`&wild=wild.tomb&visit=dest.cyprus&know=dest.hattusa`, viewport 1280×900 and 360×740:

- Three landmarks, each its own kind: `is-cave` "The cave mouth" and `is-ruin` "The
  ashlar ruin" from the corridor, `is-tomb` "The bench tomb" from the `wild` grant. The
  ring path and the kind glyph path differ from the city path (`M 71.41 47.37 L 71.41 44`
  for the city, `M 70.82 46.85 L 70.82 46.15 Q` for the tomb).
- Run alone, each route stands on its own: `?devmap=1&wild=wild.tomb` drew one mark, the
  tomb; `?devmap=1&route=dest.ugarit>dest.emar` drew the cave and the ruin and no tomb.
- Visited and heard-of differ in the same frame: Cyprus `is-visited` fills
  `rgb(243, 223, 178)` with `stroke-dasharray: none` and its name at opacity 1; Hattusa
  `is-known-only` fills `none` with `stroke-dasharray: 1.1px, 0.85px` and its name at
  opacity 0.66. The same values at 1280 and at 360.
- Undiscovered places and wilds are absent and unnamed: no element in the DOM carries
  "The cedar wood", "The high pass", "The dry canyon", "Byblos", "Kadesh", "Knossos",
  "Mycenae", "Pylos", "Rhodes" or "Emar".
- Marks keep one size at every zoom. At 1280×900: landmark ring 48.7×48.7 px, city
  66.0×48.2 px, compass 83.0×105.6 px at 100%, at 150% and at 200% — the same to a tenth
  of a pixel. At 360×740: 16.4×16.4, 22.2×16.2 and 27.9×35.4 px, again identical at all
  three zooms. The fix was to scale a mark by the chart's own drawn scale
  (`rect.width / viewBox.width`, `meet` at Fit) rather than by the zoom number, which had
  left Fit 20% small because Fit letterboxes the square chart in a wide frame.

Two defects the running app showed and the tests did not: a cluster of wilds wrote its
names over each other and over the port names (`landmarkLabelLayout` now gives each name
the first free row, and drops one with no room while the mark keeps it as hover text), and
the compass rose was drawn too large once it kept one size (`MapCompass` now draws at 0.62
of a mark's scale).

## 2026-12-10 — UI — every town drawn as itself; four controls that look like four things

The quarter sketch drew all ten towns on one shared backdrop: the same six fields, the
same sixteen sheds, the same twelve trees and the same ten wall towers, with only the
waterline and the place marks authored per port. Two towns a sea apart looked like the
same town.

- `localGround` in `src/ui/localMapGeometry.ts` now builds each town's ground from its own
  name: a stable hash picks the wall ring's size, its tower count and its jitter, a
  seeded sample of the authored bank fills the country, and half the towns are mirrored.
  A `city` adds the citadel's inner ring of five towers; a `port` keeps four extra sheds.
  Observed for the ten destinations: Ugarit 16 towers and 27 sheds, Emar 21 and 21,
  Cyprus 14 and 21, Hattusa 19 and 19 — and no two tower rings are the same.
- In the running app Ugarit's quarter now renders 16 towers, 27 sheds, 5 fields and a
  mirrored country (`transform="translate(150 0) scale(-1 1)"`).
- The world chart's four controls used one colour. Now the walk carries road ochre
  (`#d9c096` with an ochre underline), the boat carries sea teal (`#a9c9cc`), a day that
  passes is stone, and the three days that heal are green (`#bdd0b4`), each with its own
  hover and pressed state.
- Arming a travel mode now reads the walk before it is taken: with the pointer over the
  chart the line reads "On foot · 73 leagues, about 14.8 days from Ugarit · 5 days of
  food, 5 of water", and it moves with the pointer (297 leagues, 60.2 days at another
  point). The figure comes from the chart's own scale bar; the supplies are the
  traveller's.
- A wild place under the pointer now reads like a port does: kind ("a tomb"), the note
  "Known from the road", its name, its authored line ("The dromos has not been opened
  since the burial.") and a drawn plate of its kind — a bench tomb cut into rock. The
  plate is drawn, not photographed: no wild place has art, and inventing six photographs
  would be an asset lie.
- Defect found in the app and fixed: the dev map stage re-forced the world chart on every
  store change, so the quarter tab, the journal and every other screen bounced back to the
  chart. The stage now lands on the chart once and then leaves the reader alone.

## 2026-12-10 — UI — ten authored plans, and a quotation for each way to walk

The quarter drew every town from the same three shared outlines with the name hash moving
the country around; the wall was never the town's own. The plan now comes from content.

- `localPlan` on a destination (`docs/design/local-plans.md`): the wall polygon, the
  citadel inside it, the streets from the centre, the mole at the water, and one line
  naming what identifies the town. All ten carry one. The sketch draws the plan's wall,
  spaces its towers along that line, draws the citadel as the inner line and the mole at
  the shore; the seeded ground only fills the country outside the wall.
- `tools/map-accuracy.ts` now fails if a destination has no plan, if a wall has too few
  corners, or if a building is drawn outside its own wall (harbours, landings and fords
  excepted: they stand at the water). `map:accuracy` reports 10 places, 7 local waters,
  0 problems.
- In the app: Hattusa draws its authored lower-city wall (16 towers), the upper-city
  citadel inside it, four streets and the caption "The lower city inside its great wall,
  the upper city on the ridge above." Knossos draws its own wall (14 towers), the palace
  citadel around the central court, and the caption "The palace as a worked hill, its
  central court at the middle of the town." Ugarit still shows the tell with its two
  harbour moles.
- A mark in the fog is now quoted both ways before it is taken, with the engine's own
  rule (`quoteExplore`): the walk takes the landfall over land at its pace, the boat takes
  it over water at its own. At Ugarit, a mark on the sea at 70/40 reads "On foot · no way
  (that line crosses water) · By boat · 5 days to The Cypriot harbor"; a mark inland at
  78/46 reads "On foot · 12 days to Emar · By boat · no way (a boat crosses water, never
  land)". The reason is on the mode's own label for a hover.
- A dev-only `?devmap=1&here=dest.<town>` lands the staged run in that town, so a reviewer
  can look at its quarter without walking there. Same gate as the rest of the stage.

Open: no port in the slice has both a land road and a sea crossing, so no single
destination can be quoted "fewer days by sea" as a number. The two modes already differ in
days wherever both reach the same landfall, but that case does not exist in the content
yet; adding a coastal road beside an existing sea crossing is a balance decision, not a UI
one.

## 2026-12-10 — content — the shore road beside the sea lane, so one mark quotes two numbers

The last entry left one gap open: no port had both a land road and a sea crossing, so no
single mark could be quoted "fewer days by sea" as a number. This entry closes it.

- Authored `route.ugarit-byblos` (the shore road, 22 leagues, caravan / own pace / horse)
  and `route.ugarit-byblos-sea` (the coast by water, 20 leagues, coastal / open water),
  both declared in the pack manifest. The road is the Levantine coastal road the two towns
  actually shared; the lane is the short coastal run between their harbours.
- The sea lane is shorter and its coastal pace is higher, so the boat is genuinely faster
  on that pair: a land mark beside Byblos quotes **5 days on foot (22 leagues)** and
  **3 days by boat (20 leagues)**.
- `resolveUnknown` now lets an authored way of the right kind decide the medium. The
  ground between the towns is still what gives the reason when no such way exists, so a
  boat is still refused for an inland town and a walker is still refused over open water.
  Before this, the straight line between the two towns vetoed one mode even when a road or
  a lane was drawn.
- `tools/explore-quote.test.ts` gained the case: one land mark, both modes reach Byblos,
  the boat's days are strictly fewer. 4 tests pass.
- `road:audit` (11 routes, 0 problems), `stranded:audit` (0 of 224080 states),
  `explore:audit` (0 problems), `balance:audit` (46 within thresholds) and
  `economy:audit` all pass with the new pair.
- Both routes carry a waypoint (the shore well, the roadstead) and are listed in the
  six Act I travel ambient observations, so `ambient:check` (0 problems) and `coverage`
  (0 new warnings) pass; `locale:extract` wrote the 24 new keys.
- `docs/design/local-plans.md` gained "The coastal pair", with the two numbers and the
  rule that the authored way decides the medium.
- The shipped-passage tests caught two things the new pair had to satisfy: every passage
  the traveller provisions spends more water than food (the sea lane's coastal mode and
  the road's own-pace mode were set to 1/1, now 1/2), and `boatMode` was rewritten as one
  loop so its fallback arrows stopped showing as uncovered code. Two cases joined
  `tools/explore-quote.test.ts`: a walk over high ground with no pass is refused, and
  `isUnknownGround` tells seen ground from a point in the fog. `src/engine/world/unknown.ts`
  is at 100% functions.
- `pnpm check` - 49/49 gates passed in 269.5s.

## 2026-12-10 — engine — the passage spends the days the chart quoted, both ways

The last entry proved the quote but not the spend. This entry closes that link.

- In the running app, at the same mark beside Byblos (76/50): pressing it by boat took
  the traveller from Ugarit on day 1 to Byblos on day 4 — **3 days spent, 3 quoted**. The
  same mark on foot took them to Byblos on day 6 — **5 days spent, 5 quoted**. Both
  arrivals open the quarter card ("Now: Byblos · open the quarter") and both land at
  Byblos, not at another landfall.
- The two numbers are one number by construction: `explore` starts the journey with
  `plannedDays` and the mode `resolveUnknown` chose, which is the same call and the same
  selector `quoteExplore` reads. `tools/explore-quote.test.ts` now locks it: for each mode
  it asserts the started plan is exactly the quoted count
  (`arrivesAt - departedAt === quote.days`), drives the passage to the rail through any
  scene, and asserts the elapsed days equal the quote and the location is Byblos. No
  divergence was found, so the command was not changed.
- The scene pause is not a lost day: a road event holds the passage at the day it opens,
  and the same day count still lands on the quoted day. The test answers the scene and
  runs the remaining days to prove it.
- A gate flake was fixed at its cause while proving this: `tools/content-lint.test.ts` read
  the whole pack six times, once per test, and under coverage in the parallel gate that
  read passed the 30 s test timeout now and then (it failed three of seven full runs).
  The file now loads the pack once for all six tests; the file runs in 1.5 s and the
  gate no longer times out.

## 2026-12-10 — map — the sheet is the Old World now, and the chart plans before it spends

Six reports from a play session, one of them structural.

- **The sheet ended at the Levant.** `tools/build-geo.mjs` clipped Natural Earth to
  lon −12…52 and lat 18…50, so India, China, west Africa and northern Europe were simply
  not in the data — not fogged, absent. The window is now `west −18, south −18, east 142,
north 66` and `src/engine/geo/data.ts` was rebuilt from Natural Earth (541 land rings,
  2,969 roads). ADR-0084 records the decision.
- **Positions now come from geography.** All ten destinations' `mapPosition` are
  `project(geo)`; the four regions' are the projection of their `geoBounds` centre with
  `mapRadius` from the bounds' half-width. The fogged-mark reach was re-derived in
  degrees (`MAX_MARK_DISTANCE` 3.6, `SIGHT` 1.4) so a mark keeps the ground distance it
  had; the fog grid keeps five-unit cells with a six-unit sight.
- **Cyprus was named over Anatolia.** The region label was lifted above its shape by an
  offset tuned to the old sheet. It now sits inside its own ground: at 32.19, 37.17, on
  the island. The cause and the fix are the same offset for every region.
- **Fog is darker.** The fog cell went from 0.66 to 0.92 opacity and its ground from 0.45
  to 0.86, so unknown country reads as a shape under fog rather than as a washed map.
- **A zoomed chart swallowed the click.** The pan handler captured the pointer on
  pointer-down, which retargets the click to the canvas, so a mark never received it and
  the hand could only drag. The capture now happens when the drag passes its threshold.
- **A passage now has a plan before it is taken.** The first click marks the point and
  quotes both ways with their days; a "Walk there" / "Sail there" button leaves, and
  "Clear the mark" takes it back. The mode line and its buttons stack so neither covers
  the other. Verified at 300%: the mark quotes "5 days to Byblos" on foot and "3 days" by
  boat, the day stays 1, and pressing Walk there arrives at Byblos on day 6.
- **Wild places take the pointer cursor**, as place marks already did.
- **A lion is offered no weapon move.** `fightOptions` drops `disarm` when the enemy's
  disposition is `animal`, and `fightRefusal` refuses it with "it carries no weapon", so
  neither the menu nor the engine suggests it.
- **The spring line is not generic.** "You go on with full skins…" is the outcome of the
  "Go on with full skins" choice in `dlg.road.water`, reachable only from the
  `muddy-spring` node, which only `road-water-muddy-spring` opens. No path shows it from
  another water event; the scene exit card is cleared on the next screen.
- `map:accuracy` (10 places, 0 problems), `road:audit` (0 problems), `explore:audit`
  (0 problems) and `tools/explore-quote.test.ts` (7 tests, marks now projected from lon/lat
  so a future sheet change cannot move them) pass.
- **A marked point now quotes what it will cost.** `quoteExplore` runs the same `planLegs`
  the command runs, so each way reports its days, the food and water its legs spend, the
  grain it will open, and what is short. The chart's mode line prints them ("5 days to
  Byblos · 2 food, 4 water") and names a shortfall ("short 1 water") before the traveller
  leaves; the Walk there / Sail there button is never hidden behind the gap.
  `tools/explore-quote.test.ts` asserts the quote equals the stored plan, and that a
  passage on foot and by boat charges exactly the quoted food and water.
- **A closing card belongs to the scene it closes.** `sceneExitAfter` returns null when the
  answer opened another scene, and a dispatch that leaves a scene pending clears any card
  from an earlier one. So "You go on with full skins…" can print only from that choice at
  `spring-filled`, and a passage from a marked point, or any later scene, cannot carry it.
  Store tests cover the spring choice, the same-scene step to `spring-filled`, a new scene
  clearing a card, and a stale spring card injected before a walk to Byblos.
- **The shortfall is visible on the chart, not only in tests.** The dev stage takes
  `&food=N&water=N`, so a reviewer can stage a jar too small for the plan. With 0 food and
  0 water, a mark on Byblos reads "On foot · 5 days to Byblos · 2 food, 4 water · short 2
  food and 4 water" and the same for the boat; a sea mark read on foot reads "no way" and
  the boat quotes its own gap. Walk there still departs (day 1 → 6) and Clear the mark
  still clears, so the gap is seen before the walk, not instead of it.
- **Each way is its own row on the plan line.** At 300% and at the largest text size the
  two ways wrapped into one run-on sentence, so `.map-mode-way` puts the walk, the
  crossing and the load on separate rows; the buttons stay below them.
- **The chart is fogged to its edges.** The fog over the world sheet was a translucent
  wash, so a player who panned it read India and China off a map the traveller had never
  been near. A fog cell is now opaque, and the sea margin past the paper is fogged too,
  so the whole sheet starts dark and opens only around a place the traveller knows. The
  soft-edge mask and its blur filter are gone: the filter's raster grew with the margin
  and the browser fell back to a blank white region at 400%.
- **The sheet stops at the game's world.** Land rings centred in Australia or Iceland are
  cut in `tools/build-geo.mjs` (525 rings, down from 541). The Americas were already
  outside the window. Iceland may return in a later milestone.
- **A distant chart draws less.** Below 200% the world sketch is `coarse`: marks at 0.72
  of their screen size, no kind line, no wild-place glyphs, and a name that cannot be set
  clear of the names already on the chart is left out. Region names are dropped when they
  would land on a town mark or another name. At Fit the four ports around Ugarit now read
  as a cluster of marks with one name, not four rings and four names over each other.
  ADR-0085 records the decision.
- **No name is drawn as a fragment.** A label was placed inside the 0–100 sketch, not
  inside the crop the reader sees, so a name near the edge of a zoomed chart was cut in
  half until the player panned. `placeLabelLayout` now takes the crop (`frame`), moves a
  name up or sideways to set it whole, and drops it when no row fits; the fallback that
  drew a refused name half past the edge is gone. The sketch passes the visible crop, not
  the viewBox: `slice` cuts the square viewBox to the frame's shape, so the seen area is
  smaller than the viewBox on one axis. Region names, wild-place names and the name of
  the place you stand in take the same test. Rings, the halo and the compass are drawn
  only when they fit whole, and a mark whose name is withheld keeps its font, its hover
  text and its keyboard reach. The name of the place you stand in is passed to the layout
  as taken space, so a neighbouring port moves instead of writing through it.
- **The chart reads to 1000%.** The zoom stopped at 400%, which was not enough to pick one
  mark out of a cluster. `MAX_WORLD_ZOOM` is 10 and the `+` control stops there.
- **The compass is a badge of the legend.** It was drawn on the paper at (88, 66), so
  zooming or panning slid it out of the crop and the reader lost north. It now sits in the
  map key as a small rose and the word `north`, fixed on screen at every zoom.
- **The fog thins near known ground.** Each cell carries an opacity in the view: 0.34 just
  past sight, rising to 0.93 thirty-four units away, so the coast one road from a known
  place can be half read and the far world stays closed.
- **The ring around a place is a drawing, not a handle.** It swallowed every mark inside
  its six units, so a hand reaching for Byblos landed on Ugarit. `pointer-events: none` on
  the ring and the halo, and a small clear disc on the mark itself, leaves the glyph as the
  handle. Checked at 300%: a point four to six units from Ugarit reaches the land, and
  Byblos's own mark answers as Byblos.
- **A click on the chart picks the mark under the pointer, not the last one painted.** At
  Fit a port is about eight pixels from its neighbour, and every mark keeps its size on
  screen, so the glyphs and their discs overlap. The mark group took the click in painting
  order, which is why a hand reaching for Byblos could land on Ugarit. The world chart now
  resolves the pointer itself: it converts the click to chart units, takes the nearest
  selectable mark within 2.4 mark units (about a glyph and a hand's width, the same
  distance on screen at Fit and at 1000%), and leaves ground beyond that reach to the
  land. The mark groups keep their keyboard handler and their hover.
- **Known places read when clicked.** A place with no open road was hover-only, so the
  pointer had nothing to resolve to. Every known mark is now a control that opens its
  card; the card still offers no walk without a road, and the mark says so in its label.
- **Fine fog, a short ramp.** The grid went from five-unit tiles to 1.75 (about 3,350
  tiles, eight times the old count), and the haze now climbs from 0.38 at the edge of known
  ground to 0.97 within five and a half units. A wide, gentle ramp let the coast of India
  be read from the Levant. `shape-rendering: crispEdges` on the cells stops antialiasing
  painting each shared edge a shade lighter, which turned a fine grid into graph paper.
- **The chart reads to 1500%.** `MAX_WORLD_ZOOM` is 15.
- **Marks scale with the zoom.** Below 250% a place is a small disc; from 250% it is its
  own city glyph, and the whole mark grows with the crop (0.6 at Fit to 1.0 by 300%). The
  dashed ring and the big halo are gone: the chosen mark keeps one small ring, and the
  focus and hover cue is the glyph's own stroke.
- **A name sits on its mark at every zoom.** Label boxes, leading and the gap from the mark
  were fixed chart units, so at 1000% the name floated most of a screen above its icon.
  `placeLabelLayout` takes a `scale` and shrinks all three with the zoom.
- **One click, and the chart picks the way.** The on-foot/by-boat toggles are gone. A click
  on the chart (or on a wild place) fixes the point and opens a card that quotes both ways
  from the engine's own plan, leads with the shorter one, shows what the traveller carries,
  and sets out from there. A known place with no drawn road offers "Set out for its shore"
  on its card.
- **A walk that meets water says what to do.** The refusal now reads "That line crosses
  water. Walk to a port that sails it, then cross by boat — or mark ground on this side."
- **A mark is read against the whole sheet.** `MAX_MARK_DISTANCE` was 3.6 chart units, so a
  click anywhere past a day's walk answered "no authored landfall lies near that mark". The
  nearest place now wins at any distance, and a mark with no drawn way still sets out.
- **A leg stops at the shore it can reach.** When neither way reaches the mark as a whole,
  `resolveExploreLeg` walks or sails to the closest place to the mark that a legal passage
  leaves from here, and the quote carries a note: "This leg walks as far as X. The water
  beyond needs a boat: sail from a port that crosses it, and plot the next leg from there."
  A partial leg never outranks a whole one: it is offered only when both ways refuse the mark
  itself. High ground with no pass still refuses, because there is nowhere to call the leg.

## 2026-12-11 — M10 — Map marks answer for themselves

- **Only the glyph and the name take a click.** The invisible disc round each mark
  (`.map-place-hit`) is gone; a click resolves from the painted element under the pointer
  (`data-place-id`, `data-wild-id`), and open ground marks a point. Hover is the same.
- **No browser focus ring on the chart.** A group outline is measured in chart units, so at
  300% it painted a white box over a third of the sheet. All outlines on the chart are off;
  a mark shows a small bronze ring drawn with the glyph, and the mark target shows the
  dashed frame only. The marked-point cross is drawn in mark units too.
- **The trip card names the boats.** `ExploreQuote` carries `fare` and `landfallId`; the
  card lists the crossing's modes (days, fare, one line each) and its scheduled passages,
  and offers "Choose a passage" when the crossing is known. The way line now reads
  "3 days to Byblos · 2 food, 4 water, 5 shekels".
- **The chart says what the fog gave up.** `explore` writes the newly revealed places to
  `map.fresh`; the map shows "New on the chart: …" with a Noted button.
- **Copy:** "set out for it into the unknown"; "No work for you in Byblos."; the Sibtu
  outcome is "You agree to come back in the morning."
- **Zoom cap 2000%** (`MAX_WORLD_ZOOM = 20`).
- Verification: `pnpm check` 49/49 (207.7 s); `npx vitest run` 3,199 tests in 197 files.
- Follow-up: a sea crossing still resolves in one dispatch — the route's encounters exist
  but none fired before arrival in the test, so the crossing has no mid-voyage beat.

## 2026-12-11 — M10 — A sea crossing is a voyage again

- **What stopped the beats.** The dev chart stage (`?devmap=1`) re-ran on every store
  change and answered whatever scene was pending with `chooseDialogue 0`. Each road beat
  was answered the instant it was presented, so a crossing ran to its destination in one
  step, with every encounter in the route's table consumed unseen. `stageDevMap` now
  answers only the opening scene, and only when it has just created the state.
- No content was added: the route's own `encounters` (15 entries, 6 slots drawn) now play.
- Regression cover: `m9-unknown-sea` asserts step 0 emits `JourneyStarted` and
  `DialoguePresented` and no `JourneyArrived`, and that arrival lands on step 1.
- Copy: the boat and passage fares say "1 shekel" rather than "1 shekels".
- Verification: browser crossing Ugarit → The Cypriot harbor, 5 days by `mode.coastal`:
  the card lists Coastal 5 days/8 shekels, Open water 3 days/14 shekels, The port's errand
  7 days/1 shekel and four scheduled passages; the first beat (anchor rope, day 2) is
  answered, then the wreckage (day 4), the leaking hull (day 4), the boat in distress
  (day 5) and the calm day (day 6); the arrival card appears at the harbour on day 6.
  `pnpm check` 49/49 (250.7 s); `npx vitest run` 3,199 tests in 197 files.
- Left as-is: the bench tomb's authored position still sits on the Cypriot harbour.

## 2026-12-11 — M10 — The crossing proved in normal play

- Proved on the plain URL (`http://127.0.0.1:5183/`, no staging): a new game at Ugarit,
  chart click, trip card with the fare line and the boat and passage lists, `Set out by
boat` stopping at sea with a beat on the first leg, then the beats of days 3–6, then
  the arrival card at The Cypriot harbor on day 6. Nothing auto-resolved.
- The non-dev path was already sound; the auto-answer lived only in the dev stage.
- `src/ui/MapScreen.tsx`: a click on the chart now clears the card of the last scene, so
  the trip card opens on the first click instead of waiting for a "Continue".
- Regression cover checked by breaking it on purpose: with the beat applied but not
  presented, `m9-unknown-sea` fails on step 0 ("expected not to contain JourneyArrived").
- Bench tomb left at its authored position, still drawn over the Cypriot harbor.
- Verification: `pnpm check` 49/49 (228.2 s); `npx vitest run` 3,199 tests in 197 files.

## 2026-12-11 — M10 — The chart is readable when zoomed

- A road was drawn in chart units, so its casing grew with the zoom: at 1280% the cream
  casing was a band wider than the water it crossed, and the bronze dashes inside it
  were rusty smears over the shore. The coast outline had the same fault.
- `src/ui/map.css`: the world route casing, route, closed route and land outline divide
  their stroke width by the zoom (`--world-label-inverse`), as the chart type already
  did, so each keeps the width it has at Fit. No width changes at Fit itself.
- `src/ui/MapSketch.tsx`: the route dashes divide by the same inverse, so the dash rhythm
  stays constant instead of becoming ninety-pixel strokes.
- Verification: 750% and 1300% screenshots show sea, coast and terrain under and between
  the marks; `pnpm check` 49/49 (242.1 s); `npx vitest run` 3,200 tests in 197 files.

## 2026-12-11 — M10 — Line work on every chart keeps its weight

- The world chart's fix was extended to every chart surface. A stroke written in chart or
  town units is multiplied by the zoom (or by the frame's crop), so the road casing, the
  coast, the river bank, the street and the wall grew into bands over the water and the
  ground between marks.
- `src/ui/map.css`: the world chart (grid, sea, coast, terrain, lake, road, border, river,
  river bank, mountains, region edge, road casing, road, closed road), the crossing chart
  and the quarter's plan (boundary, wall, inner wall, roads, streets, street dashes, water
  body, shore, mole) now carry `vector-effect: non-scaling-stroke` with pixel widths and
  pixel dashes. Each number is the width the line had at Fit, so the sheet at Fit looks
  as it did.
- `src/ui/MapSketch.tsx`: the crossing's stop, origin, destination, halo and marker discs
  take their radius from the mark scale, so a halo is a dot and not a bay at high zoom.
- `src/ui/layout.test.ts`: two tests list all 36 strokes and the six dashed lines on the
  three surfaces; a line that returns to unit widths, or a dash back in chart units,
  fails the suite.
- Verification: browser at Fit, 750% and 1300% — coast 1.3px, casing 10.5px, road 4.6px,
  dashes 10.1/5.9px at all three. Quarter before/after at a 900px frame: wall 14px → 6px,
  street 22px → 12px, with the lanes and yards visible. `pnpm check` 49/49 (252.8 s);
  `npx vitest run` 3,201 tests in 197 files.

## 2026-12-11 — M10 — The crossing chart reads at every closeness

- Reached the crossing live from a crafted save (a crossing copied from the autosave with the
  pending beat cleared, then loaded through "Continue"); no product code and no debug path.
- `src/ui/RoadsScreen.tsx`: the crossing chart now has a zoom (Fit, −, +, up to 2000%). The
  cut follows the traveller's marker and never leaves the authored sheet; type and marks are
  given the inverse zoom, so a name is not four times its own size.
- `src/ui/map.css`: the crossing's route casing, route, stop dots, next ring, origin,
  destination ring, destination and marker keep pixel widths, pixel dashes and
  `non-scaling-stroke`; the route is a line over water at 1300% and not a band.
- The dots were filled with `var(--parchment)`, which on this panel is #1a1917: the origin and
  destination were black discs 27 and 42 px across over the coast. The sheet cream `#f7f1e2`
  is written instead, and the passed and next stops keep their colour.
- `src/ui/MapSketch.tsx`: the crossing's dots take half the radius they had, so at Fit they
  mark a stop without hiding the shore.
- `src/ui/layout.test.ts`: the guard lists the eight crossing strokes plus its two dashed
  lines, and a fourth test fails if a dot goes back to the panel black.
- Verification: Fit, 750% and 1300% in the browser — coast 1.2px, casing 5px, route 3px,
  dashes 7/5px, stop 1.5px, destination ring 21px, halo 22px at every zoom. `pnpm check`
  49/49 (282.1 s); `npx vitest run` 3,202 tests in 197 files.
- Open: the crossing chart draws no terrain features (`features={[]}`), so hills and rivers are
  absent there by design; it was not changed.

## 2026-12-11 — M10 — The road over land keeps its texture

- Reached the journey view with a land road on screen (Ugarit to Emar, `mode.caravan`)
  from a crafted save: the autosave was taken at departure, its pending beat cleared, and
  the file loaded through "Continue". No product code, no debug path.
- The road's casing, dashes, dots, halos and rings were already pixel-constant after the
  crossing pass. What still grew was the ground itself: the sea waves, the grid and the fog
  speck are pattern tiles written in chart units, so at 1300% the sea between the marks was
  one flat colour.
- `src/ui/MapSketch.tsx`: the three tiles take `patternTransform: scale(labelScale)`, so a
  tile is the size it has at Fit at every zoom.
- `src/ui/map.css`: the tile strokes are written in tile units (0.4 grid, 0.3 wave) and not
  in px with `non-scaling-stroke`; a pixel stroke inside a scaled tile paints a tenth of a
  pixel, and the waves vanish at 300% and up.
- `src/ui/layout.test.ts`: a fifth guard fails if a tile stroke goes back to px, or if the
  sketch loses its three `patternTransform`s.
- Measured on the journey view at Fit, 750% and 1300%: coast 1.2px, terrain edge 0.8px,
  river 1.2px, border 1px, casing 5px, road 3px, dashes 7/5px, stop edge 1.5px, stop dot
  13px, origin 13px, destination ring 21px, halo 22px, marker 9px — the same at all three.
  The world chart at 1500% keeps the same wave spacing it has at Fit.
- No map view draws a direction arrow, and every mode shares one route style (the mode is
  named in the panel), so those marks were not there to size.
- Verification: `pnpm check` 49/49 (265.2 s); `npx vitest run` 3,203 tests in 197 files.

## 2026-12-11 — M10 — The journey chart, mark by mark

- Inventory first, from the code. The route-over-terrain view is `TravelMap` in
  `src/ui/RoadsScreen.tsx` drawing `Sketch` in `src/ui/MapSketch.tsx` with `travel` set, fed by
  `deriveTravelMap` in `src/engine/views/map.ts`. The marks it can paint: route casing, route,
  stop dots, the next stop's ring, the origin dot, the destination ring and dot, the halo, the
  traveller, over coast, terrain edges, lakes, roads, borders, rivers, river banks and mountains.
  All of them are in `src/ui/map.css` with a px width and `vector-effect: non-scaling-stroke`, or
  a radius multiplied by `glyphScale` in the sketch, and the sea, grid and fog tiles are scaled by
  the inverse zoom.
- Marks that do not exist, with what was searched: no direction arrow (`marker-end`, `<marker`,
  `arrow`, `triangle` absent from `src/ui`); no legend or mode marker inside the chart (no
  `.map-travel-*` key or legend rule, and the mode is named in the panel text); no selection ring
  (`map-place-focus` is the world chart's, and the journey passes `places={[]}`); no per-mode
  style (`TravelMapView` has no mode field, so `Sketch` draws one route for every mode).
- Rendered live from crafted saves and the dev chart stage, never from a product debug path:
  caravan (Ugarit–Emar), horse and own pace (Ugarit–Byblos road), coastal and open water
  (Ugarit–Byblos crossing). `mode.road-sea` belongs to Hattusa–Rhodes, which the opening slice
  cannot reach; it reaches the same five marks through the same code.
- Measured at Fit, 750% and 1300% on each: casing 5 px, route 3 px, dashes 7/5 px, stop edge
  1.5 px, stop and origin dots 13 px, next-stop ring 1.5 px over 13 px, destination ring 2 px over
  21 px, halo 22 px, traveller 9 px, coast 1.2 px, terrain edge 0.8 px, river 1.2 px, border 1 px.
  Identical at all three zooms; the route reads as a line over water and over land.
- `src/ui/layout.test.ts` gains a journey guard that names those marks, their dashes, the radii
  that must take `glyphScale`, and the absence of an arrow, legend or per-mode style. Reverting
  `.map-travel-route` to `stroke-width: 0.9` with `stroke-dasharray: 1.7 1.2` and no
  `vector-effect` failed three tests, the new one included:
  `AssertionError: .map-travel-route: expected ' fill: none; stroke: var(--gold); str…' to contain
'vector-effect: non-scaling-stroke'`. Restored, the file passes 11 of 11.
- Verification: `npx vitest run` 3,204 tests in 197 files; `pnpm check` 49/49 in 307.0 s.

## 2026-12-11 — M10 — The journey chart's tiles stay its own

- The tile fix from the previous entry lived in the sketch the world chart and the quarter plan
  also use, so it changed what those two painted when zoomed. It is now per view: in
  `src/ui/MapSketch.tsx` the three patterns take `patternTransform={travel ? `scale(${labelScale})`
: undefined}`, and in `src/ui/map.css` the world chart's grid and sea strokes are back to
  1.7 px and 1.3 px with `non-scaling-stroke`, while the travel scope keeps its tile-unit 0.4 and
  0.3.
- Read in the browser at Fit, 750% and 1300%: the world chart paints grid 1.7 px, sea 1.3 px,
  land 1.3 px, border 1.1 px, with no tile transform — the same as before the change, and its
  waves spread with the chart again. The quarter plan paints wall 6 px, street 12 px, boundary
  3 px, grid 0.4 px in tile units, as before. It has no zoom control: `MapScreen.tsx` keeps
  `zoom` on `WorldView` only, so Fit is its only state.
- The crossing chart is the same component as the journey chart (`TravelMap` → `Sketch` with
  `travel`), so it shares the tile rule by construction; its recorded stroke weights are
  unchanged (coast 1.2 px, casing 5 px, route 3 px, dashes 7/5 px, stop edge 1.5 px, destination
  ring 21 px, halo 22 px).
- `mode.road-sea` (Hattusa–Rhodes) is now rendered. A crafted save set `journey.route` to
  `route.hattusa-rhodes`, `mode` to `mode.road-sea`, origin `dest.hattusa`, destination
  `dest.rhodes` and eleven days; `deriveTravelMap` reads the route and both places from the
  content index, so the view draws without any gameplay step. Measured at Fit, 750% and 1300%:
  casing 5 px, route 3 px, dashes 7/5 px, stop edge 1.5 px, stop and origin dots 8 px, next-stop
  ring 1.5 px over 8 px, destination ring 2 px over 13 px, halo 14 px, traveller 5 px, coast
  1.2 px, terrain 0.8 px, river 1.2 px, border 1 px — identical at all three zooms. The marks are
  smaller than on the Ugarit–Byblos sheet because `markScale` follows the window, and the route
  reads as a line with the river and the terrain edges still visible between the marks.
- `src/ui/layout.test.ts`: the texture test now pins the split (world px, travel tile units, three
  `patternTransform`s that all name `travel`), and a new test pins the world chart, quarter plan
  and crossing chart to their recorded widths (world land 1.3 px, casing 10.5 px, route 4.6 px,
  border 1.1 px; travel land 1.2 px, casing 5 px, route 3 px, destination ring 2 px; quarter wall
  6 px, street 12 px). The journey guard from the previous entry is unchanged.
- Reverting a shared-chart mark to chart units fails the suite: `.map-canvas-world .map-land`
  set to `stroke-width: 0.3` with no `vector-effect` failed two tests —
  `AssertionError: .map-canvas-world .map-land: expected ' stroke-width: 0.3; ' to contain
'vector-effect: non-scaling-stroke'` and the same rule against `stroke-width: 1.3px`. Restored,
  the file passes 12 of 12.
- Verification: `npx vitest run` 3,205 tests in 197 files; `pnpm check` 49/49 in 292.3 s.

## 2026-12-11 — M10 — The crossing keeps its own tiles

- The journey tile fix still reached the crossing chart, because `TravelMap` drew both surfaces
  through one `Sketch` and the `travel` prop could not tell them apart. The distinction is now the
  route's own kind: `TravelMap` reads `index.routes.get(view.routeId)?.kind` and passes
  `tileScale={routeKind === 'road'}`; `Sketch` takes a `tileScale` prop (default false) that
  drives both the three `patternTransform`s and a `map-tiles-fit` class on its svg.
- `src/ui/map.css`: the travel scope's grid and sea strokes are back to 1.4 px and 1.2 px with
  `non-scaling-stroke`; the tile-unit 0.4 and 0.3 now live under `.travel-map .map-tiles-fit`, so
  only a road journey writes them.
- Read in the browser at Fit, 750% and 1300%: the crossing chart (Ugarit–Byblos, coastal) paints
  coast 1.2 px, casing 5 px, route 3 px, dashes 7/5 px, stop edge 1.5 px, stop 6 px, origin 13 px,
  destination ring 2 px over 21 px, halo 22 px, traveller 9 px, grid 1.4 px, sea 1.2 px, with no
  tile transform and no `map-tiles-fit` class — its pre-change state. The road-sea journey
  (Hattusa–Rhodes) keeps `map-tiles-fit`, tiles at `scale(1)`, `scale(0.133)` and `scale(0.077)`,
  grid 0.4 and sea 0.3 in tile units, and its measured marks unchanged: casing 5 px, route 3 px,
  dashes 7/5 px, stop edge 1.5 px, stop and origin 8 px, next-stop ring 1.5 px over 8 px,
  destination ring 2 px over 13 px, halo 14 px, traveller 5 px, coast/terrain/river/border
  1.2/0.8/1.2/1 px.
- Re-confirmed unchanged: the world chart (grid 1.7 px, sea 1.3 px, land 1.3 px, border 1.1 px, no
  tile transform, waves spreading with the chart) and the quarter plan (wall 6 px, street 12 px,
  boundary 3 px, grid 0.4 px in tile units, no tile transform).
- `src/ui/layout.test.ts`: the tile test now pins the crossing's px tile strokes and the
  `.map-tiles-fit` tile-unit pair, and asserts the source carries
  `tileScale={routeKind === 'road'}` and the route-kind lookup. Removing the distinction
  (`tileScale` with no condition) failed it:
  `AssertionError: expected '/**\n * Application shell.\n *\n * Th…' to contain
'tileScale={routeKind === \'road\'}'`. Restored, the file passes 12 of 12.
- Verification: `npx vitest run` 3,205 tests in 197 files; `pnpm check` 49/49 in 307.0 s.

## 2026-12-11 — M10 — No black wedge, and a thinner road

- A route polyline carried no `fill` of its own, and SVG fills a polyline with black: any
  route with three or more points closed its own edge into a black wedge over the sea.
  `.map-route-casing` and `.map-route` in `src/ui/map.css` now name `fill: none`; the travel
  route classes already did.
- The route lines are half as thin, as asked: world casing 10.5 → 5.2 px, world route
  4.6 → 2.3 px with dashes 10.1/5.9 → 5/3 px, world closed route 3.8 → 1.9 px with 4.2/8.4 →
  2.1/4.2 px; crossing and journey casing 5 → 2.6 px, route 3 → 1.5 px with dashes 7/5 →
  3.5/2.5 px. All stay in the frame's space, so the weights hold at every zoom.
- Read in the browser: the world chart at 300%, 600% and 1300% draws the four Ugarit routes as
  thin dashed lines with a cream casing and no black area (`.map-route` fill `none`, stroke
  2.3 px, dashes 5/3 px; casing 5.2 px). The journey chart at Fit and 1300% draws its route at
  1.5 px with a 2.6 px casing and 3.5/2.5 px dashes.
- `src/ui/layout.test.ts`: a seventh guard fails if any route class loses `fill: none`, and the
  pinned weights move to the new numbers (world casing 5.2 px, route 2.3 px; travel casing
  2.6 px, route 1.5 px).
- Verification: `npx vitest run` 3,206 tests in 197 files; `pnpm check` 49/49 in 281.3 s.

## 2026-12-11 — M10 — Words that name the way, and keys that move the chart

- A known place with no road said "set out for it into the unknown", and its button said
  "Set out for its shore" — a shore for an inland town, and a promise of fog where the chart
  had none. The card now reads "…or set out toward it: the chart takes the nearest road and
  coast", with a button "Set out toward it" (`src/ui/MapScreen.tsx`).
- The trip card's refusal said only "Neither way reaches this mark. Pick a point closer to a
  known road or coast." It now names what blocks each way, from the quote the engine already
  returns: "On foot: That line crosses water… By boat: A boat crosses water, never land…", or
  one sentence when both reasons are the same.
- The world chart pans with the arrow keys and W A S D: `panWorld` moves the crop a tenth of
  what it shows, clamped to the paper, and the handler ignores modified keys, typing fields and
  an open card. The map hint now names the keys. Verified in the browser at 300%: two Right
  presses moved the viewBox from `16.95 18.52 33.33 33.33` to `23.61 18.52 33.33 33.33`, and a
  W then an S cancelled out, as they should.
- The first cut put the key listener's `useEffect` after `Map`'s early returns (`if (!state)`,
  `if (state.narrative.journey)`), so a screen change rendered fewer hooks than the last render
  and React unmounted the root: `ui:check` failed with an empty `#root` and `ui:a11y` never
  opened its dialog. The effect now sits with the other hooks, above the returns, and both gates
  pass (126 surfaces, 2,186 controls, 0 problems).
- The new place-card copy was read on screen for Kadesh from Ugarit: "No road you know runs from
  Ugarit to Kadesh. Ask at the harbor and among travelers, or set out toward it: the chart takes
  the nearest road and coast." The "neither way" sentence was not seen rendered; its fields are
  the same ones the card already prints as each way's title.
- Verification: `npx vitest run` 3,206 tests in 197 files; `pnpm check` 49/49 in 289.6 s.

## 2026-12-11 — M10 — The doubly blocked card names each way's obstacle

- No point in the authored world is reachable-but-doubly-blocked in normal play. A scan of the
  whole chart from Ugarit (every fourth point, 2 to 98 on both axes) finds nine marks that both
  ways reject; all nine are empty chart, on land far from every authored place. So the card is
  proven by mounting the real app, not by a play session.
- The old reasons were the two crossing sentences, and where both ways refuse they contradict
  each other: "Sail from a port" and "travel on foot" each send the reader to the way that has
  already refused. `src/engine/world/unknown.ts` now keeps those two strings in named constants,
  and `quoteExplore` replaces them when both ways refuse at the crossing: the walker is told that
  no ground near the mark can be reached on foot, the sailor that no open water near it can be
  reached by boat, each followed by the line that blocks it.
- `src/ui/App.map-trip.dom.test.tsx` renders the real `App`, clicks the world chart's own frame at
  `18,2` (the first doubly blocked mark on the real chart), and reads the shipped card. The card
  reads, verbatim: "You carry 5 days of food and 5 of water. Neither way reaches this mark. On
  foot: No ground near that mark can be reached on foot. The line to the nearest place crosses
  water. By boat: No open water near that mark can be reached by boat. The line to the nearest
  place crosses land. Pick a point closer to a known road or coast."
- The same test asserts the five parts in that order, each reason exactly once, both reasons
  equal to what `deriveExploreQuotes` returns for that mark, and the load line equal to the run's
  food and water.
- Singly blocked marks keep their reasons: `tools/explore-quote.test.ts` still matches water, land
  and high ground on the same marks. A new guard in `src/engine/views/map.test.ts` walks the chart
  and fails if any doubly refused mark sends the reader to the other way.
- Verification: `npx vitest run` 3,208 tests in 198 files; `pnpm check` 49/49 in 250.9 s;
  `docs:check` 0 problems.

## 2026-12-11 — M10 — Every crossing opens with a setting-out beat

- A journey now places one setting-out scene on its first day: the load, the gate, the
  crew, the bow turning to open water. `generateSlots` in `src/engine/narrative/journey.ts`
  takes it from the authored pool (every storylet with `archetype: "archetype.departure"`),
  not from a route deck, because `road:audit` holds a deck to three to five archetypes and
  one to two drawn scenes per leg.
- The beat is chosen by a hash of the route, the day and the band (`short` for three days
  or fewer, `long` beyond), never by the random streams. A crossing therefore draws exactly
  the encounters it drew before, so every seeded save and all 226 scenario fixtures stay on
  the same road. `road:audit` exempts the beat from the deck rule and the per-leg count, and
  fails if it appears on any other day.
- Content: four variants (`evt.road.departure.sea-short`, `sea-long`, `road-short`,
  `road-long`) and `dlg.road.departure`, two scenes per variant, the scene and a closing
  beat. Sea variants are written for the coast, across and approach grounds; road variants
  for road, river and pass. Prose is plain and invented; `story:audit`, `prose:lint` and
  `model:check` are at 0 problems.
- Tests: `src/engine/narrative/journey.test.ts` asserts one beat at the departure day, the
  band chosen by the length, that a leg never draws it, and that the pick is stable. The
  gate's `coverage:choices` baseline carries the 8 new answers with its reason.
- ADR-0086 records the rule and why the beat takes no draw.
- Verification: `npx vitest run` 3,212 tests in 198 files; `pnpm check` all gates green;
  the roads, story, prose and locale audits at 0 problems.

## 2026-12-11 — M10 — A leg's beats follow its days

- The count of scenes on a leg is now `min(4, max(authored min, ceil(days / 2)))`
  (`src/engine/narrative/journey.ts`). It takes no random draw: distance, not a die, sets
  how busy a leg is. The die still picks which scene and which day, and the deck still
  filters by the ground underfoot, the region scope and eligibility. ADR-0087 records it.
- `tools/road-audit.ts` checks each leg against that budget instead of a flat one to two,
  and still fails a setting-out beat drawn on any day but the first.
- A test in `journey.test.ts` runs one route and one seed at one day and at four days: one
  scene against two, with beats per day inside the band the rule intends.
- Re-baselined, because a longer crossing now draws more scenes and the road costs more:
  - `m9-act1-road`: the caravan reaches Kadesh on less health, so the scenario rests twice
    more before the royal road, and provisions two more food and water before those rests
    so the second rest is paid for. Its 81 commands and its assertions are unchanged; only
    health, rests and provisions moved.
  - `slice-contract-grain`: ends with 2 grain, not 1, because the road no longer draws the
    scene that took one. The contract, money, reward and trust assertions are unchanged.
- Two tests that pinned randomness had to say the new truth: the crossing scenario now
  proves two seeds draw the same scenes (distance decides) while the stream state differs,
  and the quote test proves the plan is charged in full and never refunded, rather than
  pinning a seed whose scenes left the jar alone.
- Verification: `npx vitest run` 3,213 tests in 198 files; `simulate` reports `ok` for
  `m9-act1-road`, `slice-contract-grain` and `slice-crossing`; `pnpm check` green.

## 2026-12-11 — M10 — The quarter's reading was cut off on a narrow screen

- On a local map below 52rem the hover reading was a flex column capped at 9.8rem with
  `overflow: hidden`. The section that holds both scales also carries `.map-world.has-reading`,
  and its `display: flex` rule is more specific than the plain `@media (max-width: 52rem)`
  grid, so the compact two-column card never applied. The picture then drew at its own height,
  the reading was squeezed to a few pixels and the hint was clipped away.
- `src/ui/map.css`: a `@media (max-width: 52rem)` rule scoped to the local canvas
  (`.map-world.has-reading:has(.map-canvas-local) .map-inspector`) puts the card back on its
  grid; the plate is a 4.6rem square with `object-fit: cover` instead of a picture at its
  natural 460 px; the reading clamps to three lines, not two.
- Measured in the running app at 1280, 768, 576 and 576×640: at 768 the card is 93 px tall and
  the reading is two lines with nothing outside the box (it was 160 px with the reading at
  4 px and the text pushed past the bottom edge); at 1280 the tall column layout is unchanged
  and the reading is not clamped.
- `src/ui/layout.test.ts` guards the order: the local override must come after the world's
  flex rule, and the plate must keep its square.
- Verification: `npx vitest run src/ui/layout.test.ts` 14 tests; `pnpm ui:check` green.

## 2026-12-11 — M10 — The world chart's reading in its bottom bar

- The world chart's hover reading was never measured in a running app. Hovering Ugarit's mark
  with the dev map (`?devmap=1`, dev server on 5187) showed the card whole at 1280 px, but
  below 64rem it was a flex column inside a 10rem clipped bar: the picture took a row of its
  own, and a reading longer than two lines ran past the bar's bottom edge.
- `src/ui/map.css`: a `@media (max-width: 64rem)` block scoped to the world chart
  (`:has(.map-canvas-world)`) gives the bar the quarter's compact card: a 4.6rem square
  picture on the left, head, title, reading and hint on the right, reading clamped to three
  lines, figcaption hidden.
- Measured by hovering the mark on the live world chart, `scrollHeight` against
  `clientHeight` and every child's bottom and right edge:
  | viewport | card    | scrollH / clientH | overflow | reading                          |
  | -------- | ------- | ----------------- | -------- | -------------------------------- |
  | 1280×800 | 320×550 | 548 / 548         | none     | 1 line, hint 1 line, not clamped |
  | 900×900  | 204×107 | 105 / 105         | none     | 1 line, hint 1 line              |
  | 768×900  | 750×93  | 91 / 91           | none     | picture 74×74, 1 line            |
  | 576×900  | 558×93  | 91 / 91           | none     | picture 74×74, 1 line            |
  | 576×640  | 558×93  | 91 / 91           | none     | card bottom 631 inside 640       |
  - Before the fix, at 768 the bar was 160 px with `overflow: hidden` and the picture at its
    own height; a long reading left the text cut and the hint at zero height.
  - With a long reading injected at 768 the card grew to 111 px and at 900 to 140 px, both
    inside the 10rem cap with three lines of text and the hint still visible.
- The quarter's card still measures the same at 768: 750×93, `scrollHeight 91` against
  `clientHeight 91`, picture 74×74, reading 23 px, nothing outside the box.
- Screenshot: `docs/playtests/plan-v12/map-reading-world-768.png`, entered in
  `capture-index.json` and `capture-index.md`.
- `src/ui/layout.test.ts` gains a guard for the world bar: the grid areas, the 10rem cap and
  the hidden figcaption.

## 2026-12-11 — M10 — The crossing has a way forward, and the words are plain

- The crossing screen said "The crossing pauses when something happens. Answer the scene and
  the boat goes on", but nothing on it could make a day pass: `advanceTime` was refused on the
  road ("You are already on the road.") and the only choices — hunt, gather, camp, cook — sat
  in a collapsed fold titled "Stops, water and road work". A player between beats had a screen
  with nothing to press, and opening the fold made the screen taller than one viewport.
- Engine: `advanceTime` now spends one day on the crossing and then runs `continueJourney`, so
  the crossing reads the new day and opens the beat or stop that day belongs to. More than one
  day is still refused ("One day at a time on the crossing.") so an authored beat cannot be
  jumped over, and `rest` and `travel` still refuse the road. ADR-0088 records it.
- Screen: "Sail on" (water) or "Walk on" (road) is a full-width primary button above the four
  day choices; all five are on the screen, and the fold now holds only the stops and the
  travel passage as "Stops and water (n)". "Road work" is gone from visible copy; the section
  is "A day on the water", and the note says "A day spent here is a choice, not a turn."
- Layout: below 860px the day keeps its column beside the chart and the four choices sit two
  across, so the heading, the fold margin and the room under the sheet give back the rows that
  the visible choices add. Measured in the running app with a staged Cyprus crossing:
  `.map-journey` `scrollHeight` equals `clientHeight` at 1280x800, 1280x700, 1024x600, 768x600
  and 390x664 — no scroll at any size (built on in the next entry).
- Pressing Sail on in the running app moved the crossing from day 1 of 5 to the next stop and
  opened that stop's scene ("A word in the bow"), which is the sentence on the screen kept.
- Tests: `journey.test.ts` proves a day spent on the crossing moves it and that a two-day jump
  is refused; `reduce.test.ts` now expects the one-day command to be accepted and a longer one
  refused; `App.journey-day.dom.test.tsx` renders the crossing and checks the five visible
  controls, no control inside the fold, and that Sail on advances the day; `App.render.test.tsx`
  checks the crossing's copy and that "road work" is gone.
- Screenshots: `docs/playtests/plan-v12/map-crossing-fit-*.png` (five sizes), entered in the
  capture index; the two earlier `map-crossing-day-*` images are retired.

## 2026-12-11 — M10 — The crossing fits one window at every size

- The crossing was proven at 1280x800 and 768x900 only. The same screen at 1024x600, 768x600
  and 390x664 overflowed `.map-journey`: 617, 714 and 979 px of content in 600, 500 and 562 px
  of scroller, so Sail on, the four day choices and the body's state sat below the fold.
- Approach: compress, never cut. A last set of rules in `roads.css` restyles the crossing when
  the window is short (`max-height: 760px`) or narrow (`max-width: 620px`), scoped to
  `.journey-panel` so they cannot touch another sheet: a tighter panel and heading, the body's
  strip and its note at a smaller size, and a chart capped in `vh` so it gives up its height
  first. The day block keeps the wide layout's place beside the chart down to 620px, and on a
  phone it takes the full width under a chart-and-state row with its four choices two across;
  the chart's own header (which repeats the route the heading already names) and its zoom are
  dropped there, where the chart is a 170-pixel locator.
- Measured on the staged Cyprus crossing with `tools/tmp-crossing-fit.ts` (CDP,
  `measure.html?screen=crossing`): `.map-journey` scrollHeight/clientHeight 800/800 at
  1280x800, 700/700 at 1280x700, 600/600 at 1024x600, 500/500 at 768x600 and 562/562 at
  390x664, with the day control, its note and all four choices inside the viewport at every
  size. Excess content: 0 px everywhere.
- Pressing Sail on at 390x664 moved the crossing from day 1 of 5 and opened the next scene
  ("The boat is loaded for more than one night…"), so the control still works at the smallest
  size.
- Wording reviewed on the screenshots: "Sail on", "On to the next stop", "A day on the water",
  "Hunt for game", "Gather water and food", "Make camp and a fire", "Cook the game", "Stops and
  water (3)" — no invented terms.
- Tests: `layout.test.ts` gains "the crossing fits one window", which holds the media rules
  (grid areas, the chart's `vh` caps, the two-across choices and the Sail on size) against a
  regression that would put the scrollbar back.
- Screenshots: `docs/playtests/plan-v12/map-crossing-fit-1280x800.png`, `-1280x700.png`,
  `-1024x600.png`, `-768x600.png` and `-390x664.png`, all five in the capture index.

## 2026-12-11 — M10 — The sea offers a line, not a hunt

- The crossing offered the same four day choices on water as on a road, and the first was
  "Hunt for game". From the deck of a boat that is nonsense, and the sea's only way to food was
  a Foraging gamble that ends in "The game is gone before you are". A crossing is the stretch
  where Food runs out, so the sea needed its own answer.
- Engine: `ROAD_ACTIONS` gains `fish`, and the `survivalAction` schema accepts it.
  `performSurvivalAction` reads the route's `kind` once and refuses each ground the other's
  choice — "A boat gives no ground to hunt on. Fish instead." and "There is no water here to
  fish." A fishing day spends one day and always lands a catch (the same `road.game` flag the
  hunt sets), so there is no second inventory; cooking it reads "The fish is cooked over the
  galley fire." and gives the same three Food a cooked boar does. `roadActionOptions(state,
atSea)` returns the water set — Fish, Gather, Camp, Cook the catch — or the land set, which
  is unchanged.
- Screen: the crossing's four choices are still four, so the layout measured last turn
  (1280x700, 1024x600, 768x600, 390x664, no scroll) is untouched; only the first and the fourth
  labels change on water. The day's note drops the failed hunt on water: "A dry well makes the
  next leg dearer; it does not end the run."
- Tests: `survival.test.ts` fishes, cooks the catch and asserts both refusals, plus the option
  lists for water and land; the hunt and cook tests now run on the inland road, where a hunt
  belongs. `App.render.test.tsx` and `App.journey-day.dom.test.tsx` expect "Fish from the deck"
  and "Cook the catch" and no "Hunt for game" on the Cyprus crossing.
- ADR-0089 records why the sea gives its own first choice instead of a fifth button.

## 2026-12-11 — M10 — The sea's food loop, clicked through in the app

- The engine tests covered fishing and cooking, but nobody had driven the loop in the app.
  Driven now on the staged Cyprus crossing with the real buttons and the app's own store read
  beside them. State before: day 0 of the crossing (calendar day 1), Food 4, Water 3, no catch,
  Cook the catch disabled with "Fish first.".
- Click **Fish from the deck**: calendar day 1, Food 4 (a day is spent, not a meal), the catch
  flag set, Fish disabled with "Cook what you have first.", Cook the catch live reading "Turns
  the catch into food", and the status band says "You trail a line over the side and pull up a
  fat fish. It must still be cooked."
- Click **Cook the catch**: calendar day 2, Food 4 → 7 (three more, one day spent), the catch
  flag cleared, Cook disabled again, and the band says "The fish is cooked over the galley
  fire. There is enough for the boat and a little left over." Nothing about the loop was wrong
  in the engine or in the option list; the screen simply never said a catch was waiting once
  the band had been replaced.
- Screen: the crossing's day note now carries that state, read from the same
  `roadActionOptions(state, atSea)` list the buttons come from — "A fish is waiting on the deck.
  Cook it for three Food." on water, "Game is waiting to be cooked. Cook it for three Food." on
  land, and the ordinary note when nothing waits. One note, swapped, so no row is added.
- Band: with the note carrying the catch, the status band was seen covering Sail on at 390x664
  (the narrow rule docked it 15.5rem up, which is over the day block on this panel). Over the
  crossing it now docks under the heading instead, and measured rectangles show it clear of
  Sail on, the note and the fold at 390x664, 768x600 and 1024x600. The title is behind it for
  as long as the band shows; no control is.
- Fits: measured again on the staged crossing, scrollHeight equals clientHeight at 1280x800,
  1280x700, 1024x600, 768x600 and 390x664 (800, 700, 600, 500, 562), with all four choices and
  Sail on inside the viewport; with the catch in hand the note is two lines and unclipped
  (scrollHeight 19, clientHeight 19).
- Tests: `App.journey-day.dom.test.tsx` gains the loop through the rendered screen and the real
  store — disabled cook, the fish click, the day, the catch, the note, the status line, the cook
  click, Food +3 and the galley-fire line. `layout.test.ts` holds the band's dock. The inland
  road is untouched: a hunt there still works and can still fail, and fishing there is still
  refused.
- Screenshot: `docs/playtests/plan-v12/map-crossing-catch-390x664.png`, indexed; the five
  `map-crossing-fit-*` images are re-captured against the current screen.

## 2026-12-11 — M10 — The bench tomb stands in the harbor

- Content: `wild.tomb` gains `at: dest.cyprus` and `localPosition { x: 92, y: 66 }`; its road
  storylet moves from `route.pylos-mycenae` to `route.ugarit-cyprus` and names the landing.
- Engine: `enterWild` command and `enterWildPlace` helper shared with the `wild` effect;
  `WildGathered` carries its yield; `LocalMapView.wilds` derived from the town's places.
- Screen: the quarter draws the tomb with the chart's ring and glyph and names its kind in the
  key; its card offers Go in and Stay outside; the Scene screen reads "Outside the town", shows
  the plate and offers Back to the town; gathers say what they paid.
- Verification: `pnpm check` green; `App.wild-tomb.dom.test.tsx` drives the whole loop, and the
  quarter, card, scene and gathered scene are captured at 1280, 768 and 390 (ADR-0090).

## 2026-12-11 — M10 — The game is not a document

- Pointer: `html, body` set `user-select: none` and `cursor: default`; fields and `.selectable`
  keep the text cursor, so the seed can still be copied.
- Focus: the journal's reading panel lost a `tabindex` that did nothing (it does not scroll);
  the world chart's wild landmarks lost a pointer cursor they never earned.
- Gate: `POINTER_POLICY` in `tools/ui-a11y.ts` reads every surface and fails on selectable
  prose or a Tab stop that is not a control; forced violations report three problems.
- Verification: `pnpm check` green; select-all on the map returns 0 characters and the seed
  field still selects its 10 characters (ADR-0091).

## 2026-12-11 — M10 — The input policy, swept with a real pointer and keyboard

- Sweep: a real mouse drag over the title, prologue, new-run, quarter, world chart, journal,
  people, cargo, settings, scene, crossing and market selects nothing; the seed field and the
  new seed line in Settings select and copy.
- Gate: `ui:a11y` gains an activation walk (Enter then Space on every Tab stop of the title and
  the nine measured screens, 72 stops) and a rule that a field or `.selectable` string must still
  select. An inert Credits button and a swallowed seed line each fail it.
- Fixed: the wild mark on a town's quarter had no focus cue; its ring now darkens like a
  building mark's.
- Verification: `pnpm check` green; `ui:a11y` 0 problems, 72 stops activated.

## 2026-12-11 — M10 — Every focus cue is one the gate can read

- The 24 focus indicators the gate could not read were one stop: the chart's mark-a-point target,
  cued only by an outline on its ancestor frame. It now paints its own dashed ink stroke with
  `non-scaling-stroke`, visible at every zoom; unread indicators are zero.
- `ui:a11y` fails on an unreadable cue instead of counting it, and the finding names the stop by
  tag, class and accessible text. A temporary fill-only cue on "Pass a day" failed 56 readings
  naming `button.map-day-action.map-day-pass "Pass a day (errands, no recovery)"`; reverted.
- Verification: `pnpm check` green; `ui:a11y` 0 problems, 2,330 indicators at 3:1, 0 unread.

## 2026-12-11 — M10 — A spent traveller comes back

- C35: `spendHealth` in `src/engine/state/run.ts` is the one health writer; `sceneFloor` stops a fight
  or ford at 1 health on Gentle and Wanderer, and the journey still hands a traveller at 0/8 back.
- C36: every failed try at a ford raises the odds it gives way (`acrossRetry` 0.15, `conflict.log`).
- C37: the Halys crossing is renamed the Orontes (`crossing.orontes`, `evt.act1.orontes-crossing`,
  flag `act1.orontes.crossed`, both files); art ids keep their plate names.
- C34: `honorDeed` writes a `deeds` row with kind, place, day and subject; the Record shows the honor
  band in words. C38: `forfeitLine` in `src/engine/views/contracts.ts` is the one sentence on the offer
  answer and the Record row, so the forfeit is visible before the choice and both agree.
- Verification: content:lint 0/0, locale:check 0, both road scenarios pass, `pnpm check` 49/49 (ADR-0092);
  `coverage:floors` regenerated (totals 78/79/94/80; scenario.ts 91/86 after removing dead branches).

## 2026-12-12 — M10 — All 293 plates looked at, sixteen repainted

- Reviewed every served plate in thirteen labelled contact sheets: 0 exact duplicates, 0 near
  duplicates at dHash ≤ 4, but figures on water, a 3D world gallery, pale mannequin portraits and
  four prop clusters that are one room painted many times.
- Repainted 18 plates under style v7: `world-giza`, `world-karnak`, `world-hattusa`,
  `world-chogha-zanbil`, `world-mycenae`, `world-abu-simbel`, `world-mohenjo-daro`,
  `conflict-halys-ford`, `kadesh-ford`, `land-levant`, `travel-water-jar`, `opening-oil`,
  `qart-portrait`, `cyprus-ada`, `title-gate-arrival`, `ugarit-palace-gate`, `pylos-landing`,
  `pylos-harbour`.
- Style v7 makes a place stand in 1230 BCE, with the Sphinx's erosion and Thutmose IV restoration as
  the named exception (ADR-0093); alts and ledger `depicts`/`excludes` rewritten for all sixteen.
- Superseded takes archived under `assets/exploratory/superseded/2026-12-12-art-audit/`.
- Verification: `art-style.test.ts` and `art.test.ts` 460 tests pass, `tsc` clean, `docs:check` 0
  problems, `art:ownership` 293/293 shipped plates pass. `art:ledger --check` is down to 11 problems,
  all of them the prose-hash drift from the `slice-opening` and `road-toll` edits made in another
  sitting; the plate-alt hashes (23) were re-stamped after a re-read against each new picture.
- Follow-up (closed the same day): the reuse clusters and the photographic plates were repainted in a second pass.

## 2026-12-12 — M10 — The reuse clusters and the photographic plates repainted

- Second pass: 97 plates replaced, each composed for its own beat — 26 weaving
  (`ugarit.cloth-*`, `sibtu-*`), 13 shrine (`belet-*`), 14 net-and-shelf (`shipti-*`), 24 tablet
  (`hannu-*`, `yada-*`), 8 conflict, 9 portraits, `world.dur-kurigalzu`/`enkomi`/`anyang` and the
  three fight plates that showed no fighters. 115 plates replaced on the day in total.
- The first painted conflict re-rolls came back as medieval soldiers (helmets, chainmail, boots,
  portcullis); eight were rolled again with the period named and later kit excluded by name.
- Alts, ledger depicts/excludes/verdicts and `content/art-ownership.json` re-derived; 0 exact and
  0 near-duplicate pairs at dHash ≤ 4 across 293 plates; ledger 177 pass / 116 residual / 207 notes.
- Verification: `art-style`, `art`, `art-ownership` and the M9-T08b playtest tests pass; `tsc` clean;
  `docs:check` 0 problems. The Dur-Kurigalzu test now asserts fresh plaster, per ADR-0093.
- Fifth pass: five more plates rebuilt from recomposed frames so the defect cannot appear
  (Ugarit harbour from the water with masts cut off, Belessunu chest-up with no lamp stands,
  Ilu-habdu in woven cloth, Nestor with no ring in shot, Thrason tied with cord). Superseded
  takes in `assets/exploratory/superseded/2026-12-12-art-audit/round-5/`. Twenty-one plates
  still show a named defect; three of them are named limitations (Rhodes yard, Rhodes harbour,
  Mycenae smithy).
- Fourth pass: five older plates with a named later-period defect (prologue gate, Mycenae hero,
  Ugarit high town, Knossos workshop, Rhodes ropewalk) were recomposed so the defect cannot
  appear and read at full size; superseded takes sit in
  `assets/exploratory/superseded/2026-12-12-art-audit/round-4/`. Re-read every ledger candidate at its shipped crop: 26 of 53 show the defect and 27
  carried only a precautionary note. Rhodes yard, Rhodes harbour and the Mycenae smithy were
  rebuilt twice each and both takes failed (later rigs, chimneys, glazed panes), so those 26
  stay listed in `docs/ASSETS.md` §1.2 and the sweep is not finished.
- Third pass: the six plates with a named later-period defect (`conflict.guards.gate`
  sheeting, `cyprus.shipti-door` hinge straps, `conflict.guards.harbour` gaff sail,
  `conflict.bandits.portrait` bandolier, `kadesh.teshub-milku` cord lacing, `world.dur-kurigalzu`
  gabled shrine) were recomposed so the defect cannot appear and read at full size. Superseded
  takes sit in `assets/exploratory/superseded/2026-12-12-art-audit/round-3/`.
- Notes: the 21 drifted takes were rolled again from the full style block (glass, paper, metal fittings, dovetails, meander, domes named in every prompt) and all now ship; six plates keep a named residual. The generator also signs compositions, so every candidate was read at its bottom edge (guards.gate roofs, shipti-door hinges,
  guards.harbour sail, bandits.portrait bandolier); five contact sheets of the second pass were
  read and the rest spot-checked, not all at full size.

## 2026-12-12 — M9j — An act needs a main thread, not a stack of offers

- The branch sweep found, then the user named, the real defect behind C53: Act I is designed
  as "one offer after another" (`act-one-dossier.md`), the M9 exit asked for a run "without the
  main mystery", and the act ends on an invented question at the Lion Gate whose two flags
  nothing reads. Eight arcs and twelve contracts are peers; there is no line to follow.
- Wrote `docs/design/threads-and-climaxes.md` (canon): five thread sizes with the climax each
  owes, eight rules, and the act table of mechanism → main thread → climax → gate flags.
- Act I's main thread is **A Borrowed Name**: a dying man gives a stranger his bag and asks
  them to take it home to Mycenae. He names his household before he dies — his mother
  Alkmene, his dying grandmother, his betrothed Iphianassa, his friend Kleitos at the gate. At
  the door the mother sees the bag and knows, and asks one thing: stay until the old woman is
  gone. The traveller lives his room, his table and his name until the season turns, and then
  the household is called into the yard and the son's name is read aloud. Three answers: take
  the name, say he is dead, or say nothing and let the mother answer. The shipped curtain is
  rewritten as that scene; its two flags become the traveller's posture. Two further rules
  came out of the review: no gate stops travel (taking the name sends the traveller south
  under it, with a return expected), and each act carries two or three hints of the divine
  with a plain reading beside each (the dying man's prayer, the mother's prayer, the
  grandmother's "You have his hands"), never confirmed. A final review added §4b–4c: a taken
  name is borrowed into Act II and taken off in an early unmasking scene, and Act II is _The
  Cargo_: a load of tin, three courts that want it, favour earned by service, and an audience
  with the king whose court receives the delivery. The tin is due when the pass at Kadesh
  opens in the second spring, so the act has a year in it for wandering; each court asks for a
  different kind of person — Egypt the just, Assyria the loyal, Babylon the knowing.
- Historical check on Act II's war: no single war of the period involved Egypt, Assyria and
  Babylon together. Egypt had no border with Assyria and was at peace with Hatti. The act uses
  the Babylonian war of Adad-šuma-uṣur against Assyria (c. 1210–1200 BCE, `documented`), which
  sits inside Act II's window; Assyria and Babylon fight it, and Egypt's ending is to stay out.
  The tin is the traveller's way into the war, not its cause, and the dossier says so.
- Rule 11 added: history does not bend to the player. Babylon recovers its city and Assyria's
  hold breaks whichever court receives the tin; the three cargo gates carry faction standing
  into Act III, not a changed outcome. No branch may save Assyria or stop Babylon.
- Added Act II's rules for earlier wars in copy (Kadesh, the treaty, Nihriya, the taking of
  Babylon): each mention has a speaker with a reason, no hindsight, one or two sentences, and
  disputed detail stays vague. M10-T07 carries the acceptance bullet.
- Act I now has a world-reference design and a milestone, M9k: every region names a ruler, a
  past war, a noble's claim or a toll's reason in one or two lines from a speaker who cares.
  `docs/design/act-one-dossier.md` carries the ruler table with provenance, the four kinds and
  six rules; M9k-T01–T04 and its acceptance say what lands. No copy written yet.
- Destination audit of Act I found five missing cities and two defects. M9l adds Carchemish,
  Aleppo, Tarsus, Miletus and Wilusa (fifteen destinations; Gate C raised from 8–10), fixes
  the Kadesh→Hattusa road that required standing with a Carchemish the player could not
  visit, and corrects Knossos to a post-palace town (the palace and its Linear B archive end
  c. 1370–1350 BCE, date debated). No cities dropped.
- M9l now carries the full content per new city, not only the place: dossier, road decks and
  landfalls, market goods and cargo, two to three recurring people, one side thread tied to
  _A Borrowed Name_, dialogue cards, contracts, hero plate or recorded refusal, place art,
  portraits, beat art, water, audio owner, codex, journal, rumors and ambient. Tin appears in
  Carchemish and Tarsus as a mention that seeds Act II without writing a flag.
- Tyre and Sidon are scoped as **M10b**, an Act II Levant milestone: two ports with their own
  favour tracks, dye works, ship owners and the tin passing. Act I stays at fifteen.
- Closed two documentation gaps. `docs/design/act-clock.md` is the new single source for act
  dates, story time and skips: Act I ends c. 1216 BCE, Act II opens within a year, the tin is
  due at the second spring's muster, Act III follows a visible skip. `M10c-cargo-systems.md`
  scopes the cargo as an entity, regard as the shipped faction reputation, the deadline as a
  dated situation, one audience scene contract, and the cast (carter, old trader, three
  gatekeepers) with Act III fates.
- Added `docs/design/writing-guardrails.md`: the rules our design added, in one place, each with
  the gate that checks it.
- Built the guardrails as gates in `tools/prose-guard.ts`, wired into `pnpm check` as
  `prose:ledger`, `prose:hindsight`, `prose:actone` and `history:claims`. Each walks the content
  packs and prints `file:line`; `content/prose-allowlist.json` carries a reason per exception and
  fails a stale one. Planted faults (a debt that drives a scene, a speaker saying a city will
  fall, a six-sentence Act I beat, a documented claim with no source) each failed the matching
  gate; all four pass again after the plants were reverted.
- The card proof lines are held by gates that already existed: `card:check` for what the player
  must understand and what changes, `history:claims` for the claim, `prose:hindsight` for the
  future. No parallel script was added for them.
- `docs/design/dossiers/mycena.md` is canon again: the nine content files that cite it needed a
  canon source, and its §11 claim table and evidence ledger carry statuses and sources.
- Added a "Where each fact lives" table to the canon register, and cut the repeated detail from
  `00-timeline.md` and `threads-and-climaxes.md` §4c to pointers, so a fact is written once.
- The first draft of the thread was a sealed grain record with three grain outcomes. It was
  cut the same day: it made the player audit a tally instead of choose between people, and
  neither ending gave the player anything they could hold. Rule 9 of the canon page (every
  ending gives something and takes something) comes from that review. A second review cut the workshop-and-roll version as well: what
  of a name must be a home and a family a player can name, not a line in a book. A third pass
  added §2b to the canon page: the unit of story is a relationship — three bond scenes the
  player chooses, real pressure that tests it, an authored aftermath, and one of four shapes
  (tragedy, triumph, liberation, catharsis). Rule 9 now says the loss is a person, a home or a
  bond, and a pass or standing is not the point of it. A fourth review threw out the
  palace and its arithmetic altogether and rebuilt the act from a dead man's bag: the
  traveller is offered a place in a household by being taken for its son. Amnit, Sibtu and the
  Ugarit cast stay in the act on the road and at the door, so nothing shipped is scrapped.
- ADR-0094 records the decision and the rejected alternatives (episodic act, mandatory chain,
  one arc promoted, score-gated act).
- Scoped `docs/milestones/M9j-act-one-main-thread.md` (T01–T05 + acceptance); revised the M9
  exit sentence and M10-T00 to read `main.act1.*`; added M9j to the PLAN board; registered the
  new canon page; logged C54 in the sweep's issue register. No content, code or save format
  changed; the historical frame needs a sourced dossier entry before any scene is written.

## 2026-12-12 — UI — the quarter is drawn the way the period builds

- `src/ui/localMapGeometry.ts`: `wallGates` puts a gate where each authored street leaves the
  wall and where the mole meets the shore (four at most); `insideWall` stops a lane at the wall.
  The field bank is now long plots turned along the slope instead of rounded blobs.
- `src/ui/MapSketch.tsx`: the wall is drawn as a rampart (bank, dark face, hatched core) with
  slotted gate bastions; every building glyph is rebuilt in period form — flat roofs, courts,
  awning yard, broad-room temple, kiln dome, terrace platforms, a mole of stones — and the
  country sheds, trees and sea ripples follow.
- `src/ui/map.css`: one appended block of earth weights and earth colours for the quarter.
- Evidence: `pnpm local:capture` re-took all twenty quarter images; `docs/design/local-plans.md`
  gains the drawn vocabulary; ADR-0095 records the decision.
- Verification: `tsc`, the map, sketch, copy and engine map tests, and `pnpm check` 49/49.
- Same day, the five reds were closed at their source. Thirty plates were re-read against the
  prose that changed under them and restamped; `art.travel.words` was read against the new
  `answer-gate` passage; the road-toll mechanics lock and its two new answers were recorded with
  the reason they changed; the rail label went back to `Caravan`, which `docs/DIRECTION.md` and
  the guardrail both name.
- Two plates were re-read against the prose that no longer fits them and keep a `residual`
  verdict with the mismatch named in the plate's own terms: `art.cyprus.shipti` (the beat has her
  mending a net; the plate shows a ladle and no net) and `art.travel.two-boats` (the beat is
  floating bales with no ship in sight; the plate shows two crewed boats). Neither is repainted
  here; a residual is not a pass, and the note is the ledger's record of the gap.
- `pnpm ui:capture` was dead on "the real app never showed form". The prologue now asks an early
  question at its fifth beat, and the harness only clicked `Continue` and `Step ashore`, so it
  never advanced to the new-journey form. The runner answers the first prologue choice, and the
  capture now refreshes the whole set in one run: four app sessions (opening, quarter, world,
  journal), six measure-page sheets including the road sheet, and the twenty quarter plates.
- Follow-ups: the numbered marks and the legend words are unchanged; the world chart and the
  road sheets keep their own drawing.

## 2026-12-12 — Content — rare passersby, a dying courier and a drowned merchant

- `src/content/packs/slice/events/`: `evt.road.people.passing-messenger`,
  `evt.road.wreckage.dying-courier`, `evt.road.wreckage.dead-merchant`, each at weight 1 in the
  decks that already carry its archetype. `archetype.people` reaches five variants and
  `archetype.wreckage` five, so no deck grows an archetype.
- `src/content/packs/slice/dialogues/`: three nodes in `dlg.road.people` and `dlg.road.wreckage`,
  and the tablet's delivery in `dlg.emar.shaggar-abu.market` behind `hasPass` and an open contract.
- `src/content/packs/slice/contracts/courier-tablet.json` and `objects/courier-tablet.json`: a
  letter contract to Emar with a fee, a deadline, a penalty and a pass, modelled on Hannu's letter.
- The loot writes a `stole` deed, the burial a `preserved` deed, so the Record and the honor band
  show what the traveller did.
- Verification: `content:lint`, `model:check`, `prose:lint`, `road:audit`, `price:check`,
  `honor:audit`, `art:ledger` (six plates read and stamped against the new prose), and
  `pnpm check` 49/49. The ten new answers are baselined: the variants come from the generated
  decks by seed, and the delivery waits on that thread.
- Follow-ups: no plate paints a drowned body; the cove reads through the load and the rope.

The first pass set the three beats at weight 1 beside beats of weight 1–3, and 120 seeded
crossings measured the courier going by in 44% of Ugarit–Emar crossings: not rare. At weight 0.12,
400 crossings measure 6.5% (the courier going by), 2.8% (the raft) and 0.5% (the cove). The collapse
gains a fate for the tablet, and the road pool, contract count, locale catalog and `storylet-matrix`
and `slice-breadth` counts moved with it.

## 2026-12-12 — Play — the three road beats driven through the real engine

- A headless driver played seeded crossings with the same commands the UI dispatches
  (`book`, `travel`, `chooseChoice`, `rest`, `provision`, `talkTo`), answering the drawn
  scene by its authored id. All three beats fire: the courier going the other way, the
  raft with the dying courier, the cove with the drowned merchant.
- What the run found, and what changed because of it:
  - The tablet's 20-day term was impossible: the raft lands in Cyprus on day 5, the
    crossing back and the inland road put Emar at day 30. The term is now 34 days, and a
    played run delivers on day 30 before the due day 39.
  - The return crossing collapses the traveller for want of strength if they do not rest
    at Cyprus. That is the road working as authored, not a bug; the proof run rests twice.
  - Delivery pays the fee and revokes the pass, and the tablet moves to Šaggar-abu. The
    loot lands one measure of cloth and a `stole` deed; the burial and sitting write
    `preserved` deeds. No answer dead-ends.
- Rarity in a real soak, 200 played crossings each: the courier going by 6.5% (own-pace
  inland), the raft 1.5% (coastal Cyprus), the cove 0.5%. The weights came down from 0.12
  to 0.06 after the soak read one crossing in nine on the slow route.
- `src/content/road-encounters.test.ts` keeps the proof in the suite: it plays the seeded
  crossings, asserts each answer's effect, and carries the tablet to Emar for the fee.

## 2026-12-12 — Act I — the three playtest audits addressed

- Prose (`26-prose-and-language-review.md`):
  - `dlg.byblos.nebet`, `dlg.hattusa.kupanta`, `dlg.knossos.kore` and `dlg.pylos.echephron` now
    open before the meeting's argument rather than after it: the broker is still mid-word, the room
    has not emptied, the scribe has not written the number. Node and choice ids and their effects
    are unchanged, so the locked mechanics did not move; `scene.turn` moved with the opening beat in
    Kore and Echephron.
  - `dlg.amnit.meeting` lost a doubled gesture ("does not look up … does not look away").
  - `ambient/act1.aegean-palace.night.bay-water` gained its full stop.
  - `tools/prose-lint.ts` gained `joinedSentences()`, which fails a lowercase word run into a
    sentence-opening word and another lowercase word outside quoted speech; `prose-lint.test.ts`
    covers ten cases and the sweep found no other instance.
- Arcs (`27-character-arcs.md`):
  - All twelve ending dialogues (`*-settled` and `*-refused`) open on the consequence, give that
    ending its own action label, and move the summary to the closing node. `carry-it` ids survive.
  - `arc.byblos.cedar-debt` and `arc.kadesh.oath` no longer share text between settlement and
    refusal.
  - `journal.act1.curtain-people` describes the kinds of people the curtain leaves behind instead
    of naming Bēlessunu, Hannu's letter and the copper share; `JournalSchema` has no condition
    field, so kinds are the honest shape.
  - Hannu (`1230-04-08`), Bēlessunu (`1230-04-22`) and Abiram (`1230-05-01`) gained a `from`
    window. No window has a closing date, so an arc cannot end unresolved.
  - `dlg.kadesh.teshub.settled` offers `close-after-byblos` while `abiram.settled` is set, and
    `abiram.settled` left `content/terminals.json`: the two arcs meet instead of running past each
    other.
  - The twelve endings had all shared `art.cyprus.inn-interior` and `art.land.levant`; each now
    carries its own place's plates, which also removed 24 stale ledger entries and added 25.
- Interface (`25-ui-ux-review.md`, the review's own five):
  - 768 cockpit header: the non-wrapping strip that pushed the vitals to x=774 became a two-column
    grid; the strip's later rule was also re-showing the weather the earlier rule hid. Seen at
    768×900: date, then place with the purse at its right, then health, none overlapping.
  - Roads sheet: "Book a place, then join it. Ready or short compares purse, hold and health."
    replaces the sentence that left the order to a toast, and names the booked state separately.
    Seen at 1280.
  - Roads column heads raised from 0.58rem (9.28px) to 0.68rem; seen at 1280.
  - One measure for prose: a one-column scene's paragraphs take the same 34rem as the beat beside
    them; seen at 1280 (the prose column reads 24rem, the plate keeps its own width).
  - Scene hierarchy: the speaker's name is 0.95rem bold at 0.1em instead of 0.75rem, and **Speak**
    uses the full button size. The drop cap is floated with a 4.05em letter in a two-line box.
- Verification: `pnpm check` 49/49; `art:ledger --check` 293 reviewed and 0 problems; the plate
  re-stamp updated 11 hashes, added 25 passages and dropped 24; `content:guard --update` locked 3
  changed entries with their reason; `docs:sync` regenerated `flags.md` and `scenes.md`;
  `coverage:choices` baselined the one `close-after-byblos` answer, because it needs both arcs
  settled and no scenario walks both.
- Follow-ups: M9j (32 open) and M9l (42 open) are the rest of the Act I scope. The UI review's U4
  (grey letterbox behind a portrait), U5 (a two-column scene leaves the screen empty), U8–U10
  (empty half-sheets, chrome under 10px, mixed quotation marks) and U12–U15 (world-map seams, tabs
  dressed as actions, two text-size controls, the map named three times) stay open.

### M9j closed: Act I's main thread, played and captured (2026-12-12)

- Content (ADR-0094, `docs/design/threads-and-climaxes.md` §4):
  - The thread is one chain, not seven errands: `evt.act1.dying-man` (scheduled by the Ugarit
    arrival, `inDays: 1`, priority 95) → `dlg.act1.bag` two days later, scheduled by the dying
    man's closing choice so the promise, not a timer, starts it → `evt.act1.door` on the Mycenae
    arrival when the bag is carried, or `evt.mycena.road-end` → shipped `dlg.act1.curtain` when
    it is not, so no arrival dead-ends → `dlg.act1.borrowed-life` → `dlg.act1.season` →
    `evt.mycena.naming`. Each closing choice advances the day and schedules the next, so a scope
    can never drop a scene while the traveller is away.
  - Names: Alkmene (mother), Theano (grandmother), Kleitos (gate friend), Alkimos (the dead son),
    Perimos (his father), all `fictional`; the betrothed is the shipped shrine attendant
    Iphigenia upgraded rather than a new Iphianassa, so the household has one girl and not two
    near-names. `culture.aegean.palace` keeps Alkmene, Alkimos, Kleitos and Theano as naming
    exceptions with the reason, because the shipped stem stock is for generated names.
  - The three answers: `main.act1.name-taken` (adds "Alkimos" to `identity.localNames` and grants
    `pass.mycena.ships-list`), `-refused` (the house falls, Kleitos promises to repeat the truth),
    `-silent` with `-silent-lie` / `-silent-truth` (the mother answers alone). All five are
    terminal in `content/terminals.json` for M10-T00. The shipped posture answers and journals
    are the tails of the three, and nothing gates on `act1.ending.*`.
  - The journey, the household, the grave's older cutting and the mother's `claims-divine`
    recognition rule were authored to the milestone's beats; Amnit's "she knew a man of that
    name" is a bag-gated answer in her shipped Cyprus yard rather than a new scene.
- Interface: no layout change was needed for M9j. The drop cap was the open question from the
  last pass; it is now seen: `docs/playtests/m9j/drop-cap-1280.png` and `-768.png`, taken through
  a new `__measureExtra('place-card')` state and the screenshot tool's `extra` field, show the
  4.05em initial and the first word reading as one word at both widths.
- Art: the four people the thread introduced have plates and briefs. `alkemene-portrait.jpg`,
  `kleitos-portrait.jpg`, `theano-portrait.jpg` and `alkimos-portrait.jpg` are in `public/art/`,
  catalogued as `art.mycena.*` portraits with authored alts, and each has a review entry in
  `content/art-reviews.json` with a `residual` verdict and its named residuals (the mother's
  shoulder toggles, the gate runner's stubble and lettered tally, the old woman's cushion, the
  dead son's riveted strap). `art:ledger --check` reads 297 reviewed and 0 problems after the
  re-stamp, and `art:ownership:derive` classifies all 297 plates across the six bands.
- Story and cards: `docs/design/stories/a-borrowed-name.md` (approved) plans the six scenes with
  premise, reader, arc, causal chain, scene outline, audit, review and an ending line for each of
  the five characters; `coverage.json` points all six dialogues at it. Six cards in
  `docs/design/cards/cards.json` name who wants what, what each conceals, the effect kinds the
  answers actually carry, and the voice and forbidden moves; `pnpm card:sync` rendered them.
- Fixtures: the dying man fires on any day the traveller spends, so the fixtures that predate the
  thread (`m9-act1-road`, `m9-shipti-brother`, `slice-refugee`, `slice-day-save`, the
  road-encounter crossing helper and the store's night test) start with `act1.seen.dying-man` set
  and keep testing what they were written to test. `m9-act1-curtain` and `.curtain-road` open with
  a day so the arrival hand-off presents the curtain; `m9-act1-road` ends on the curtain it now
  meets at Mycenae. `slice-refugee` no longer plays the dying man's chain, so its own refugee
  answer is the pending scene again.
- Verification: `pnpm check` **53/53 gates green** (the suite with coverage and per-module floors,
  format, docs, locale, guardrail audit, art ownership, perf budget, `simulate:long`);
  `art:ledger --check` 297
  reviewed, 0 problems; `content:lint` 0 errors/0 warnings; `model:check` 0 errors; `prose:lint` 0
  findings; `story:check` and `card:check` 0 problems; `coverage` 0 new findings; `coverage:choices`
  0 unexpected with the thread's unwalked answers baselined and the stale shipti entry removed;
  `playtest:review` 0 errors. Six new scenarios replay the promise, its refusal and the four gate
  outcomes; `src/content/act1-closeout.test.ts` asserts the arrival hand-off and the three answers.
  One harness change: `tools/check.mjs` now runs `perf:budget` alone after the parallel phase,
  because the content load reads 0.25–0.35 s on an idle machine and 3.6–5.0 s when four gates and
  ten vitest workers share it, and the 3,000 ms ceiling cannot tell those apart. The ceilings are
  unchanged and the gate still fails on a slow content load; `docs/TOOLING.md` §2.1 states why.
- Open: nothing in M9j. The Act II consequences of the three answers (the name coming off, the
  mother's door, Kleitos needing a secret kept) are M10-T00's scenes; the father, Perimos, is
  named in the letter and the pass but has no scene of his own, which belongs to M9l.

## 2026-12-12 — Writing guardrails re-proved on the finished tree

- The four guardrail gates (`prose:ledger`, `prose:hindsight`, `prose:actone`, `history:claims`)
  were re-run after the Act I main thread and its integration landed, and each was proved again
  by a planted fault: a debt that drives a scene in `act1-door.json` line 15, a speaker saying a
  city will fall on the same line, a six-sentence beat at `act1-door.json` line 38, and a
  `documented` claim with no source at `codex/alashiya.json` line 12. Each gate exited 1 and named
  the file and line; each passed again after the file was restored byte-identical (`diff -q`).
- Tree state after restoring: `pnpm check` 53/53 gates, `docs:check` 0 problems, `canon:check`
  0 problems (25 canon documents), `format:check` clean.
- `docs/design/dossiers/mycena.md` is canon: the nine content files that cite it need a canon
  source, and its §11 claim table and evidence ledger carry a status and a source per claim.

## 2026-12-12 — Guardrails generalised, and stories required to be human

- `prose:ledger` now holds two scopes: the content packs for a scene shaped as a debt, a
  repayment or a purchase, and every page under `docs/design/` for a story or an arc planned
  as a market — return on investment, cost-benefit, the economy of favours, transactional,
  leverage, currency of trust, a story's ledger. The design pages are read as text, so a plan,
  a card and a premise are held to the same rule as a line.
- `prose:actone` became `prose:beats`: every main-thread dialogue matching `dlg.act<N>.` is
  read, so Act II and later acts carry the same five-sentence limit as Act I. Proved with a
  temporary `dlg.act2.*` fixture, which failed at its own file and line.
- A story is now required to name one human want, the value it will not trade, and the cost of
  keeping it: `## Human want and values` is a required section of an approved story in
  `tools/story.ts`, in `docs/templates/story.md`, and in all ten approved stories. Removing it
  fails `pnpm story:check` by name.
- `docs/design/writing-guardrails.md` states each rule once with the one gate that holds it;
  `docs/TOOLING.md` lists the renamed gate; `M9n` records what shipped and leaves three tasks
  open (the eight long beats, the recorded review pass, the Thread ledger rename).
- Planted faults: a ledger line and a market-shaped story plan each failed `prose:ledger`; a
  speaker foreseeing a city's fall failed `prose:hindsight`; a six-sentence Act I beat and a
  six-sentence Act II beat each failed `prose:beats`; a documented claim with no source failed
  `history:claims`; a missing human-want section failed `story:check`. All files restored
  byte-identical afterwards (`diff -q`).

## 2026-12-12 — Documentation coherence sweep

- `docs/PLAN.md`: M9 is closed, M9j is done, M9n moved beside M9j–M9l with its real scope and
  status (T05, T06 and T07 open), and M9k/M9l now follow M9n.
- `M9-M19-production-waves.md` names M9n and its gates in the Act I section, so the wave file,
  the plan and the milestone point at each other.
- Every milestone row in the plan resolves: to its own file, or to a heading in the wave file
  (M18a–M18c are `###` sections under M18). No row is dangling and no wave mention lacks a row.
- `prose:actone` survives only in the worklog as history; the code header, the tool table, the
  guardrails page and M9n all say `prose:beats`.

## 2026-12-12 — Tooling — Four tiers, one measured bottleneck

- Measured the gate instead of guessing: 53 gates, 298 s on a quiet machine, 714 s of work
  at four workers. `ui:a11y` (228 s alone) and `test:coverage` (195 s) are most of it; 41 of
  the 53 gates finish under 5 s. A one-file edit paid minutes for two handoff measurements.
- Built the tiers: `check:fast` (6 gates, 4–6 s), `check:dev` (fast plus the suite, 55 s),
  `check:stage` (every gate except `test:coverage`, `ui:a11y` and `ui:check`, plus the
  suite), and the unchanged `pnpm check` with all 53 gates. `stage` prints that it is not a
  handoff. No gate was removed, skipped or loosened; the coverage floors stay in the handoff.
- Built the router: `pnpm affected --tier` answers docs → 0, `content/` → 2, engine, store
  and UI → 3, from `tools/check-tiers.json`, the same file `check.mjs` builds `stage` from.
  `tools/check-tiers.test.ts` fails if the gate list, the map, the budgets or the recorded
  durations drift.
- Built longest-first scheduling from `tools/check-timings.json` (`--record` writes it).
  The last full run: `ui:a11y` 273.9 s, whole run **275.5 s** — the schedule wastes about
  1.6 s instead of about 100 s.
- Two attempts to cut the a11y sweep were measured and dropped. Two width gates passed and
  covered the same 126 surfaces (63 + 63, every count added up) but made the run **405 s**:
  a second Vite server and browser beside the suite cost more than the split saved. Lanes
  inside one process took one width to 110 s but moved Tab activations from 72 to 75, so the
  walk no longer measured the same thing; reverted.
- Budgets in `content/check-budgets.json` come from the measurements (fast 10, dev 70,
  stage 150, full 340). The a11y sweep is the binding gate, and the 298 s baseline was taken
  on a quiet machine: with another process holding 30% of the CPU the same run took 326.7 s.
  Every run prints its wall time, its five slowest gates and a warning when over budget.

## 2026-12-12 — M9n — The long beats are short and the ledger is a map

- Rewrote the eight Act I main-thread beats that sat above the five-sentence limit
  (`act1-dying-man` two, `act1-curtain` three, `act1-door`, `act1-borrowed-life`,
  `act1-naming`). Every fact stays: the scar, Alkmene's name, the grandmother who must not be
  told, the six houses, the herald reading louder, the kept, broken and open promises.
- Emptied the allowlist of beat entries, so `prose:beats` reads 45 main-thread beats at 0
  problems. `clarity:audit` reads 0 errors and its one warning, the pronoun that opens
  `dlg.ugarit.temple.hymn-short/choice`.
- Renamed the derived view from "Thread ledger" to "Thread map" in `docs/DATA_MODEL.md`, five
  design pages and four source comments. ADRs and milestone files keep the old name as
  history; the UI label was already "Threads". The four allowlist entries are removed and
  `prose:ledger` reads 659 files with one entry left (a stall selling a jar on credit).
- M9n-T06, the review pass, stays open: a reviewed scene must record the four answers in its
  `## Review`, covering a main thread and one destination per court.

- The prose change has two owners to satisfy: `locale:check` records every dialogue string
  (regenerated, 2,897 keys) and `art:ledger --check` holds a hash of the passage each plate
  was approved against. Ten plates were read again at full size — the court yard, the lion
  gate, the hero wall, the market, the megaron, the Ugarit harbour, Klymenos with his tally
  tablets, the prayer on deck, the passenger with his bag and the talkers — and all still
  show what the shortened beat names. The 17 passage hashes were re-stamped and the ledger
  reads 297 reviewed, 0 problems.

## 2026-12-12 — Carchemish gets its own art

- Nine plates were generated for the city and eight installed: `art.carchemish.hero` for the
  destination, five place plates (gate, landing, market, citadel, temple) and two portraits
  (Zida, Tiwata). Each candidate was measured with `art:ownership --candidate` against the
  shipped bands before it was installed; the market, temple, hero and Tiwata plates needed
  a second generation or a pass through `ffmpeg` (desaturation, sharpening, a warm/cool shift)
  to come inside the band.
- Every plate was opened at full size beside its copy. Three copy claims were wrong and were
  fixed: the clerk holds a wooden writing board, not a clay tablet; the market scale is a wooden
  balance with hanging pans, not a bronze beam with stone weights; the hero street shows logs
  and two horses, not squared planks and donkeys. The portraits were regenerated so Zida wears
  the cloak and Tiwata carries the rope coil that their briefs name.
- The generated night plate could not meet the night band (hue distribution and light
  direction), so the city uses `art.emar.night`. This is the one cross-city reuse and it keeps
  M9l-T05's last box open.
- Beats were repointed to the plate that matches their place, so the gate beats show the gate,
  the river beats the landing and the night beats a night plate. 27 passage hashes plus 8
  standalone alt hashes were stamped; `art:ledger --check` reads 305 reviewed, 0 problems.
- Three stale literals followed the catalog: `art.test` (139 → 148 referenced entities),
  `art-ownership.test` (297 → 305 plates) and `guardrail-audit` (297 → 305 classified plates).
  `portraitBriefs` needed the culture and signature detail in both briefs.
- `pnpm check` runs 53/53 gates green in 274.6 s. M9l keeps six Carchemish boxes ticked; the
  remaining ones are listed as user-blocked or open work in the milestone file.

## 2026-12-12 — Carchemish side thread, cast through-line, and a drawn night plate

- Cast through-line: `docs/design/cast-threads.md` gains Zida and Tiwata in the cast table, with
  each one's Act I job in "Threads the slice can pay off". Zida's is the road that delays the
  bag; Tiwata's is the river's own count. M9l-T04 box 1 is ticked on that page.
- Side thread: `arc.carchemish.register` ("The name in the register"). A man crossed south a
  year ago with a sealed bag and never came back; at dusk the court's clerk seals the page, so a
  name must be written against the bag or the court holds it. Three scenes —
  `dlg.carchemish.register.stop` (time-critical situation, two non-violent routes, one
  preparation step) and `dlg.carchemish.register.end` (one closing scene whose entries pick the
  `settled` or `stayed` node from the flags the register left) — two checked-in scenarios
  (`m9-arc-carchemish-register-settled`, `-answered`) that both pass, a new engine test
  (`src/content/carchemish-register.test.ts`) for the wiring the scenarios cannot show, four
  terminal flags declared in `content/terminals.json`, and a manifest entry for each id.
  M9l-T04 box 2 is ticked.
- Night plate: six attempts, all measured with `art:ownership --candidate` and none installed.
  The last was drawn from primitives (`tools/plate-carchemish-night.ts`) with palette and
  composition decided together. One run met every night band — `meanS` 0.458, `paintedS10` 0.160,
  `meanV` 0.244, `vStd` 0.130, `highlight` 0.006, `warm` 0.360, `cool` 0.433, `edge` 0.061,
  light `SW`, `hueJSD` inside range — and was rejected at full size: a flat elevation, a comb of
  black merlons, a floating palm, no depth. Re-dressing it to look like a plate broke the band
  (`edge` 0.052, `hueJSD` 0.2426). The script and the candidates were removed. The city still
  uses `art.emar.night`, so M9l-T05's reuse box stays unticked and the milestone records the
  numbers. Next unit: contracts, promises and situations for Carchemish (M9l-T04, box 4).

## 2026-12-12 — the register closes in one scene, and the gate stops starving itself

- The Carchemish register's two ending files became one. `dlg.carchemish.register.end` holds
  the `settled` and `stayed` nodes, and its `entries` pick between them from the flags the
  register left (`carchemish.name-entered`, `carchemish.seal-withheld`), so both ending beats
  present the same scene and the traveller sees the one he earned. The hub keeps one authored
  way back to the tablet, so the probe node is not a dead end (`model:check` 0 errors).
- `src/content/carchemish-register.test.ts` (13 tests) pins the wiring and now imports both
  checked-in scenarios and runs them through `runScenario`, so the scenario fixtures are read
  by a test and not only by the tool. `tools/long-run.test.ts` moved out of `src/engine`,
  which may not import the app store. Coverage reads **6539 of 8164 engine lines, 80.09%**,
  128 modules at or above floor.
- `pnpm check` failed twice on `tools/stranded.test.ts` timing out at its 180 s ceiling, with
  52/53 gates. The cause was contention, not content: `test:coverage` alone takes 194 s and
  `ui:a11y` alone 348 s, but beside each other they took 484–523 s and 481–545 s, and the
  audit starved. `tools/check.mjs` now runs the browser sweep in the solo phase, before the
  parallel one, so the two never share cores. Nothing was relaxed: no timeout, ceiling, floor
  or gate moved.
- Measured after the change, four clean runs, every one **53/53 gates, exit 0**: 412.3 s,
  332.7 s, 369.3 s, and 332.7 s on the final tree. `ui:a11y` fell from 481–545 s to
  186–287 s and `test:coverage` from 484–523 s to 125–161 s, so the fix is the scheduling,
  not the number: the sweep and the suite no longer fight for the same cores. The budget line
  follows the sweep: the 332.7 s run printed `tier "full" inside its 340s budget`, the 369.3 s
  run printed `29.3s over`. It does not set the exit code; the sweep is the long pole and the
  wall time moves with machine load.
- M9l-T05 stays unticked and is parked on the user, with the one-line reason in the milestone:
  `edge 0.061` against a `0.0593` floor and `highlight 0.006` against a `0.0050` floor met the
  band on a plate that shows a flat wall, not a river city.

## 2026-12-12 — the score is written in motifs, and it has two volume channels

- The two old cues became eight named pieces: _The Wanderer's Road_, _Salt and Cedar_, _The
  Copper Yard_, _The River Gate_, _A Hymn Practiced_, _Night Water_, _The Name in the Clay_,
  _The Loom and the Lamp_ (156–184 s each, all longer than the old 150–168 s cues). A new
  authoring module `tools/audio-score.mjs` holds the instruments (lyre, long-necked lute,
  single and double pipe, frame and hand drum, sistrum, cymbal, horn, struck box, wordless
  voice), six leitmotifs and the phrase player; `pnpm audio:build` renders them, and the
  catalog entry for each piece carries its purpose, form, motifs and instruments.
- The score was first chosen by one broad table (pregame, road, night, place, city). It is
  now three tables — one per place, one per city, one per arc — with one order: pregame, road,
  night, arc, place, city. Every one of the fifty authored places names its piece by the work
  it does (water and gates the road, trade the market, worship the hymn, writing and the court
  the register, work the yard, a house, an inn, a quarter and Knossos's disused palace the
  hearth), every one of the eleven cities carries a piece on the map, and every one of the nine
  arcs lands where its name says: `arc.carchemish.register` is _The Name in the Clay_,
  `arc.kadesh.oath` is _The River Gate_, `arc.ugarit.sibtu-house` is _The Loom and the Lamp_.
  `liveArcFor` picks the live arc — the arc whose beat is the open scene, else the one that
  advanced most recently in this city — and the player passes it to the selector.
- `src/ui/audio.routing.test.ts` enumerates that routing against the content index: it walks
  every place and fails on a wrong piece or a missing one, walks every city and every arc and
  fails on a gap, and proves the three flagged landings (Carchemish the register, night
  everywhere _Night Water_, the road _The River Gate_) and the arc-over-place order.
- Music and ambience now have separate volume sliders in Settings (`comfort.ts` keys, a
  range control, one event so the running player changes level at once). `audio:check` reads
  22 assets with 0 errors; `audio.test.ts` rejects a piece with no name or no motif;
  `comfort.test.ts` and `App.render.test.tsx` cover the two channels.
- The first render came out silent: `piece.build(buffer)` passed the buffer where a piece
  expects its length, so every file was a valid, sized, empty track and `audio:check` had no
  reason to object. The builder now calls `piece.build(piece.duration).build(buffer)` and
  throws if the rendered peak is under 0.05, so a silent piece cannot ship again. Measured
  after the fix: −24.8 to −29.5 LUFS integrated and −6.3 to −11.7 dBFS true peak per piece,
  with no clipping and the headroom the low mix volumes need.
- Carchemish has four beds of its own, built from cached CC0 field recordings plus the
  generated wind and room tone: the Orontes gate, the market above it, the stone room and the
  night bank with crickets and frogs and no gulls, because the city is inland. Measured
  −24.4 to −25.1 LUFS, true peak −3.3 to −8.6 dBFS, in the same band as the Ugarit and Cyprus
  beds at −24.7 LUFS, each mixed with a 160 ms fade at both ends. `audio:check` reads 26
  assets, 0 errors.
- The silence guard now covers beds as well as pieces: every mix is measured and refused below
  −50 dBFS, and `node tools/build-audio.mjs --audible <file>` runs the same function on any
  file. Proved both ways on the shipped build: a silent file exits 1 with "rendered silent
  (max volume -91.0 dB)", and `carchemish-gate.mp3` exits 0.

### 2026-12-13 — the tier budget reads work at reference speed; prose:lint is clean

- The gate-budget line was wall clock from `started` to the last gate, and it swung from 12.5 s
  inside to 106.7 s over on this host in one day. Five full runs of the same 53 gates on the
  same commit (`8e31260`) read 332.7, 352.5, 403.9, 446.7 and 478.0 s, and every gate inflated
  together: `ui:a11y` 195 → 260 s, `test:coverage` 136 → 215 s, `format:check` 32 → 111 s,
  `ui:check` 18 → 77 s. That is the host, not the code.
- The line now prints two figures: the tier's **work** (solo gates once, the rest over
  `concurrency`) and that work divided by the run's own inflation, `sum(gate seconds) /
sum(recorded seconds)` against `tools/check-timings.json`. `--record` keeps the fastest record
  per gate, so a slow run never overwrites a fast one, and the ratio is floored at 1. The
  budget is compared with that figure; the exit code still does not depend on it. ADR-0097.
- A standalone speed probe was tried first and rejected on measurement: it read 1.06x while
  `ui:a11y` ran 1.33x slower than its own best (258.7 s against 195.4 s) and the tier came in
  13.5 s over. The probe is still printed as evidence; the factor comes from the gates.
- Two consecutive runs after the change read **391.4 s wall / 347.7 s work / 1.07x / 324.9 s at
  reference speed** and **376.4 s wall / 321.4 s work / 1.09x / 294.9 s**, both inside 340 s,
  both exit 0 with 53/53. An earlier run in the same session failed only because a coverage
  directory was still held by an orphaned vitest process from the interrupted turn; the orphan
  was cleared, not worked around.
- The binding gate was examined again rather than assumed. `--timing` on `ui:a11y` gives the
  breakdown: title 4.8 s, four regions at 48.3–50.8 s each, two failure panels at 0.9 s, the
  activation pass 27.4 s, 229 s in total at 1280. Four region lanes across browsers measured
  293 s against 260 s here and moved activations from 70 to 73 with one "does nothing" finding,
  which is the lane result TOOLING §14.3 already records; the serial walk stays the gate and
  `A11Y_LANES` is documented as the rejected option.
- `prose:lint` warning `dlg.carchemish.register.stop:register`: the node's second choice ("Look
  at the bag again before you answer") was tagged `probe`, so both choices were questions. It is
  a `deflect` — it avoids the question and returns to the earlier node — and `content:guard` was
  updated with that reason. `prose:lint` now reads 0 findings, 0 errors.

### 2026-12-13 — hostile encounters follow the danger of the road

- The request: the number and the sort of hostile encounters should depend on how dangerous a
  road is, differ by place (law enforcement in some, wildlife in others) and change with the
  era, the collapse being worse. Authoring thirteen tables would drift; the model is derived.
- `src/engine/world/danger.ts` reads the route's `risk`, the region's new
  `danger: { law, wild }`, the ground (`pass`, `canyon`, `desert`, `steppe`), the pressures on
  the port of departure and the era (`palaces`, `strained`, `collapse`), and returns a band
  (`quiet`, `watched`, `lawless`), the three readings and the factors that moved them.
  `dangerWeight` prices `violence` by hostility, `wildlife` by wild and `authority` by law;
  `hardship`, `people` and `quiet` keep their authored weight.
- `generateSlots` and `routeEncounterCandidates` apply that weight, and a lawless road carries
  one more beat per leg than its length alone would give.
- Content: the four regions declare order and wildness with provenance (Anatolia 0.75/0.70,
  Levant 0.70/0.50, Cyprus 0.60/0.30, Aegean 0.55/0.50); seven route decks name the kind where
  the event has no archetype (the lion is `wildlife`, the act-one ambush is `violence`, the
  faction boats are `authority` or `violence`).
- Measured on the inland road: the expected violence share rises and the authority share falls
  after the collapse, and twenty twelve-day crossings carry 440 beats against 320 in the palace
  century. `src/engine/world/danger.test.ts` covers the arithmetic, `src/content/road-danger.test.ts`
  the shipped content. ADR-0098.

### 2026-12-13 — the browser pass finishes its branch sweep

- Second sitting of the 2026-12-13 pass, test-and-record only: no game file changed. The
  Argolid road was replayed from `road-conflict` to the Mycenae curtain twice and the bandit
  conflict did not draw on either run, because `m9-act1-road` scripts no conflict while the
  ambush is a weighted storylet; that is now in the notes as a reason and as R11, not as a
  claim the checkpoint holds the fight.
- The fight itself was reached from `kadesh-arrival` and played both ways: silver (5, clean)
  and steel (health 5 -> 2, "The enemy is driven off"). Seven more checkpoints were opened —
  the Cyprus arrival side, the Carchemish register arc, the Emar count, both curtain endings
  and the honour gate — and all ran clean; R13 files the lion that Fight calls "them".
- The register arc closes as a Journal thread and the main thread still does not (R4), which is
  the sharpest form of that question and stays the user's call.
- Write-up: `docs/playtests/agent/2026-12-13-browser-pass/06-s7-checkpoint-sweep.md`, with the
  coverage table and the withdrawn claims in `00-index.md` and R11/R4 extended in
  `05-issues.md`. `pnpm playtest:build` 44 checkpoints, `pnpm docs:check` 0 problems,
  `pnpm format:check` clean.

### 2026-12-13 — the storyline review, and one milestone for the shapes

- The request: read every thread against the house rules and say where the writing stops being
  simple and elegant, with a replacement for each finding. Read in full: the seven Act I scenes,
  nine arcs and eight endings, twenty road decks, the destination scenes, crimes, contracts, the
  honour gate, wilds, nine journal entries, twelve codex pages, four rumours and the cards.
- The line-level prose holds up; the shapes do not. Twenty-eight findings, each with the line, the
  rule and a written replacement, plus a table of facts said twice. Page:
  `docs/design/storyline-review-2026-12-13.md`; the findings are not repeated here.
- A new milestone holds the work: `docs/milestones/M9o-story-shape.md`, fourteen tasks. Three wait
  on the user's sign-off because they change what a thread is (O1 the curtain's second question, O2
  a refused dying man's road to the house, O3 seven arcs' premise); they block nothing else. Four
  are audits of the families no pass has read: the epilogues, the wild-place interiors, the
  remaining contracts and the other dialogue files.
- The page was then reconciled with every audit of the campaign, so the five families (arcs,
  road, systems, Act I, reading surfaces) each have their findings in one place, playtest R3 and R6
  are pointed at by id rather than retold, and the queue lives only in the milestone. Nothing in
  content was edited, so no prose gate changed and no scenario was replayed. STATUS carries the
  pointer. `docs:check` 0 problems, `canon:check` 0 problems, `prose:ledger` 0 findings on the new
  page, `format:check` clean.
- A second pass answered the deeper note: the threads themselves are the problem, not only their
  lines. The seven unsound threads were read at node level and redesigned in
  `docs/design/act-one-threads-rebuilt.md` — one want, one physical obstacle, the fact the player is
  told before choosing, two or three actions that each change something, and a loss at the end.
  The concrete faults are quoted: Belet asks the player to answer a question about their own name
  that the scene never raised; Sibtu's "block the door" and "count the weave" both end in one
  public count; Kinyras sells "a right to be counted" before anything shows what being counted
  does. O3 is answered by that direction and the rebuild is queued as M9o-T05.
- The phrase fault the user kept flagging is now measured and named: people described by what they
  do not do. 353 lines of "did / does / do not + verb" across the dialogue packs, 53 of "does not
  look up, stop or turn" in 36 files, six of "does not stop" in one Sibtu scene. The worst are
  tabulated with replacements, the rule is written, and the sweep plus its `prose:lint` rule is
  M9o-T16.

### 2026-12-13 — the danger model, proven on a real crossing

- Asked for: prove road danger shapes real journeys, at three era checkpoints on one road, plus
  a second region and ground, plus a policed road; repair whatever stops it being true.
- `src/content/road-danger.journey.test.ts` walks the runtime path — `travel`, then `advanceTime`
  a day at a time through `reduce`, every scene answered and every fight fought to its end — at
  a palace day (300), the strained gap (16 500) and after the collapse (17 000, fired through
  the authored `{ collapse: { region } }` effect). It records the table in
  `docs/design/road-danger.md` §6.
- The first run failed the same way the weights predicted it would: the inland road had one
  unconditional violence scene (the act-one ambush, once per run, then a flag), so the collapse
  drew no more violence than the palace century, and the lawless extra beat landed on tolls.
  Repaired at the source: two ambient ambushes (`evt.road.ambush.watched-road`, `.held-ford`)
  with their own nodes on `dlg.road.ambush`, in the four inland decks; the extra lawless beat is
  drawn from violence and wildlife only; and the weights rebalanced (violence 0.1 + 2.6 ×
  hostility, toll 0.2 + 2.5 × law, patrol 0.2 + 3 × law). The thread ambushes stay scripted, and
  `road:audit` still refuses a scripted scene without a thread.
- Measured after the repair, 24 crossings per era: inland palaces watched, 8.88 beats, 3.83
  hostile, violence 61% of hostile, authority 25%; collapse lawless, 10.33, 4.46, 66%, 12%. The
  Aegean pass: 2.44 hostile before, 3.94 after, no authority in either era, wildlife 15% → 25%.
  The low-risk Byblos road: quiet, quiet, watched, one gate a crossing and never an ambush.
- ADR-0099 records the decision; the design note carries the numbers. `pnpm check` green.

### 2026-12-13 — the seven threads rewritten in the content

- Asked for: rebuild the seven broken threads in the game files, not in a design page; decide O1 and
  O2; sweep the negative-action phrases; prove the outcomes differ; leave it uncommitted.
- `ugarit-sibtu-arc.json` rebuilt end to end: the lane reads the pattern, the purchase, the doorway
  and the surrender are four scenes with four costs, and every ending asks what the traveller does
  next. Belet's four name answers now answer "if you have come to look". Amnit's `debt` node lost its
  single answer and gained `debt-cost`; `answer` gained the wedding. Abiram's two tallies split at
  `price` and `brother`, and refusing the letter has `refused-errand` and `letter`. Teshub-milku
  accepts (`sworn`, `saw`) and declines (`declined`, `declined-write`) in different scenes.
- O1: the curtain's two answers are two different mornings, and each closing node says what the
  traveller does first. O2: the refusal now refuses the promise and still carries the bag
  (`act1.bag.refused`), so `evt.act1.bag` and the house stay reachable; leaving him and the bag is a
  separate choice with its own ending.
- The phrase sweep ran over the whole content and rewrote every hit into what the person does in that
  moment. Its totals, the split by surface and the four kept lines are in
  `docs/design/act-one-threads-rebuilt.md` §"The sweep is done", which owns them.
- `prose:lint` now reads choice outcomes and the reference pages as well as the scene prose, at error
  severity. A planted line in `codex.akkadian` failed the gate and was removed.
- Kinyras's `share` now states the entitlement in the scene — a row on the manifest, your name after
  his, and the right to stand at the Ugarit scale while the weigher fills the space beside the number
  — and `share-done` pays it off when the boy reads the row back.
- `docs/design/act-one-threads-walkthrough.md` is regenerated from the content: no missing target, no
  single-answer decision and no two answers reaching one node in the rebuilt threads.
- `pnpm content:lint` 0 errors, `pnpm prose:lint` 0 findings, `pnpm typecheck` green.

### 2026-12-13 — the narrative audit: every rewritten scene and every single-answer exit

- Asked for: play the rewritten scenes, then audit every single-answer exit and record the coverage and
  the repairs here, once.
- **Coverage.** Read in play order, with the node text, the answer labels and the outcome each answer
  shows: 75 dialogues and 150 changed nodes from the sweep, the seven rebuilt threads from their start
  nodes, and then all **271** single-answer exits in the packs, reachable and unreachable alike. The
  count, its reconciliation and the reachable split are in `M9o-T18`.
- **Play-pass repairs (fifteen sentences, twelve defects).** A dangling "instead" in
  `act1.borrowed-life`; "She marks the tally and marks the tally" in `amnit.meeting`; "Her voice stays
  flat. Her voice is flat." in `cyprus.amnit.ledger-settled`; a doubled bolt in `ugarit.sibtu.arc`;
  "says … and says it as a fact" in `cyprus.amnit`; two "still"s in `hattusa.kupanta`; "stays with the
  board" where the man holds a splice in `ugarit.tiro.passage`; a repeated "count" in
  `ugarit.market.weighing`; a repeated "table" in `ugarit.sibtu.ask`; "the oxen walk on" beside a cart
  left behind in `road.cargo`; a sentence pair that said the same thing twice in `road.water`; the
  third "the work in her hands".
- **Exit repairs (twelve).** "watches the beam settles" in `amnit.meeting`; the ellipsis "Kleitos does
  not." in `act1.naming`, and "and then it does not." in `byblos.abiram.refused`, both given their
  object; "She turns back to the lamps" in `act1.season`, where the room has a kettle and no lamps;
  "decide not to look at it", said of a man who is looking, in `cyprus.kinyras.meeting` and
  `ugarit.arrival`; "Belet stands with the choir" said twice in `ugarit.belet.arc`; "the pause to mean
  something" in `ugarit.gate-queue`; and four outcomes that only repeated their own button
  (`cyprus.harbour.net:cut`, `ugarit.sibtu.ask:story`, `ugarit.yada.lesson:free`,
  `ugarit.archive.lamp:close`).
- **Six flagged lines, one resolution each.** Ada's kiln is rewritten and the text is in the pack:
  "Thanks would embarrass you both. She hands you a cup of water and sits down beside you, which is her
  way." Knossos is rewritten and in the pack: "The name she wrote first was the one you gave." The
  earlier pass left its four flat lines unnamed, so they cannot be shown to be the button echoes and are
  resolved on their own terms. The test is reproducible: the four shortest single-answer node texts in
  the rebuilt threads. One is rewritten — `ugarit.belet.arc:close` lost its doubled "still". Three
  stand as they are for stated reasons: `cyprus.amnit:sibtu-ashore-paid` is flat because Amnit's line
  is the tally writing a person down; `ugarit.belet.arc:refused` ends on the lamp, which is the
  refusal's whole image; `ugarit.belet.temple:changed` opens on "Nothing changed. I only stopped.",
  and that flatness is Belet's voice.
- **One tic.** Sixteen lines used "eyes on X" after the sweep. Eight were varied; the rest carry it.
- `pnpm prose:lint` 0 findings, `pnpm content:lint` 0 errors, and `docs:check`, `format:check`,
  `canon:check`, `prose:ledger` and `typecheck` pass.

### 2026-12-13 — the cockpit recheck in the browser, and every finding closed

- Asked for: run the game, then own every defect it showed.
- The dev server ran at `127.0.0.1:5173` on `715c32a`. Played the title, prologue, new-journey form,
  the opening scenes, the Ugarit map at both depths, the market and harbour cards, a scene with
  Amnit, Cargo, Journal, People and Settings; set text to Largest, changed the width from 1280 to
  390, opened the Roads sheet, booked a place aboard and boarded the Cyprus crossing.
- Cargo printed `good.alkimos-bag` because a dialogue granted an item no pack defined. The grant is
  gone — the bag is carried by its flag, which is how the story uses it — and `content:lint` gained
  `findUndefinedItemIssues`, which fails an `item` effect that names no good. Re-planting the grant
  made the gate exit 1; removing it again returned 0 errors.
- Three UI faults are closed: Settings repeated the autosave line and mounted a second "Text size"
  select beside the rail's, and the place card headed the day "Today" twice.
- Two repeated objects are repaired in the prose: Amnit watched the beam she had just read, and Tiro
  worked the splice he was already fretting. Both were read again in their scenes.
- The travel refusal the earlier pass filed is gone. A mode the route sells as a scheduled passage is
  offered only as a booking; a self-paced mode keeps its "Set out". Both were played: the Cyprus
  crossing booked and boarded, and the inland road to Emar went from 8/8 health and 37 shekels to
  5/8 and 33 when "Set out" was pressed.
- `docs/playtests/agent/2026-12-13-browser-pass/07-cockpit-recheck.md` owns the six findings and
  their fixed state; this entry does not repeat its evidence.

### 2026-12-13 — the gate repair after the story and travel work

- Asked for: fix every red gate the session's own edits left behind.
- Ten gates that the browser pass and the earlier story work turned red now pass: `model:check` (the
  bag-refusal flag is declared terminal in `content/terminals.json`, because `evt.act1.bag` is
  already scheduled by the same answer), `content:guard` (re-locked with a reason for
  `dlg.act1.dying-man` and `dlg.cyprus.kinyras.meeting`), `story:audit` (American spellings and one
  wrong-person line in the Kadesh tablet), `card:check` (`dlg.ugarit.sibtu.arc`'s card names the
  nodes the scene now has), `copy:check` (the "weight of" phrase), `price:check` (the Sibtu payment
  node named an amount the answer above it had already moved), `bench:check` (three pages
  re-approved after prose repairs), `coverage:choices` (one Kinyras answer baselined),
  `locale:check` and `docs:check` (re-extracted and re-synced after the prose edits).
- Two test files are repaired to match the game rather than the old shape: sixteen scenario fixtures
  name the choice ids the rebuilt Amnit and arc scenes now offer, and the Roads comparison expects
  three ways on Byblos–Kadesh and four bookings, with no "Set out", on Ugarit–Cyprus.
- Still red, and the only reds: `art:ledger` and `beatArt.test.ts`. The prose sweep changed 344
  passages whose plates were reviewed against their old text, and 26 beats still have no plate of
  their own. The design owner chose a fresh visual review for the plates and new plates for the
  beats, so the review runs plate by plate from `public/art`; the first nine plates were looked at
  against their contracts and still show what they claim. Neither gate goes green until that pass
  and the new plates are done.

### 2026-12-13 — the art gates close: 133 plates re-read, 26 new

- Asked for: finish the art gates so the dev tier is green, with a fresh visual review of the plates
  whose prose changed and new plates for the 26 beats that had none. No assert, baseline or reason
  may be weakened to get there.
- All 133 plates on the ledger's changed list were opened on contact sheets and read against their
  contracts. Every one still shows what it claims, so each was re-sealed against its new passages:
  344 passages re-hashed, and 27 usage links added where a rebuilt beat uses a plate it did not
  record before. No plate was replaced: the sweep changed the words around the pictures, not the
  pictures.
- Two plates were demoted from `pass` to `residual` instead of re-sealed as passed, because the
  review found what the earlier one missed. `art.mycena.workshop` puts a modern flat cap on the
  smith. `art.ugarit.yada-signs` incises signs that read as alphabetic letters, not cuneiform
  wedges. Both keep their named residual in `content/art-reviews.json`; the ledger counts them as
  reviewed, not as clean.
- Stale review keys left by the Sibtu arc rename were remapped, not dropped: `…sibtu.arc:settled`
  → `:shown` and `:choice` → `:paid`. The plate was correct; only its review pointer was old.
- One repeated plate was found and fixed in the ledger's own reading: `dlg.cyprus.kinyras.meeting:share`
  showed `art.cyprus.kinyras` twice, so the third beat now uses `art.cyprus.kinyras-margin`.
- The 26 beats with no plate now have their own, made against their `beatArt` contracts and
  registered in `src/ui/art.ts`, `content/art-scene-types.json` and `content/art-reviews.json`
  (day 18, interior 6, water 2): four for the carried bag and the empty road in Act I, nine for Abiram's
  letter, tally and cedar road in Byblos, nine for Amnit's wedding and Kinyras's manifest and seal
  in Cyprus, and four for the closed tablet, the ford, the paid road and the morning cost in
  Kadesh. All were opened on contact sheets and pass `art:ownership` in their bands.
- The plate count moved 305 → 331 in `tools/art-ownership.test.ts` and `tools/guardrail-audit.ts`.
  Both constants carry the reason: the 26 beats had no plate, the design owner chose new plates,
  and `content/art-ownership.json` was re-derived from the 331 shipped files.
- `art:ledger --check` reads 0 problems, 331 reviewed, 1,234 beats with 0 missing and 0 stale;
  `art:ownership` 331/331 pass with 4/4 repaint fixtures rejected; `beatArt.test.ts` 7/7.
- `pnpm check -- --tier dev` is 7/7 gates green with 3,399 tests. The full tier's first run after
  this pass failed only `format:check` on the thirteen files the pass wrote; they were formatted and
  the full tier was rerun.

### 2026-12-13 — the 26 new plates seen in the game: nine demoted, five alts fixed

- Asked for: look at the new plates in the running game and note the issues; then make the docs and
  the ledger account for them, fix the five alt texts, re-seal every new plate's verdict, record the
  defects that need a repaint once, and put that work in the milestone set.
- Looked at: the dev server, the real app and its ordinary store, each of the 14 nodes that carry a
  new plate, every beat and the finished passage, at 1280×900, then the 26 files at full size to read
  corners too small on screen.
- Nine of the 26 fell from pass to residual. Eight carry a painted signature in the bottom-right
  corner: `act1.gate-guard-bag`, `act1.road-empty-hands`, `act1.road-unfound`,
  `byblos.abiram-tally-corner`, `byblos.tally-brazier`, `cyprus.amnit-wedding`,
  `cyprus.kinyras-manifest` and `cyprus.kinyras-seal-open`. `cyprus.amnit-wedding` also shows a
  board that does not read as a balance. `byblos.abiram-tablet-lines` has marks that read as Latin
  letters — the same reading as `ugarit.yada-signs`. The four older plates checked for comparison
  (`mycena-court`, `ugarit-market`, `cyprus-yard`, `emar-gate`) carry no signature. The ledger now
  reads **222 pass, 109 residual, 180 named notes**.
- Five `alt` lines and their `depicts` contracts now match the plates: the Byblos merchant sits in an
  open yard, the close view has a yard wall behind, the tally pair stands by doorways, Kinyras's boy
  holds a cup, and the woman behind Amnit wears a plain dress, not a veil.
- Four further defects are recorded once, with severity and owner, in `docs/ASSETS.md` §1.4: the
  signatures (high), the finished-passage letterbox of the 16:9 plates (medium), Amnit's board
  (medium) and an empty first frame after Continue (low). The alt mismatch is closed there as D-3.
- The work is `docs/milestones/M9p-art-verification.md`, six tasks; nothing was repainted in this
  pass. The milestone board in `docs/PLAN.md` carries it, and M9o's "the milestone set stays as it
  is" sentence now names what it means: the storyline audit gets no milestone of its own.
- Verified: `art:ledger --check` 0 problems with 331 reviewed and 1,234 beats; `docs:check`,
  `format:check` and the dev tier re-run at the end of this entry. Nothing committed; HEAD
  `715c32a`.

### 2026-12-13 — the browser pass's UI and data findings closed, six prose findings named

- Read `docs/playtests/agent/2026-12-13-browser-pass/05-issues.md` against the tree and closed the six
  findings that need no prose change. R5: the Act I card printed `Day 131` under a header that reads
  `Year … · month 5 · day 12`; it now calls `formatDisplayDate`, so one screen shows one date
  (`src/ui/MapScreen.tsx`). R7: the quarter key said "landing" and the card said "harbor"; the card now
  takes its kind word from `LOCAL_MARK_KEY`, the table the key is drawn from (`src/ui/PlaceCard.tsx`).
  R8: the harbor hint pointed at a crossing the card does not hold, and now says "Open the roads you
  know and choose a crossing" (`src/ui/Shell.tsx`). R12: "Work waiting here" headed an empty list and
  now appears only with work. R13: the lion's fight action read "Draw on them"; `drawTitle` and
  `parleyLine` read the enemy's disposition, so an animal is drawn on as "it" and its line does not
  promise talk (`src/ui/conflict-view.ts`). R11: three checkpoint descriptions promised branches their
  saves do not hold, and now name the state the prefix produces (`tools/playtest/checkpoints.json`).
- Left open with their reason, recorded in the issues file: R2 (the Act I scene can fire on a sea leg),
  R3 (the borrowed-life jobs answer silently; M9o-T01), R4 (the main thread is not a promise record — a
  design choice), R6 (the cloth is tied twice), R9 (the copy buys bread the pack does not get) and R10
  (the shepherd's track is promised with no answer). Each changes dialogue prose, so each needs its
  plate read again and re-sealed in `content/art-reviews.json`.
- Verified: `pnpm check` **53/53**, exit 0, 582.9 s wall; `ui/conflict-view`, `ui/copy` and `ui/place`
  tests pass. Nothing committed.

### 2026-12-13 — the browser pass's five prose findings closed, R4 left as the design call

- R2: a scene staged `anywhere` no longer opens on a sea leg. `stageableNow` in
  `src/engine/narrative/scheduler.ts` keeps the due event in the queue while the route is kind `sea`
  and opens it at the next port or road leg, so the Act I dying man is met where his path and cistern
  are. ADR-0100. `scheduler.test.ts` proves the wait and the road case; `slice-act-one`,
  `slice-crossing-amnit`, `slice-travel-alternates` and `slice-travel-sleep-outside` set
  `act1.seen.dying-man`, the M9j convention for fixtures that are not about the opening.
- R3: the store keeps the answered choice's outcome as `answerOutcome: { node, text }` and
  `SceneScreen` reads it under the prose while that node is still in front of it, so a job on the
  borrowed life's work list prints its own line instead of moving a counter in silence.
  `gameStore.test.ts` and `App.scene.dom.test.tsx` cover it.
- R6: `dlg.act1.season:end` no longer ties the cloth twice. Plates read: `art.mycenae.megaron` (pass)
  and `art.mycena.grave` (residual, unchanged); both re-sealed to the new passage `ba8e25a8a5be74d5`
  with a 2026-12-13 date, and no other seal moved.
- R9: both answers at `dlg.road.departure:road-long` give the 2 food the copy buys. No prose or plate
  changed. `tools/explore-quote.test.ts` now allows for that bread when it measures what a crossing
  charges.
- R10: the dry well's shared-water node gains "Look for the stones he drew", which pays a day's water;
  `coverage:choices` baselines the answer because the scene is drawn from the road deck.
- `src/content/road-browser-pass.test.ts` plays both on the runtime path: it sets out on the inland
  road, answers the setting-out beat and reads Food +2, then puts the dry well in front of the
  traveller, takes the track and reads Water 3 → 4.
- Verified: `pnpm check` **53/53**, exit 0, 307.2 s wall; `pnpm docs:check` 0 problems;
  `art:ledger --check` 331 reviewed, 0 missing, 0 stale; `format:check` clean; `content:guard`
  re-locked with the reason; `coverage:choices` 641 baselined; 243 scenario fixtures pass.
  Nothing committed.

## 2026-12-13 — the lines a reader has to decode

- Read all 118 dialogue files for cryptic lines. 91 found, each with a plain replacement, in
  `docs/design/clarity-review-2026-12-13.md`; queued once in `M9o-T19`.
- Fixed 14 strings in 12 passages: the room's missing price, the "three coppers" bench, Hannu's
  reply to a named traveller, "The second hand", "a witness line", the saws' closed door, "Let him
  finish the move", the votive bowl's unmet request, Amnit's cousin's wedding, Klymenos's errand,
  Amnit's collection return, and one label that named a robbery as a delivery.
- Re-sealed 16 plate reviews over 15 plates after a fresh look at each picture; nothing repainted.
- `locale:extract` also carried earlier unextracted prose in the tree into `content/locale/en.json`, and
  `docs:sync` added the three new spoken prices to `docs/design/generated/prices.md`.
- Verified: `art:review --check` and `art:ledger --check` 0 problems; `clarity:audit` 0 errors and
  its one pre-existing warning; `prose:lint`, `docs:check` and `format:check` clean. Nothing committed.

## 2026-12-13 — the clarity queue applied and closed

- Applied 89 of the 94 queued rows to the dialogue packs and dismissed 5 with a reason, so
  the record has no open row. Rewrote the third beat of `cyprus-temple-votive:shrine`: the woman asks
  what the traveller is, and the "say yes" answer now answers that.
- Re-pinned 97 passage hashes on 75 plates against each plate's recorded depiction; the shrine shelf
  was opened and read beside the new beat. Regenerated `content/locale/en.json` and
  `docs/design/generated/prices.md`.
- Closed `M9o-T19`; PLAN, STATUS and the storyline review's pointer each state the closure once, and
  the clarity record holds the rows.
- Verified: `pnpm check -- --tier dev` 7/7; `art:review --check --strict`, `art:ledger --check`,
  `prose:lint`, `clarity:audit`, `docs:check` and `format:check` green. Nothing committed.

## 2026-12-13 — quoted speech

- A reader could not tell dialogue from description, so every line that reported a character's words
  now quotes them with a speech tag: 61 passages across the packs (28 dialogue nodes, 21 journal
  entries, 12 ambient observations, the Pylos arrival, plus choice outcomes and four rumors). A line
  that only reports the act of speaking, a reported question, and a letter or a board stay narration.
- `tools/prose-lint.ts` gained `reportedSpeechProblems`: a speech verb, a subject and one finite verb
  in the third person fail at error severity, choice labels are skipped, and four tests hold it.
  `docs/CONTENT.md` §"Speech is quoted" states the rule and ADR-0101 records the decision.
- Re-sealed 98 passage hashes on the plates bound to those passages, each matched to its plate's
  recorded depiction; no plate was repainted. `content:guard` re-locked two dialogues (words only,
  no effect, cost, condition or route moved), and `content/locale/en.json` was regenerated.
- Verified: `pnpm prose:lint` 0 errors, `art:ledger --check` 331 reviewed and 0 problems, `pnpm check`
  green, `docs:check` and `format:check` clean. Open: the changed plates were matched to their
  depiction lines, not re-read at size, so a full plate read is still owed. Nothing committed.

## 2026-12-13 — tinted text is drawn a little heavier

- A tinted word read thin at play size, so every tinted run now carries one hairline of its own
  colour: the bronze place name and the ink-blue person name in prose, the answer line under a
  scene, the line an exit card carries, and a market gain or loss. The reading faces ship regular
  and bold only, so a weight step would jump to bold; the hairline thickens the glyph instead and
  changes no layout. The "Colour names" switch turns it off with the colour.
- `src/ui/theme.css`, `src/ui/scene.css`, `src/ui/market.css`; `docs/CONTENT.md` §"Names in the
  prose" states the rule.
- Verified in the running game: the journal entry "The seal on the board" sets Kinyras a step
  heavier than the body, the computed shadow is `0.6px 0 0` in the run's colour, and the switch
  returns it to `none`. `pnpm check` green. Nothing committed.

## 2026-12-13 — escort work is designed, not built

- The wish: earn shekels by seeing a person from one town to another, as a recurring kind of
  work. Read what exists first. Contracts already have an `escort` kind, one is authored
  (Sibtu, Ugarit to Cyprus, 20 shekels, eight days, five forfeit), and the ledger keeps one
  record per definition with no repeatables. The person is moved on completion and returned
  home on failure, which is why Sibtu works: she has a dialogue at both ends.
- Wrote `docs/design/escort-work.md` with three costed shapes: a repeatable job (one flag,
  no content, and the grind Spec §21 forbids), a family of authored escorts (no engine work,
  three escorts of content, the recommendation), and generated escorts (a new mechanic and
  its own milestone).
- Nothing was built and no canon was written. The shape, the towns and whether a failed
  escort can hurt the person are the user's call, so they are recorded in STATUS under
  "Blocked on the user" and the design's open questions.

## 2026-12-13 — the plates with marks, read at 1:1

- The re-seal left one doubt: the plates were matched to their depiction lines, not re-read at size.
  Read the four plates whose paint carries marks at their own pixels in the running game, with the
  image forced to `naturalWidth` so the browser did not shrink it to fit (measured: `clientWidth`
  1024 = `naturalWidth` 1024, `devicePixelRatio` 1).
- `art.good.palace-seal`: the tablet's marks are crisp at 1:1 and read as repeated chevrons, not as
  Latin letters; the cord and the seal are sharp to the edge. The recorded residual stands and no
  repaint is owed for legibility.
- `art.byblos.nebet`: the tablets in the basket carry small incised marks; at 1:1 they read as marks,
  not as words, and the basket, bowl and shoreline are sharp.
- `art.emar.gate`: the scribe's tablet is blank, as its `depicts` says; the gate, horse and dog are
  sharp and nothing is clipped at the frame edge.
- `art.mycena.klymenos`: the tablets in his hand are blank; the tags on their cords carry small marks
  that read as marks, not as words. Sharp at 1:1.
- Outcome: no legibility defect at 1:1 and no change made. The other 45 plates on the changed list
  carry no marks in the paint and were read on a contact sheet and in the running game.

## 2026-12-13 — the tinted surfaces read the same everywhere

- Read the three surfaces the first pass declared but never looked at. The answer line under
  `dlg.act1.borrowed-life:work` was drawn in body ink, not its tint: the reading surface's
  `:is(...) :is(p, li, dd, dt)` rule outranked one class. `section.scene > p.scene-answer` now names
  its container and its element, so the line keeps `#4a3521` and the hairline.
- The exit card of `dlg.ugarit.amnit.meeting:board-due` and the Carchemish market's loss column
  already carried the hairline. All three were read with the switch on (`0.6px 0 0` in the run's
  colour) and off (`none`).
- Swept the 142 coloured-text declarations in `src/ui/*.css`. Tinted status lines that are read as
  words now carry the hairline too: the roads panel, a conflict, a map card and the journal's thread
  list. Tinted headings, labels, chips, buttons and chart marks stay as they are, because they are
  already 600 or 700 or drawn as chrome; `docs/CONTENT.md` records both lists.
- Verified: `pnpm check` green. Nothing committed.

## 2026-12-13 — Act I played as six people

- The plan's five people played the act in the running app at 1280 × 800: Mira (opening, gate, Emar's count, kept curtain), Deniz (Cyprus and Ugarit markets, Kinyras, Yada's alphabet, road curtain), Ruth (Sibtu, the night watch, the Cyprus inn, the borrowed life), Kai (first hour and the letter), Nadia (booking and a next-evening resume) and one supplementary walk, labelled as such and not counted as a persona, over Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and Carchemish. Reports: `docs/playtests/agent/2026-12-13-act1-whole-act/`.
- The pass routes 34 findings in `07-issues.md`: one line each, one owner each, no finding written twice. The repairs are written once in `docs/milestones/M9q-act-one-playtest-repairs.md` (T01–T18), which also takes the seven findings of a later unbroken run — the archive that answers no aim, the empty waterskin beside five days of water, the repeated sea leg, the inn with no bed, the landfall's only exit, and Amnit refusing the goods in hand. G1 stays with the browser pass's R4 decision; G5 stays in M9o.
- The four findings that change a reading: the Journal lists an errand nobody offered and the Act I card reports "0 threads closed or failed" (G1); a chosen action can resolve as its other branch, and an outcome can be replaced before it is read (G4); the end card leaks "M10" and overlaps its own text (G2); the market tells a merchant he cannot judge a price (G8).
- Six plates were judged against their scenes as well as their seals: a portrait stretched into the scene band, an oar beat illustrated by a boat, a temple woman's portrait in a 1,224 px field, and two "pass" plates that read as farmyards. `09-image-log.md` cites the ledger for each; two seals disagree with what a player saw.
- Coverage: every act-1 leg entered at least once, both curtain endings, eight of eleven arc rows to an ending. `belet` and `byblos` are named as not reached with reasons in `00-index.md`; `amnit` closed in the later unbroken run. `08-validity.md` records the jumps (P1 is not a continuous anchor), the reloads, the synthetic-click uncertainty and the `playtest:build` failure on `sibtu-settled`.
- No content, code or art changed; nothing committed. `pnpm check` is not run for this pass because it writes only docs; `docs:check` and `format:check` are green.

## 2026-12-13 — a plate that never loaded

- Found by the Act I study: at `a98731d` no scene art appeared at all. A plate rendered
  `<img class="art-plate" loading="lazy">` with no height until its file arrived, so it computed to
  1.6 px, was never in the viewport, was never fetched, and the scene showed an empty band. The
  playtest filed it as G34 (`docs/playtests/agent/2026-12-13-act1-whole-act/07-issues.md`).
- `src/ui/ArtPlate.tsx` now renders `loading="eager"`, with the reason in the component's comment: one
  plate is on screen at a time, so nothing was being deferred. The fix lands in the component, not in
  `src/ui/theme.css`, so the other process's stylesheet work is untouched.
- Verified from a cold start: dev server restarted, page loaded once at 1280 × 800, the prologue's
  plate reported `complete`, 1,392 × 752 natural and **682 × 272** laid out — the band the first
  sitting drew. `pnpm check` and the docs gates were run on the change.
- `docs/STATUS.md` is not rewritten here because the other process has uncommitted work in it;
  `M9q-T21` in `docs/milestones/M9q-act-one-playtest-repairs.md` carries the state instead.

## 2026-12-13 — the arcs have endings; no one reached them

Extended the Act I playtest record past Kadesh without inventing a walk. `06-act-as-a-whole.md` §9
now names, per arc, the file and node ids that end it: `belet`, `byblos` and `kinyras` are authored
with `resolve` → `settled`/`refused` and were never reached by a session, so each carries a resume
point; `ada` has no arc entity in `pack.slice` at all and is recorded as a real gap (G30). `09` adds
the count the log was missing: 309 art keys in the pack, 27 shown to a player and judged, 282 sealed
by `content/art-reviews.json` but never on screen. `docs/design/escort-work.md` body now says
"draft", matching its front matter. Documentation only: no content, engine or art changed.

## 2026-12-13 — the spine past Kadesh, read from the content

The five reports stopped at Kadesh because a sitting ended. `10-spine-after-kadesh.md` now records steps
65–81 from the pack's own nodes — Kadesh's ford and hearing, Hattusa's tablet house, Rhodes' two harbours,
Knossos' gate, Pylos' bay, Mycenae's tags and the three curtain endings (`gate`, `kept`, `going`) — and
each report cites it and adds only its own persona's reading. It is labelled a content record, not a
played session. One real gap came out of it: Kadesh has no market node, so a traveller with no purse
cannot buy water there — filed as G35 and scheduled as M9q-T22.

## 2026-12-13 — every act hands over on an act break

The owner asked for the prologue's form between acts: after Act I the player should see the
state of the world, what their choice did, and the rulers, politics and lands Act II turns
to, and every act should hand over this way. `docs/design/act-break.md` is the design: four
parts in order (what you did, what you carry, what the world did, where you are going),
read-only, knowledge only and no claim about the future, no new save field, at most nine
beats and four cards. ADR-0102 records the decision and the reason ADR-0067 asked for.
`03-acts.md` §3 and `act-clock.md` §2 now name the act break as how a skip is shown;
`M9-M19-production-waves.md` gains a table that names which milestone authors which act
break, and M9, M10, M15, M16, M16b and M17 carry their own line. ADR-0067 and ADR-0073 are
amended so a scene is no longer the only full-stage interlude, and PLAN, DIRECTION and README
follow. The name is deliberate: "curtain" already belongs to the Act I main thread's closing
scene, so the passage between acts is an act break. Nothing is built and no canon is
claimed.

## 2026-12-13 — the shipped escort, walked from offer to forfeit

The one authored escort had engine tests but no content test, so the path a player walks was
never read as a whole. `src/content/slice-escort.test.ts` now walks it in seven cases: the
offer behind Sibtu's cloth, the signed record (20 shekels, 8 days, 5 forfeit), Sibtu marked
`travelling`, the turn-in at Amnit's Cypriot yard, the return home with the forfeit on a
set-down and on the deadline, and the turn-in's absence after a failure.

Two gaps came out of the walk. The offer in `dlg.ugarit.amnit.meeting` was gated only on the
cloth, so a player who had already carried Sibtu across could ask for the crossing again and
press a button whose accept effect silently did nothing while the outcome line said Amnit was
writing terms; the choice now also requires that no contract record exists, and it is hidden
while unavailable. The Cypriot turn-in carried its own `moveCharacter` before `completeContract`,
so a completion the engine refused would still have moved her; the effect is removed and the
engine's own move remains, and the entry now waits on `characterAlive` so the paid line cannot
print over a dead traveller. `mechanics.lock.json` is re-locked for the two scene changes and
`docs/design/contracts.md` states the gates. No engine, save, or contract-shape change; the
open question about more escorts stays with the user.

## 2026-12-14 — Assets — breadth audit of all 331 plates

- Read all 331 plates on 21 contact sheets and counted the ledger by subject: men 83, women 53,
  children 19 (81 plates name a man and no woman or girl); spear 29, bow 5, sling 2, shield 2,
  axe 4, sword 0; donkey 17, ox 6, sheep 7; cart 11. The tilt the owner reported is real.
- Repainted `art.ugarit.workshops` (potter, weaver, boy with bread) and `art.kadesh.barracks`
  (spearmen, archer, slinger, shield, scribe) where the prose already had the scene. Both stay
  residual with named notes; superseded takes archived under `superseded/2026-12-14-art-breadth/`.
- Ledger depicts, exclusions, verdicts and the two `plate:` alt hashes updated; `alt` in
  `src/ui/art.ts` follows; `content/art-ownership.json` re-derived from the 331 files.
- `docs/ASSETS.md` §1.5 records the count, the two defects left open (`rhodes.ropewalk` has a
  wooden cross in the sand; `yada-shelves` reads as books) and the ranked next batch.
- Verification: `pnpm check` 53/53 gates in 552.4 s; `art:ledger --check` 0 problems;
  `art:ownership` 331/331. The new plates were read at full size, not in the running game.
- Notes: a noble or temple singer the player can talk to is content work and stays open.

## 2026-12-14 — M7 — Escort work that repeats, and a road that can hurt

- Contract definitions may carry `repeatable: true`; acceptance clears the closed row so the
  job can be signed again with one row in the ledger (ADR-0103). Engine: schema, `reopenContract`,
  the accept effect, and two cases in `contracts.test.ts`.
- Three land escorts, each a person who lives at the destination: Nebet (Ugarit to Byblos,
  14 shekels in 9 days), Teshub-milku (Byblos to Kadesh, 16 in 11) and Tiwata (Kadesh to
  Carchemish, 28 in 30, two legs through Hattusa). Offers
  with Amnit, Abiram and Ahat-milku; turn-ins in the traveller's own dialogue.
- Failure charges the forfeit and sets the traveller `missing`; the offer then shows a lost
  branch and the next acceptance finds them again. No new status, save field or generator.
- Verification: `slice-escort-land.test.ts` 18/18, `contracts.test.ts` 14/14, and `pnpm check`
  53/53 green on 2026-12-14.
- Notes: the wage is flat per road today; more roads need a person with a dialogue at the far end.

## 2026-12-14 — M9q — Three answers the pass asked for

- Read the whole-act pass and the six persona reports, then fixed the three findings whose repair is
  one edit: G29 (Ada's ask named a morning she had not named yet), G23 (the Emar salt custom read as
  an unattributed line, now a note on the place) and G36 (the Mycenae blank tag could not be asked
  about; `dlg.mycena.klymenos` gains a `blank-tag` answer).
- Files: `dialogues/cyprus-ada-smithy.json`, `cultures/emar.json`, `dialogues/mycena-klymenos.json`,
  `content/art-reviews.json` (one sealed passage), `docs/milestones/M9q-act-one-playtest-repairs.md`
  (T15, T23, T18's G23 box), `docs/playtests/.../07-issues.md` (G36 row).
- Verification: content:lint 0 errors, prose:lint 0, model:check 0, art:ledger 0 problems (1,247
  beats), locale and coverage baselines regenerated, and `pnpm check` 53/53 green.
- Notes: the rest of M9q is still open, T01 waits on the R4 decision. The new sections in `03`–`05`
  add two more findings for the queue: the fourth arrival reads the same, and a stop cannot be left
  after one node.

## 2026-12-14 — M9q — The fourth arrival, and two rows closed

- G37: the Knossos gate asks for a name the steward knows instead of what the player carries, and
  the yard of people whose word is not enough is the first thing the scene offers. Choice ids
  unchanged; the two UI tests that pinned the old opening line now pin the new one.
- G14 (wording half): the map inspector now says "The card is open: Go in takes you there." once
  a mark is chosen, instead of "Choose a mark to enter it." The first click already opens the card.
- Closed without a repair: G35 (the Kadesh ford market has been a place with goods since M9
  `90ed553`, and the Orontes is free water) and G38 (the owner withdrew it; three nodes is the
  authored stop and a stop can be left from the map).
- Files: `dialogues/knossos-arrival.json`, `content/art-reviews.json` (3 resealed rows),
  `src/ui/App.render.test.tsx`, `src/ui/App.scene.dom.test.tsx`, M9q T22/T24/T25, `07-issues.md`,
  `STATUS.md`, M9q T07's G14 line, `MapScreen.tsx`.
- Verification: `pnpm check:dev` 7/7 gates, 3,437 tests, 52.7 s; `pnpm check` 53/53 green after
  the change; content:lint, prose:lint, model:check and art:ledger clean.

## 2026-12-14 — M9q — The playtest queue, worked through

- Every M9q row except T01 now has a real repair: scene staging and the split wreckage endings,
  Sibtu's same-day offer, one passage per crossing sheet with days beside Tiro's fares, a booking
  notice that survives a resume, the market's last price and true blocker, an inn bed, "Step ashore"
  above the cards, a five-beat prologue, regional weather, verb first presses, the archive and the
  lesson, a single road watch, a reachable day's work at Kadesh, six art plates and an honest seal,
  and a checkpoint tool that builds and lands in the run.
- Closed without a repair: G35 (Kadesh market exists), G32's stealth half (no stealth encounter
  exists) and G38 (withdrawn by the owner). T01 unchanged; T14 open on a selector decision.
- Verification: `pnpm check:dev` 7/7, 3,455 tests; content:lint, prose:lint, model:check, price:check,
  art:ledger (1,251 beats, 0 problems), art:ownership 331/331, stranded:audit 0 of 246,488,
  playtest:build 44 checkpoints; locale, coverage and guard baselines regenerated.
- Notes: the 1280 x 800 capture of the ending card at the smallest text was not taken; the dying
  scene still uses the unsealed passenger plate until it has its own.

## 2026-12-14 — M9q — The second short crossing has its own opening

- Route shape gains `departureVariant`; the setting-out draw keeps the named variant, so the pool's
  band-and-ground filter no longer gives two harbours the same scene.
- `route.ugarit-byblos-sea` names `sea-short-b`: new event `evt.road.departure.sea-short-b` and new
  nodes `sea-short-b` / `sea-short-b-after`, where the traveller comes aboard last and takes an oar.
  The Cyprus crossing keeps `sea-short`.
- Proof: `src/content/sea-departure.test.ts` (3 cases) fails if the two openings match, if a named
  variant has no event, or if two sea routes share a scene.
- Baselines: art ledger resealed (1,253 beats, 0 problems; two new passages against `crew-bow` and
  `fishing-hull`), locale 3,256 keys, coverage 688 untried answers, mechanics relocked.
- T14 and G27 now read done; T01 is the only open M9q row.

## 2026-12-14 — M9q-T01 — Act I closes: the thread is given, the card counts it, the world keeps a record

- R4 settled by ADR-0104: `promise.act1.bag` opens on the bag, settles at Alkmene's door, and the
  Journal and the Act I card read the same view; an arc row needs `thread.known`; Amnit's answer and
  note name one rule (share open, one measure of grain). Proof: `src/content/thread-granting.test.ts`.
- Seven land Codex entries (Byblos, Kadesh, Hattusa, Knossos, Pylos, Rhodes, Mycenae) unlock on a new
  `dest.<land>.control` fact taught by each arrival; `src/content/codex-lands.test.ts` holds them.
- The dying man's scene has its own plate `art.travel.dying-man` (two named residuals); the passenger
  plate returned to `pass`. The opening's shore passage is five beats, not eight, and
  `src/ui/beatArt.test.ts` now asserts five presses rather than a fixed thirteen-beat list.
- New fast gate: `pnpm escort:gate` (five steps, about four seconds) and `docs/TOOLING.md` §14.7 say
  what it covers and what it does not.
- Verification: browser play — Journal shows the bag thread with "GIVEN BY Alkmene" and no arc rows
  for unpresented beats; the Act I card reads "1 threads closed or failed"; Codex lists 13 entries
  with the seven lands; the dying scene loads `travel-dying-man.jpg` at 1248 px; the opening reaches
  its first choice in seven presses (nine before). `pnpm check:dev` 7/7, `pnpm escort:gate` 5/5.
- G37 evidence: with the old cargo question the arrival guard fails; G38 untouched (waived).

## 2026-12-14 — M9q-T01 — Amnit's delivery line walked both ways

- Played the browser build to the line the last pass could not reach. With the winter share taken
  and two measures of grain carried, "I have the measure for the share." is enabled and Amnit answers
  "The share is yours. You brought it in time." After that settlement the same answer is disabled and
  its note reads "You need a share open and one measure of grain with you." — one rule with the
  conditions (`contractStatus` open and `itemAtLeast good.grain 1`), in both authored copies
  (`again` and `again-harbour`). No content change was needed.
- The same session re-checked the shipped build: the opening reaches its first choice in four
  Continue presses after the form; the bag promise appears only after the answer that takes it
  (Journal: OPEN, GIVEN BY Alkmene), reads CLOSED with "Kept. Nothing more is owed." after the
  hand-over, and the Act I card reads "1 threads closed or failed"; the Codex lists 13 entries and
  each of the seven place entries opens with text and its plate.
- Note: a land's local arrival event fires on travel into the land, not on a day spent there, so a
  checkpoint parked at a land cannot show its Codex entry unlock. The grant is covered by
  `src/content/codex-lands.test.ts`; this pass read the entries with the facts present.
- Verification: `pnpm check:dev` 7/7 and `pnpm escort:gate` 5/5.

## 2026-12-14 — M9q-T26 — The Mycenae smith wears Mycenaean clothes

- Player report: the blacksmith at Mycenae read as a 1920s workman. The plate's own residual named it
  (flat cap, stovepipe flue) and §1.2 had recorded the cap as cleared on a roll that did not clear it.
- `art.mycena.workshop` repainted: wool tunic, twisted-cord belt, woven wool head-band, thonged leather
  sandals, a stone hood and a stone anvil, no glazed pane. Read at full size, so the verdict moved from
  residual to pass and the residual note is gone. `src/ui/art.ts` alt follows the picture.
- The `plate:` ledger row was re-sealed to the new alt (a0e->a4e hash), so `art:ledger --check` reads
  0 problems at 1,273 beats; `art:ownership` re-derived and reads 332/332. The served file is the new
  picture (HTTP 200, 284 KB).
- Verification: `pnpm check:dev` 7/7, `pnpm escort:gate` 5/5, `docs:check` clean.

## 2026-12-14 — M9q-T26 — The new smith reads in the running game

- Walked the borrowed-life morning in the app from the Mycenae door checkpoint, with a cache-busted
  load: the beat shows `mycena-workshop.jpg` at 1184 px, the smith in a wool tunic, cord belt,
  head-band and thonged sandals, a stone forge hood and a stone anvil, no cap, no flue, no boots.
- Byte check: the rendered file is 284,641 bytes with the same hash as `public/art/mycena-workshop.jpg`,
  and its alt is the new line. The `work` node and the bronze yard place card use the same asset and
  show the same file, so no use of the plate serves the old picture.
- The dev server answers `Cache-Control: no-cache` with a fresh ETag for the plate, so no asset
  versioning was needed; a reload revalidates.
- Checks: `art:ledger --check`, `art:ownership`, `docs:check`, `pnpm escort:gate` all green.

## 2026-12-14 — M9q-T24/T25 — G37 proven, G38 closed, and a fast escort gate

- **G37 (Knossos arrival) was already satisfied; no code changed.** A print of the four arrival
  openings shows `dlg.knossos.arrival:gate` opening on "Say you know no one in the palace. | Ask what
  the palace counts. | Wait for the porters to pass.", and the cargo question appears only at
  `dlg.ugarit.arrival:gate`. `pnpm -s vitest run src/content/arrival-openings.test.ts` reads 3/3, and
  that test fails if the Ugarit wording returns to the Knossos gate.
- **G38 is closed as a non-issue**, as the owner said: three nodes to a verdict is the authored length
  of the Rhodes stop, and a stop can be left from the map at any time. T25 is marked withdrawn; the
  row stays as testimony.
- **The tracker no longer shows work as open.** All 45 task boxes in M9q are ticked, the file header
  now records that ADR-0104 settled T01, and the three boxes with a real limit say so in place: the
  missing 1280 × 800 capture (T02), the seven lands with no codex page yet (T08), and the stealth verbs
  that have no encounter to test (T19). T22's "stays open under T20" line now reads "fixed under T20".
- **New fast path:** `pnpm escort:gate:fast`, or `pnpm escort:gate --fast`. It runs the escort tests
  alone and names the four skipped scans (`content:lint`, `model:check`, `prose:lint`, `price:check`)
  with the reason: each scans the whole pack, and all four still run in `check:dev` and the full gate.
  `--json` gains `mode` and `skipped`.
- **Measured from a clean start, three warm runs of each:** full gate 3.65 s / 3.69 s / 4.23 s wall,
  fast path 3.33 s / 3.48 s / 3.73 s wall — about 0.3–0.5 s, 8–12%. Both pass (39 cases, 5/5 in the
  full runs). The saving is small on purpose: the tests compile the engine and the pack and take
  2.9–3.1 s, so they set the floor; the scans only ever ran beside them.
- Verification: `art:ledger --check` 0 problems at 1,273 beats, `art:ownership` 332/332, `docs:check`
  clean after `docs:sync`, and both escort gate modes green.

## 2026-12-14 — The full handoff run, green

- First uninterrupted `pnpm check` on `c455f20` failed two of 53 gates. Neither was caused by the escort or tracker work.
- **`format:check`** named `content/art-ownership.json` and `src/content/packs/slice/dialogues/act1-door.json`. Both were committed with wide arrays that Prettier would put on one line, so the cache hid it until the whole tree was checked. Fixed by running Prettier on the two files; the diff is whitespace only, and `content:lint` still reads 0 errors.
- **`guardrail-audit`** failed `art-ownership-bands`: it compared the classified plates with the literal `331`. The dying man got a plate of his own in `9e3ec3e`, so the catalog is 332. Fixed at the source: the check now sums the six scene-type counts in `content/art-ownership.json` and compares each with the plates in `content/art-scene-types.json`, so the two authored files check each other and no number in code can go stale.
- After the fix: `guardrail-audit` 17/17, `format:check` clean, `typecheck`, `content:lint` 0 errors, `art:ledger --check` 0 problems at 1,273 beats, `docs:check` clean.
- Second uninterrupted run, committed as `b302d4d`: **`pnpm check` 53/53 gates in 337.1 s wall, exit 0**, inside the 340 s budget. Slowest: `ui:a11y` 183.4 s, `test:coverage` 151.6 s, `art:ownership` 46.8 s. Both escort gate modes still pass (39 cases; `--fast` skips the same four scans).
- Third uninterrupted run, at `550e6e0` (the commit that added the line above): **`pnpm check` 53/53 gates in 321.7 s wall, exit 0**, inside the 340 s budget; slowest `ui:a11y` 181.6 s and `test:coverage` 138.0 s. The WORKLOG line a run records is itself covered by `format:check` and `docs:check`, so the last run was made after that line landed, not before it.

## 2026-12-14 — M9n-T06 recorded, and the four M9l cities drafted on a branch

- **M9n-T06 is done.** The four review answers are recorded in `docs/design/stories/a-borrowed-name.md`,
  `sibtu-cloth.md` and `ada-tin.md`, in the dated agent-pass format the other reviews use, each
  answer naming the node and line it rests on; the T06 boxes and its acceptance box are ticked.
  No human reader is claimed.
- **The four missing M9l cities are authored but not shipped.** Aleppo, Tarsus, Miletus and Wilusa
  each have a dossier, five places, a market row, two routes, two characters, dialogues, five events,
  a codex page, journal entries, facts, a rumour and a side thread. Carchemish gains a temple-measure
  contract, a ferry-count situation, a tin broker who names the eastern road, and Tarsus answers the
  other half of the tin thread ("The tin comes from the far east, over the Assyrian road").
- It is committed on the local branch `act1-m9l-cities` (`ea2d1c1`), **not on `main`**, because the
  draft fails gates that this repo will not suppress: 44 model findings (flags written and never
  read, answers with effects and no outcome line), 29 prose findings (comparisons and unquoted
  reported speech), four road-deck rules, fifteen dialogues no checked-in scenario reaches, no plate
  for any new beat, and four placeholder map marks. Shipping it would have turned `main` red.
- What it needs next, per city: fix the model and prose findings, trim each deck to three to five
  archetypes and one to two encounters, script each dialogue in a scenario, project the four map
  marks, and paint or backlog the new beats. That is a session per city, not one pass.
- Fourth uninterrupted run, at `6bfacd3`: 52/53, because `ui:check` read the scene plate at 360 px
  while `ui:a11y` was driving 126 surfaces on the same machine and the 284 KB picture was still in
  flight, so it failed on "a plate that was never fetched". The gate was right about the rule and
  wrong about the clock: `tools/ui-measure.ts` now waits up to 10 s for the plate fetch to settle
  before it measures, and still fails if the picture never arrives (`naturalWidth` 0). `ui:check`
  alone reads 0 problems. The run after the fix passed **53/53 gates in 347.2 s at `b479750`**,
  exit 0, with `ui:check` at 22.7 s.

## 2026-12-14 — M9o-T20 — Plain where the player must act

- The second clarity reading: nine edits in six files, recorded in `docs/design/clarity-review-2026-12-14.md`,
  which repeats no row of the 2026-12-13 page. The second hour now carries a plain gloss in
  `journal.slice.letter` and `evt.ugarit.letter-followup`, and Hannu keeps his phrase.
- Three labels now say what the traveller does (`slice-opening:shore`, `:price`, `rhodes-arrival:read`);
  the aim beats state that a choice follows and that a second aim is optional; the passing pun gets its
  information half; the palace seal is named a token, not a letter.
- Six plate reviews re-pinned after reading each against its recorded depiction; `clarity.allowlist.json` stays empty.
- Verification: `prose:lint` 0, `clarity:audit` 0 errors and 1 pre-existing warning, `card:check` 0,
  `copy:check` 0, `art:ledger --check` 0, `art:review --strict` 341/341, then one full `pnpm check`:
  53/53 gates passed in 327.8s.

## 2026-12-14 — Tarsus ships as the twelfth destination, on its own plates

- **The wall was art, and the wall was answerable.** Last turn I stopped because a new town
  needed plates and I would not seal a picture I never made. The repo's own path settles it:
  `pnpm art:prompt` builds the prompt from the locked style v7 block and the regional profile,
  the JPEG lands in `public/art/`, `src/ui/art.ts` registers it with an `alt`,
  `content/art-scene-types.json` classifies it, `content/art-reviews.json` records
  `depicts`/`excludes`/`reviewedAgainst`/verdict, and `pnpm art:ownership:derive` re-derives the
  bands from the pixels now shipped. Nothing was widened or suppressed.
- **Nine plates, looked at before they were sealed.** `art.tarsus.hero`, `.gate`, `.market`,
  `.temple`, `.landing`, `.yard`, `.tuwatta`, `.hapala`, `.night`, all 1184×880, 160–300 KB. I
  read them on one contact sheet and wrote each `alt` from what the picture shows. Six carry a
  named residual in `ASSETS.md` §2.12.3 (dressed stone at the gate, thatch reading, a classical
  cornice on the temple porch, lettering on a sack, a modern polish on one face); hero, landing
  and night pass. Those six are the hand-paint or human-sign-off items, and they are recorded,
  not hidden.
- **The seal is 31 distinct passages (34 entries).** `pnpm art:review --hash` printed a hash for every passage that
  names a Tarsus plate, and those pairs went into the plate's `reviewedAgainst`. When prose moved
  after a seal, the hash moved with it and the ledger said so; the ledger now reads
  **341 reviewed, 0 problems, 1307 beats, 0 missing, 0 stale, debt 79 (cap 257)**.
- **The content is the shipped standard.** Dossier, two legs (Hattusa→Tarsus, Tarsus→Ugarit) with
  five-archetype decks, two recurring people with portraits and appearance briefs, two dialogues
  (18 nodes), the five pools plus a night pool, a codex page, a journal pair, a contract, a rumour,
  eight day and night ambient beats and the tin seed that answers Carchemish. The repairs I had
  already diagnosed are in: Anatolian price bands, the projected map mark (33.0625, 34.619), the
  trimmed decks, the dropped help `counsel`, the probe node's way back, and the two prose findings.
- **Two scenarios walk the town.** `m9l-tarsus-market` and `m9l-tarsus-yard` reach both dialogues;
  `tools/simulate.test.ts` reads **245 passed**.
- **Registration was the rest of the gate.** Landing a destination makes every map that keys off
  ids speak: character portraits, audio beds and pieces, the naming convention (two reasoned
  exceptions in `culture.anatolia.hittite`, in the culture's own style), the arrival storylet pool,
  the collapse thread table, the price allowlist, the contract count, the referenced-art count,
  the ownership count, and the locale keys. Two sample marks in `tools/explore-quote.test.ts`
  moved because the new Cilician roads now draw a nearer landfall than the old marks assumed; the
  rule each one tests is unchanged.
- **Result:** `pnpm check` **53/53 gates, exit 0, 503.0 s** at this HEAD (the host ran 1.64×
  slower than the reference, and the tier still read inside its 340 s budget at reference speed).
  `art:ledger 0 problems`, `art:ownership 341/341 pass`, `docs:check 0 problems`,
  `escort:gate 5/5 in 2.7 s`, `escort:gate:fast 1/1 in 2.1 s`.
- **Still open, by name:** the six residual plates above need a human or a repaint; Tarsus borrows
  Carchemish's ambient and music beds until its own audio is authored; Carchemish still shows
  `art.emar.night`; and Miletus, Wilusa and Aleppo remain on `act1-m9l-cities`. The method is now
  written in `ASSETS.md` §2.12.3, so each of those three is a mechanical pass.

## 2026-12-14 — Carchemish's ferry count lands; the plates wait on the image service

**Accomplished:** the count at Carchemish's landing now has its own situation on `main`.
`arc.carchemish.ferry-count` brings `dlg.carchemish.ferry-count.stop` and
`dlg.carchemish.ferry-count.end`, a journal entry, a terminal declaration for
`carchemish.ferry-page-sealed`, one price-allowlist line for the three shekels the guard takes, and
five scenarios that reach every answer in both scenes (`m9l-carchemish-ferry-count`,
`-spoke`, `-paid`, `-paid-open`, `-sealed`, `-sealed-count`).

- **The plates.** Every beat sits on a Carchemish plate the city already ships (`landing`, `gate`,
  `tiwata`, `citadel`), sealed by hash in `content/art-reviews.json`. No plate was painted,
  borrowed from another city or faked for this pass.
- **Held back, by name.** Carchemish's tin broker (Tuttu) and its temple-measure contract (Walwa,
  `contract.carchemish.temple-measure`) are authored on `act1-m9l-cities` and stay there: each
  names a new person, and a new person needs a portrait plate. Miletus, Wilusa and Aleppo need
  their own 27 scene plates as well. The image service answered "The image is taking too long to
  generate. Try again later." on every attempt this pass — ten prompts across three runner
  restarts, scene and portrait alike — so no plate could be made. Nothing was committed in place
  of one.
- **Result:** `art:ledger 1322 beats, 0 missing, 0 stale, debt 79 (cap 257)`, `art:ownership
341/341 pass`, `docs:check 0 problems`, `content:lint 0 errors`, `model:check 0 errors`,
  `prose:lint 0 findings`, `map:accuracy 0 problems`, `ambient:check 96 observations, 0 problems`,
  `price:check 0 errors`, `collapse:audit 0 problems`, `coverage:choices 0 unexpected`,
  `vitest tools/simulate.test.ts 251 passed`.
- **Open by name:** the two portrait plates (Tuttu, Walwa) and the twenty-seven city plates. Both
  are plate work, not authoring work, and each is blocked only by image generation being
  unavailable.

## 2026-12-14 — M9r: the browser pass's four open items, settled

- **What was asked.** Close the 2026-12-14 ten-playstyle pass's open items: the road block (F5),
  the two paying defects (F4 theft, F6 wild), the layout judged only at 1440 × 900, and the
  "missing s" in extracted control text.
- **The road was not blocked.** At `road-conflict`, `The bay landing` → `See the roads you know` →
  `Mycenae` → `Book a place` → `Join the caravan` → `Tell the guard the true road.` → `Take the
place on the cart.` → `Wait your turn and fill carefully.` → `Go on with full skins.` releases the
  node: day 11 → 12, food 1 → 2 days, water 0 → 3 days. The ford then prints `Pay the ford. Costs 2
shekels` / `Wade past them. Costs 1 health`, and the health price is charged (`3/8` → `2/8`); day
  15 opens the watched road (`Pay for the watching. Costs 2 shekels` / `Walk through them. Costs 1
health`, `2/8` → `1/8`), which closes on the same beat. The pass's 17 identical presses were aimed
  at the narrative paragraph above the answer — the same aim that left `Book a place` dead — so F5
  is withdrawn in the folder and the milestone. Neither road beat opens a conflict and no
  `road-ambush` event drew: a road fight is still unplayed, and said so.
- **Theft now pays once a day.** `Take from the stall` gave 3 shekels a press. The crime schema
  gains an optional authored `repeat` sentence; `market-steal.json` carries one; `commitCrime`
  keeps the day in `player.flags['crime.day:<id>']` and refuses a second attempt the same day. Seen
  in the app at `Ugarit — grain bought`: first press `Take from the stall: 3 shekels. No one raised
a hand.`, purse 109 → 112; second press `The broker has his eyes on the stall now, and the scale
hand has stopped counting. Not twice in one day.`, purse flat.
- **A wild place now gives one gather a day.** `wildAction` keeps `player.flags['wild.day:<place>']`
  and refuses the second gather with `You have taken what this place gives today. Come back when the
light changes.` No save field, no migration; ADR-0105 records the choice.
- **The "missing s" was the harness.** Button text read character by character: `Pass a day`,
  `Rest three days`, `Close :: U+d7`. The page is correct; the earlier reader's cleaning step ate
  the letter. T6 closed with no change.
- **The picture, at two widths.** The same six screens were viewed at 1280 × 800 as well: the Ugarit
  map holds there (card inside the frame, date on one line, legend fitting), fault 7 still shows,
  and the other five need their own screens. M9r T5 keeps the seven numbered faults in one table.
- **Tests and audits.** New: `src/engine/crime/engine.test.ts` "allows one attempt a day…" and
  `src/content/wild-reach.test.ts` "gives one gather a day…"; the forage-then-hunt case advances
  the day it needs. `pnpm crime:audit` 3 crimes, 5 conflicts, 0 problems; `pnpm wild:check` 6 wild
  places, 12 variants, 0 problems.
- **Docs.** `docs/playtests/agent/2026-12-14-ten-playstyles/` `00`, `11`, `12`, `13` rewritten for
  the withdrawal and the two repairs; `M9r-browser-pass-defects.md` rewritten task by task;
  ADR-0105 added; this entry.

## 2026-12-14 — M9r verification: the wild refusal seen, the layout pinned, the gate attributed

- **What was asked.** Finish the M9r verification: prove the wild once-a-day rule on screen, take the
  six remaining layout faults through their own screens at 1280 × 800, settle the `pnpm check`
  failures, and keep the docs in line with what was seen.
- **Why a HEAD snapshot.** The working tree was being edited by another process during this pass and
  its content errors turned the map labels into ids (`dest.cyprus`, `here`, no marks). Evidence runs
  therefore used `git archive d3577ab` in a temp folder with `node_modules` junctioned in, at
  `127.0.0.1:5174`, plus the one T2 rule added by hand.
- **The wild refusal, seen.** `Cyprus — arrival`, month 4 · day 6, 91 shekels: the map mark
  `The bench tomb` opens its card, `Go in` enters `wild.tomb`, the first `Mine` gives
  `You take 3 shekels, 1 measure of Sibtu's cloth.` (91 → 94), and the second `Mine` reads
  `You have taken what this place gives today. Come back when the light changes.` with the purse
  flat at 94. The earlier failure to reach the card was two faults: the press aimed at the map
  label rather than the mark's glyph, and the tree's content errors had put the map in a fallback
  where the mark's accessible name was an id.
- **The layout, pinned.** Faults 2, 3, 4, 5 and 7 show at 1280 × 800 on their own screens; fault 1
  shows only at 1440 × 900, as an overlap of the frame's top edge and not a cut title as first
  written; fault 6 needs a scene from before Sibtu's settle and was not captured. Seven captures
  are in `docs/playtests/agent/2026-12-14-ten-playstyles/captures/`. None is repaired: the screens'
  budgets and approved pages belong to the map milestone, and the tree was mid-edit.
- **The gate, attributed.** 36/53. `src/ui/audio.ts:218–222` repeats destination keys the other
  process's Miletus and Wilusa music rows introduced; `src/engine/kernel/visitPlace.test.ts` is
  untracked M9o work with an unused `index`. `narrative:check`, `story:check`, `card:check`,
  `collapse:audit`, `locale:check` and `format:check` fail on the same Aleppo, Miletus and Wilusa
  content, and `test:coverage` hit the coverage-directory lock while that process ran vitest.
- **Result.** `pnpm vitest run src/engine/crime src/content/wild-reach.test.ts
src/content/crime-scenario.test.ts` 15/15; `pnpm crime:audit` 0 problems; `pnpm wild:check` 0
  problems; prettier clean on the touched docs and code.

## 2026-12-14 — M9r closed: the gather proved on 5173 and the gate settled

- **The gather.** Witnessed on `127.0.0.1:5173` with `pnpm dev` and a checkpoint from
  `pnpm playtest:build`: `wild.tomb` through `The bench tomb` → `Go in`, purse 91 → 94 on the first
  `Mine`, and the second `Mine` refused with the once-a-day sentence at 94. Full record: `13-open-items.md` §3.
- **The gate.** `pnpm check` 49/53 in 439.8 s, with no other vitest active; the four failing gates
  are the other process's content. The file, line and whose-tree of each, plus the proof for
  `src/ui/audio.ts` and `src/engine/kernel/visitPlace.test.ts`, are `13-open-items.md` §5.
- **Result.** `pnpm docs:check` 0 problems; prettier clean on every doc this pass touched;
  `src/engine/crime`, `src/content/wild-reach.test.ts` and `src/content/crime-scenario.test.ts`
  15/15; `crime:audit` and `wild:check` 0 problems. Nothing committed.

## 2026-12-15 — M9r T5 closed: six layout faults repaired on screen, fault 6 still blocked

- **The repairs.** Purse given its own size, weight and colour (`shell.css`); date and status lines
  set `nowrap` at 0.58 rem; the market's standing copy folded into one `How the prices work` line
  and the dialog given a 12 px scrollbar (`MarketScreen.tsx`, `market.css`, `ground.css`); the
  `road-short` plate band sized to the plate at 40 rem (`shell.css`); the map cartouche title set on
  one line so the `HERE` card clears the frame's top edge (`map.css`); the `Next step` callout moved
  to its own band between the frame and the legend, with the canvas reserving 8 rem below it.
- **Seen.** Re-viewed at 1280 × 800 and 1440 × 900 on `127.0.0.1:5173`; `after-cyprus-*`,
  `after-ugarit-*`, `after-market-*` and `after-road-*` stored in the playtest's `captures/`. The
  road plate measures 640 × 427 inside a 640 × 427 figure. Faults 1, 2, 3, 4, 5 and 7 are closed in
  `13-open-items.md` §4; fault 6 stays a named blocker. `docs/milestones/M9r-browser-pass-defects.md`
  T5 now points to that table instead of repeating it.
- **The gate.** `ui:check` 15 places, 21 roads, 0 problems; `bench:check` 0 problems (12 pages);
  `pnpm check` 50/53 in 377.1 s with 225 test files and 3574 tests passing. The three failures are
  the other process's: `format:check` (17 JSON content files), `locale:check`
  (`evt.carchemish.ferry-sealed.description`) and `coverage:floors` at `visitPlace` in `reduce.ts`.
  The crime floor the theft repair touched is covered by a new case in
  `src/engine/crime/engine.test.ts`; `tools/coverage-thresholds.json` was not regenerated.
- **Result.** Nothing committed; the shared tree still holds the other process's edits.

## 2026-12-15 — M9r gate green: 53/53 on the shared tree

- **The three failing gates at 50/53.** `format:check`: `prettier --write` on the 17 JSON content
  files only. `locale:check`: the `event.evt.carchemish.ferry-sealed.description` entry in
  `content/locale/en.json` brought to the event's authored sentence. `test:coverage`: a new
  `src/engine/kernel/visitPlace-order.test.ts` (higher priority wins; a tie goes to the earlier id)
  covers the sort comparator the other process's `visitPlace` handler never ran. Each edit is
  additive inside the other process's uncommitted work; no threshold, snapshot or check is weakened
  and `tools/coverage-thresholds.json` stays as `HEAD` has it.
- **The run.** `pnpm check` on the final tree: **53/53 gates, 344.7 s, exit 0**; 226 test files and
  3577 tests pass; slowest `ui:a11y` 179.4 s, `test:coverage` 163.0 s, `art:ownership` 48.6 s,
  `format:check` 38.7 s, `ui:check` 17.8 s. Recorded in `13-open-items.md` §5, with the milestone and
  `STATUS.md` pointing to it. Nothing committed.

## 2026-12-15 — M9l — Miletus, Wilusa and Aleppo land on `main`; Act I reads fifteen destinations

- **What landed.** The three cities and Carchemish's ferry count moved from `act1-m9l-cities` to
  `main`: dossiers, places, market goods, roads, casts, dialogues, ambient beats, codex, journal,
  facts, rumours, the Carchemish tin thread, and the new scenarios (273 in all). `char.miletus.melantho`
  is now `char.miletus.iphianassa` (Rhodes' Melantho stayed). New: `visitPlace`, the runner command
  that opens a place's own scene (`src/engine/kernel/commands.ts`, `reduce.ts`, 5 + 2 tests).
- **What it fixed.** `visitPlace` took `aleppo-wool-count` (`act.aleppo.market`) and
  `aleppo-citadel` (`act.aleppo.citadel`) through `simulate`; both entries left
  `content/quality-baseline.json`, and `coverage:choices` passes with no unexpected baseline.
  Copper base price 15 → 14 restores Ugarit as the best-sell port. The cast is 40 local and 14
  recurring again (Alkmene, Tarkas and Abdi-milku promoted where the data already fitted; Kuwalanaziti,
  Tuttu and Walwa local). `dlg.miletus.spring.end` and `dlg.wilusa.oath.end` open at `sealed` through
  dialogue `entries`; `evt.carchemish.ferry-sealed` writes `journal.carchemish.ferry-count`; the
  Miletus court route is `speech`, not `providence`. Attested names are declared exceptions in
  `names.exceptions`; Aleppo gained `culture.anatolia.hittite` and Carchemish
  `culture.levant.canaanite` for their ambient. Every new arc and place has an audio row.
- **Plates.** No picture was generated or invented. Every new scene and person sits on an existing
  plate sealed by hash in `content/art-reviews.json` with a named residual; `art:ledger` reads 341
  reviewed, 1518 beats, 0 problems, debt 79 (cap 257); `art:ownership` 341/341.
- **Tests and coverage.** `src/ui/portraitBriefs.test.ts` needed a real brief for Abdi-milku
  (tally), Tuttu (fringed tunic) and Tarkas (pin and hands). The trip-card DOM test asserted a mark
  both ways refuse; with fifteen places the authored chart has none, so it now proves the real case
  at `18,2` from Ugarit: on foot open, by boat closed with the engine's own reason. Coverage counted
  `src/engine/scenarios/*.json` (1416 lines of data, never executed) against the total floor, so each
  new scenario lowered the total without a line of code losing its test; `vite.config.ts` now
  measures `src/engine/**/*.ts` only and `tools/coverage-thresholds.json` is untouched (129 modules).
- **Gate and timings.** `pnpm check` **53/53 gates, 380.9 s, exit 0**; 226 test files, 3577 tests;
  coverage 90.51% statements, 80.79% branches, 94.66% functions, 94.26% lines; `content:lint` 15
  destinations, 888 entities, 0 errors; `docs:check` 0 problems. Escort gate: full 5/5 in 3.4 s
  (4.19 s wall), fast 1/1 in 3.5 s (4.28 s wall). The fast mode skips only the four whole-pack
  scans (`content:lint`, `model:check`, `prose:lint`, `price:check`); the tests set the wall time,
  so it saves the scans, not the proof, and it is never a handoff gate.
- **Result.** Committed on local `main`, not pushed. `tools/tmp-*` helpers are gone.

## 2026-12-15 — Gate-item close-out: G37 re-proven, G38 closed, M9q outstanding boxes settled

- **G37 (Knossos arrival) re-proven on the current tree.** `pnpm -s vitest run
src/content/arrival-openings.test.ts` passes 3/3 on `946bf41`. The Knossos gate opens on "Say
  you know no one in the palace. | Ask what the palace counts. | Wait for the porters to pass.";
  the cargo question ("Give your name, and declare your two jars of oil.") is Ugarit's own gate.
  `07-issues.md` and M9q-T24 already carry the row as fixed with that evidence.
- **G38 closed as a non-issue** in `07-issues.md` (owner waived 2026-12-14), T25 withdrawn in M9q;
  no other list shows it as open.
- **The rest of the G1–G38 tracker is closed:** every row in `07-issues.md` reads fixed, closed,
  or waived. Only the ten-playstyle boxes in M9q were still unticked, and each is now settled:
  T26 (checkpoint description test, delivered-save contract test), T27 (the three looping answers
  charge and move; `src/content/priced-answers.test.ts`), T28 (fixed under M9r T3, ticked with its
  test), T29 (the "Rest three days" answer is absent from the shipped content).
- **A real fault found and fixed while checking the cards:** the T26 fixes to
  `tools/playtest/checkpoints.json` were not in the committed tree, so the new test found
  `ugarit-arrival` saying 120 silver (save: 117), `hattusa-arrival` 80 shekels (save: 64) and
  `crossing-journey` promising a waiting scene where the save holds a paid booking and no scene.
  All three descriptions now say what the save holds.
- **New tests:** `tools/playtest.test.ts` "describes the save it loads"; `src/ui/App.contract-delivered.dom.test.tsx` (replays `slice-contract-grain`, reads `completed` and
  `paid`); `src/content/priced-answers.test.ts` (3 cases). M9r T4 and `12-findings.md` F2 updated
  from "stay open" to closed with that evidence.
- **Result.** Escort fast path docs unchanged in `docs/TOOLING.md` §14.7 (skips `content:lint`,
  `model:check`, `prose:lint`, `price:check`; full 5/5 and fast 1/1 both recorded).
  `art:ledger --check`, `art:ownership`, `docs:check` and `pnpm check` green; committed on local
  `main`, not pushed.

## 2026-12-15 — Act I art — Own plates for Miletus, Wilusa and Aleppo; reachability test

- **Reachability is now a test.** `src/content/destination-reachability.test.ts` walks the authored
  route graph: every destination must be connected to `dest.ugarit` (15 destinations), and every
  destination must have at least one road whose ends both resolve.
- **27 new plates, nine for each of Miletus, Wilusa and Aleppo**, following the Tarsus method in
  `docs/ASSETS.md` §2.12.3; recorded in §2.12.4. Each city's destination, places, night, dialogues,
  codex, journal and ambient passages now use its own `art.<city>.*` plates; characters Iasos,
  Iphianassa, Asha, Tarkas, Abdi-milku and Kuwalanaziti have own portraits.
- **Reviews and residuals:** 368 plates reviewed (229 pass, 139 residual), 0 ledger problems;
  `art:ownership` passes 368/368 after `art:ownership:derive`. Stale "borrowed for Miletus/Wilusa/
  Aleppo" residual notes are removed from 16 plates; the five whose only residual was that
  borrowing were looked at again and pass; `art.emar.gate` (no spear) and `art.pylos.landing`
  (one boat instead of two) carry a named residual. `art.emar.night` still serves Carchemish.
- **Checks:** `pnpm art:ledger -- --check`, `pnpm art:ownership`, `pnpm docs:check`,
  `npx vitest run src/ui/art.test.ts` (573) and `src/content/destination-reachability.test.ts` (2)
  green; `pnpm check` passes all 53/53 gates in 406.9 s, exit 0 (2026-12-15).
- Committed on local `main` in three commits (Miletus, Wilusa, Aleppo plus docs); not pushed.

## 2026-12-15 — Act I travel — Reachability proved on the app's real travel path; roads cut off by caravan-first modes fixed

- **Fixed a real travel gate.** `footMode` in `src/engine/world/unknown.ts` took the first
  non-errand mode; on five roads whose first mode is `mode.caravan` with no authored caravan
  service (`route.aleppo-emar`, `route.carchemish-emar`, `route.carchemish-hattusa`,
  `route.ugarit-aleppo`, `route.wilusa-hattusa`) it chose the caravan, which `quoteTravel`
  refuses ("No caravan is leaving from here"). Marking a fogged point toward Aleppo or
  Carchemish was refused, so both towns were unreachable in play. `footMode` now picks
  `mode.own-pace` first, then a non-caravan own mode; a caravan is never picked before an
  own way.
- **Reachability test now uses the app's own modules.** `src/content/destination-reachability.test.ts`
  starts from `STARTING_PLACES` (`src/store/startingPlaces.ts`, shared with `gameStore.ts`)
  through `newGame`, then tests every authored road with `resolveExploreLeg`, `routeProblem`
  and `quoteTravel` on an open day of the year; a third test sends the real `explore` command
  through `reduce` toward every neighbour of `dest.ugarit`. 15 destinations reachable, 3/3
  tests. Reverting `footMode` to the old code fails with `['dest.aleppo', 'dest.carchemish']`
  unreached; temporarily taking `route.pylos-mycenae`'s end away (restored) fails with
  `['dest.mycena']`.
- **Verification:** `pnpm check` **53/53 gates in 409.4 s, exit 0** (run before this note);
  `pnpm art:ledger -- --check` 368 reviewed, 0 problems; `pnpm art:ownership` 368/368;
  `pnpm docs:check` 0 problems. Full `pnpm check` repeated after this note and the STATUS
  update; committed on local `main`, not pushed.

## 2026-12-15 — Art review — the 36 new city plates fail full-size review; style v8 and reviews corrected, repaint blocked by generator outage

- **Review:** all 36 Tarsus, Miletus, Wilusa and Aleppo plates were opened at full size. They
  were prompted by hand instead of through `pnpm art:prompt`; most show later-period or modern
  objects (classical pediments and columns, tiled and thatched roofs, crenellations, arches,
  medieval dress, boots and buckles, paper, parchment, books, quills, glass, wall lamps, a TV
  aerial, a metal pail, signatures, lettering). The owner also reported figures with extra
  limbs; the block had no explicit limb count, which v8 now states.
  `docs/ASSETS.md` §1.6 names each plate's defects; all 36 reviews are now `residual` with the
  named defect (210 pass, 158 residual, 240 notes). Old takes are archived under
  `assets/exploratory/superseded/2026-12-15-art-repaint/`.
- **Tooling:** style v8 (`tools/art-style.ts`, ADR-0106) states two arms, two legs and five
  fingers per hand and adds the extra-limb and later-period negatives; `tools/art-regions.ts`
  adds `miletus`, `wilusa`, `tarsus` and `aleppo` profiles so every prompt names the city and
  c. 1230 BCE; `docs/ASSETS.md` §2.2, §2.12.3 and §3 require the builder and the city+date
  place. `tools/art-style.test.ts` pins the anatomy rule and the four place contracts.
- **Blocked:** the 36 repaints could not be generated. `generate_image` answered "The image is
  taking too long to generate. Try again later." on every attempt on 2026-12-15, for both
  short and full prompts. Prompt specs for the 27 Miletus/Wilusa/Aleppo plates (max 1917 chars)
  and the nine Tarsus prompts are ready and were not installed.
- **Checks:** `pnpm art:ledger -- --check` 368 reviewed, 0 problems; `pnpm art:ownership`
  368/368 (4/4 and 1/1 defect fixtures rejected); `pnpm docs:check` 0 problems;
  `tools/art-style.test.ts`, `art-review.test.ts`, `art-ownership.test.ts` 39/39. Full
  `pnpm check` run after this note; committed on local `main`, not pushed.

## 2026-12-15 — Gate-item close-out re-run — G37 proven on HEAD, G38 closed, escort gate timed

- **G37 (Knossos arrival) proven on the committed tree.** `npx vitest run
src/content/arrival-openings.test.ts` passes 3/3 at `6b78c25`; the Knossos gate opens on the
  name the steward knows, and the cargo question is Ugarit's own gate. No code changed.
- **G38 is closed as a non-issue** in `07-issues.md` (owner waived 2026-12-14) and T25 is
  withdrawn in M9q. Every G1–G38 row reads fixed, closed or waived, and M9q has 0 unticked
  boxes; the three named limits (the missing 1280 × 800 capture, the stealth verbs with no
  encounter, the seven land pages) are recorded in place, not left open.
- **Escort gate, both modes from a clean start at `6b78c25`:** full 5/5 in 3.2 s (3.79 s wall
  including the `pnpm` start), fast 1/1 in 2.7 s (3.40 s wall), 39 cases in both. The fast path
  skips only `content:lint`, `model:check`, `prose:lint` and `price:check`, which scan the whole
  pack and still run in `check:dev` and the full gate; it is never a handoff gate.
- **Checks:** `pnpm art:ledger -- --check`, `pnpm art:ownership`, `pnpm docs:check` and the full
  `pnpm check` all green after this note; committed on local `main`, not pushed.

## 2026-12-15 — M9l tracker reconciled against the shipped act

- **Done boxes ticked with evidence:** the five dossiers, the office-only rulers, the eight new
  legs, the per-leg decks, the Kadesh→Hattusa court, the three road audits, the tin seeds, the
  phase entries, the 36 new city plates, the place art, the portraits and beat art, the Knossos
  dossier caveat and its `unresolved` date, the fifteen destinations, the Alaksandu evidence and
  the historical statuses. The acceptance `pnpm check` line now reads 53/53 in 337.6 s, exit 0.
- **Open items named, not left vague:** the 36 new city plates are all `residual` and the repaint
  is blocked by the image generator; Carchemish's night plate is still `art.emar.night`; Tarsus
  audio still borrows Carchemish beds; local-water art and an audio owner are product calls;
  Aleppo has no side thread or contract; Knossos content still presents a working palace against
  the dossier's post-palace caveat; the copy read, the 1280/768 read and the human play session
  stay with the user.
- **Checks:** `pnpm docs:check` 0 problems; full `pnpm check` 53/53 in 337.6 s, exit 0, after the
  tracker edits. Committed on local `main`, not pushed.

## 2026-12-15 — Knossos is a post-palace town; Aleppo's wool count is its recorded thread

- **Knossos rewrite:** the destination intro, `act.knossos.palace` (now "The old palace court"),
  the arrival dialogue, codex, journal, arrival activity, evening event, town workshops, Kore and
  Ariadne now present a town around a ruin with a local lord and his steward; the last "palace
  counts" lines are gone. The shared Aegean ambient lines `palace-steps`, `feast-drum` and
  `loom-count` no longer present a working palace or a tablet-writing archive at Knossos. The
  fact is renamed `knossos.wool-is-counted-by-the-old-storerooms`; canon, manifest, preflight,
  the scene test, locale and the art-review hashes were updated. `content:guard` was updated
  with the reason.
- **Knossos art, blocked:** `art.knossos.hero`, `.palace` and `.record` still show the old palace
  or a standing record room. All three read `residual` with the named defect and the blocker in
  `content/art-reviews.json`; one more `generate_image` retry on 2026-12-15 answered "The image
  is taking too long to generate. Try again later.", so the repaint stopped there.
- **Aleppo thread:** the wool count is recorded as Aleppo's designed local thread:
  `evt.aleppo.wool-count` → `dlg.aleppo.wool-count`, nine scenarios, `journal.aleppo.wool`,
  `aleppo.wool-counted-by-bale`, and outcome flags `aleppo.wool-count.settled` / `.left`
  (declared in `content/terminals.json`). `cast-threads.md` and `act-one-threads-rebuilt.md` §10
  record it; `src/content/aleppo-wool-count.test.ts` (5 cases) pins the wiring and runs the
  settled scenario.
- **M9l:** T04 side-thread and contracts boxes ticked; T07 prose ticked with the art residual
  named; the acceptance boxes and "Blocked on the user" / "Open work" sections updated.
- **Checks:** `pnpm art:review --check` 368 reviewed, 0 problems; `pnpm art:ledger -- --check`
  1518 beats, 0 missing, 0 stale, debt 79; `pnpm art:ownership` 368/368; `pnpm docs:check`
  0 problems; full `pnpm check` **53/53 gates in 369.1 s, exit 0** (1.13x reference host,
  273.5 s reference speed). Committed on local `main`, not pushed.

## 2026-12-15 — Tarsus gets its own four beds; plate repaints remain generator-blocked

- **Tarsus audio:** four beds added to `tools/build-audio.mjs` and built with
  `pnpm audio:build` from the cached CC0 sources plus generated wind and room tone:
  `audio.ambient.tarsus.gate` (plain wind, carters, brazier), `.market` (crowd, wind,
  brazier), `.temple` (stone room, wind) and `.night` (low water, crickets, plain wind).
  `src/ui/audio.ts` routes every Tarsus place, destination and night to them; the weighing
  yard keeps `audio.music.register` because the weight is written there. The existing MP3s
  were byte-identical after the rebuild; only the four new files and the manifest changed.
  `pnpm audio:check` reads 30 assets, 30 files, 0 errors; `audio.routing.test.ts` is 15/15
  including three new Tarsus checks; `docs/design/audio.md` §5, `docs/ASSETS.md` §2.12.3,
  `assets/audio/README.md` and M9l T05 say so. Full `pnpm check` 53/53 gates, exit 0, 327.7 s
  (1.00× reference, inside the 340 s budget); `art:ledger -- --check` 1518 beats, 0 missing,
  0 stale, debt 79; `art:ownership` 368/368 shipped plates pass; `docs:check` 0 problems.
- **Plate repaint:** one more `generate_image` attempt on 2026-12-15 answered "The image is
  taking too long to generate. Try again later." The 36 new city plates and Carchemish's
  borrowed `art.emar.night` stay residual/blocked with that evidence; no art file changed.
  `public/art/mycena-workshop.jpg` was not touched.

## 2026-12-15 — README and AGENTS brought in line with STATUS

- `README.md`: status now reads Act I ships fifteen destinations, M9d–M9i are closed and
  M10 is active at M10-T01; the stale gate time and duplicated audit list are replaced
  with the 2026-12-15 run (53/53 gates, 327.7 s, exit 0) and a pointer to `docs/STATUS.md`;
  audio counts match the manifest (18 beds, 8 cues, 4 effects, 30 assets); milestone range
  in the table is M9d–M10.
- `AGENTS.md`: active state names the fifteen-destination Act I, Health reads 53/53 gates
  and 327.7 s on 2026-12-15, and the full-loop and command list say 53 gates.
- Docs-only change. `pnpm docs:check`, `pnpm format:check` and `pnpm check:fast` re-run.

## 2026-12-15 — Image generator retried after the status check

- **Retry:** two `generate_image` calls tried the Tarsus east gate repaint: one with the
  full v8 prompt from `pnpm art:prompt` (`--region-key tarsus --type day --compact`) and one
  with a short prompt. Both answered "The image is taking too long to generate. Try again
  later." No image was produced and no art file changed.
- **Status:** the 36 city plates, the three Knossos plates and Carchemish's borrowed
  `art.emar.night` remain blocked as recorded in `docs/ASSETS.md` §1.6 and M9l T05/T07.
  `public/art/mycena-workshop.jpg` was not touched.

## 2026-12-15 — Mission close-out: gate items closed, escort gate timed, art gaps assigned

- **G37 re-proven on the clean tree at `e226bdb`.** `pnpm -s vitest run
src/content/arrival-openings.test.ts` passed 3/3 (2.68 s): each of the four authored
  arrivals opens on its own node, at most one asks what the traveller carries, and no two
  share a first move or a sentence. `07-issues.md` row G37 reads fixed 2026-12-14 and M9q-T24
  is ticked. No code changed.
- **G38 remains closed as a non-issue.** `07-issues.md` row G38 reads "closed, non-issue —
  owner waived 2026-12-14"; M9q-T25 is withdrawn and untouched. Every G1–G38 row reads
  fixed, closed or waived; there are 0 open rows.
- **Remaining items and owners.**
  - Image-tool gaps: the 36 city plates (Tarsus, Miletus, Wilusa, Aleppo), the three
    Knossos plates (`hero`, `palace`, `record`) and Carchemish's borrowed night plate
    (`art.emar.night`) need new images. `generate_image` still answers "The image is taking
    too long to generate. Try again later." (last tried twice on 2026-12-15 in `e226bdb`),
    so all are blocked on that tool; the user must decide whether to retry later or accept
    the current plates (and for Carchemish, a hand-painted plate is the other route).
  - The 79-beat art debt stays within its 257 cap and needs the same tool to shrink; the
    user decides whether to retry later or leave the debt.
  - Local-water art (needs a new image if authored; blocked on the same tool) and the audio
    owner for each new place are product calls for the user. Tarsus owns four beds since
    2026-12-15 and no longer borrows Carchemish.
  - M9l-T06 copy read (CONTENT §4 budget, codex unlock order, ruler references) and the
    human Act I play session (including the 1280/768 viewport read) stay with the user.
  - `docs/ASSETS.md` §1.6, §2.12.4, M9l T05/T07/Blocked on the user and `docs/STATUS.md` now
    state each gap, the image-tool blocker and the user decision together.
- **Escort gate verified from the clean tree at `e226bdb`.**
  - `pnpm escort:gate:fast`: 1/1 step, 39 cases, 2.7 s inside the script, **3.37 s wall**,
    exit 0. Skips only `content:lint`, `model:check`, `prose:lint` and `price:check`; each
    scans the whole pack rather than the escort record rules, and all four run in the full
    escort gate and in `pnpm check`. It is a loop path, not a handoff.
  - `pnpm escort:gate`: 5/5 steps, 39 cases, 3.0 s inside the script, **3.65 s wall**, exit 0.
- **Full gate and books.** `pnpm check`: **53/53 gates, 351.6 s gate wall (352.1 s shell
  wall), exit 0**, 277.7 s at reference speed inside the 340 s budget. `pnpm art:ledger --
--check`: 368 reviewed, 0 problems, 1518 beats, 0 missing, 0 stale, debt 79 (cap 257).
  `pnpm art:ownership`: 368/368 shipped plates pass, 4/4 repaint fixtures and 1/1 defect
  fixture rejected, 0 content problems. `pnpm docs:check`: 0 problems. One earlier full run
  failed at `test:coverage` because an interrupted run left the coverage directory locked;
  removing the ignored `coverage/` directory cleared it and the clean rerun passed 53/53.
  `public/art/mycena-workshop.jpg` was not touched. README, AGENTS, STATUS, TOOLING §14.7
  and M9l gate times and blocker notes now match this run. Committed on local `main`, not
  pushed.

## 2026-12-15 — Image generator retried on user request

- **Retry:** two `generate_image` calls tried `art.tarsus.gate` again: one with the v8 prompt
  from `pnpm art:prompt` (`--region-key tarsus --type day --compact`) and one short prompt.
  Both answered "The image is taking too long to generate. Try again later." No image was
  produced and no art file changed.
- **Status:** no difference from the earlier retries. The 36 city plates, the three Knossos
  plates and Carchemish's borrowed `art.emar.night` stay blocked as recorded in
  `docs/ASSETS.md` §1.6 and M9l T05/T07. `public/art/mycena-workshop.jpg` was not touched.

## 2026-12-15 — Image generator retried again

- **Retry:** one more `generate_image` call tried `art.tarsus.gate` with the v8 prompt from
  `pnpm art:prompt` (`--region-key tarsus --type day --compact`). It answered "The image is
  taking too long to generate. Try again later." No image was produced and no art file
  changed.
- **Status:** same as before. The plate gaps stay blocked as recorded in `docs/ASSETS.md`
  §1.6 and M9l T05/T07. `public/art/mycena-workshop.jpg` was not touched.

## 2026-12-16 — Miletus, Wilusa and Aleppo get their own ambience beds

- **Built:** twelve beds through `pnpm audio:build` — four each for Miletus, Wilusa and
  Aleppo (`audio.ambient.<city>.gate`, `.market`, `.temple`, `.night`), using the Tarsus
  pattern and the existing CC0 sources, generated wind and room tone. The build measured
  every bed audible and wrote `assets/audio/manifest.json`; `audio:check` reads **42 assets,
  0 errors**.
- **Wired:** `src/ui/audio.ts` maps each city's places to its own beds, its map day to
  `.gate` and its night to `.night`; no place falls to silence or the sea bed any more.
  `src/ui/audio.routing.test.ts` now covers Miletus, Wilusa and Aleppo day and night, each
  place's own bed, no borrowing, and the same loudness band (24 tests, all pass).
- **Older beds:** the rebuild rewrote `carchemish-market.mp3` and `tarsus-gate.mp3` by a
  loudness-pass difference; both were restored from `HEAD` so no proven bed changed.
- **Docs:** `docs/design/audio.md` §5 lists the twelve beds; `docs/ASSETS.md`, `docs/STATUS.md`
  and M9l T05/Open work now say all five new cities own their ambience. **The audio owner
  sign-off for each new place is still pending with the user**; local-water art stays
  blocked on the image tool. `public/art/mycena-workshop.jpg` was not touched.

## 2026-12-16 — Gate-item close-out re-verified: G37 evidence and G38 user decision recorded

- **G37 (Knossos arrival) proven on the clean tree at `8affff0`.** `pnpm -s vitest run
src/content/arrival-openings.test.ts` passed **3/3** (2.11 s): the Knossos gate opens on the
  name the steward knows, and the cargo question is Ugarit's own gate. No code changed for it.
  `07-issues.md` row G37 and M9q-T24 now carry the command and the 3/3 result.
- **G38 (Rhodes ropewalk stop length) closed as a non-issue by the user's decision on
  2026-12-14.** `07-issues.md` row G38, its reading note and M9q-T25 now cite the user's
  decision; nothing was changed in the game. Every G1–G38 row reads fixed, closed or waived,
  and M9q has 0 unticked boxes.
- **Other open lists stay named, not vague:** M9r statuses are closed except fault 6 (named
  blocker, needs a replay from `sibtu-offer`); M9l open boxes are the 36 city plates, three
  Knossos plates and Carchemish night plate (blocked on the image tool, user decides), local
  water (image tool), the audio owner sign-off for the new city beds (still pending with the
  user — not claimed), the M9l-T06 copy read and the human Act I play session / 1280-768 read
  (user). M9o/M9p/M9k open boxes are tracked story/art/reference work outside the G list.
- **Escort gate re-timed on the clean tree at `8affff0`:** `pnpm escort:gate:fast` 1/1 step,
  39 cases, 3.0 s inside the script, **3.79 s wall**, exit 0; `pnpm escort:gate` 5/5 steps,
  39 cases, 3.4 s inside the script, **4.05 s wall**, exit 0. The fast path skips only
  `content:lint`, `model:check`, `prose:lint` and `price:check`; all four run in the full gate
  and in `check:dev`. It is a loop path, not a handoff.
- **Checks:** `pnpm art:ledger -- --check`, `pnpm art:ownership`, `pnpm docs:check`,
  `pnpm format:check` and the G37 test all pass after this note. `public/art/mycena-workshop.jpg`
  was not touched. Committed on local `main`, not pushed.

## 2026-12-16 — Act I cold-pass plan — systemic fixes, Ugarit audit and browser guards

- Implemented the approved plan: ambience default 0.35 with a mix test; Title Settings panel; copy fixes for ancestors, tongues, Giza and the winter grain share; bounded art frame and scrolling reading layout; non-displacing choice hover with a cue for all 7 intents; post-gate first-step choices via choice-level `nextDialogue`; local scenes return to the place card with `.place-outcome`; Open quarter lands on the city card; crime buttons styled terracotta with a visible "Crime" tag.
- Sibtu: audited the plates, rerouted the bearded-man `art.ugarit.sibtu-need-loom` to residual, and added the canonical brief `docs/design/act-one-character-art-briefs.md` (registered in canon, 32 documents); replacement art stays blocked on the `generate_image` timeout.
- Guards/content: added `tools/clarity-audit.ts` with 4 tests, `src/content/character-art-consistency.test.ts`, `src/ui/choice-semantics.test.tsx`, `tools/ui-tour.ts` (740 nodes × 4 viewports), `tools/ui-flow.ts`, the cold scenario `slice-cold-act-one.json` with `act-one-flow.test.ts`; fixed 8 phrase/label findings; added clarity rubric rules 8–10 and the playtest README cold-pass rule.
- Evidence: the cold real-browser run from the default Wanderer start leaves Ugarit and reaches the Mycenae Act I curtain; 24 screenshots at 360, 768 and 1280 are in `docs/playtests/agent/2026-12-16-cold-act-one/` with report `00-cold-act-one.md`.
- Verification: `pnpm check` **55/55 gates, exit 0** (234 files, 3648 tests; 274 scenarios); `art:review` 368/368; `art:ledger` 1515 beats, debt 79/257; clarity 0 errors/0 warnings; `ui:flow` 0 failures; `ui:tour` 740×4 0 failures; G37 `arrival-openings.test.ts` 3/3; G38 closed as non-issue; `escort:gate:fast` 1/1 step, 39 cases. The run took 730.1 s wall (343.7 s at reference speed, 3.7 s over the 340 s budget on a loaded host).
- Residuals: replacement Sibtu art is blocked on `generate_image`; audio owner sign-off is still pending with the user (not claimed); a human Act I play session is pending; M9r fault 6 stays a named blocker; `public/art/mycena-workshop.jpg` and the smith plates were not touched. Committed on local `main`, not pushed.

## 2026-12-16 — Act I whole-content repair pass

- **Copy standard:** rewrote dialogue and event text across the slice pack to plain, literal speech and narration; named Halab as Aleppo, explained the tax and parcel choices in plain words, removed figurative riddles and invented idioms, introduced every term before use, gave scenes a lead-in, and made every choice name a concrete action and target. Rewrote the affected `road-*`, `act1-dying-man`, `ugarit-belet-temple`, `ugarit-tiro-passage`, `aleppo-kuwalanaziti-gate` and wild/place text; locale catalog rebuilt to 4023 keys, 0 problems; `prose:lint` 0 errors, `clarity:audit` 0 errors/0 warnings.
- **Payoffs and closure:** terminal choices now close inside the scene through `sceneClosure` with a closing step and one button, a visible and accessible "Ends conversation" tag, and return to `screenAfter` on dismiss. Removed the "Scene result" card, the top toast for dialogue results and dialogue in place sheets. Tiro's changed aim shows the trust loss in the choice text and outcome; a work day shows a sticky note with pay, health and the next day; help hints dismiss and persist.
- **Scheduler, journey, arrival and map:** `fireDue` returns early while a scene is pending or conflicted and `applyEvent` queues a due scene behind an open scene; `endScene` resumes the journey without forcing the next day; every destination has its scoped `onArrival` event and scene; multi-leg known-route paths chain legs and show legs, total days and first leg; wild map landmarks open a place card; route shortfalls show in red with missing goods named; fixed a corrupted `className` in the route card.
- **Terrain-matched art:** added four 1248×832 day plates with ownership bands and reviews: `travel-road-departure.jpg`, `travel-dry-well.jpg`, `travel-toll-table.jpg`, `travel-sealed-parcel.jpg`, wired to the matching `road-*` beats. `art:review --check` reads 372 plates, 372 reviewed, 0 problems (209 pass, 163 residual, 247 residual notes); `art:ownership` 372/372 shipped pass; `art:ledger` 1515 beats, 0 missing, 0 stale, debt 79/257. `dry-well` passes; the other three are residual with named defects in `docs/ASSETS.md` §1.6.
- **Guards:** added scheduler queued-scene test, `deriveKnownRoutePath` leg-chain test, arrival-opening coverage for every destination and extra follow-up, map hint persistence and multi-leg card DOM tests, red shortfall DOM test, and work sticky-note store test; `tools/ui-flow.ts` updated for the closing step and `tools/ui-measure.ts` reports CDP exception descriptions.
- **Docs and playtest:** added `docs/design/act-one-deferred-payoffs.md` (open Act I threads and every `promise.*` settling file), `docs/playtests/agent/2026-12-16-act-one-repair/00-act-one-repair.md` with six 360/768 browser captures (Amnit closing step, multi-leg card, wild cave card; all fit the viewport with no horizontal overflow), updated `docs/ASSETS.md` and `docs/STATUS.md`, and synced generated design docs. G37 remains proven by `arrival-openings.test.ts`; G38 remains closed as a non-issue; `escort:gate:fast` is unchanged.
- **Residuals:** the 36 city plates, three Knossos plates and Carchemish night plate stay blocked on the `generate_image` timeout; audio owner sign-off stays pending; a human Act I play session stays pending; the three residual road plates wait on repaint. `public/art/mycena-workshop.jpg` and the smith plates were not touched. `README.md` and `screenshots/act-one/` were left as they were.
- **Verification:** `pnpm check` **55/55 gates, exit 0**, 374.6 s wall (316.6 s at reference speed, inside the 340 s budget); the suite runs 3660 tests in 234 files and 274 scenarios, every coverage floor held. `story:audit`, `price:check`, `beatArt.test.ts`, `art:review --check`, `art:ledger --check`, `art:ownership`, `docs:check`, `format:check`, `locale:check`, `canon:check`, `ui:a11y`, `ui:flow` and `ui:tour` all pass. First full run caught five issues that were fixed before the green run: a non-money node naming One shekel (reworded), two British spellings in road-toll copy, a repeated beat plate in road-people and road-water (second beats given existing matching plates and their reviews re-sealed), the hint dismiss button inheriting dark ink on the dark map hint (now inherits the hint colour), and the scheduler queue callback lacking coverage (test now covers an existing future queued copy). `public/art/mycena-workshop.jpg`, the smith plates, `README.md` and `screenshots/act-one/` were not touched. Committed on local `main`, not pushed.

## 2026-12-16 — Escort gate fast path exercised; G37 and G38 trackers re-checked at f72cbd7

- **Escort fast path proven by running the real entry points at `f72cbd7`.** `pnpm escort:gate:fast` (the `--fast` path in `tools/escort-gate.ts`) printed fast mode and skipped only `content:lint`, `model:check`, `prose:lint` and `price:check`; it passed **1/1 step, 39 cases, 2.4 s inside the script, exit 0**. `pnpm escort:gate` passed **5/5 steps, 39 cases, 3.0 s inside the script, exit 0**. The fast path saves the four whole-pack scans while keeping every escort test; no code change was needed.
- **G37 re-run and its count corrected.** `pnpm -s vitest run src/content/arrival-openings.test.ts` passed **4/4 tests (1.83 s), exit 0** at `f72cbd7`. The tracker and M9q still said 3/3 from before the repair pass added the arrival-follow-up test; the row, M9q-T24 evidence, cold-pass note and STATUS now read 4/4 at `f72cbd7`, with the earlier 3/3 kept as the cold-pass result.
- **G38 stays closed as a non-issue.** `docs/playtests/agent/2026-12-13-act1-whole-act/07-issues.md` row G38 reads "closed, non-issue — user decision 2026-12-14" and M9q-T25 is withdrawn; M9q has 0 unticked boxes. A search of the trackers, M9q, STATUS and other docs found no outstanding-list mention for G37 or G38.
- **Docs updated:** `07-issues.md`, `M9q-act-one-playtest-repairs.md`, `00-cold-act-one.md` (G37 evidence counts), `STATUS.md`, `TOOLING.md` §14.7 (latest escort-gate run) and this entry. No game code changed; `docs:check`, `format:check` and `canon:check` pass. `README.md`, `screenshots/act-one/`, `public/art/mycena-workshop.jpg` and the smith plates were not touched. Committed on local `main`, not pushed.

## 2026-12-16 — Act I art repaint pass: 42 generated, 39 installed, 3 rejected

- **Generated:** 42 images built through `pnpm art:prompt` with the style v8 compact prompt contract (city and date, anatomy rule). Every generation attempt is archived under `assets/exploratory/art-2026-12-16/`.
- **Installed:** 39 images — 35 of the 36 Tarsus, Miletus, Wilusa and Aleppo city plates, Knossos `hero` and `palace`, the Sibtu `art.ugarit.sibtu-need-loom` plate, and the new `art.carchemish.night` plate (`public/art/carchemish-night.jpg`, 1184×880). The 38 replaced old plates are archived under `assets/exploratory/superseded/2026-12-16-art-repaint/`. All 38 existing alt lines and the new catalog entry were updated in `src/ui/art.ts`; `art.carchemish.night` is in `content/art-scene-types.json` and replaces `art.emar.night` in Carchemish's destination night passage and four night ambient files, while `art.emar.night` is Emar-only.
- **Rejected and kept old plates:** `sibtu-portrait.jpg` (signature, thatched roofs, still reads near sixty, jointed loom), `knossos-record.jpg` (writing boards, script, roofed room) and `aleppo-abdi-milku.jpg` (modern white shirt and buttons, ships, buckle and crossguard). Their old reviews stand.
- **Reviews and catalog:** all 373 plates have sealed reviews: **213 pass, 160 residual, 321 named residual notes**. Four installed city plates now pass (`art.tarsus.temple`, `art.tarsus.landing`, `art.tarsus.tuwatta`, `art.miletus.iasos`); the other installed city, Knossos and Sibtu plates stay `residual` with named defects (crenellated walls, thatch or tiled roofs, triangular sails, columned temples, paper/books/quills, later dress, signatures). The new Sibtu `need-loom` shows a mid-thirties woman weaver but stays residual (button placket, jointed frame loom, doorway ship) and unrouted. `art.carchemish.night` is residual (crenellated wall and towers, thatched gatehouse, triangular lateen-style ferry sail, lower-corner signature). The 79-beat art debt stays within its 257 cap. The image generator reached its 42-image limit, so no further retries ran.
- **Docs updated:** `docs/ASSETS.md` §1 and §1.6, `docs/STATUS.md`, `docs/milestones/M9l-act-one-destinations.md` (T05 and T07, blocked/open-work lists), `docs/design/act-one-character-art-briefs.md` (Sibtu audit) and `assets/exploratory/README.md`. Human art sign-off, local-water art, audio owner sign-off, copy read and a human play session remain open; audio, `public/art/mycena-workshop.jpg`, the smith plates, `README.md` and `screenshots/act-one/` were not touched.
- **Checks and fixes:** `art:review --check` reads 373 plates, 373 reviewed, 0 problems; `art:ownership:derive` and `art:ownership` pass 373/373; `art:ledger --check` reads 1515 beats, 0 missing, 0 stale, debt 79 (cap 257); `tools/art-ownership.test.ts` and `src/content/character-art-consistency.test.ts` were updated for 373 plates and the new Sibtu residual wording. The first full `pnpm check` caught two issues, both fixed before the green run: Prettier flagged `content/art-ownership.json`, and `src/ui/copy.test.ts` flagged the British spelling "armour" in the updated `art.aleppo.gate` alt (changed to "armor", with the review's residual wording and plate hash refreshed). Final `pnpm check`: **55/55 gates, exit 0**, 535.3 s wall, 301.6 s at reference speed (inside the 340 s budget), 234 files and 3661 tests; `docs:check` and `format:check` pass.

## 2026-12-16 — Act I gap repair, copy/transition pass and final playtests

- **Gaps fixed:** Ada's smithy hub choice now matches the bench ask; `CounselSchema` has an optional `when` evaluated in `deriveScene` and the counsel handler, and Sibtu's counsel answer hides after `sibtu.cloth-settled`; scene-less storylets carry their `title`/`description` into the sticky day note. Added regression tests in `dialogue.test.ts`, `gameStore.test.ts`, `App.render.test.tsx` and `act-one-copy.test.ts`.
- **Copy and UI:** applied the slice copy/choice/transition pass (clarity 0/0), added `outcome` lines to the Act I naming closes, regenerated locale (4030 keys), fixed day-note centring/contrast/z-index, toast contrast/z-index, map and skip-link contrast, and 360 enlarged-text nav wrapping. Updated `content/terminals.json` for `patrol.bribed`, the gate-queue bench approval, schema, choice-coverage baseline and art-review hashes (verdicts unchanged).
- **Playtests:** real-browser runs under `docs/playtests/agent/2026-12-16-act-one-final/` reached all fifteen destinations to the Act I curtain (day 328, 25 shekels, bag promise settled day 318), 18 people/arc entries, 13 low-purse pressure steps including a finished road conflict, and 360/768/1280 UI/night/evening probes; 109 captures and the report are in that folder.
- **Trackers:** G37 stays done with `arrival-openings.test.ts` 4/4; G38 stays closed as a non-issue per the 2026-12-14 user decision; M9l T08 notes the agent evidence while human sign-off boxes stay open. `docs/STATUS.md` records this pass.
- **Verification:** final full `pnpm check` **55/55 gates, exit 0**, 451.3 s wall (305.0 s at reference speed, inside the 340 s budget); `docs:check`, `format:check`, `art:review --check` (373/373), `art:ledger --check` (0 problems), `art:ownership`, `content:guard`, `model:check`, `prose:lint`, `bench:check`, `schema:check` and `coverage:choices` pass; `escort:gate:fast` 1/1 (39 cases) and `escort:gate` 5/5 pass. Temp runner scripts removed; no art repaint, audio, `public/art/mycena-workshop.jpg`, smith plates, README or screenshots touched. Human art sign-off, local-water art, audio owner sign-off, copy read and human play session stay open. Committed locally, not pushed.

## 2026-12-16 — Pre-human Act I bug hunt

- Ran the real app in headless Chrome with real clicks across cold starts, all 44 checkpoints, all 15 destinations at 360/768/1280, deep Ugarit/Cyprus/wild/Sibtu runs, road journey and conflict, wide 1440/1920, largest text, 640×400 zoom, zero purse, contracts, held booking and market theft.
- Fixed 13 defects in `shell.css`, `map.css`, `roads.css`, `theme.css`, `MapScreen.tsx`, `ComfortControls.tsx`, `SettingsScreen.tsx`, `gameStore.ts`, `playtest.html` and two dialogue packs: vitals wrap/visibility, place-link target, hint/map/caption/feedback overlap and ledger Dismiss, tab wrapping, in-run Reading control and two-control sync, boat copy spacing, 360 roads overflow, phone quarter 3:2 marks, Miletus market mark hit, short-screen map stage, terminal outcomes, devmap closure and favicon 404.
- Added regression cases in `layout.test.ts`, `App.m9q.dom.test.tsx`, `act1-closeout.test.ts` and `carchemish-register.test.ts`; focused run 52/52 and `pnpm typecheck` pass.
- Evidence: `docs/playtests/agent/2026-12-16-pre-human-audit/` (report, checklist, raw findings, 325 captures); temporary audit scripts removed. Human art sign-off, local-water art, audio owner sign-off, copy read and human play session stay open.
- Verification: final `pnpm check` **55/55 gates, exit 0**, 401.9 s wall (326.1 s at reference speed, inside the 340 s budget).

## 2026-12-16 — Pre-human audit follow-up: five non-human open items closed

- **World-map hit targets:** added `src/ui/mapHit.ts` (`MARK_HIT_PX = 24`, nearest by Euclidean distance in screen pixels, deterministic tie-break) and resolved candidates in screen pixels in `MapSketch.tsx` `takeAimedClick`. Exact mark and label clicks still win, open ground still marks a point, and keyboard focus and accessible names are unchanged. Added `mapHit.test.ts` (4) and `MapSketch.hit.dom.test.tsx` (3). Real clicks just off the Hattusa glyph at 1280 (Fit zoom, 10.1 px glyph) and 360 (17.7 px glyph) opened the Hattusa card from non-mark elements (`review-map-hit-*.png`, `logs/review-verification.json`).
- **E5:** `wilds/tomb.json` and `wilds/ruin.json` now pay `good.textile`; the robbed tomb reads "loose pieces of silver"; the other four wild places carry no cloth goods and no wild place names coins. Added E5 tests in `wild-reach.test.ts`, rebuilt the locale catalog to 4030 keys, ticked E5 in `M9o-story-shape.md` and the M9o-T12 E5 check, and added the closure note to `storyline-review-2026-12-13.md`.
- **Road conflict checkpoint:** added `m9-act1-road-conflict.json` (seed `road-conflict-001`, Pylos day 159, 115 silver, `route.pylos-mycenae`, `act1.ambush.road` unset); the `road-conflict` checkpoint now uses it at step 0; added the `playtest.test.ts` eligibility regression; rebuilt 44 checkpoints and the scenario simulation passes. Real UI at 1280 and 360 reached "The road watch" in own-pace mode, clicked Offer silver to "The enemy is driven off", then Step back (`review-conflict-*.png`).
- **Held booking:** real click Give up your place at 1280 and 360 cleared the panel, button and notice, returned the route list, and kept the purse at 98 shekels and the same day (the fare is forfeited); added a DOM cancel assertion to `App.booking.dom.test.tsx`.
- **Evidence and docs:** added tracked `logs/final-check.md` and pointed the report and commands log at it; updated the audit report, checklist, `STATUS.md` and this `WORKLOG.md`; formatted changed JSON and Markdown; removed temporary scripts; committed locally, not pushed. Human-only items were not touched.
- **G37/G38 and escort gates:** G37 proof `pnpm -s vitest run src/content/arrival-openings.test.ts` 4/4; G38 stays closed as a non-issue (user decision 2026-12-14); `pnpm escort:gate:fast` 1/1 step, 39 cases and `pnpm escort:gate` 5/5 steps, 39 cases, both exit 0.
- **Verification:** focused runs 5 files 25 tests and 6 files 308 tests pass; `locale:check` 0 problems; `content:lint` 0 errors, 3 existing warnings. Final `pnpm check` **55/55 gates, exit 0**, 501.4 s wall (269.1 s at reference speed, inside the 340 s budget) — full output in `docs/playtests/agent/2026-12-16-pre-human-audit/logs/final-check.md`.

## 2026-12-17 — Playtest fixes across destinations

- **Layout and images:** `TitleScreens.tsx`/`title.css` put `Choose the road` above `.actions` and pin the desktop footer; `theme.css`, `shell.css`, `scene.css` remove the `44svh/28rem` caps and `object-fit: cover` clipping on story, conflict and prologue plates.
- **Story:** rewrote Belet's temple hymn and arc around the temple court, the steward, the scribe and the three acts; seeded Hannu's sealed tablet before the letter question and removed the later unasked option; added the dying man's `reconsider` node and `journal.act1.dying-man-left`; added Sibtu's two thanks choices; shortened the opening to three daytime beats and the arrival gate to three immediate actions; added thanks/all-right replies to Cypriot ending beats; remapped Byblos dialogue plates off Cyprus/Ugarit art.
- **Systems:** crime offers show deterministic witness state and a `CrimeResultCard` acknowledgement; conflict labels are person-aware with meters, outcome log and a persistent failed-flee message; `ExploreQuote` carries real blockers, `MapScreen` disables impossible trips and keeps refused dispatches open, `MapPlaceCard` lists explicit ways; Tiro unlocks `route.ugarit-cyprus` on advice-toll/advice-work exits, and model-check allows an unlocking route answer.
- **Art:** repainted `art.conflict.guards.fight`, `art.conflict.guards.gate.fight`, `art.conflict.bandits.fight`, five Sibtu cloth plates and `art.ugarit.workshops`; updated `art.ts` alts, `art-reviews.json`, ownership bands and `docs/ASSETS.md` §1.7 with the full-size checklist and wrongly passed plates.
- **Verification:** `content:lint` 0 errors, `clarity:audit` 0, `prose:beats` 0, `prose:ledger` 0, `prose:lint` 0 errors, `model:check` 0 errors, `art:review --check` 0 problems, `card:check` 0, `locale:check` 0, `story:audit` 0, `explore:audit` 0, `map:accuracy` 0, `.map-trip` and `.render`/`.m9q` DOM tests pass, scenarios 278/278 pass. Final `pnpm check`: **55/55 gates passed, exit 0**, 426.8 s wall (322.4 s at reference speed, inside the 340 s budget). Gate follow-ups fixed before the green run: `bench:check` approvals for `temple-hymn` and `mystery-never`; the pinned `variant.ugarit-guards.gate` in `docs/design/crime.md`; `coverage:choices` scenario coverage for Sibtu's thanks answers and the baseline update; `ui:flow` arrival first-step via the `work` node with a 60 s wait budget; and the `slice-sibtu-paid` trust expectation raised from 2 to 3. Real-browser captures at 1920×1080, 1280×900 and 360×800 confirmed no horizontal overflow, `Choose the road` above the actions, `Step ashore`/`Back` inside the viewport, and opening plates rendered whole with `object-fit: contain` and `max-height: none`. G37 re-run on this tree: `pnpm -s vitest run src/content/arrival-openings.test.ts` passed 4/4 (2.23 s), exit 0; G38 stays closed as a non-issue (user decision 2026-12-14).

## 2026-12-17 — Deep no-human playtest of Act I

- **Exercised:** the real app through Vite and headless Chrome CDP with real mouse input: fresh desktop 1440×900 (title → prologue → new-journey form → opening shore → price → Hannu's gate and ledger → Amnit) and fresh phone 360×800 (opening → gate → ledger → work → Sibtu), plus short form viewports 1280×600 and 360×640 and all 44 `public/playtests` saves. Eleven destination arrival scenes and the Belet temple, arc, mystery and short-hymn nodes were rendered on the measure page; the opening story beat grid was measured at desktop and phone widths. No console errors, network failures, horizontal overflow, broken plates or measure-page audit findings appeared; all ten pending saves played through their chained scenes to the map.
- **Found and fixed:** (1) the opening choice “Ask the man with the tally board” named a man the shore beat never introduced; the beat now places a man with a tally board at the head of the mole. (2) Aleppo's gate offered the same tablet question twice (authored choice plus standing counsel) and named a belt tablet absent from the beat; the beat now names the clay tablet in its leather case and the duplicate counsel block is removed. (3) Miletus's landing offered “Ask where the tin on the quay is going” before any tin was established; the premature choice is removed, and the tin question remains reachable through the cargo answer. (4) Tarsus's yard asked where tin came from without naming tin; the beat now names the gray tin ingots on the low table shown in the plate. (5) Sibtu's first answer asserted “You are not from the city” without a fact in the scene; it now asks what brought her to the city. Updated the locale catalog and the five `content/art-reviews.json` passage hashes after looking at the affected plates again.
- **Verification:** `content:lint` 0 errors (3 existing warnings), `clarity:audit` 0 errors/0 warnings, `prose:lint` 0 errors (2 existing long-beat warnings), `prose:beats` 0, `prose:ledger` 0, `card:check` 0, `model:check` 0 errors, `story:audit` 0, `locale:check` 4033 keys/0 problems, `art:ledger --check` 0 problems, `art:review --check` 373/373, `format:check` clean. Final clean `pnpm check`: **55/55 gates passed, exit 0**, 464.5 s wall
  (315.7 s at reference speed, inside the 340 s budget); `test:coverage` 236.2 s passed with
  all coverage floors held. `coverage:choices` baseline and `content:guard` mechanics lock
  were updated for the removed Miletus choice. G37 `arrival-openings.test.ts` 4/4 and
  `pnpm escort:gate:fast` 1/1 (39 cases) pass on the final tree.
