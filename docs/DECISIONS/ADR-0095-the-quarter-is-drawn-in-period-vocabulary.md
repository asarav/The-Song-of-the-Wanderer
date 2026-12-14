# ADR-0095 — The quarter is drawn in period vocabulary

**Status:** accepted · 2026-12-12
**Context:** [DIRECTION](../DIRECTION.md) §3, [design/local-plans](../design/local-plans.md)

## Decision

The local chart draws a town the way a Late Bronze Age town is built, not the way a
European or classical town is built. Every mark on it belongs to that vocabulary:

- **The wall is a rampart of earth and stone.** It is drawn as a wide bank with a dark
  face and a hatched core. Its gates stand where the authored streets leave it and where
  the mole meets the shore, and there are no more than four. It is not a thin curtain
  with an even chain of square towers: that is a castle, and a castle is a later thing.
- **A gate is a bastion with a slot.** It is cut through the bank, not a crate set beside
  it, and it is the only place the wall shows a building.
- **A lane ends at the wall it passes through.** The plan's street line may reach past the
  gate to meet the road outside; drawn whole, it reads as a paved road running out through
  open fields. Only the part inside the wall, plus the gate point, is drawn.
- **Roofs are flat, with parapets.** A market is a walled yard under awning bars, a palace
  is a block around a court with one gate tower, a temple is a broad room with a porch of
  two pillars under a flat roof, a workshop is a low shed beside a clay kiln dome, a
  quarter is a run of flat blocks with courts. No gable, no overhanging eave, no pediment,
  no colonnade, no chimney stack and no smoke curls.
- **The country outside the wall is strips and sheds.** Fields are long plots turned along
  the slope, trees are low olive or thorn crowns on the ground, and outbuildings are small
  flat blocks with a court line. Nothing outside the wall is a rounded park or a lollipop.
- **The water is a flat two-tone sea with fine ripples and an ink shoreline.** No whitecaps
  and no surf band: this is a plan, not an illustrated holiday chart.

The content model does not change. A town's `localPlan` still authors its wall, citadel,
streets and mole, and the drawing reads that plan; only the vocabulary the plan is drawn in
is fixed here. Coordinates, marks, labels, the key and the travel rules stay as they are.

## Why

The charts were accurate in plan and wrong in feel. Every town drew the same rounded wall
with towers at even spacing, the same white radial roads, the same gabled houses and the
same whitecaps, so a Levantine tell, a river port and an Aegean palace town read as one
generic walled town of a much later date. A player reading the chart should see the place
they are standing in, built the way that place was built.

## Consequences

- Two new drawing helpers: `wallGates` (gates from the roads that cross the wall) and
  `insideWall` (a lane stops at the wall). `wallTowers` remains for the shared fallback
  shape of a destination with no plan.
- `src/ui/map.css` ends with one block of earth weights and earth colours for the quarter;
  the earlier palette rules stay for the world chart and the road sheets.
- The evidence images in `docs/playtests/plan-v12/local-*.png` were re-captured with
  `pnpm local:capture`.
- A future change to this vocabulary is a change to this ADR, not a tweak to a class.
