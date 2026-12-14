# ADR-0049 — Questlines are capped threads, not a branch graph

**Status:** Accepted · **Date:** 2026-12-05 · **Milestone:** M9b-T04 town board

## Context

The world can support more questlines than Caravaneer because AI lets us author more
threads, scenes and places. It cannot support a graph of hidden branches without losing
the clarity the design asks for. The immediate symptom was a Journal that showed every
open thread at once and a questline structure that could grow by adding nodes. The existing
situation gate already caps a scene at three routes, and the town board now caps one port
at five threads, but the rule was not recorded.

## Decision

1. A questline is a Thread, read through the derived ledger. No saved quest object,
   objective list or second record.
2. The town board shows at most five open or waiting threads that return to the current
   port. More questlines live in more ports, not in one longer board.
3. Branching happens inside a scene, not between threads. A scene offers two or three
   routes; each names its cost before the choice and its outcome after it. A branch may
   change a flag, relationship, cargo or price; it does not create a child thread.
4. Every branch converges on a later beat, an authored ending, or a clear failure. No
   orphan branch and no hidden chain.
5. Clarity is a cost, not more text. The player sees the next step, its cost and who is
   asking. A dossier or a preview of every branch is not required.
6. AI is the authoring lever for more threads, scenes and places; it is not a reason to
   add a branching mechanic or a radiant quest.

## Consequences

- More authored questlines are possible without making the Journal longer.
- A branch can have a real consequence without becoming a second thread.
- A content author can say what the player will learn and what changes before adding a
  route; a route that cannot be stated that way is cut.
- The player may miss a thread that waits at another port. That is a discovery cost, not
  a hidden consequence; the full ledger still lists it.
- The cap is a UI and content rule, not a new simulation. If a later design wants a
  branching graph with many visible paths, it must supersede this ADR and say what is cut.

## What this ADR does not decide

- The exact number of authored questlines or ports.
- The number of scene routes beyond the existing two-to-three gate.
- Whether a future questline UI shows a map of threads; the capped board is the current
  answer, not a permanent interface ceiling.
- Any art verdict or a specific scene's quality.
