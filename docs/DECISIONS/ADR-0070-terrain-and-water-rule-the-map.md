# ADR-0070 — Terrain and water rule the map

**Status:** accepted · 2026-12-06
**Related:** [Direction](../DIRECTION.md) · [M9d](../milestones/M9d-map-accuracy.md)

## Context

The old map had coast, land, borders and rivers, but no authored terrain or water
rule. A lake and a sea were blank ground; a river could be crossed as if it were dry
land. Place marks and labels could drift from the projection, and distance had no
shared scale.

## Decision

- The map uses one projection. Authored geo points, place marks, routes and region
  crops share it; there is no second drawing.
- Coast, plain, hill, mountain, forest, marsh, road, river, lake and sea are authored
  data with provenance.
- A mark sits on its authored position; a label may move to stay legible, a place never
  does.
- The sketch prints one distance scale, and travel uses the same units.
- On foot a river is crossed more slowly. A lake or sea cancels without a boat.
- A boat crosses river, lake and sea, and never land. A road is faster than open
  ground; a river or a pass is slower. Hill, mountain, forest and marsh are drawn ground;
  a mountain blocks an unknown foot line without a known pass.
- Fog is saved knowledge, not hidden truth.

## Consequences

- `map:accuracy` becomes a gate: projection, alignment, scale, terrain, water and fog.
- A new region must author its terrain and water, not only its destinations.
- A generated coastline is not permitted; every landfall is authored.
