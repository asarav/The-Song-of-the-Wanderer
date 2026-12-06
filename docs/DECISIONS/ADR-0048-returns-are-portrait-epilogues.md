# ADR-0048 — A return is a portrait epilogue, not a second scene

**Status:** Accepted · **Date:** 2026-12-04 · **Milestone:** M9b authored sequences

## Context

The M9 new-harbors storyline has seven recurring workers. Each first meeting is a full
scene: the worker states a count that does not agree with the official one, and the
traveller can take the work, name a price or leave it. A second visit was authored as
another full scene with its own card, brief and critique. That second scene repeated the
same shape, the same speaker and the same choice structure; it added no new decision.

The duplication had three costs. It made the story plan longer than the playable content,
it kept seven generated documents that no player would read, and it implied that every
first meeting needs a matched return scene. The story is a chain of meetings, not a
scene for every possible revisit. At the same time, deleting the returns would lose real
continuity: the player should be able to come back and see what their first answer did.

The project already distinguishes an authored scene from an authored beat. A situation
is scene metadata, a probe returns to its hub, and a recurring character can be met
again without a second plot. That grammar is enough for a return.

## Decision

1. **A first meeting is the only full scene.** The seven recurrent M9 workers keep
   their scene, their card and their independent critique. Their return is not a scene.
2. **A return is one authored portrait epilogue.** It has one `return` node, two
   terminal choices, `ending: true`, no `scene` contract, and no new card, brief or
   critique. It reads the speaker's portrait plate rather than a separate scene plate.
3. **The epilogue reads the first answer.** The first meeting writes a flag; the return
   is reachable only after that answer and gives one smaller consequence, or leaves the
   record alone. It may not introduce an unrelated second plot.
4. **Recurring cast stays recurring.** The seven characters keep their tier, their
   `.again` appearances and their portrait art. The duplicate scenes are removed; the
   cast is not demoted and the continuity is not deleted.
5. **Authored sequences may be recreated, not merely trimmed.** A return is a
   consequence of the first meeting, and future return beats must use this shape unless
   a new ADR replaces it.

## Consequences

**What this protects.**

- The story plan now names seven first meetings and seven epilogues, not fourteen
  interchangeable scenes.
- A player who returns gets a short, legible answer rather than a repeated negotiation.
- The 28 generated files are gone; the seven portrait plates are reviewed and every
  new plate still carries a verdict and named residuals.
- `story:check`, `card:check`, `model:check` and `cast:matrix` stay green; `pnpm check`
  is 33/33.

**What this costs.**

- A return is shorter than a first meeting. That is deliberate: the second visit is a
  consequence, not a second story.
- The seven epilogues still need a fresh prose reader pass; the old scene critiques do
  not cover the new one-beat text.
- The 245 pre-contract art plates remain a human backlog; this decision does not
  fabricate a verdict for any of them.

**What remains open.**

- The M9-T08 Gate C session remains paused and is still rewritten after M9b-T07.
- Human acceptance of the revised act is still pending.
- This decision does not add a town board, road strip, Thread gate or survival scene.

## Alternatives considered

- **Keep both full scenes.** Rejected: the return duplicates the first choice and adds
  no decision, only generated documents and a second scene contract.
- **Delete the returns entirely.** Rejected: the first answer would have no visible
  consequence, and the recurring cast would lose its second meeting.
- **Demote the seven to local characters.** Rejected: `cast:matrix` needs ten to fifteen
  recurring characters, and the cast is genuinely recurring.
- **Merge the return into the first meeting.** Rejected: it would stall the return on the
  first visit and make the first scene carry both the offer and its consequence.

## Related

- [ADR-0046](ADR-0046-the-road-is-an-event-chain.md) — the road is an event chain.
- [ADR-0047](ADR-0047-depth-lives-in-the-world.md) — depth is authored world and story.
- [M9 new harbors](../design/stories/m9-new-harbors.md) — the seven meetings and epilogues.
