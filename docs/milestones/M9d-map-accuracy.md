# M9d — Map accuracy

**Outcome:** the map is accurate enough to travel by, at both scales.
**Depends on:** M9c. **Feeds:** M9e, M9f, M9h, M10.

**State:** finished. `pnpm map:accuracy` and `pnpm map:check` pass inside
`pnpm check`; `pnpm ui:check` reads the running map at 1280 and 768 with 0 problems.

## Tasks

### M9d-T01 — One projection

Every authored geo point, place mark, route and region crop uses the shared
projection; no second map.

- [x] `src/engine/geo/index.ts` is the only projection. Views, the kernel, the UI and
  the tools reach it through the sealed `geo` module. `map:check` fails a second
  region geometry.

### M9d-T02 — Authored terrain

Coast, plain, hill, mountain, forest, marsh, road, river, lake and sea are authored
data with provenance.

- [x] `tools/build-geo.mjs` writes `src/engine/geo/data.ts` from Natural Earth 1:50m
  (land, borders, rivers, lakes, major roads; public domain) plus eight hand-authored
  terrain patches. The sources are recorded in the build script; nothing is fetched at
  runtime.
- [x] `GROUND_KINDS` names all nine kinds. `map:accuracy` requires a drawn patch for
  each of the five land covers, the lake layer, the road layer and open sea.

### M9d-T03 — Place and mark alignment

A mark sits on its authored position; a place never moves because a label is crowded.

- [x] `map:accuracy` projects every destination and fails any mark more than 0.01 map
  units from its authored `mapPosition`.

### M9d-T04 — Distance scale

The sketch prints a scale; distance and days use the same units.

- [x] `deriveMapScale` reads the authored distances and generated days; the map frame
  label prints leagues and days per sketch unit. `map:accuracy` fails a scale with no
  leagues or days, and fails days that disagree with the leagues.

### M9d-T05 — Fog grid

Fog is saved knowledge, not a hidden truth; it clears within sight or through
conversation.

- [x] `deriveFogGrid` reads the saved `knowledge.knownDestinations` (and learned
  routes); no new save field and no save version bump. Fog clears by sight in
  `resolveUnknown` and by conversation through `unlockRoute`, which learns both route
  ends as destinations.
- [x] A fogged region withholds its name, and a route is drawn only once it is known.
  `map:accuracy` checks both.

### M9d-T06 — Unknown choices

A fogged point can be marked; a bearing or a distance cannot be named for unknown
ground.

- [x] `explore { x, y, mode: 'foot' | 'boat' }` accepts a point. The strict schema
  rejects `bearing`, `distance` and `heading`; `explore:audit` asserts it.

### M9d-T07 — Terrain rules

River crossing is slower on foot; lake and sea cancel without a boat; a boat crosses
water and never land.

- [x] `plannedDays` prices the ground: a road is faster than a river crossing, a pass is
  slower than a river, an approach is slightly slower than open water. `explore:audit`
  measures each pair.
- [x] A foot line over a lake or sea is refused; a boat line may not cross land apart
  from the immediate harbour approaches.

### M9d-T08 — Audit

`map:accuracy` checks the points above.

- [x] `pnpm map:accuracy` runs in `pnpm check`, `check:merge`, the M9 preflight and CI
  beside `map:check`.

## Acceptance

- [x] `pnpm map:accuracy` and `pnpm map:check` pass.
- [x] A headless crossing reaches an authored landfall; no coast is generated
  (`m9-unknown-land`, `m9-unknown-sea`, `explore:audit`).
- [x] The same seed draws the same fog, marks and labels: `map:accuracy` compares two
  `deriveWorldMap` reads and two fog-grid reads.
- [x] A fogged region withholds its name and any route; the fog wash also marks the
  ground as unlearned.
- [x] The running map is read at 1280 and 768 and its scale and labels do not overlap:
  `ui:check`, map 1.0 viewport heights at both widths, 0 problems.

## Decision recorded here

The terrain layer is a static sketch drawn under the fog wash. Fog gates names,
routes and marks, not the drawn shape of the coast and hills, because the sketch is
meant to be recognisable geography. The earlier wording ("no terrain until learned")
would have hidden the very thing M9d exists to draw.

## Visual review

- The local and world charts were opened in the running app and inspected at 1600×900:
  the local terrain, the world crop, the hover readings, the dedicated ledgers and the
  scene art. Captures are in [the Plan v12 report](../playtests/plan-v12-verification.md).
  The live `ui:check` still measures both 1280 and 768 widths.

## Still open

- Land cover is coarse: ground outside the eight authored patches reads as plain. A
  finer per-region cover is content work (M9g), not a projection defect.
