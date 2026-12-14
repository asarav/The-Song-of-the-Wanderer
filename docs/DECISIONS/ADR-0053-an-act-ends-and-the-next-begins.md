# ADR-0053 — An act ends, and the next act begins from how it ended

**Status:** accepted · 2026-12-05 · **Supersedes:** the act table as framing only
**Related:** [Acts and pacing](../design/03-acts.md) · [The collapse](ADR-0056-the-collapse-is-a-reset.md)

## Context

`docs/design/03-acts.md` named the acts and their promises, but an act had no record
and no consequence. A run passed from one act to the next because a date advanced, not
because of anything the traveller did. The owner approved a structure where how an act
ends determines how the next one begins.

## Decision

1. The game has a **prologue, five acts and an epilogue**. Each act has a beginning, an
   authored ending, and a time skip between acts.
2. An act's ending is **chosen among two or three authored endings**, never read from a
   score. An ending records **flags**; the next act's opening state is those flags.
3. **Threads and morals run across acts:** presented in Act I, complicated in Acts II–III,
   concluded in Act IV, strengthened in Act V and the epilogue.
4. A **quest line may depend on a quest line in a prior act** (`dependsOnAct` on the
   thread's source). A line whose prior act was not completed is not offered.
5. Act I is the shortest act. It is the tutorial and the introduction to one region.

The data is `narrative.acts` in the save: for each act id, the ending taken, the day,
and the flags it set. Content declares the act's `begins` flags and its `endings`.

## Consequences

- Save v19 adds `narrative.acts`; v18 saves migrate to an empty record.
- `pnpm story:check` gains an act check: every act has an ending list, every ending
  names the flags it sets, and every flag read at an opening is set by some ending or
  the prologue.
- The time skip is authored and visible: the journal records the gap, the calendar moves,
  and nothing else pretends the traveller waited.

## Alternatives rejected

- A visible act counter: it would make the act a progress bar, not a story.
- Ending as a menu: it would remove the consequence of play.
- No time skip: the centuries frame would collapse into one continuous year.
