# ADR-0057 — Conflict is an authored scene, not a grid

**Status:** accepted · 2026-12-05
**Related:** [Conflict](../design/conflict.md) · [Honor](ADR-0055-honor-is-one-axis.md) · spec §6

## Context

The project forbids open-world action combat, a tactical grid, initiative, attack
rolls and a combat HP pool. The owner still wants conflict: meeting a bandit offers
bribe, talk, flee or fight; a fight offers feint, sand, a ranged move and a guard; a
failed flee forces the fight; an enemy may run. The shape is a choose-your-own-
adventure scene resolved by stats, condition, distance and the enemy's morale.

## Decision

1. A conflict is an **authored scene** in the existing dialogue/situation machinery.
   It adds no combat screen and no second entity: the Scene screen hosts it.
2. **Stats** are derived, never saved: `body` from health and load, `wits` from
   languages and deeds, `presence` from honor and regard. Equipment and knacks
   change them.
3. **Condition** is health; **distance** and **morale** are authored scene values
   (`pending.vars`), set by the encounter's opening and changed by its choices.
4. Every encounter offers a **non-violent exit before violence**. After violence
   begins, bribe and talk are no longer offered. A failed flee **forces** the fight.
5. Outcomes are authored: a victory wounds or routs, never requires death, and offers
   to loot. The enemy's morale decides whether it closes, begs or runs.
6. Randomness is the existing seeded `chance` condition, so every fight replays
   identically from the same save.
7. Obstacles (a broken bridge, a canyon, a river) use the same grammar: go around
   (days) or cross (a check and a cost).

## Consequences

- Content gains a `conflict` recipe and a lint check: every encounter has a
  non-violent route, a named enemy, and a way out of a fight.
- `pnpm story:check` scenario: a bribe is offered, a fight hides the bribe, a failed
  flee forces the fight, a distance-gated move is refused at close range, and a
  seeded replay is identical.
- No grid, no initiative and no combat HP pool; `pnpm combat:audit` enforces it.

## Alternatives rejected

- A tactical grid or VATS-style targeting: it is the combat the spec excludes.
- Pure narration with no numbers: the player could not read their odds or choose
  freely between the routes.
