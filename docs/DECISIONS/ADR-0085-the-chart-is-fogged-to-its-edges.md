# ADR-0085 — The chart is fogged to its edges

- **Status:** accepted
- **Date:** 2026-12-11
- **Supersedes:** the fog treatment in ADR-0084 (the sheet's extent is unchanged)

## Context

ADR-0084 widened the world sheet to the whole Old World, so Africa, Arabia, India,
China and south-east Asia are drawn. The fog over that sheet was a translucent wash:
it dimmed unlearned ground but did not hide it. A player who panned the chart read the
shape of India and China off a map the traveller had never been near, and the sea past
the paper stayed bright, so the chart looked like a lit square on an open ocean.

Two smaller faults came with the wider sheet. The Natural Earth window reaches far
enough south to include the north coast of Australia, and far enough west to include
eastern Iceland. Neither is part of the game's world. And at Fit the marks keep one
size on screen while the whole Old World is in frame, so four ports in one bay drew
four rings and four names over each other.

## Decision

1. **Unlearned ground is fog, not a dimmed map.** A fog cell is opaque: the land under
   it cannot be read at any zoom. The fog grid still opens only around a place the
   traveller knows, so the chart uncovers as play does.
2. **The fog reaches the paper's edge and past it.** The sea margin the sketch draws
   beyond its 100×100 paper is fogged too, so the chart is one sheet rather than a lit
   square. The soft edge mask and its blur filter are gone: the filter's raster grew
   with the margin and the browser fell back to a blank region at high zoom.
3. **The sheet stops at the game's world.** Land rings whose centre falls in Australia
   or Iceland are cut in `tools/build-geo.mjs`. The Americas are already outside the
   window. Iceland may return in a later milestone; it is not shown now.
4. **A distant chart draws less.** Below 200% the world sketch is `coarse`: marks are
   drawn at 0.72 of their screen size, the kind line under a name is dropped, wild
   places are not drawn, and a name that cannot be set clear of the names already on
   the chart is left out. Region names are dropped when they would land on a town mark
   or on another name. The mark's own `<title>` still reads every place.

## Consequences

- A player cannot learn a coast from the chart alone; the fog has to be walked out of.
  This is the point of the change, and it makes travel the only way to read the world.
- The chart at Fit is mostly dark. That is the intended reading of an unlearned world,
  and the lit patch grows with knowledge.
- The fog edge is stepped in five-unit cells. It reads as fog rather than as a soft
  gradient; a blurred edge is not worth the filter cost at high zoom.
- Names appear as the traveller zooms in. A reviewer who wants every name at once must
  zoom, which is also how a player reads a crowded coast.
