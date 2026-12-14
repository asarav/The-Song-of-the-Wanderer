---
status: draft
---

# Power, once

Source: [ADR-0059](../DECISIONS/ADR-0059-one-epilogue-power.md). The one moment the
traveller does something no one else can.

## 1. The moment

In the epilogue, one authored scene offers a choice that is not available anywhere
else. It is a decision, not an ability. Examples, each authored, each with a cost:

- **Hold a road open for a night.** A pass that should close stays open until dawn;
  a faction that controls it will know who did it.
- **Remember a language whole.** A dead language returns for one reading; the reader
  cannot unlearn it, and someone will want to know where it came from.
- **Carry a name across the water.** A name that would be forgotten is spoken in a
  place it never reached; the person it belonged to is changed by it.

## 2. The rules

1. **Once.** One use per save. `pnpm power:budget` fails a second use.
2. **Epilogue only.** Any use before the epilogue fails the gate.
3. **A visible cost.** Standing, a relationship, health, or a thread that cannot be
   recovered. A power use with no cost is refused.
4. **Never combat power.** It does not wound, kill or win a fight.
5. **Never the answer to the mystery.** Every use keeps at least one mundane reading
   of the protagonist intact.

## 3. The model

The numbers of each use are pinned in the content's own table: what it changes, by
how much, and for how long. They are not invented by the engine.

## 4. Review

A human review signs the power scene like any other authored passage, and the art
plate for it is looked at again if the scene changes.

## 5. What is not here

- No skill tree, no divine abilities, no cooldowns.
- No resurrection, no immortality that removes the stakes, no smiting.
- No second use on a harder difficulty: "once" means once.

## 6. The pinned tables

```json power-tables
{
  "power.epilogue.hold-road": {
    "act": "epilogue",
    "costText": "Costs 6 silver and 1 day.",
    "costs": {
      "silver": 6,
      "days": 1
    },
    "effects": [
      {
        "unlockRoute": "route.ugarit-cyprus"
      },
      {
        "flag": "power.road-held"
      }
    ]
  },
  "power.epilogue.remember-language": {
    "act": "epilogue",
    "costText": "Costs 3 days and 2 trust.",
    "costs": {
      "days": 3,
      "relationship": {
        "character": "char.ugarit.amnit",
        "dimension": "trust",
        "delta": -2
      }
    },
    "effects": [
      {
        "learnCulture": "culture.levant.coastal"
      },
      {
        "flag": "power.language-remembered"
      }
    ]
  }
}
```

`pnpm power:budget` pins the block above to the authored content; changing one
cost, day, relationship, cost line, effect or act fails it.

## 7. Scenario: the road that should have closed

1. The epilogue is reached (`act.epilogue` is set by the authored ending scene);
   the traveller holds 60 silver, Amnit's trust is 3, and the day is 1200.
2. Before the epilogue, `{ power: { id: "power.epilogue.hold-road" } }` is refused:
   `EffectSkipped`, no silver spent, no record written.
3. In the epilogue it is spent once: 6 silver and one night are gone, the Cyprus
   road is open, `power.road-held` is set, and Body, Wits, Presence, Health and Honor
   are untouched. The `costText` line states the 6 and the 1 before the choice.
   A relationship cost that would leave its range is refused, never clamped.
4. A second attempt is refused and changes nothing. The same seed replays to the same
   state and events: once means once.
