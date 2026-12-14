---
status: draft
---

# Conflict

Source: [ADR-0057](../DECISIONS/ADR-0057-conflict-is-an-authored-scene.md) and
[ADR-0066](../DECISIONS/ADR-0066-the-fight-menu-is-the-ground-and-the-traveller.md).
Conflict is an authored choose-your-own-adventure scene, not a tactical grid.

See also: [Encounter presentation](encounter-presentation.md) for the proposed screen
(the current conflict surface is not the finished presentation), and
[Rare captures and rewards](rare-captures.md) for the proposed named-target mechanic.

## 1. The scene

A conflict is an authored encounter in the existing scene machinery. It runs on the
Scene screen; there is no combat screen, no initiative and no combat HP pool.

Each variant authors its own meeting plate, and each variant authors its own `fightArt` and
`aftermathArt`: the picture changes when the words stop, and again once a fight has ended, so
no two screens of one encounter show the same file. An encounter-level `fightArt` and
`aftermathArt` remain the fallback for a variant that authors neither. A crossing such as the Halys has the meeting plate only, because it never enters a fight.

## 1.1 Who the enemy is in the eyes of the road

`disposition` says what drawing on this enemy does to honor. `lawful` (the watch) and
`travelers` (a mule train, a driver, anyone under the road's peace) record an assault and
cost honor; `outlaw` records a defence and can raise it; `animal` and `neutral` keep no
account. A meeting with travelers is not a fight until the player makes it one: the road
storylet `evt.road.people.mule-train` offers trade, the way north and the news, and only
the last answer opens `conflict.road.mule-train`.

```
meet a bandit
  ├─ bribe      silver + standing, a high check
  ├─ talk       Presence: persuade or intimidate
  ├─ flee       a check, and failure forces the fight
  └─ fight      violence begins; bribe and talk are gone
```

## 2. The stats

Stats are **derived**, never saved, and equipment and knacks move them.

| Stat     | Derived from                               |
| -------- | ------------------------------------------ |
| Body     | health and the weight carried              |
| Wits     | languages learned, deeds witnessed, knacks |
| Presence | honor and how the other person regards you |

The encounter's numbers live in `docs/design/conflict.md` §4 and in the content's
own tables; the engine only reads them through the DSL.

## Who the enemy is

Every enemy declares a disposition: `lawful`, `outlaw`, `animal` or `neutral`. The
screen names it beside the stance. Drawing on a lawful enemy records `assaulted`
(-6 honor); drawing on an outlaw records `defended` (+4). An animal or a neutral
crossing records no honor deed. The hostile group says the effect before the player
draws, so the choice is legible.

## 3. Inside a fight

The fight menu is the ground and the traveller, not a fixed list. A move is offered
only when its distance, its ground, the enemy's status and the traveller's recovery
all allow it; otherwise the scene shows the refusal. Every move carries its own
authored line, odds, cost and effect.

| Move                  | Reaches      | Ground                                     | On a hit                                         | On a miss |
| --------------------- | ------------ | ------------------------------------------ | ------------------------------------------------ | --------- |
| feint                 | the fight    | any                                        | morale −2                                        | nothing   |
| strike                | the fight    | any                                        | morale −3                                        | nothing   |
| throw sand            | the fight    | any                                        | morale −1                                        | nothing   |
| throw from a distance | distance > 0 | any                                        | morale −2                                        | nothing   |
| guard                 | the fight    | any                                        | morale −1                                        | nothing   |
| trip it               | arm's length | any                                        | condition −1, morale −1, prone                   | health −1 |
| grapple               | arm's length | any                                        | condition −2, morale −1, grappled                | health −1 |
| disarm it             | arm's length | any                                        | condition −1, morale −2, off-balance             | health −1 |
| distract it           | the fight    | any                                        | morale −1, off-balance                           | nothing   |
| drive it back         | distance > 0 | any                                        | distance +1, morale −1, condition −1             | health −1 |
| use the ground        | arm's length | forest, canyon, mountain, cave, tomb, ruin | condition −2, morale −1, and the ground's status | health −1 |

Distance, ground and status gate the menu: the scene names a refused move and its
reason rather than hiding it. A heavy exertion (trip, grapple, disarm, drive it back
or the ground) records the round, and its recovery is the authored cooldown and
effort less the traveller's Body, at least one round. A missed exertion costs
health; a landed one does not.

Every chance is the authored base plus the traveller's Body, Wits and Presence, the
enemy's condition and the bonus of any status still on it, clamped and drawn from
the seeded stream. A landed move's status is derived from the scene log and lasts
its authored rounds; a prone or grappled enemy is easier to hit. The enemy still
answers with its own authored behaviour, and a victory still wounds or routs, never
kills.

## 4. Distance, morale and the scene

Distance and morale are authored scene values (`pending.vars`), set by the encounter
and changed by its choices. A choice gated on distance is refused at close range; a
choice gated on morale is refused while the enemy still stands firm. The screen shows
only the answers that can be used now; the stance, distance and condition explain the
rest. A closed door is not a button.

## 5. Randomness

Randomness is the existing seeded `chance` condition. It draws from the save's seeded
stream, so the same save replays the same fight, every time.

## 6. Obstacles

A broken bridge, a canyon and a river use the same grammar: go around (days) or
cross (a check and a cost). There is no skill mini-game and no physics.

## 7. What every encounter must have

1. A non-violent exit before violence.
2. A named enemy and a named place.
3. A visible cost for each route.
4. A way out of a fight that is not a victory.
5. Authored numbers, pinned in the design doc and the content, not invented at runtime.

`pnpm combat:audit` enforces 1–4; `pnpm story:check` plays the scenario.

## 8. What is not here

- No grid, no initiative, no attack rolls, no HP pool, no combat subclass tree.
- No mandatory combat: the player may always decline violence before it starts,
  except after a failed flee.
- No predator attack that cannot be avoided, paid or fled.

## The menu, pinned

The same verbs and labels the engine ships; a drift fails `pnpm combat:audit`.

```json fight-moves
{
  "moves": [
    "feint",
    "strike",
    "sand",
    "ranged",
    "guard",
    "trip",
    "grapple",
    "disarm",
    "distract",
    "shove",
    "terrain"
  ],
  "labels": {
    "feint": "Feint",
    "strike": "Strike",
    "sand": "Throw sand",
    "ranged": "Throw from a distance",
    "guard": "Guard",
    "trip": "Trip it",
    "grapple": "Grapple",
    "disarm": "Disarm it",
    "distract": "Distract it",
    "shove": "Drive it back",
    "terrain": "Use the ground"
  }
}
```

## The odds, pinned

The table below is the same object the engine ships; `pnpm combat:audit`
compares them and fails a drift.

```json conflict-odds
{
  "parley": {
    "persuadeBase": 0.4,
    "persuadePerPresence": 0.05,
    "persuadePerWits": -0.04,
    "intimidateBase": 0.45,
    "intimidatePerBody": 0.04,
    "intimidatePerEnemyWits": -0.03,
    "bribeBase": 0.85,
    "bribePerPresence": 0.02,
    "bribePerEnemyWits": -0.02,
    "failedParleysBeforeViolence": 2
  },
  "flee": {
    "base": 0.55,
    "perWits": 0.05,
    "perEnemyBody": -0.03
  },
  "fight": {
    "feint": {
      "base": 0.5,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 2,
      "condition": 1,
      "cooldown": 0,
      "effort": 0,
      "failHealth": 0
    },
    "strike": {
      "base": 0.55,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 3,
      "condition": 1,
      "cooldown": 0,
      "effort": 0,
      "failHealth": 0
    },
    "sand": {
      "base": 0.4,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 1,
      "condition": 1,
      "cooldown": 0,
      "effort": 0,
      "failHealth": 0
    },
    "ranged": {
      "base": 0.45,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 2,
      "condition": 1,
      "cooldown": 0,
      "effort": 0,
      "failHealth": 0
    },
    "guard": {
      "base": 0.35,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 1,
      "condition": 1,
      "cooldown": 0,
      "effort": 0,
      "failHealth": 0
    },
    "trip": {
      "base": 0.55,
      "perBody": 0.03,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0.02,
      "morale": 1,
      "condition": 1,
      "cooldown": 2,
      "effort": 1,
      "failHealth": 1,
      "status": "prone",
      "statusRounds": 2
    },
    "grapple": {
      "base": 0.45,
      "perBody": 0.04,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0.02,
      "morale": 1,
      "condition": 2,
      "cooldown": 3,
      "effort": 2,
      "failHealth": 1,
      "status": "grappled",
      "statusRounds": 3
    },
    "disarm": {
      "base": 0.4,
      "perBody": 0,
      "perWits": 0.04,
      "perPresence": 0,
      "perEnemyCondition": 0.02,
      "morale": 2,
      "condition": 1,
      "cooldown": 3,
      "effort": 2,
      "failHealth": 1,
      "status": "off-balance",
      "statusRounds": 1
    },
    "distract": {
      "base": 0.55,
      "perBody": 0,
      "perWits": 0,
      "perPresence": 0.04,
      "perEnemyCondition": 0,
      "morale": 1,
      "condition": 1,
      "cooldown": 2,
      "effort": 0,
      "failHealth": 0,
      "status": "off-balance",
      "statusRounds": 1
    },
    "shove": {
      "base": 0.5,
      "perBody": 0.04,
      "perWits": 0,
      "perPresence": 0,
      "perEnemyCondition": 0,
      "morale": 1,
      "condition": 1,
      "cooldown": 2,
      "effort": 1,
      "failHealth": 1,
      "distance": 1
    },
    "terrain": {
      "base": 0.55,
      "perBody": 0,
      "perWits": 0.04,
      "perPresence": 0,
      "perEnemyCondition": 0.03,
      "morale": 1,
      "condition": 2,
      "cooldown": 2,
      "effort": 1,
      "failHealth": 1,
      "statusRounds": 2
    }
  },
  "statusBonus": {
    "prone": 0.1,
    "grappled": 0.08,
    "off-balance": 0.05,
    "entangled": 0.08,
    "burning": 0.1
  },
  "crossing": {
    "acrossBase": 0.5,
    "acrossPerWits": 0.04,
    "acrossDanger": 0.2,
    "acrossRetry": 0.15,
    "acrossFailHealth": 1
  },
  "enemy": {
    "closes": 0.3,
    "attacks": 0.4,
    "begs": 0.2,
    "runs": 0.1,
    "predatorCloses": 0.35,
    "predatorAttacks": 0.5,
    "predatorRuns": 0.15,
    "attackDamage": 1,
    "closeStep": 1
  }
}
```
