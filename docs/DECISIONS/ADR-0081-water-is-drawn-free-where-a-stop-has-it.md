# ADR-0081 — Water is drawn free where a stop has it, and sold where it does not

**Status:** accepted · 2026-12-10
**Related:** `docs/design/stakes-and-provisioning.md`, `src/engine/content/schema.ts`, `src/engine/kernel/reduce.ts`, `src/engine/world/survival.ts`, `src/ui/MarketScreen.tsx`

## Context

The market sold every waterskin for 1 shekel. The copy said the price was for the
filled skin, but the rule was flat: a traveller at the Orontes could not fill a skin
without a seller, and a run with an empty purse could not drink in a town that had
water in the street.

Water carriers are a real trade. What they sell is the filled skin and the service of
carrying it, not the water in a public river. A flat price made the water, not the
work, look like the good.

A second flat rule, one free skin a day at every market, was also wrong. Water access
is a property of the **stop**, not of the market: the drawing shows a sea for a port,
and a sea is not a well. A hill citadel that keeps its cisterns behind its own gate
should not give a stranger a free skin because it has a stall.

Free unlimited water would remove supply planning from the road. One skin a day, and
only where the stop has a reachable source, keeps the tension on a long crossing while
letting a town's water be a town's water.

## Decision

- **Every stop declares its water.** A destination carries `waterAccess`: a `river`,
  `well`, `spring` or `coast` with a name, or an explicit `dry` marker with a note. The
  field is required. The engine never guesses from `localMap.water`, and no stop is
  silently dry.
- **A source stop gives one free skin a day.** The first waterskin of each calendar day
  costs nothing. Every further skin that day is 1 shekel from a seller. The day of the
  last free draw is `player.flags['supply.free-water-day']`.
- **A dry stop sells every skin.** There is no free draw, not even the first of the day.
  The market note names the dry reason and the button says the shekel price. Mycenae is
  the Act 1 dry stop: the citadel keeps its cisterns, the lower town has no public well,
  and a stranger buys a filled skin.
- **The seller's price is for the work.** One shekel buys a filled skin carried to the
  buyer. The copy says this in both states, so the price never claims to be the water.
- **Supplies stay outside cargo.** Food and Water are day-counts with their own cap,
  never minas. The cap is `supplyCapacity(state)`: six tenths of the caravan's hold,
  rounded, never above the schema's 12-day ceiling. At the starting 20 minas it is 12
  days; a smaller caravan carries fewer spare days. The market shows "water X of N" and
  disables the button at N; the handler refuses the same N.
- **No save migration.** `player.flags` and `player.capacity` already exist. The cap is
  derived on read, so an old run with a smaller hold reads the smaller cap.

## Consequences

- The 1 shekel water price is a convenience and a top-up at a watered stop, and the only
  water at a dry one. A traveller with no silver can still drink at a source stop.
- A long crossing cannot be provisioned for free at one stop: one skin a day is a
  trickle, so the player still buys spare skins or waits days.
- A new destination must state its water before it can validate. A dry stop is a content
  decision with a name and a reason, not a silent engine default.
- The market has two distinguishable states, free-at-source and paid-only, with copy
  that names the source or the dry reason.
- Tests cover free at a source, paid at a dry stop, the next-day refill, and the
  capacity ceiling at the displayed number.
