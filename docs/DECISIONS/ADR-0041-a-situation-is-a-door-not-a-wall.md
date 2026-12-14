# ADR-0041 — A situation is a door, not a wall

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7 design (T13)

## Context

A situation with two or three routes can still become a wall if the traveller lacks all of
them. The game already has a preparation loop — trade, contracts, language learning,
relationships, travel, gear and later a retinue — but nothing required a blocked situation
to point back into it. A hard stop would punish a player for arriving early and would make
the authored routes feel like a lock rather than a choice.

The project also forbids grinding (spec §16.4). Preparation must be concrete and authored,
not a repeatable action that raises a number.

## Decision

1. **Every situation has an exit.** The player can leave without resolving it, unless the
   scene has authored an immediate trap; even then, the trap is a consequence, not a
   silent dead end.
2. **A return path or an authored closed outcome.** A situation either remains available
   for a later attempt or states clearly that it has closed and why. There is no state in
   which the player is simply stuck. A deferral names the person or place to return to, and
   leaves a visible trace in the journal or in standing counsel. The absence of a quest log
   is never an excuse to hide the return address. **Amendment (ADR-0046):** a derived Thread
   ledger may show those traces together; it is a read view over existing records, not the
   separate saved quest record this decision rejects.
3. **Show why and what might help.** A blocked route names the missing thing in plain
   words and, where possible, one concrete preparation path: earn silver, learn the
   language or custom, find a pass, hire a guard, build a relationship, buy or make a tool.
   The hint is authored, not a generated checklist.
4. **Preparation is concrete means, not XP.** No levels, no repetition grind, no hidden
   virtue. Training is an authored scene that changes reserve, capacity, a knack, a
   language or a relationship. A Providence event may change the terms; it is not farmed.
5. **Time-critical situations say so.** If stepping back will change or close the
   opportunity, the scene states the deadline and the likely consequence before the player
   leaves. The cost is visible.
6. **The arc pauses.** A deferred situation leaves its arc beat open; the director does not
   silently advance past it or close it off-screen. A time-critical situation is the
   authored exception, and its closure is reported.
7. **Coverage enforces it.** M8-T05 and M8b check situations with no exit, no preparation
   path and no authored closure, hidden requirements, and unannounced deadlines.

## Alternatives considered

- **Hard gates with a refusal only.** Rejected: it leaves the player with no move except
  reload or abandon the thread.
- **Auto-scaling the check to the player.** Rejected: it erases preparation and makes the
  world feel plastic.
- **A generic "come back later" prompt without a reason.** Rejected: it is not a
  preparation path, and it hides what the player needs to learn.
- **Grinding a skill until the gate opens.** Rejected by spec §16.4 and by the no-meter
  rule in ADR-0029.

## Consequences

- Situations need authored refusal and preparation text, which is content work, not a new
  engine.
- Every deferral needs a return address and a visible journal or counsel trace; the room
  review checks that the trace is present, not only that the option exists.
- T13 must include one deferrable situation and one time-critical situation so the grammar
  is taught honestly.
- M8-T05 and M8b gain dead-end and deadline checks; M9–M14 situations must support
  deferral or state a deadline.
- The arc pauses only where content says it does; the director's ordinary scheduling is
  unchanged. M8b-T01 records the mechanism: the situation beat stays current, the scene
  writes a flag or journal trace, and the ending's condition keeps the beat open until the
  player returns (ADR-0044). No save field or director change is needed, and a time-critical
  closure remains one authored, reported event.
