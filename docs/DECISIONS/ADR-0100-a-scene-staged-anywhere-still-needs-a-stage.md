# ADR-0100 — A scene staged `anywhere` still needs a stage

**Status:** accepted · 2026-12-13
**Context:** `src/engine/narrative/scheduler.ts`, `evt.act1.dying-man`,
`docs/playtests/agent/2026-12-13-browser-pass/05-issues.md` (R2)

## Decision

An event that presents a scene and names `place: "anywhere"` does not open while the traveller is
on a leg whose route kind is `sea`. The event keeps its place in `world.scheduled` and opens at
the next port, or on the next road leg. A scene with a named `place` is unchanged, and a road leg
is unchanged.

## Why

`place: "anywhere"` meant "the road is the subject, no quarter owns it", and the Act I dying man
was written for a path, a cistern and rocks. The scheduler read `anywhere` as "no stage needed"
and presented the scene on the first due day, which could be a day of the Cyprus crossing: the
man who cannot walk was met on a boat, his closing answer moved the boat two days, and the bag
scene followed on the same deck. A player who walked to the harbour met the inciting scene of the
act at sea.

The alternative was a condition in the event's own JSON, but the closed condition vocabulary has
no test for the ground under the traveller. The ground is engine knowledge, not author knowledge,
and the rule holds for every scene staged anywhere — the bag scene had the same hole.

The other alternative was to drop a scene that cannot open. That would break the promise the
event makes: the dying man is scheduled from the opening so every run meets him. Deferring keeps
the promise and puts him where his own text says he is.

## Consequences

- `stageableNow` gates the queue in `fireDue`; a due scene that cannot open is skipped without
  being removed, so the day can still fire the events behind it.
- The four whole-slice fixtures that are not about the Act I opening set `act1.seen.dying-man`,
  the convention M9j already used for fixtures that met him before their own scene.
- A traveller who only sails meets the scene at the first port they reach. That is the fallback
  the browser pass named, and it is a port, not a deck.
- `scheduler.test.ts` proves both halves: the scene waits on `route.ugarit-cyprus` and opens on
  `route.ugarit-inland` and after the boat is put down.
