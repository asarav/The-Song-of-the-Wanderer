# M5 — World model and timeline

**Status:** Complete — T01–T10 · **Depends on:** M1–M4b · **Architecture:** `WORLD_MODEL.md`,
ADR-0004, ADR-0005
**Goal:** the world can change across centuries through authored phases and events, with
consequences propagating to places, people, prices, routes, and knowledge.

## Non-goals

- Character arcs and lineages (M6).
- Faction politics, culture, and economy depth (M7).
- Studio and long-run analysis UI (M8).
- New regions. M5 re-expresses the slice through the new model.

## Tasks

### M5-T01 — Eras, phases, regional state, and day context

- [x] `EraDef`, `RegionPhaseDef`, `PhaseTransition` schemas.
- [x] `CalendarDef`, `SeasonDef`, `ClimatePhaseDef`, `ObservanceDef`,
      `AstronomicalEventDef` schemas.
- [x] Phase table per region with date ranges and optional preconditions.
- [x] `deriveRegionPhase(world, region, day)` pure and deterministic.
- [x] `deriveDayContext(world, region, day, knowledge)` returns date, season, phase,
      climate, weather flavour, observances, astronomical events, active events, and
      modifiers. It is derived, never saved.
- [x] Destination existence and activity availability derived from phase.
- [x] Validator: phase gaps, overlaps, transitions outside range, observances outside a
      calendar, astronomical events with no visible region.
- [x] Religious and divine events record claims and interpretations, not metaphysical
      facts.

**Acceptance:** Ugarit and Cyprus are represented as one region phase each, and the slice
plays identically through derivation. Jumping to a festival day or a reported eclipse
changes the day context without changing world truth.

### M5-T02 — Facts ledger

- [x] `Fact` schema: subject, predicate, value, validity window, source event.
- [x] Queries: current value, value at date, history for subject/predicate.
- [x] Contradiction primitives: mutually exclusive predicates, unique location, unique
      object holder.
- [x] Facts are not exposed to the UI; only knowledge is.
- [x] Tests: validity windows, revisions, contradiction detection.

### M5-T03 — Knowledge and rumor state

- [x] `KnowledgeEntry` (learnedAt, source, reliability, belief, detail).
- [x] Player knowledge read models: map knowledge, character index, journal eligibility.
- [x] Character memory read model (coarse).
- [x] `learnFact`, `correctBelief`, `distrustSource` operations.
- [x] Tests: false belief persists until corrected; index never leaks unknown facts.

### M5-T04 — Event envelope and registry

- [x] `EventDef` envelope per `WORLD_MODEL.md` §3.
- [x] Kinds: world, regional, local, character, storylet.
- [x] Eligibility: date range, scope, conditions, once, cooldown.
- [x] Priority ordering and deterministic tie-break by ID.
- [x] Content lint: unused events, events with empty effects, follow-up targets.

### M5-T05 — Propagation engine

- [x] Closed `Propagation` vocabulary from `WORLD_MODEL.md` §4.
- [x] Ordered, breadth-first application; clamping emits `PropagationClamped`.
- [x] `afterDays` scheduling; no upward propagation.
- [x] Propagation trace record for debugging and tests.
- [x] Table-driven tests for every propagation kind.

### M5-T06 — Scheduling, follow-ups, and news latency

- [x] Scheduler keyed by due day, stable ID order.
- [x] Date-driven, condition-driven, and event-chained events.
- [x] Rumor delivery: base delay + authored hops; reliability decay.
- [x] No event fires twice unless explicitly repeatable.
- [x] Tests: ordering, lateness, cancellation, save mid-schedule.

### M5-T07 — Destinations, routes, and waypoints

- [x] Phase-specific destination content: intro, places, cast presence, market, routes,
      and event pools (`phaseStates`; flat fields stay the fallback).
- [x] Destination profiles reference climate, culture, language, religion, architecture,
      economy, and currency; no inline copies. Phase state may name the climate lived in.
- [x] Local deltas: destroyed, occupied, festival, quarantine, siege.
- [x] Route states open/risky/closed/seasonal with authored reasons.
- [x] Route segments and waypoints: pass, ford, anchorage, shrine, wonder, battlefield,
      camp, calm place.
- [x] Encounter pools by context and tag; calm/reflection storylets are first-class.
- [x] UI-facing explanation for every unavailable activity, route, or waypoint.
- [x] Tests: derivation composition, delta removal, route closure, waypoint state.

### M5-T08 — Rumor system

- [x] `RumorDef` with variants, distortion, reachable destinations.
- [x] Delivery through player knowledge; presented as reported speech.
- [x] Multiple competing rumors about the same event.
- [x] Tests: latency, distortion, duplicate suppression, correction.

### M5-T09 — Save v8 and derivation guarantees

- [x] Split state into `world`, `player`, `knowledge`, `narrative`, `rng`, `meta`.
- [x] Persist only deltas and learned facts; derive untouched regions.
- [x] Migration from v1 slice saves.
- [x] Round-trip, derivation equality, and "no derived value stored" tests. The format is
      **v8** (ADR-0007 amendment); v7 saves migrate by adding empty world defaults.
- [x] Save size budget asserted for the slice.

### M5-T10 — Re-express the slice and prove scale

- [x] Port Ugarit/Cyprus to phase and event data with zero visible change.
- [x] Author one synthetic world event that propagates to a local event and a rumor.
- [x] Build a 50-year synthetic timeline with 3 regions and 10 events.
- [x] Long-run test asserts invariants and determinism (50 years, every region, weekly step).
- [x] Update `STATUS`, `WORKLOG`, `ARCHITECTURE`, and content docs.

## Demo script

Start the slice; it behaves exactly as in M3. Then jump the calendar to 1207 BCE in the
test harness and watch a synthetic grain crisis raise prices, schedule a rumor, and make
a harbor event eligible — all from data. Save, reload, and repeat identically.

## Exit criteria

- Slice content runs on the general model with no special cases.
- 50-year synthetic run passes invariants across 5 seeds.
- Save v2 round-trips and derives correctly.
- `timeline:validate` catches a deliberately broken phase table.

## Re-homed and accepted debt

- Mobile groups and transport-derived capacity are **M7**, not M5: no economy depth is
  authored before the faction model exists.
- T07's "activities/sites" are **places** throughout (ADR-0012); a place owns its presence
  and actions, and a phase selects which places exist.
- `pnpm content:build` is not built: packs are validated and indexed at load, and the
  generated indexes are a build-time convenience the repository does not need yet.
- Left as accepted debt: 11 legacy scene contracts, 78 art borrowings, audio at M18, and
  the M4-T01/T03 waivers.

## What changed against the original plan

- The canon fact list lives at `docs/design/canon/facts.json`, beside the register that
  names it: `docs:sync` regenerates it from content and `canon:check` reads it there, with
  no second copy at the design root.
- Seasons feed the existing modifier paths (market multiplier, risk delta, route closure)
  rather than adding destination tags or new screen chips.
- Rumor delivery writes knowledge with `source: 'rumor'` and the variant's words; it never
  narrates the truth.
- Seasons feed `deriveMarket` and `assessHazard` through `src/engine/time/timeline.ts`
  directly rather than a separate `world/modifiers.ts`: importing a world file from
  `economy` would close the existing `world → economy → world` loop that the module
  boundaries forbid. One arithmetic path, no second wrapper.
- `EventDef.scope.groups` is not read yet (M7 owns groups); `waypoints` is read by the
  scheduler and the route view. The linter's unused-event check is a warning until the
  coverage tool exists, because one storylet (`evt.ugarit.yada-archive`) is currently
  unreachable and this milestone records it rather than rewriting the slice.
