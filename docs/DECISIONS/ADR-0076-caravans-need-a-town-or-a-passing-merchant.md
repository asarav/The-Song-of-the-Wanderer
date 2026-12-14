# ADR-0076 — Caravans need a town or a merchant passing through

**Status:** accepted · 2026-12-07
**Related:** [M9e](../milestones/M9e-distance-and-pace.md) · [CONTENT](../CONTENT.md) · [ADR-0038](ADR-0038-schedules-are-authored-cadences.md) · [ADR-0069](ADR-0069-distance-and-pace-make-days.md)

## Context

The Roads sheet used to replace its modes with scheduled services whenever a route had
any. On an inland road that meant the caravan and horse cards hid the cheaper own-pace
way, so the interface quietly presented a carrier as the normal choice. A caravan is not
normal everywhere: a large settlement has one, but a small place only has one when a
merchant is actually passing through. Sea passage is different; a harbor either has a boat
or it does not, and the boat's presence is not a settlement-size privilege.

Kind was the first answer, but it was not truthful: `port` described every harbor,
including small landings that should not keep a caravan. A place's size is its own fact,
not a consequence of being called a port.

## Decision

- Own pace is the direct land mode and is listed first, even when the route also authors
  scheduled services. The headline days and fare describe that own-pace way; carrier
  cards remain below it.
- Every destination authors `size: "large" | "small"`. A resident caravan service
  belongs only to a settlement authored `large`; a `small` settlement may offer one only
  through a service marked `passing`. Size is authored, never inferred from `kind`: a
  port may be small and a city may be large.
- A passing service must name the `origin` end where the merchant is and an
  `availableWhen` condition for its presence. The service is hidden at the other end and
  when the condition is false. In this content Cyprus and Rhodes are small ports; every
  destination that keeps a resident caravan authors `large`.
- `book`, `settleBooking` and `travel` use the same `serviceOffered` predicate. A booked
  passing place is cleared and its fare returned if the merchant leaves before sailing.
- Ships are not subject to the settlement-size rule. Every harbor that authors a boat
  offers that boat through the ordinary service path.

## Consequences

- `road:audit` asks the engine's `serviceOffered` predicate at both ends, so a resident
  caravan at a settlement not authored `large` fails. It also rejects a passing service
  without an origin, an origin off its route, or a passing service without a presence
  condition.
- The engine owns the offer decision and the direct-mode list; `App.tsx` renders them
  rather than deciding which mode the player may see. The audit asserts against the same
  predicate instead of keeping a second settlement-size list.
- The Roads sheet is a measured surface. `ui:check` opens its own-pace plus scheduled
  state at 1280 and 768 and fails if the sheet's content does not fit its panel, so the
  two-section list cannot clip or scroll unnoticed. `pnpm roads:capture` writes the visual
  evidence.
- A future small settlement authors `size: "small"` and, if appropriate, a passing
  service with its own `availableWhen` flag; it needs no renderer exception.
- The route summary now reports own pace, not the fastest carrier, so the cheaper and
  more exposed way is visible before a caravan is booked.
