# ADR-0042 — Transport availability is authored, derived and never a vehicle tree

**Status:** Accepted · **Date:** 2026-11-30 · **Milestone:** M7-T07c

## Context

T07a/T07b gave each route authored scheduled services. A service already has an owner, a
mode, a hold, a fare, a cadence, an authored cancellation and an authored delay. That covers
a boat that does not sail and a sailing that is late, but not an arrangement that exists for
some travellers and not others: a merchant house's priority berth, a carrier who will take a
name the house knows, or a place held for someone who has done the work.

The obvious wrong turn is a transport-upgrade tree: a second progression layer with ranks,
purchasable speed and capacity, or a parallel ledger of "transport points". That would add
save state, a new screen and a mechanic with no pillar behind it.

## Decision

1. **A service may carry one authored availability condition.** `RouteServiceSchema` gains
   optional `availableWhen` and `unavailableNote`. The condition uses the existing DSL; no
   condition atom is added.
2. **Availability is derived, never stored.** `deriveService` evaluates the condition against
   the current save and exposes `available` plus the authored note. There is no transport
   ledger, upgrade rank or background carrier economy.
3. **An unavailable service cannot be booked.** `book` returns the authored note and changes
   nothing. The Travel screen disables it and shows the same note.
4. **A booked place survives later unavailability.** The booking is a paid right for its
   departure day, as it is for a later cancellation or delay. The condition is evaluated when
   the place is offered, not used to revoke a place already taken.
5. **An upgrade is a different authored arrangement, not a modifier.** A priority berth may
   have its own fare, cadence, hold, owner and condition. It does not raise a stat, unlock a
   universal vehicle or change another service retroactively.
6. **Caravans use the same shape.** A land service is a route service whose mode belongs to
   that route. The playable caravan waits for an overland destination; no new destination is
   invented to satisfy T07c.

## Alternatives considered

- **A transport ledger with ranks and upgrades.** Rejected: new save state, a second
  progression system and a UI with no active milestone pillar.
- **Content-only flags on the existing sailing.** Rejected: a flag could hide text, but it
  would not make the arrangement genuinely unavailable at the booking command or produce one
  authored reason in both the command and the screen.
- **Changing a service's fare or capacity after a relationship improves.** Rejected:
  snapshotted booking terms already protect the player from silent price changes; a second
  service is clearer and leaves the old arrangement intact.
- **A global vehicle mode.** Rejected by the route template and the historical rule: modes
  are authored per corridor, not a universal transport technology.

## Consequences

- One optional condition and one derived view field; no save migration.
- Content can author a better arrangement for a known trader without adding a progression
  layer.
- A service becoming unavailable after booking does not strand the traveller: the booked
  place still boards on its day.
- Any future multi-departure or carrier-economy work needs a new decision, not a quiet
  widening of this field.
