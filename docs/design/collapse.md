---
status: draft
---

# The collapse is a reset

Source: [ADR-0056](../DECISIONS/ADR-0056-the-collapse-is-a-reset.md). At the point of
no return the network breaks. The traveller keeps who they are and loses what they built.

## 1. The shape

```
Acts I–II: the world works, and the traveller builds a network
        ↓  the collapse event, authored
Act III:   the network breaks — routes close, crew scatter, factions re-form
        ↓
Act IV:    the reaction — rebuild under worse terms, find who is left
        ↓
Act V:     the dark ages — a smaller, quieter world, and what survives
```

The collapse is not one cutscene and not one date. Regions break at their own
authored times, and the traveller experiences it where they stand.

## 2. What carries and what breaks

| Carries                                   | Breaks                                |
| ----------------------------------------- | ------------------------------------- |
| Health, honor, languages, knacks          | Trade routes and road state           |
| Body, Wits, Presence                      | Caravans, crew and their contracts    |
| The purse's silver, the goods in the hold | Faction standing and access           |
| Promises the traveller personally made    | The institutions that guaranteed them |

## 3. Post-collapse fate

Every pre-collapse thread declares its fate in content: `kept`, `lost` or `changed`.
The engine enforces it; there is no automatic reset and no silent loss.

- **Kept:** the thread survives and is open in Act III under the same giver.
- **Lost:** the thread fails, and the journal records what closed it.
- **Changed:** the thread returns under a new condition, a new giver or a new place.

A thread with no declared fate fails `pnpm story:check`, and an open thread at the
collapse with no fate is a content bug.

## 4. The map after

- Old roads close; new roads open. The map the player knows is partly wrong.
- A place destroyed in Act III is not offered as if it still stood; `pnpm continuity`
  checks it.
- Some pre-collapse quest lines fail, and some can be re-taken under new conditions.
  A line may depend on a prior act.

## 5. What this is not

- Not a stat wipe: the traveller is the same person.
- Not a punishment: every loss is authored and shown before it lands.
- Not a second game: the loop stays the same, with worse terms.

## 7. The pinned tables

```json collapse-tables
{
  "region.levant": {
    "closes": ["route.ugarit-cyprus"],
    "opens": ["route.byblos-kadesh"],
    "loses": {
      "silver": 5,
      "goods": [
        {
          "item": "good.sibtu-cloth",
          "quantity": 1
        }
      ]
    },
    "scatters": ["char.ugarit.amnit"],
    "reforms": ["faction.hattusa.court"],
    "threads": {
      "contract.byblos.cedar-road": "kept",
      "contract.cyprus.copper-buyer": "lost",
      "contract.cyprus.tin-ada": "lost",
      "contract.kadesh.grain-ford": "kept",
      "contract.pylos.oil-mycenae": "changed",
      "contract.rhodes.copper-knossos": "changed",
      "contract.road.courier-tablet": "lost",
      "contract.road.mule-train-copper": "lost",
      "contract.ugarit.escort-sibtu": "kept",
      "contract.ugarit.escort-nebet": "kept",
      "contract.carchemish.temple-measure": "changed",
      "contract.byblos.escort-teshub": "kept",
      "contract.kadesh.escort-tiwata": "changed",
      "contract.ugarit.grain-palace": "kept",
      "contract.ugarit.grain-share": "kept",
      "contract.ugarit.letter-shipti": "kept",
      "contract.emar.feast-measure": "changed",
      "contract.tarsus.tin-sample": "kept"
    }
  }
}
```

`pnpm collapse:audit` pins the block above to the authored collapse content; a
change to one closed or open road, one loss, one scattered relationship, one reformed
faction or one thread's fate fails it.

## 8. Scenario: the first winter

1. The traveller holds contracts on the cedar road, the copper buyer, the Knossos
   trade and the Sibtu escort; they carry 50 silver, two bolts of cloth, and Amnit's
   trust.
2. The collapse comes at `region.levant`. Body, Wits, Presence, health and honor are
   carried untouched.
3. The copper road closes and the inland road opens; five silver and one bolt are
   gone; Amnit's trust is lost; the Hattusa court re-forms with standing `unknown`.
4. The cedar road and the escort are kept, the copper buyer is lost, and the Knossos
   trade returns changed. A second collapse is skipped and changes nothing.
