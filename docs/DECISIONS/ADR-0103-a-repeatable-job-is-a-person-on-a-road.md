# ADR-0103 — A repeatable job is a person on a road

**Status:** accepted · 2026-12-14
**Context:** `docs/design/escort-work.md` · `docs/design/contracts.md` · `content/mechanics.lock.json`
**Related:** ADR-0037 (contracts as a ledger) · ADR-0098 and ADR-0099 (road danger is derived) · ADR-0054 (a point of no return)

## Context

The slice shipped one escort, Sibtu's crossing, and the ledger refused a second record for
the same definition. The owner asked for **work that pays more than once and stays fresh**,
for **a road that can hurt the person**, and named the three land roads: Ugarit to Byblos,
Byblos to Kadesh, Kadesh to Carchemish.

Spec §21 forbids repetitive grinding. That rule is about a money tap farmed in one place,
not about work that recurs. A job can recur and still be a person with a reason, if the
reason is the job and the cost of failing is real.

## Decision

1. **A contract definition may carry `repeatable: true`.** Acceptance clears the closed
   record, so the ledger keeps one row per job and the player can sign it again. An open
   record is never cleared: one job cannot run twice at once.
2. **Repeatability is authored, not derived.** Only a job whose reason survives its own
   ending carries the flag. Each of the three land escorts is one person with one errand
   that comes round again with the season.
3. **The road can take the person.** Failure runs `characterStatus: missing` instead of
   returning them home. The turn-in then has no one to meet, and the offer names the loss.
   The next acceptance is the search that finds them: `moveCharacter` brings a missing
   person back to `alive` and onto the road, so the loop closes without a new save field,
   a new status or a recovery mechanic.
4. **The wage is authored per road, the risk is the road's.** Rewards are 14, 16 and 28
   shekels with 4, 5 and 8 back on failure, and deadlines of 9, 11 and 30 days, each read
   from the route deck it crosses. Road danger
   stays derived (ADR-0098), so two crossings of the same road are not the same crossing.
5. **No new currency, board, generator or companion system.** The offers sit in dialogues
   the pack already has; the escorted person is an existing character with a dialogue at
   the destination.

## Consequences

- `content/art-scene-types.json` and the art ledger are untouched: no plate is new.
- A repeatable job's record has no history. The journal and the turn-in prose carry what
  happened, and the ledger shows the current row only.
- The slice now has four escorts: Sibtu once, and three that recur.
- If a later job needs history, it must not be repeatable; the flag is per definition.
