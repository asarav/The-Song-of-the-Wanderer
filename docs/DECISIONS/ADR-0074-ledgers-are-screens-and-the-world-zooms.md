# ADR-0074 — Ledgers are screens, and the world zooms

**Status:** accepted · 2026-12-06
**Supersedes in part:** [ADR-0073](ADR-0073-the-chart-is-the-world.md)
**Related:** [Direction](../DIRECTION.md) · [Interface](../design/08-interface.md)

## Context

The chart-world direction made the map the base and laid four ledgers over it as rail
sheets. In use, the sheets read as modals: they dim the chart they claim to sit on,
compete with the rail for attention, and still have their own scrollbar. At the same
time, the intermediate **The coast** depth asked the player to read the same geography a
third time; a closer crop of the world would do the same job without a second set of
place marks. The reading margin had also become a permanent default section rather than
a response to a mark.

## Decision

- The four ledgers — **Caravan, People, Journal, Settings** — are dedicated screens,
  not sheets over the chart. The rail remains the only persistent navigation. Each
  screen fills the viewport and scrolls internally; the document does not scroll.
- The chart has **two depths**: the quarter named after the place underfoot, and the
  world. The retired coast depth is not a screen. The world can be zoomed in place,
  centred on the traveller, with the native chart labels held at a readable screen size.
- The reading margin is **hover/focus only**. There is no "What you have heard of"
  default. A mark with an open road (or the ground underfoot) is a control; a known
  place with no open road is still readable on hover, but is disabled as a destination;
  anything unknown is fog.
- The fog surface covers the whole authored world at the start, not only the shapes of
  named regions. Cells open around known destinations; fog is a surface, never a few
  decorative lines over a readable map.
- Reading pictures take the width of their column and keep their own ratio. A wide
  screen gets a larger picture; a tall picture scrolls inside its reading surface rather
  than growing the page. The local sketch fills the chart canvas and carries terrain,
  water, fields, walls and distinct workshop and high-city glyphs.

## Consequences

- The player can leave a reading by the Map group or the reading's close control; the
  four ledgers no longer need a close button.
- A known but unreachable place must say why in its hover reading; it must never silently
  look like a door.
- The world map is legible at 1280 × 720 and grows with larger screens; no viewport may
  introduce a document scrollbar on a gameplay surface.
- The old rail-sheet CSS, regional UI depth and default reading section are retired, not
  merely hidden.

## Rejected alternatives

- **Keep rail sheets and make them larger.** They still read as modals over a chart that
  is the world, and they do not solve the ledger's own long lists.
- **Keep The coast as a zoom preset.** The world crop already contains the same marks;
  a separate depth duplicates the vocabulary and the navigation.
- **Keep a permanent right-hand "What you have heard of" panel.** It competes with the
  map and makes every mark's information look equally current.
- **Draw the world as a small square inside a wide canvas.** It answers the wrong
  layout problem; the chart should use the screen it is given.
