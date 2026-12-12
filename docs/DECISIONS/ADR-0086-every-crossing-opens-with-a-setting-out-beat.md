# ADR-0086 — Every crossing opens with a setting-out beat

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0046 (the road is an event chain)

## Context

A crossing began on the road itself. The first beat the player saw was a drawn leg
encounter: a squall, a patrol, a quiet anchorage. Nothing showed the load going aboard,
the gate, the crew or the bow turning out of the harbor. A player who spent a fare and
set out had no scene for the act of setting out.

The decks also could not carry one. `road:audit` holds a route deck to three to five
archetypes, one to two drawn scenes per leg, and one priority for a pool; a departure
event put into a deck broke all three.

## Decision

1. **One setting-out beat, at the first day of every crossing.** `generateSlots` places
   one scene at `departDay`. It is not a leg scene: `road:audit` exempts it from the
   deck rule and from the per-leg count, and fails if it is drawn on any other day.
2. **It comes from an authored pool, not from a route deck.** Every storylet with
   `archetype: "archetype.departure"` is a candidate. Ground decides the kind of
   setting out (sea or road) and `tags` decide the length (a short hop or a long haul).
   A route author varies the beat by authoring more variants; a deck is not touched.
3. **It is chosen without the random streams.** The pick is a hash of the route, the
   day and the band. A crossing therefore draws exactly the encounters it drew before
   this rule, which keeps every seeded save and every checked-in scenario fixture on the
   same road, and still gives a different variant on a different day.
4. **Two scenes per variant.** The scene itself, then a closing beat, which is the shape
   `model:check` requires of a road dialogue.

## Consequences

- A crossing opens on the act of leaving, and the rest of the road follows as before.
- Because the setting-out beat takes no draw, a change to its wording or to the number
  of variants never changes the encounters of a seeded run.
- A route that wants its own departure prose must add variants to the pool and filter
  them by ground or by scope; the pool is shared, so the wording must read on any coast.
- The four current variants are written for the slice's coast, gates and harbors. A
  region with a different shape of departure (a Nile quay, a mountain pass out of
  Hattusa) should add its own variant rather than stretch these.
