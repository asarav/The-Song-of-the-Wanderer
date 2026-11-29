# ADR-0033 — The protagonist's nature stays unresolved; the stance is authored, not measured

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7b (planned)

## Context

Spec §5.7 asks the player to shape how the protagonist understands their own nature, and
§5.8 asks what they do with the time they have. `docs/design/02-protagonist.md` forbids
confirming or denying divinity, and §9 makes "the player's stated interpretation" an
ending condition. Until now no state carried that interpretation, and no milestone owned
it; the T03 diagnosis named the gap but the approved T03 checklist did not include it.

Two shapes were available: a temperament or piety axis that accumulates, or an authored
declaration the player makes and may revise.

## Decision

1. **One stance, four values:** `embraced`, `rejected`, `investigating`, `undecided`.
   It is stored on the protagonist's identity with the day and the authored reason. There
   is no numeric axis, no accumulation, and no threshold.
2. **The player declares it; the world does not score it.** `takeStance` is an authored
   effect on authored beats. It is idempotent, and a scene never checks a virtue to decide
   whether the declaration is allowed.
3. **It changes what people say, not what is true.** Relationships and ending eligibility
   may read the stance. No codex entry, scene, journal entry or ending may treat the stance
   as evidence about the metaphysics. The mystery guard enforces the prose rule.
4. **Undecided is a position, not a failure.** A player who never answers keeps
   `undecided`; nothing nags, prices or gates on choosing.
5. **Undoing is allowed.** Returning to a stance — including undecided — is a legitimate
   authored beat and leaves the same single record.

## Alternatives considered

- **A piety or humanity meter.** Rejected: it becomes a virtue score, invites grinding,
  and contradicts "not a rigid alignment meter".
- **Stance as a flag.** Rejected: a flag cannot carry the day and the reason the Status
  band and journal need, and it hides a player-facing choice in a developer namespace.
- **Resolving the question in an ending.** Rejected by the protagonist canon; the endings
  are thematic families, not a revelation.

## Consequences

- M7b can be built without touching endings or the mystery prose, and M15–M17 can read the
  stance when the ending conditions are authored.
- The Status screen gains one band, not a screen.
- A future agent that wants to "reward" the stance has to argue against this ADR first.
