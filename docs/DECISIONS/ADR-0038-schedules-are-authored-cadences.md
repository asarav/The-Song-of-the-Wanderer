# ADR-0038 — Schedules are authored cadences, and only a booking is stored

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T07a

## Context

M7-T07 asks for ships and caravans with departure dates, capacity, cost, reliability and
owners, plus booking, waiting, a missed departure and partial cargo. The slice already has
a corridor model (routes, modes, segments, waypoints) and a journey that is generated once
at departure and stored, so a reload resumes the same crossing.

Two shapes were possible. A transport layer could simulate a timetable: create departure
records ahead of time, move carriers between ports, and mutate a list of sailings as days
pass. That would add background state, new invariants, and a second clock the save has to
reconcile. Or a schedule can be a property of the corridor: an authored cadence, from which
the next departure is a function of the day.

The milestone also has to answer what the player owns after booking. A place aboard is not
cargo, not a pass and not a contract: it has a fare already paid and a day that can be
missed.

## Decision

1. **A service is authored on its route.** `RouteSchema.services` holds the owner (a
   faction or a character), the travel mode it uses, its cargo capacity, an optional fare,
   a cadence (`every` days, `offset`), and optional authored cancellation, delay and
   description. A route with no services keeps the old behaviour: travel whenever the
   crossing is open.
2. **The cadence is a derivation, not a record.** A service sails on every day whose
   remainder is `offset`, so the next departure is `nextDeparture(day, every, offset)`.
   Nothing schedules departures in advance, no carrier moves in the background, and the
   same save reads the same timetable forever. Content validation keeps a service's mode
   on its route and its capacity within that mode's hold.
3. **The fare is paid at booking and the record is snapshotted.** `narrative.booking`
   stores the service, route, mode, owner, departure day and `farePaid`. A content patch
   cannot change the price or day of a place already taken. Boarding charges no fare again;
   tolls are still paid at the gate.
4. **The place is good for its departure day.** If the day passes without boarding, the
   booking is cleared once, the fare is kept, and `PassageMissed` is reported once. If the
   carrier's authored `cancelWhen` holds on the departure day, the fare is returned once and
   `PassageCancelled` is reported. An authored `delay` moves the arrival when the player
   boards, with `PassageDelayed`.
5. **Save v15 adds `narrative.booking: null`.** A v14 save was not waiting on a sailing, so
   it opens with no place taken. The migration claims nothing more.

## Alternatives considered

- **A simulated timetable with departure records.** Rejected for this milestone: it adds
  background mutation, a growing list to prune, and a second source of truth for a fact the
  calendar already determines.
- **Booking as a pass or a contract.** Rejected: a pass is a right read at a gate and a
  contract is an obligation with a goal and terms; neither carries a paid fare and a
  departure day.
- **Recalculate the fare and departure from content at boarding.** Rejected: the player
  would pay one price at the desk and be charged another at the rail, and a content patch
  could silently move a booked day.
- **Per-departure capacity or passenger lists.** Rejected: the slice has one traveller.
  Capacity is the hold the departure will take, not a seat inventory.

## Consequences

- The timetable is deterministic, save-free and testable without a clock.
- T07b can author services, add the booking screen and let partial cargo sail; it needs no
  new engine state beyond the booking record.
- A later carrier economy or multiple departures per day would need a new decision, not a
  quiet widening of this schema.
- The booking is a third player-facing travel record beside the journey and the pass
  ledger; the Status screen can read it without exposing world truth.
