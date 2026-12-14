# ADR-0084 — The world sheet is the Old World, and marks are derived from it

**Status:** accepted · 2026-12-10
**Related:** `tools/build-geo.mjs`, `src/engine/geo/data.ts`, `src/engine/geo/index.ts`, `src/content/packs/slice/regions/*.json`, `src/content/packs/slice/destinations/*.json`, `src/engine/world/unknown.ts`, `src/engine/views/map.ts`, `src/ui/MapScreen.tsx`

## Context

The chart was clipped to lon −12…52, lat 18…50: the Levant and its neighbours, with the
rest of the world simply absent. A player who went looking for India, China, west Africa
or Scandinavia found sea and fog where the land should be, and read that as a fog bug
rather than a sheet that ends.

The cause was one constant. `tools/build-geo.mjs` clipped the Natural Earth rings to that
window, and `GEO_EXTENT` in the generated data carried the same numbers into `project()`.
Everything downstream — place marks, region shapes, the fog grid, the reach of a mark, the
chart's default view — was tuned in sketch units on that sheet.

## Decision

- **The sheet is the Old World:** `west −18, south −18, east 142, north 66`. It carries
  west and central Africa to the Congo, all of Europe to central Scandinavia, the Middle
  East, India, China and southeast Asia. The Bronze Age slice sits inside it, small.
- **Authored positions come from geography.** A destination's `mapPosition` is
  `project(geo)`; a region's is the projection of its `geoBounds` centre, with
  `mapRadius` the half-width of those bounds. No hand-tuned sketch point remains.
- **Sketch-unit constants are re-derived from degrees.** A unit is 1.6° of longitude on
  the new sheet, 2.5 times the old unit, so the reach of a fogged mark
  (`MAX_MARK_DISTANCE` 3.6, `SIGHT` 1.4) keeps the ground distance it had. The fog grid
  stays at five-unit cells with a six-unit sight.
- **The chart opens framed on the traveller** at 300%, because 100% is now the whole Old
  World. Fit still shows all of it.
- **Region names sit in their own ground.** The label is written inside the shape it
  names instead of being lifted by an offset tuned to the old sheet, which had put
  "Cyprus" over Anatolia.

## Consequences

- India, China, west Africa and northern Europe are drawn, so a player who pans the chart
  sees them without fog being asked to explain their absence.
- Any future change of extent must re-run `node tools/build-geo.mjs`, re-derive the two
  unit constants, and re-check `map:accuracy`. The tool now probes open water in the
  Indian Ocean instead of the old sheet's centre.
- The sheet is a wider, coarser drawing: at Fit, a town is a pin. The quarter maps and the
  local plans are unaffected, since they are crops of the same projection.
- The map is not a claim about the Bronze Age world's edges; the fog and what is authored
  in it still say what the traveller knows.
