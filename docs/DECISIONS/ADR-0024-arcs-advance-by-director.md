# ADR-0024 — Arcs advance by director, never by a scene

**Status:** Accepted · **Date:** 2026-11-28 · **Milestone:** M6-T05

## Context

M5 made propagation able to say `characterArc`, and the applier refused with "arc has not
started" because nothing authored an `ArcDef`. An arc is a story that must be able to move
while the traveller is elsewhere; if a beat only fires when a scene happens to ask for it,
the world stops when the player leaves. But a director that fires whenever it likes will
interrupt dialogue, double-fire on one day, and resurrect the dead.

## Decision

One director pass runs when time advances (day, rest, work):

1. Consider only arcs with a started `ArcState`, at a beat that exists, whose owner is
   alive or displaced.
2. Respect the beat's authored window and its cooldown (stored in `storyletCooldowns`
   under `arcId:beatId`).
3. Allow at most one beat per owner per day: `ArcState.lastAdvanced` is a floor.
4. Never interrupt an active scene. A beat whose owner is where the traveller is becomes a
   queued `pending` dialogue; it does not replace one.
5. A beat whose owner is elsewhere resolves off-screen and reports through its own authored
   effects; M6-T09 will route those through knowledge.
6. Order by beat priority, then arc id, so two saves of one run agree.
7. An arc whose current beat has no next step and is not an ending is `stranded` and is
   reported, never silently left open.

Successors are authored on the arc; nothing is generated.

## Consequences

- Arcs can resolve without the player, which is what makes a 100-year world coherent.
- The queue is the only path from director to screen; no scene can advance an arc by
  itself.
- A beat that cannot legally follow is a validation failure (`narrative:check`), not a
  runtime surprise.
