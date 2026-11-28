# ADR-0022 — Time is derived; only exceptions are stored

**Status:** Accepted · **Date:** 2026-11-28 · **Milestone:** M5
**Related:** `WORLD_MODEL.md` §10, `DATA_MODEL.md` §7 and §14, `SCALING.md` §5–6,
`src/engine/time/timeline.ts`, `src/engine/world/dayContext.ts`

## Context

The engine already knew the day (`calendar.day`) and the season of a *destination* only
through hand-written copy. The timeline design calls for eras, regional phases, seasons,
local observances and astronomy. The tempting implementation is to write the current era,
the phase of every region and the season into the save whenever a day passes.

That would be wrong twice. It duplicates authored data into every save, so a content patch
that fixes a phase date never reaches an existing run. And it creates a second source of
truth: an override, a stale field and an authored table can disagree, and nothing in the
code says which one wins.

## Decision

Era, region phase, season, climate, observance and astronomy are **functions of the
calendar day and authored tables**. They are never persisted.

- `world.phaseOverrides: Record<RegionId, PhaseId>` is the only persisted timeline value.
  It exists because an event may move a region to a phase before its authored date, and an
  exception is future information the table cannot know.
- `DayContext` is derived on demand from the state and the content index. Nothing reads a
  stored context.
- The derivation takes a **structural source** (`TimelineSource`: read-only maps of
  eras, phases, seasons, observances and astronomy), not `ContentIndex`, so the content
  registry can call it without an import cycle.
- Timeline modifiers feed the existing modifier paths: market prices multiply through
  `marketMultiplierAt`, road risk adds through `riskDeltaAt`, and a season's route rules
  close through one `routeProblem`. No new state tags, no new chips on the Port screen.
- Weather is presentation chosen by `hash32(seed|day|weather|region)`. It never draws from
  a seeded stream, so reading the sky cannot change which encounter comes next.

## Consequences

- A save carries the day and the exceptions, not the world's mood. Timeline fixes are
  retroactive by construction.
- `deriveDestination` must keep its output byte-identical when a destination has no
  phase states; the slice's phase states author the same places and roads so the screen
  does not change (golden view test).
- A phase table is content and is validated: gaps, overlaps, transitions outside the
  range, season tables that do not tile the year, observances on impossible days, and
  astronomy visible nowhere are all `timeline:validate` failures.
- The save format moves to v8 for the *world partition* (facts, overrides, pending,
  market modifiers, rumor deliveries). ADR-0007's "v2" was the partition name, not the
  format number; that ADR is amended rather than renumbered.
