# ADR-0069 — Distance and pace make the days

**Status:** accepted · 2026-12-06
**Related:** [Direction](../DIRECTION.md) · [ADR-0068](ADR-0068-travel-is-generated-from-archetypes.md)

## Context

A mode carried an authored day count. A longer road and a faster horse could both
show the same number of days, and the ground under the road changed nothing. The
approved direction says route distance and mode pace set days and legs, and that a
horse, boat, caravan or pace knack gives fewer days.

## Decision

- A route may author `distance`. A mode may author `pace`.
- The ground has a pace by segment kind: road faster, pass slower, river slower than
  the open sea, approach slightly slower.
- `plannedDays` derives crossing length from distance, mode pace, ground and the pace
  knack.
- `planRoad` composes the derived days with `planLegs` and the drawn scenes, so departure
  stores one plan; the last arrival stays exact.
- A route without distance or a mode without pace keeps its authored day count. No
  save field is added without a migration.

## Consequences

- A longer crossing at the same pace takes more days; a faster mode takes fewer.
- The authored day count remains a fallback, not a second live rule.
- Terrain and water have a visible cost without a new meter.
