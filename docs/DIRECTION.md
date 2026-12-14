# Direction

**Status:** accepted · 2026-12-06
**Decision:** [ADR-0067](DECISIONS/ADR-0067-map-is-the-cockpit.md) · [ADR-0073](DECISIONS/ADR-0073-the-chart-is-the-world.md) · [ADR-0074](DECISIONS/ADR-0074-ledgers-are-screens-and-the-world-zooms.md)

This is the one-page direction for the current build. It replaces the port-page
cockpit of the earlier slice. If a document or a screen still promises that page, the
page is retired and the document is stale.

## 1. The map is the base

The chart is not a screen about the world. It is the world, represented: where the
traveller stands, what is known, what can be carried, and what road or sea crossing is
possible. It fills the window and persists while the traveller reads their own ledgers.
A scene is the only full-stage interlude during play. An act closes on an act break, a
read-only passage in the prologue's form
([ADR-0102](DECISIONS/ADR-0102-an-act-break-hands-over-to-the-next-act.md)).

- One chart at two depths: **World Map** and **Here**, named in the tab for the place
  underfoot. The map zooms around the traveller instead of opening a coast depth.
- A mark on the chart is the only place control. Hover or focus feeds a short readout;
  choosing a mark with an open road opens a modal reading over the chart. Known places
  with no open road are disabled destinations and still readable; unknown places are
  fog. No appended card, no second place list, no Clear/Back pair.
- Caravan, People, Journal and Settings are dedicated screens, not sheets or modals. The
  rail keeps five groups: **Map · Caravan · People · Journal · Settings**.
- No Port page, no Place page, no page-tab row for places, no duplicate Continue.
- Gameplay fits the viewport at 1280 × 720 through 3840 × 2160, with 360 px as the
  smallest supported width. The layout gate measures 360, 768, 1280, 1920 and 3840 at
  one height, so an overflow at either end fails `pnpm check`. The page does not scroll; each dedicated ledger and each
  scene scrolls internally where its content is longer than the room. Pictures take
  the width of their column rather than a fixed small plate.
  The interface contract is [design/08-interface](design/08-interface.md).

## 2. Travel is generated, not a script

A route is a corridor with a stated distance and a mode of travel. The crossing's days
and legs are derived from distance, the mode's pace and the ground. A leg carries one
drawn scene for every two days it takes, at least one and at most four (ADR-0087), so a
long road is busier than a short one; a scene is drawn from a deck of twelve to sixteen
archetypes for the ground underfoot, and every leg has three to five authored variants to
draw from.

- Every crossing opens with one setting-out beat on its first day: the load, the gate,
  the crew, the bow turning to open water. It is written for the ground the crossing
  leaves from and for a short hop or a long haul, and it never appears on a leg.
- Horse, boat, caravan or the pace knack changes the days, never the road's identity.
- Patrols appear near a coast, an approach or a river, and only with pressure or
  contraband. They are not a fixed stop on every road.
- A scripted ambush, an enforcer or a faction boat comes from an open thread.
- The fixed waypoint checkpoint is retired.

## 3. The map is accurate enough to travel by

The sketch is authored geography, not a diagram: coast, land, rivers, roads, lakes and
seas, with place marks aligned to the same projection. Distance has a scale; fog is a
grid of what the traveller has not learned.

- On foot a river may be crossed more slowly. A lake or sea cancels without a boat.
- A boat crosses river, lake and sea, and never land. A road is faster than open
  ground; a river or a pass is slower. Hill, mountain, forest and marsh are drawn ground;
  a mountain blocks an unknown foot line without a known pass.
- Fog clears within sight or through conversation and is saved as knowledge.
- The quarter sketch shows the water beside the city: a port has a sea, a river town its
  river, and a landlocked city no invented coast. `map:accuracy` rejects the contradiction.
- Unknown travel is chosen by marking a fogged point, never by naming a bearing or a
  distance. If the path meets uncrossable water or ground, the map cancels and asks for
  another point; there is no automatic reroute.
- Arrival is an authored landfall, not a generated coastline.

## 4. What the player is doing

Act I is rebuilt around stakes, emotional impact, Bronze Age exposure and hints of the
unknown. The opening, Ugarit, Cyprus, Emar, people, arcs, contracts, promises, rumors,
codex, journal and ambient life carry the story. Prose is plain: name the thing and what
a person did. No simile, metaphor or comparison; no generated filler.

## 5. What is retired

- The port page and the place page.
- The fixed patrol script and the waypoint checkpoint as a required stop.
- The old page-screen budgets and their fifteen-screen fold.
- Any guardrail, model, test or document that still promises those pages.
