# ADR-0044 — A situation is authored on its scene, not in a parallel list

**Status:** Accepted · **Date:** 2026-11-30 · **Milestone:** M8b-T01

## Context

M8b needs situations to be inspectable as authored data so coverage can check routes,
families, exits, deadlines and preparation. Three shapes were possible:

1. A new `situations/` entity that joins an arc or contract to a dialogue.
2. A per-arc list of situations on the arc definition.
3. An optional `situation` block on the dialogue that already contains the choices.

Options 1 and 2 create a second list of the same choices. The choices, their conditions and
their effects live in the dialogue graph; a parallel list can name a choice that was
renamed or removed, and coverage would then be checking a copy rather than the scene. The
project has already rejected that shape once: counsel coverage reads `resolves` from the
dialogue nodes rather than a separate thread list (ADR-0031).

## Decision

A situation is declared by an optional `situation` block on the dialogue that stages it.
Routes and the exit name a node and a stable choice id in that dialogue. The block records:

- the anchor (an arc and beat, or a contract),
- the kind (`deferrable` or `time-critical`),
- for a time-critical situation, the deadline and its stated consequence,
- the exit choice, its return address and the journal or counsel trace,
- each route's family, the means it reads, and what it costs,
- the preparation paths a blocked route points to.

Deferral uses existing atoms. The situation beat stays current until its authored ending
condition holds; leaving writes a flag or journal trace and the dialogue's `entries` open
the return visit. An unmet ending condition makes `nextBeat` return nothing, so the director
keeps the beat rather than skipping to an ending (and `markStranded` reports the pause, not
a closure). No new save field, no director change, and no route meter.

A time-critical closure is authored: one scheduled event or scene records the missed
opportunity once and reports it. It is not inferred from the calendar after the fact.

## Consequences

- Situation coverage reads the dialogue index directly. There is no second list to keep in
  sync, and a removed choice fails validation rather than coverage silently dropping it.
- The dialogue schema gains one optional block; the save shape does not change.
- A scene that is deliberately left as a character scene rather than a situation stays
  unannotated, and coverage's arc-level findings may need a reasoned baseline entry.
- The studio reads the block from the same dialogue entity it already lists.
- Content that adds a situation must also add a scenario that reaches its exit and one
  route; the pattern is documented in `ways-through.md` and demonstrated by the Cyprus
  collection scene.

## What the prototype taught

The Cyprus collection confirmed the block is enough to author and inspect a confrontation.
Two details changed during the build:

- An unmet ending condition does not hold a *future* beat open; it leaves the current beat
  current. So deferral is recorded by the scene's flag and journal trace, and the beat waits
  at the situation rather than advancing to an ending. `markStranded` reports the pause.
- A route's blocking condition needs `unavailableNote`, or the option is hidden and coverage
  reports a hidden requirement. The scene's own exit is not a route and may not double as
  one.

The scene is reached both from Amnit's conversation (the natural in-play path) and from the
arc beat; coverage reads it once either way.

## Alternatives considered

- **A `situations/` entity.** Rejected: a second list of choices drifts from the scene and
  needs its own validation for no inspection benefit.
- **Situations on the arc beat.** Rejected: a contract or one-off situation has no arc, and
  the beat would duplicate the scene's dialogue id.
- **Inferring situations from scene contracts.** Rejected: a scene contract describes a
  scene, not its routes, deadline, exit or preparation, and prose cannot be checked.
- **New save state for an open situation.** Rejected: the current beat plus ordinary flags
  and journal entries already record the pause (ADR-0041).
