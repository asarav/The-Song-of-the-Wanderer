# ADR-0105 — one attempt a day is a flag, not a field

- **Status:** accepted, 2026-12-14
- **Milestone:** M9r (T2, T3)
- **Supersedes:** nothing. Related: ADR-0065 (crime is authored data), ADR-0005 (store deltas,
  derive the rest).

## Context

Two authored offers paid on every press. `Take from the stall` (`market-steal.json`) gave 3 shekels
each time it was pressed, and the bench tomb's `Mine` and `Harvest` gave their full yield each time.
The playtest recorded nine thefts in one day (+27 shekels) and three gathers in a row at the tomb
(`docs/playtests/agent/2026-12-14-ten-playstyles/`, F4 and F6).

Both are one authored act with one authored payoff. The engine treated them as a verb with no
memory, so the player could repeat the act inside one day and collect the payoff each time.

## Decision

An act of this kind pays **once per day**, and the day is kept in the player's existing flag
record: `player.flags['crime.day:<crime id>']` and `player.flags['wild.day:<place id>']`, each
holding the `calendar.day` of the last paid act.

- No new save field, no migration: `flags` is already a serialized `Record<string, boolean | int |
string>` and already replays.
- The refusal sentence for a crime is authored: the new optional `repeat` field on the crime
  schema. A crime with no `repeat` line falls back to an engine sentence. The wild refusal is an
  engine sentence, because a wild place has no author's voice to borrow.
- One day, not one visit and not a cooldown in hours. A day is the unit the economy already
  spends, and it is the unit the playtest counted.

## Alternatives considered

- **A new `lastTaken` field on the crime and wild state.** Clearer to read, but it changes the save
  shape for two integers that the flag record already holds, and it needs a migration.
- **A cost in supplies or health per press.** Makes the press legal again with a price, which is a
  new economy rule and needs its own pillar argument (spec §21). Rejected.
- **A per-visit limit.** A player can leave a place and walk back in one press; the limit would be
  cosmetic.

## Consequences

- Repeating a crime or a gather on the same day is refused with a reason the player can read. The
  refusal is not a scene and does not spend time. Seen on `127.0.0.1:5173`: the stall at Ugarit paid
  109 → 112 and then refused, and the bench tomb at Cyprus paid 91 → 94 and then refused, each purse
  flat on the second press. The bench-tomb run, with its node `wild.tomb` and the refusal sentence,
  is `docs/playtests/agent/2026-12-14-ten-playstyles/13-open-items.md` §3, and the gate at close —
  49/53, four failures, all on the other process's content — is §5 of the same file.
- The flag record grows by one small entry per crime and wild place visited. It is pruned by
  nothing, and it is bounded by the number of authored crimes and places, so it stays small.
- Any future act of this kind (a rumour bought, a shrine fed) can use the same pattern without a
  save change. A different cadence — once per month, once per visit — needs a new decision, not a
  new field.
