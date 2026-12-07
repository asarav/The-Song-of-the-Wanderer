# ADR-0068 — Travel is generated from archetypes

**Status:** accepted · 2026-12-06
**Related:** [Direction](../DIRECTION.md) · [ADR-0069](ADR-0069-distance-and-pace-make-days.md) · [Road and quests](../design/road-and-quests.md)

## Context

Every crossing carried fixed waypoint stops and a required checkpoint. The same road
offered the same scene in the same order, and a patrol could appear anywhere because
it was a scheduled stop. The approved direction asks for generated travel from a deck
of authored archetypes, with patrols only where the fiction supports them.

## Decision

- A route is a corridor with distance and a mode pace. Its days and legs are derived
  (ADR-0069).
- Travel draws one or two scenes per leg from twelve to sixteen authored archetypes,
  each with three to five variants.
- A route's authored deck and weights select the variants; no route invents a second
  event entity.
- A patrol is offered only near a coast, an approach or a river, and only with
  pressure, contraband or a warrant.
- A scripted ambush, an enforcer or a faction boat comes from an open thread.
- The required waypoint checkpoint is removed from routes and generation. A waypoint
  remains a map and landfall fact, not a scene that must fire.

## Consequences

- A crossing varies without a new written branch for every possible day.
- Every drawn scene is still authored, reviewed and budgeted.
- A patrol that has no authored condition cannot appear; it is not a random tax.
- Old checkpoint and forced-stop scripts are deleted or rewritten.
