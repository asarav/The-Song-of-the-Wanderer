# ADR-0056 — The collapse is a reset, not a stat wipe

**Status:** accepted · 2026-12-05
**Related:** [The collapse](../design/collapse.md) · [Acts](ADR-0053-an-act-ends-and-the-next-begins.md) · [Points of no return](ADR-0054-points-of-no-return.md)

## Context

Acts III–V were planned as consequences of the collapse, but nothing reset. A
traveller arrived in Act III with every route, crew and relationship intact, and the
world changed around them without changing them. The owner asked for a reset like
FFVI's point of no return: not the stats, but the network — routes, caravans, crew,
relationships and the quest lines that depended on the pre-collapse world.

## Decision

1. **Stats carry.** Body, Wits, Presence, health, honor and languages survive the
   collapse. The traveller is the same person.
2. **Infrastructure does not.** At the authored collapse event, trade routes close,
   caravans and crew scatter or are lost, factions re-form, and every relationship
   must be rebuilt.
3. **Every pre-collapse thread declares its post-collapse fate** in content: `kept`,
   `lost` or `changed`. There is no automatic reset and no engine guess. A thread
   without a declared fate fails the collapse check.
4. **Routes and places change on the map**: old roads close, new ones open, and the
   map the player knows is partly wrong afterwards.
5. **Quest lines that depended on pre-collapse infrastructure** fail or change, and
   some can be re-taken under new conditions; a line may depend on a prior act.
6. **The reset is authored and shown:** the journal records what broke, who is gone,
   and what still stands.

State: `narrative.collapse` records the day of the collapse and each thread's fate.
Content: `collapse` declarations on promises, arcs, contracts and routes.

## Consequences

- Save v19 adds the collapse record; v18 migrates to no collapse (Act II).
- `pnpm story:check` gains a reset scenario: every open thread has a declared fate,
  a saved game with a pre-collapse promise round-trips into Act III, and a route
  closed by the collapse is not offered afterwards.
- `pnpm continuity` gains a collapse check: no post-collapse scene reads a destroyed
  place as if it still stood.

## Alternatives rejected

- Wiping stats too: the traveller would be a different person, and the mystery would
  heal by amnesia.
- Automatic loss of everything: it would make the reset a punishment, not a story.
- No reset: the second half would be the first half with new dates.
