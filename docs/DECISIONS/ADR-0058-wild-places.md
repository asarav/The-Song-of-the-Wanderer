# ADR-0058 — Wild places are authored, gated sites

**Status:** accepted · 2026-12-05
**Related:** [Wild places](../design/wild-places.md) · [Conflict](ADR-0057-conflict-is-an-authored-scene.md) · [Content](../CONTENT.md)

## Context

The journey had two kinds of stop: a destination and its places. The owner asked
for forests, canyons, mountains, caves, tombs and ruins where the traveller hunts,
mines, harvests or forages; the yield feeds them or sells, and a cave or tomb can
give knowledge, goods or a thread. This must fit the Caravaneer/Space Trader loop,
not become a dungeon crawl.

## Decision

1. A **wild place** is a new place kind on an existing destination (`kind: 'wild'`),
   reached by an authored route leg. It is not a new region.
2. Each wild place declares:
   - a `produce` (hunt, mine, harvest, forage) with goods and a quantity;
   - one to three authored `encounters` from the existing archetypes;
   - a `days` cost and an `exit` back to the road;
   - where its yield goes: provisions (Food or Water) or the market.
3. Caves, tombs and ruins may also give **knowledge, goods or a thread**; exploration
   is a reading of the place, never a room-by-room dungeon.
4. **No combat by default**: a wild place's encounter may be avoided, paid or talked
   through, and a hunt uses the conflict grammar only when the content authors it.
5. Variation is **authored ahead**: the engine selects among authored variants from
   clamped conditions (season, phase, stats), never generates one at runtime.

## Consequences

- Content schema adds wild places; `pnpm content:lint` requires produce, days, exit and
  a destination that also has a route.
- `pnpm wild:check` (new gate) proves every wild place has produce, an exit and an
  encounter, and every art plate for a wild kind has a review.
- Scenarios: harvest feeds provisions, harvest sells at a market, a tomb yields a
  thread, and no wild place starts a fight by default.

## Alternatives rejected

- A separate dungeon mode: it would be the crawl the spec excludes.
- Random resource nodes: they would be radiant content, which is out of scope.
