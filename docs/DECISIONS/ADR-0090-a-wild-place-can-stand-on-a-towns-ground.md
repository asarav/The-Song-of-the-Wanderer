# ADR-0090 — A wild place can stand on a town's ground

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0061 (wild places), ADR-0085 (the chart is fogged to its edges)

## Context

`wild.tomb` is the bench tomb above the Cypriot landing. It is part of Cyprus in the content:
its provenance cites the Kourion and Salamis chamber tombs, its storylet sits on the
Ugarit–Cyprus road, and the world chart draws it beside the island. But the only way into a
wild place was the `wild` effect of a road storylet, and that storylet fires on the crossing.
A player who stood in the Cypriot harbor could see the tomb on the chart and could not walk to
it: the quarter showed the copper yard, the landing, the smithy and the inn, and nothing else.
The place was authored, drawn and unreachable from the town it belongs to.

The engine had no notion of a wild place that belongs to a destination. `WildPlaceDef` carried
a `geo` point for the world chart and nothing for a town's own ground.

## Decision

1. **A wild place may name the town it stands on.** `WildPlaceDef` gains two optional fields:
   `at` (a destination id) and `localPosition` (`x` 0–150, `y` 0–100, the quarter's own units).
   A place with no `at` is a place of the road, as before; nothing about the existing five
   places changes.
2. **The quarter draws it as one of its own marks.** `LocalMapView` gains `wilds`, derived from
   the places whose `at` is the destination the player stands on. The sketch draws each with the
   world chart's own `landmarkRing` and `landmarkGlyph`, so a tomb looks the same on the quarter
   as on the chart, and the key names its kind. A place near the frame's edge anchors its label
   inward so the name stays inside the frame.
3. **The card is the door.** Choosing the mark opens a card with the place's name, its kind, the
   line of its first variant and what can be done there, and two controls: **Go in** and
   **Stay outside**. The card is not a new screen; it is the reading the quarter already gives a
   mark.
4. **Entering is an engine command, not a screen.** `enterWild { place }` refuses when a wild
   place is already open, when a scene is pending, when the place is not in the content, and
   when `def.at` is not the player's location ("That place is not here."). The `wild` DSL effect
   and the command share one helper, `enterWildPlace`, so a place entered from the road and a
   place entered from the town open the same way: the variant is drawn, `knownDestinations`
   records the place, and the Scene screen opens.
5. **The Scene screen knows it is in a town.** The eyebrow reads "Outside the town" for a place
   with `at` and "Out in the wild" otherwise; the heading is the place's `name`, the same word
   the chart and the card use, with the variant's own title as the beat's lead-in; the place's
   drawn plate is shown; and the way out reads **Back to the town**, not **Back to the road**.
6. **A gather says what it paid.** `WildGathered` now carries the yield it gave (food, water,
   silver, goods), so the store can say "You take 3 shekels, 1 measure of Sibtu's cloth."

## Consequences

- The tomb is placed at `dest.cyprus`, `localPosition { x: 92, y: 66 }`, on the slope east of
  the wall, and its road storylet is re-scoped from `route.pylos-mycenae` to
  `route.ugarit-cyprus` with a description that names the landing. The place is now reachable
  from the town and from the road, and both doors open the same place.
- Saves stay compatible: `at` and `localPosition` are optional, and `enterWild` is a new
  command, not a new state shape.
- `wild-reach.test.ts` proves the door from the town, the refusals and the gather;
  `map.test.ts` proves the quarter lists the place with its position and no other town does;
  `App.wild-tomb.dom.test.tsx` drives the mark, the card, **Go in**, the Scene screen, **Mine**
  and **Back to the town** through the real store.
- A future place that belongs to a town needs no engine work: two fields in its JSON and a
  position on the quarter.
