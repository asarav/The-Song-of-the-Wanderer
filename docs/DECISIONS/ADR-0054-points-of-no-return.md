# ADR-0054 — A thread can fail at a point of no return

**Status:** accepted · 2026-12-05
**Related:** [The road and the threads](../design/road-and-quests.md) · [Honor](ADR-0055-honor-is-one-axis.md) · [The collapse is a reset](ADR-0056-the-collapse-is-a-reset.md)

## Context

A contract had a due day and a penalty, and nothing else. A promise or an arc had no
way to fail. The owner asked for **points of no return**: moments after which an
unfinished quest line, storyline or mission fails, not merely a price.

## Decision

1. A contract, promise or arc may carry an authored **point of no return**: a day or a
   named event.
2. When the point passes and the thread is still open, the thread is **failed**, not
   merely late. Its penalty runs, and the failure is recorded in the journal with what
   it closed.
3. A point of no return is **content**, not a rule: nothing fails unless a source
   authored the point. A thread without one only expires as before.
4. Every failed thread has a **way back**, authored: a reopened obligation, a restitution,
   a new promise, or a different giver. Failure is not a dead end; it is a changed road.

State: `pointOfNoReturnDay` on a contract, promise or arc record; the thread view
derives `failed` from it. The engine enforces it in `expireThreads`.

## Consequences

- Save v19 adds the field; old records have no point and behave as before.
- `pnpm content:lint` requires a source with a point to name what the point closes.
- `pnpm story:check` gains a scenario: open past the point fails, settled before the
  point does not, and a failure names its way back.

## Alternatives rejected

- A universal deadline for every thread: it would make every journey a countdown.
- Failing without a way back: it would end stories the player cannot answer.
