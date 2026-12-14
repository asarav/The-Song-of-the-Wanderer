# ADR-0104 — A thread is a record, and it is given before it is shown

**Status:** accepted · 2026-12-14
**Context:** `docs/design/03-acts.md` · `docs/playtests/agent/2026-12-13-browser-pass/05-issues.md` R4 · `docs/playtests/agent/2026-12-13-act1-whole-act/07-issues.md` G1
**Related:** ADR-0005 (store deltas, derive the rest) · ADR-0046 (threads are a view) · ADR-0053 (an act ends, and the next begins from how it ended)

## Context

The browser pass left one decision open: **R4, the main thread is not a thread.** The Act I
spine is the promise to carry a dying man's bag home, and the naming that follows it. The
Journal read "Threads 0" and the Act I card read "0 threads closed or failed" after that
spine closed, because the spine was recorded as flags and journal entries, not as a record
the thread view reads.

Two smaller faults came from the same place. A thread appeared before anyone gave it ("The
gate errand · GIVEN BY Hannu" after a greeting, G1), because the view showed an arc row as
soon as the owner was known. And Amnit refused a measure the player carried (G31), because
the answer's refusal note described one half of the rule the answer actually tests.

## Decision

1. **The main thread is a promise record.** Taking the bag opens `promise.act1.bag`, owed
   by the player to Alkmene. The bag's hand-over at her door settles it. The Journal shows
   it, and the Act I card counts it, because both read the same derived view. The card does
   not print a count for a record that does not exist.
2. **A promise opens on the answer that accepts it, and names who is owed.** The effect
   sits on the accepting choice, never on the scene's entry.
3. **A thread appears only after it has been given.** For an arc that means a presented
   beat (`thread.known`), not a known owner. Saves older than v25 are backfilled by the
   migration, so no player loses a row they had.
4. **A refusal names the whole rule.** Amnit's "I have the measure" answer tests two things
   — a share open and one measure carried — so its note states both. The acceptance and the
   refusal read the same condition.

## Consequences

- The main thread can now be lost as well as kept: an unkept bag fails the promise at the
  Act I end, and the card counts it as failed. No new status or save field.
- The Journal gains one row per arc only after a beat is given, so a player who meets
  someone and walks away sees nothing they were not told.
- `src/content/thread-granting.test.ts` holds all three rules, and fails if the main thread
  stops being a promise, if an arc row returns on knowledge alone, or if the measure note
  drifts from the condition.
