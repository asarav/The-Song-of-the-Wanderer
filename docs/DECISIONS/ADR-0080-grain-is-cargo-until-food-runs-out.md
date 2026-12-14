# ADR-0080 — Grain is cargo until Food runs out

**Status:** accepted · 2026-12-08
**Amends:** [ADR-0014](ADR-0014-one-reserve-and-grain.md)
**Related:** `docs/design/stakes-and-provisioning.md`, `src/engine/world/survival.ts`, `src/engine/narrative/journey.ts`, `src/engine/kernel/reduce.ts`

## Context

Grain was doing two jobs at once. It was a tradable cargo good, and it was also
food: a passage removed `mode.provisions` measures at departure, and a market let
the traveller open a measure into a Food day at any Food level. The same crossing
therefore behaved differently depending on whether it began through `travel`,
`book` or `explore`, and a traveller with a full Food skin could still spend
grain as if the skin were empty. That is not a reserve; it is a second, hidden
food counter.

The game's survival model is deliberately coarse: one Health track, Food and
Water as day-counts, and no per-step hunger simulation. Grain should support
that model by giving a bad road one more leg of grace, not by becoming a market
conversion or a second inventory rule.

## Decision

- **Grain is cargo first.** Buying, selling, carrying and delivering grain never
  changes Food. Boarding, booking and exploring never remove grain.
- **One owner spends supplies.** `spendSupplies` in `src/engine/world/survival.ts`
  spends Food first. If a leg or a rest still needs Food, it opens exactly enough
  carried `good.grain`, one measure per missing Food day, and then spends the
  cost. No other handler decides when grain becomes food.
- **No manual conversion.** The `provision` command accepts only `food` and
  `water`. The market has no “open a measure” button. Grain is opened by the road
  or by a rest, never because the player clicked a market action.
- **Hunger needs an empty reserve.** Food at zero does not add `aff.hunger` while
  grain remains. Hunger applies only when Food and carried grain are both zero.
  A grain reserve is shown beside Food so “Food 0 · Grain 2” is legible.
- **The transition is announced.** A `GrainOpened` event records the measure
  count, the remaining grain and whether it was a leg or a rest. The store turns
  it into a plain line: “Your Food ran out. You opened 2 measures of grain; one
  measure remains.”
- **No save migration.** Food, Water and inventory already exist. An old save with
  Food 0 and grain in the hold is a valid reserve state. Removing `provisions`
  from route content changes content, not the save shape.

## Consequences

- Grain's market price is a trade decision again, not a disguised food price.
  A player who buys grain for a crossing is buying a last-resort reserve that can
  still be sold if the crossing goes well.
- The road can be lost to a bad run of food and water without the run ending;
  grain extends the margin but is consumed in the same authored supply step.
- The UI must show the reserve and the transition. A silent inventory reduction
  is a bug even when the state is correct.
- Removing `provisions` is a mechanics change: `pnpm content:guard --update`
  must record the reason, and every scenario that assumed departure consumption
  must be re-authored to the new rule.
