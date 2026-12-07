# ADR-0066 — The fight menu is the ground and the traveller

**Status:** accepted · 2026-12-06
**Related:** [Conflict](ADR-0057-conflict-is-an-authored-scene.md) · [Conflict design](../design/conflict.md) · [Honor](ADR-0055-honor-is-one-axis.md)

## Context

The conflict scene had five fixed fight verbs: feint, strike, throw sand, ranged and
guard. Ranged alone was gated on distance. Nothing in a fight read the wild place
the traveller stood in, the enemy's condition, the traveller's last exertion or a
status left by an earlier move, so the same five buttons were offered in a forest, on
a quay, in a tomb and at arm's length, and a heavy move could be repeated on the
next round whatever the traveller's Body.

## Decision

- **One authored menu, read by the engine.** `FIGHT_MOVES` now holds feint, strike,
  throw sand, ranged, guard, trip, grapple, disarm, distract, shove and use the
  ground. Each has an authored label, a line and one row of odds/effects; the design
  doc pins both the verbs and the odds, and `pnpm combat:audit` fails a drift.
- **The ground changes the menu.** `fightSetting` reads the crossing authored on the
  encounter, else the open wild place's kind (forest, canyon, mountain, cave, tomb or
  ruin), else the road. `use the ground` is offered only in a wild place and names
  its own trick: a branch in the forest, a loose stone in the canyon or mountain, a
  lamp in the cave, grave goods in the tomb, a wall stone in the ruin. It leaves the
  status the ground gives: prone, off-balance, or burning.
- **Distance changes the menu.** Ranged needs distance, and so does driving the
  enemy back. Trip, grapple and disarm reach only at arm's length. Ranged is refused
  at no distance and the close moves at any distance.
- **Stats and condition change the odds.** Every move's chance is its authored base
  plus its Body, Wits and Presence coefficients, the enemy's condition opening the
  move, and the bonus of any status still on the enemy. The result is clamped and
  drawn from the seeded `encounters` stream, so a replay is identical.
- **A status is real and short.** A landed trip leaves the enemy prone, a grapple
  leaves it grappled, a disarm or distract leaves it off-balance, and the ground
  leaves its own status. A status is derived from the scene's log and the round,
  lasts its authored rounds, turns the odds of the next move (`statusBonus`) and
  expires without another save field.
- **A heavy exertion has recovery.** Trip, grapple, disarm, shove and the ground
  record the round they were used; the recovery is the authored cooldown and effort
  less the Body under it, at least one round. The same exertion is refused as "still winded"
  until that many rounds have passed. A missed exertion costs health; a landed one
  does not.
- **No new save field.** The round, the statuses and the recovery are all read from
  the conflict log, so the save schema and its migrations are untouched.
- **The enemy is unchanged.** It still closes, attacks, begs or runs from its
  authored behaviour table, and a victory still wounds or routs, never kills. Loot
  still follows only a victory.
- **The scene says what it offers.** The fight buttons carry their authored line and
  their current chance, the enemy's statuses are named beside its condition, and a
  compact "What the ground offers" list shows every verb, its line and either its
  chance or the engine's refusal. So distance, ground, status and wind are visible
  before the player chooses.

## Guardrails

`pnpm combat:audit` is a counted gate in `pnpm check`. It asserts the pinned menu
and odds, that every move is offered exactly when its refusal is empty, the close
and ranged distance rules, the wild ground's own line and status, the road's refusal
of the ground, the Body-based recovery, the status bonus and its expiry, the enemy's
answer and health cost, the surface wiring, determinism and that no victory is a
death. `src/engine/conflict/fight-options.test.ts` plays the menu headless through
the engine; `App.render.test.tsx` renders a fight in the forest and reads the menu,
the ground and the refusals from the produced markup. The design doc pins the menu
and the odds in fenced blocks, so a change to either without the doc fails the gate.

## Consequences

- A new fight verb is code, its line and its numbers, pinned by the gate and the
  design doc; it is not a new content folder and it cannot be silently omitted.
- A new wild kind must author its ground trick and status before the gate offers it.
- The fight screen grows by one collapsed details line, not by a section; the
  travel, work and story surfaces are untouched.
- If a future move needs authored content of its own, that is a new decision: this
  menu remains the engine's pinned vocabulary.
