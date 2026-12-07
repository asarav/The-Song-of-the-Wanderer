# ADR-0071 — Unknown travel is a fogged point

**Status:** accepted · 2026-12-06
**Related:** [Direction](../DIRECTION.md) · [M9h](../milestones/M9h-unknown-map-and-landfall.md)

## Context

Unknown ground was chosen by naming a bearing and a distance, or by picking a road
that had not been learned. The map could reroute around water and still call the
arrival a crossing. Fog cleared as a side effect of the sketch, not as knowledge.

## Decision

- Unknown travel starts by marking a fogged point on the map, never by naming a
  bearing or a distance.
- If the path meets uncrossable water or ground, the map cancels and asks for another
  point. There is no automatic reroute.
- Fog clears within sight or through conversation, a document or a road story, and is
  saved as knowledge.
- Arrival is an authored landfall: an existing destination, its people and its scene.
- No coast, market, people, route or geography is generated.

## Consequences

- The player can intend a direction without seeing the far shore.
- `explore:audit` checks the point, cancellation, learning and authored landfall.
- A region that has no authored landfall behind its fog is not ready to be a travel
  target.
