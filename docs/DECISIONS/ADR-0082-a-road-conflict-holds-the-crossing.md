# ADR-0082 — A road conflict holds the crossing, and leaving it resumes the crossing

**Status:** accepted · 2026-12-10
**Related:** `src/engine/narrative/journey.ts`, `src/engine/kernel/reduce.ts`, `src/ui/RoadsScreen.tsx`, `src/engine/narrative/journey.test.ts`

## Context

The crossing screen says: "The crossing pauses when something happens. Answer the
scene and the boat goes on." Two road-conflict paths broke that promise.

1. `leaveConflict` cleared the conflict but never moved the journey. A player who
   stepped back from a road fight was left with an unfinished journey and no control
   that advances it: `advanceTime`, `rest` and `travel` all refuse while a journey is
   set. The only thing that could save the run was a pending dialogue that happened to
   be open at the same time.
2. `continueJourney` checked `pending` but not `conflict`, and its loop did not re-check
   after an event. A road scene that closed during a conflict called `endScene`, which
   called `continueJourney`, which fired the next day's slot while the fight was still
   on screen. The new event's own `conflict` effect was then skipped with "a scene is
   already open": an authored fight was swallowed, and the journey moved during a
   conflict it should have paused for.

`playtest:review` flagged both: the `m9-act1-road` step where the lion's conflict was
skipped, and the conflict at the curtain that was auto-answered by the scenario
runner.

## Decision

- **A conflict holds the road.** `continueJourney` returns while `narrative.conflict`
  is set, at the call and again at the top of each loop pass. No new slot, leg or
  arrival happens under an open conflict.
- **Leaving a conflict resumes the road.** `leaveConflict` clears the conflict and then
  calls `continueJourney`, so the crossing continues to its next scene or arrival. This
  is the same rule a dialogue already follows through `endScene`.
- **No new control.** The player still leaves the conflict through the one "Step back"
  button; there is no second "continue" button and no reset.

## Consequences

- A road fight can no longer be skipped, and the crossing cannot stall with no pending
  scene. Both behaviours are covered by tests in `journey.test.ts`.
- The road's second event on the same day arrives after the first conflict is answered,
  not during it. `playtest:review` has no skipped-conflict warning.
- The rule is engine-only; no save field, command or content shape changes.
