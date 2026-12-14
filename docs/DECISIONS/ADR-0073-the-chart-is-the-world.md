# ADR-0073 — The chart is the world

**Status:** accepted · 2026-12-06 · **superseded in part by [ADR-0074](ADR-0074-ledgers-are-screens-and-the-world-zooms.md)**
**Related:** [ADR-0067](ADR-0067-map-is-the-cockpit.md) · [Direction](../DIRECTION.md) · [Interface](../design/08-interface.md)

> **Later decision:** ADR-0074 retires the coast depth and the rail-sheet ledgers. The
> chart remains the base, but Caravan, People, Journal and Settings are dedicated
> screens, and the world zooms rather than opening a third scale. Read the three-depth
> and sheet passages below as the record that led to that decision.

## Context

ADR-0067 made the map the post-start screen, but the implementation still treated it as
one panel in a reading page. The map was followed by a second list of the same places,
the chosen place grew the page below the sketch, and Caravan, People, Journal and
Settings replaced the map with full-page documents. None of that matched the thing the
map is meant to be: the game's representation of the world.

The distinction matters. If the map is a screen about the world, it is one menu among
several. If the map **is** the world, then the traveller, the roads, the marks, the
quarter, the people and the ledgers all have to be read against that same surface.

## Decision

- The chart is the post-start base layer and persists across the traveller's screens.
  It fills the viewport; the page itself does not scroll.
- One chart, three depths: **The world**, **The coast** and **Here**, where the local
  tab carries the name of the place underfoot. The place mark is the control. A second
  list of places beside the chart is retired.
- Hover or keyboard focus on a mark feeds a quiet reading margin: the place's picture,
  name, kind and a sentence or two. The margin is reserved outside the drawing, so it
  never covers a mark, a label, the key or the road.
- Choosing a mark opens a modal reading over the chart. It reads the place, its road or
  prices, the people and the work there. Closing it returns to the chart at the same
  depth. There is no appended card below the sketch and no Clear/Back pair.
- Market and Roads are sheets in the same modal layer. They are not top-level screens.
- Caravan, People, Journal and Settings are **rail sheets** laid over the chart, not
  replacements for it. The chart remains visible and dimmed behind them; closing the
  sheet returns to the chart. The left rail is the only persistent navigation.
- The rail is a chart instrument: place, date, weather, purse and vitals, then five
  groups. It is not a page header.
- A scene remains the only full-stage interlude during play. It may cover the chart because it is a
  narrative cut, not a place reading.

## The reading vocabulary

| Word          | Means                                                                            |
| ------------- | -------------------------------------------------------------------------------- |
| **Chart**     | The persistent world representation at all three depths.                         |
| **Mark**      | A place or building on the chart; the mark itself is the control.                |
| **Reading**   | The modal page for one place, market or crossing.                                |
| **Rail**      | The left instrument strip with the traveller's state and five groups.            |
| **Sheet**     | A ledger laid over the chart: Caravan, People, Journal, Settings, Roads, Market. |
| **Readout**   | The small hover/focus block at the chart's edge.                                 |
| **Cartouche** | The chart's title block, carrying depth and date.                                |
| **Fog**       | Ground the traveller has not learned; marked, never measured.                    |

Player-facing copy avoids "panel", "card", "tab" and "screen" where a chart word will do.
Small metadata may be uppercase; names, places and section headings are not shouted.

## Viewport contract

| Bound                      | Value                    | Requirement                                                             |
| -------------------------- | ------------------------ | ----------------------------------------------------------------------- |
| Smallest supported width   | 360 px                   | Rail collapses to a top strip; the chart and its reading remain usable. |
| Smallest supported desktop | 1280 × 720               | The chart, rail, readout and modal fit without page scroll.             |
| Design reference           | 1920 × 1080              | Full chart; no page scroll.                                             |
| Largest supported          | 3840 × 2160              | The chart grows with the viewport; text measures stay readable.         |
| Height                     | 100dvh gameplay surfaces | Internal sheets may scroll; the page must not.                          |

The map, rail and modal use `dvh` and clamped type, not fixed pixel canvases. `ui:check`
measures the real page at 1280 and 768 and fails a screen above its viewport ceiling.
The chart budgets are 1.02 viewport heights; every current screen measures 1.0.

## Consequences

- `ui:check` contracts now assert the chart base, hover readout, rail sheet and absence
  of a separate place list. The old `.map-panel`, `.map-layout` and `.map-tabs` contracts
  are retired.
- The chart must carry more meaning without clutter: marks, routes, fog, the readout and
  the cartouche share one surface.
- Long prose is read in a bounded modal with a measured column, an editorial lead and a
  folded ambient passage; it is not dumped into the page flow.
- A full-page surface now needs a new ADR and a named reason, as ADR-0067 already said.
