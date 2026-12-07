---
status: draft
---

# Crime

Source: [ADR-0065](../DECISIONS/ADR-0065-crime-is-authored-and-consequential.md).
Steal, rob and murder use the same grammar in a town, a city and a wild place.

## 1. The act

A crime is one authored content entity: where it can be done (`destinations`,
`places` and/or wild kinds), what it asks first (`when`), what it yields (`payoff`), who
answers when it is seen (`faction` and `response.encounter`), and what condition
puts a witness there (`witnessed`). The act is the act: it moves the one honor
axis by its deed (`stole`, `robbed`, `murdered`) whether or not anyone sees it.

## 2. Being caught

A witness is **an authored condition**, not a die. When it holds:

- the faction's standing falls one band, in the same reputation record as any
  other faction standing — there is no second scoreboard;
- `narrative.witness` records the deed, the faction and the day;
- the authored guard conflict opens, and the player has to face it;
- a rival's standing rises one band toward `honoured`, and
  `crime.rival-favour:<rival>` is set — bad standing with one faction opens a
  rival's favour.

When it does not hold, nothing follows but the act: honor moves and no standing,
witness or conflict is written.

## 3. The ladder

Crime spends honor and standing; it never adds a meter and never pays health.
On Perilous, 0 health ends the run: `runOver(state)` is derived from the one
difficulty and the one health track, and the reducer refuses further commands. A
crime that opens a fatal fight ends the run exactly as any fight does.

## 4. Gates

Every honor gate keeps its authored ways around; crime changes honor, never the
gate list. After the worst act, restitution, a worked-off debt, a companion
taking the blame and leaving town are all still open.

## 5. What is not here

- No separate crime screen and no legal simulation.
- No second honor axis, no per-faction honor, no wanted meter.
- No runtime generation: crimes and guard responses are authored JSON.

## 6. The pinned tables

```json crime-tables
{
  "crime.levant.night-murder": {
    "destinations": [],
    "faction": "faction.ugarit.palace",
    "kind": "murder",
    "payoff": {
      "silver": 2
    },
    "places": [
      "act.ugarit.high-city"
    ],
    "response": {
      "encounter": "conflict.ugarit.guards",
      "rival": "faction.hattusa.court"
    },
    "when": null,
    "wilds": [
      "forest",
      "ruin"
    ],
    "witnessed": {
      "not": {
        "flag": "road.empty"
      }
    }
  },
  "crime.levant.road-rob": {
    "destinations": [],
    "faction": "faction.kadesh.chariots",
    "kind": "rob",
    "payoff": {
      "goods": [
        {
          "item": "good.grain",
          "quantity": 1
        }
      ]
    },
    "places": [
      "act.ugarit.harbour"
    ],
    "response": {
      "encounter": "conflict.ugarit.guards",
      "rival": "faction.ugarit.merchants"
    },
    "when": null,
    "wilds": [
      "canyon",
      "mountain",
      "forest"
    ],
    "witnessed": {
      "flag": "road.watched"
    }
  },
  "crime.ugarit.market-steal": {
    "destinations": [
      "dest.ugarit"
    ],
    "faction": "faction.ugarit.merchants",
    "kind": "steal",
    "payoff": {
      "silver": 3
    },
    "places": [
      "act.ugarit.market"
    ],
    "response": {
      "encounter": "conflict.ugarit.guards",
      "rival": "faction.hattusa.court"
    },
    "when": {
      "not": {
        "collapsed": true
      }
    },
    "wilds": [],
    "witnessed": {
      "flag": "market.busy"
    }
  }
}
```

`pnpm crime:audit` pins the block above to the authored crimes; a change to one
kind, faction, place, witness condition, payoff or response fails it.

## 7. Scenario

1. The traveller is in the Ugarit market with 50 honor and the merchants'
   standing at `trusted`; the market is quiet, so nothing witnesses the theft.
2. The market theft yields its three shekels and moves honor down by the deed; the
   merchants' standing does not change, no witness appears and no guard comes. The
   harbour robbery and the high-city murder are offered from their own place screens.
3. The same theft with the market busy is seen: honor moves the same way, but the
   merchants' standing falls one band, a witness is recorded, the harbor watch
   opens and the Hattusa court's favour rises one band.
4. A murder in the high city or on the forest road at 0 health on Perilous, with the
   watch answering, ends the run; no further command runs.
