# ADR-0030 — A bargain learnt at the counter, and a fare low enough to floor

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T03c (playtest follow-up)

## Context

ADR-0029 gave the traveller four knacks, each touching one existing system. Two of them
could not be seen working in play, and both failures were in the design rather than the
wiring.

- **The bargain cap had no way to be reached.** `knack.bargain` moved `hagglingTier` one
  step and capped at `deep`. Reaching `deep` from the authored starting tier needs 300
  Akkadian xp; the slice starts a fresh save at 25 and its scenes give 2–15 at a time, so
  the ceiling existed only in a test. Spec §16.4 rules out reaching it by repetition, and
  §16.3 wants a modest edge, not a grind.
- **The fare floor had no fare low enough.** `journeyFare` clamps at zero, but the only
  authored passage asked 8 or 14 shekels, so the clamp never arose. A rule that cannot be
  observed is not proved.

## Decision

1. **The bargain edge counts bargains struck, and content names them.** A bargain is a deed
   like any other thing the traveller has done, so an authored counter records one through
   the existing `deed` effect: kind `bargained`, with the id and subject the writer chooses
   (the market beam, the palace gate fee, the Cyprus broker's news, the harbour toll
   argument in the slice). The engine keeps no list of counters; `bargainSteps` counts the
   distinct bargained deeds in the ledger, so each bargain struck teaches one further form
   at the beam, on top of the knack's own step, and the ladder stops at the authored top
   tier. A later region adds a counter in content, with no engine change, and striking the
   same counter twice still counts once because the deed is recorded once. Nothing counts
   without the knack, and a traveller with no language in common still reaches only
   `basic` — the edge is the knack, not the haggling. The deed ledger already existed, so
   neither the state shape nor the save format moves, and the four flags are not read
   anywhere: the game is unreleased, so a save written while they were the record is simply
   replaced rather than migrated.
2. **The discount table is untouched.** 12% at `deep` remains the ceiling. The fix makes
   the ceiling reachable; it does not lower it or add a tier above it.
3. **A token fare is authored content, not a special case.** The crossing gains a third
   mode, _The port's errand_: 1 shekel, seven days, four minas, low hazard, the harbour
   office paying the master for a berth that carries its letters. It exists so
   `knack.road-fare` can be seen taking a fare to nothing, and it is arranged and paid
   through the same passage pipeline as the other two modes. The tolls are still added
   after the discount, and are unchanged.

## Consequences

- The bargain's top tier is reachable in one session by playing authored scenes, and a
  further bargain at the top shows the same 12% the market already offered.
- The fare edge reads 1 then 0 shekels in an actual arranging-passage screen.
- `knacks.test.ts` and `content-coherence.test.ts` carry both behaviours against the
  authored content, so a later region adding bargain counters or cheap passages has a
  worked example rather than a hidden rule.
- A bounty of new bargain counters would make the ladder easy, so a new counter is a
  content decision, reviewed the way any mechanic change is; `content-coherence.test.ts`
  pins the counters the slice authors, and `knacks.test.ts` proves the rule counts whatever
  a counter is named and counts each one once.
