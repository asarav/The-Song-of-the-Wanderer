# ADR-0067 — The map is the cockpit

**Status:** accepted, amended by [ADR-0073](ADR-0073-the-chart-is-the-world.md) · 2026-12-06
**Related:** [Direction](../DIRECTION.md) · [ADR-0068](ADR-0068-travel-is-generated-from-archetypes.md)

## Context

The slice had a port page as its base and a place page for each building. Choosing a
place left the map; the sidebar, page-tab rows and duplicate Continue competed with
the sketch. The approved direction makes the world map the base and the map of the
current place the way to move inside a town.

## Decision

- The map is the post-start base. `screenFor` and `screenAfter` return the map when no
  scene is pending.
- Three map depths: The world, The coast and Here, the place underfoot. A chosen place
  was originally a card under the sketch; ADR-0073 replaces that with a reading over
  the chart.
- The rail keeps five groups: Map, Caravan, People, Journal, Settings.
- The Port page and the Place page are retired. A scene remains the only full-stage
  interlude.
- A place is opened by `visitPlace`, which keeps the map and sets the chosen place;
  a scene returns to that map with the place still chosen. ADR-0073 makes the chart
  persistent across the traveller's ledgers and opens a place as a modal reading.

## Consequences

- The old page/screen tests and budgets no longer describe a current surface.
- The map carries more responsibility: labels, fog, scale and the place card must all
  read at 1280 and 768.
- A future full-page interlude needs a new ADR and a named reason.

## Amendment — the act break (ADR-0102, 2026-12-13)

A scene is no longer the only full-stage interlude. An act closes on an **act break**: a
read-only passage in the prologue's form, which covers the chart because it is a narrative
cut. Its ADR and its named reason are
[ADR-0102](ADR-0102-an-act-break-hands-over-to-the-next-act.md). The rest of this decision
stands.
