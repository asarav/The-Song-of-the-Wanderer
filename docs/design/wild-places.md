---
status: draft
---

# Wild places (ADR-0061)

A wild place is an authored surface, not a dungeon: forest, canyon, mountain, cave,
tomb or ruin. The traveller enters it from a storylet with the `wild` effect; the
Scene screen shows the place and one row of authored actions. Gathering never starts a
conflict, and no place generates content at runtime.

## The authored actions

Hunt, forage, mine and harvest are the only actions. Each returns an authored base
plus a seeded spread, so a save replays the same gather. Food and water feed the
traveller; silver sells; goods are carried; caves and tombs may also give knowledge
(a journal entry) or a thread to a quest line, the first gather only.

```json wild-tables
{
  "kinds": ["forest", "canyon", "mountain", "cave", "tomb", "ruin"],
  "actions": {
    "forage": { "food": 2, "water": 1, "spread": 1 },
    "hunt": { "food": 1, "silver": 4, "spread": 2 },
    "mine": { "silver": 3, "goods": 1, "spread": 1 },
    "harvest": { "food": 3, "goods": 1, "spread": 1 }
  }
}
```

## Authored places

`wild.forest`, `wild.canyon`, `wild.mountain`, `wild.cave`, `wild.tomb` and
`wild.ruin` are the shipped places; each carries weighted variants, some gated by
clamped conditions (the collapse). A gate, not the engine, pins the tables above:
`pnpm wild:check` fails on any drift, and a deliberate change of one number must
fail it.

## A place on a town's ground (ADR-0090)

A wild place may stand on a town's own ground. Two optional fields say so: `at`, the
destination it belongs to, and `localPosition`, its point on that quarter (0–150 by
0–100). The quarter draws it with the chart's own ring and glyph, the key names its
kind, and choosing the mark opens a card with **Go in** and **Stay outside**. The
engine command `enterWild` refuses a place that is not here, and the Scene screen then
reads "Outside the town" and offers **Back to the town**. `wild.tomb` is the first:
the bench tomb above the Cypriot landing, at `{ "x": 92, "y": 66 }`.

## Scenario

1. A road storylet offers the forest; the `wild` effect opens `wild.forest` and the
   conflict stays null.
2. Forage once: food and water rise by the authored base plus the seeded spread.
3. Hunt once: food rises and silver rises, so the gather can feed or sell.
4. Step back (`leaveWild`); the place closes and the Scene screen returns to the
   road.

From a town, the same place is reached without a storylet: choose its mark on the
quarter, press **Go in**, gather, and press **Back to the town**.
