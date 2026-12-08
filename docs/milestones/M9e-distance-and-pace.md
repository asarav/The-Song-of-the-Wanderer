# M9e — Distance and pace

**Outcome:** a crossing's length comes from its distance, mode pace and ground, not
from an authored day count alone.
**Depends on:** M9d. **Feeds:** M9f, M9h.

**State:** finished. `explore:audit` measures the derivation; `pnpm test` replays it.

## Tasks

### M9e-T01 — Distance

A route may author `distance`; a mode may author `pace`.

- [x] `RouteDef.distance` and `TravelModeDef.pace` are authored fields; the Cyprus, Emar
      and Byblos–Kadesh crossings carry both. Byblos–Kadesh has a river leg, so its derived
      days pay the river's slower pace rather than only the audit's synthetic check.

### M9e-T02 — Ground

Each segment kind has a pace; road is faster, pass slower, river slower than the open
sea, approach slightly slower.

- [x] `KIND_PACE` in `world/survival.ts`: road 1.2, coast and open water 1.0, approach
      0.9, river 0.8, pass 0.65. `terrainPace` weights the segments the route actually
      covers. `explore:audit` checks road < river < pass.

### M9e-T03 — Modes

Horse, boat, caravan and the pace knack change days, never the route's identity.

- [x] The land roads author `mode.horse` beside caravan and own pace, with a scheduled
      horse service; the sea roads keep their posted boat modes. The mode is chosen on the
      route, and `knack.pace` multiplies pace by 1.2 without inventing a second road. The
      sealed-parcel witness choice in `dlg.road.people` teaches the pace knack.
- [x] Own pace is the first land option even when a carrier is scheduled. A resident
      caravan belongs only to a destination authored `size: "large"`; a `small` settlement may
      show one only as a `passing` merchant service at its authored `origin` while its
      `availableWhen` condition holds, and a booked place is refunded if the merchant leaves.
      Size is authored, never inferred from `kind`. Ships remain at every harbor that authors
      a boat. `road:audit` asserts against the engine's `serviceOffered` predicate, and the
      Roads sheet is measured at 1280/768 so the two-section list cannot clip.

### M9e-T04 — Derived days

`plannedDays` derives the crossing; no screen stores a second day count.

- [x] The map's route view and the journey both call `plannedDays`; `map:accuracy` and
      `explore:audit` compare the printed scale and the started journey against it.

### M9e-T05 — Legs

`planLegs` splits the days across the authored segments and keeps the last arrival
exact.

- [x] `planRoad` composes the derived length, `planLegs` boundaries and drawn slots once;
      departure stores that plan. Segment days are weights; the final leg ends on the derived
      arrival day.

### M9e-T06 — Save compatibility

Existing routes without distance and pace keep their authored days; no save field is
added without a migration.

- [x] `plannedDays` returns `mode.days` when either field is absent. No save version
      was bumped; the marked point travels in the existing flags bag.

## Acceptance

- [x] A doubled distance doubles the days; a doubled pace halves them
      (`explore:audit`).
- [x] Content with distance and pace replays identically from the same seed (the
      scenario suite replays all 219 authored scenarios).
- [x] The authored day count remains the fallback when either field is absent
      (`explore:audit`).
- [x] A gate checks that distance, pace and ground derive every day shown: this is
      `explore:audit`; the separate `road:audit` named by M9f is built and green
      (12 archetypes, 36 variants, 9 routes).
