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

## Scenario

1. A road storylet offers the forest; the `wild` effect opens `wild.forest` and the
   conflict stays null.
2. Forage once: food and water rise by the authored base plus the seeded spread.
3. Hunt once: food rises and silver rises, so the gather can feed or sell.
4. Step back (`leaveWild`); the place closes and the Scene screen returns to the
   road.
