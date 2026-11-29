# M7b — The protagonist's own account

**Wave 1.5 · Planned · follows M7-T10 and precedes M8.**

Spec §5.7 gives the player one thing the society milestone did not schedule: the player
shapes *how the protagonist understands their own nature*. They may embrace a divine
reading, reject it, investigate it, or remain undecided. The choice must alter
relationships and ending possibilities without any scene, codex entry or ending stating
what the protagonist is.

ADR-0033 records the rule. This milestone builds the smallest honest system for it.

## What exists already

- `IdentitySchema` holds the name, presentation, background and local names, and no
  stance (ADR-0006).
- The world already offers interpretations: local names and epithets, cult claims, the
  T03 powers, recognition rules, and the temple and shrine scenes.
- `docs/design/02-protagonist.md` §2 rule 6 and §9 require the player's interpretation and
  forbid resolving the mystery.

## M7b-T01 — The stance, not a meter

- [ ] `IdentitySchema.selfUnderstanding`:
      `{ stance: 'embraced' | 'rejected' | 'investigating' | 'undecided', sinceDay, reason }`,
      default `undecided`. One current stance. No points, no axis, no hidden counter, no
      per-temperament tally.
- [ ] DSL atom `selfUnderstanding` (all four stances) and effect `takeStance`, which
      rewrites the stance, stamps the day and records the authored reason.
- [ ] Idempotent: taking the stance already held changes nothing and emits nothing.
- [ ] Event `StanceTaken` carries the before and after stance and the reason; the journal
      records the beat, nothing else.
- [ ] No scene may grant a stance twice in one conversation; content:lint checks the
      effect names a known stance.

## M7b-T02 — The surface

- [ ] Status gains one short "Your own account" band: the current stance in the
      protagonist's own words, the day it settled, and the beat that moved it — the same
      shape as knacks and promises.
- [ ] Languages, temperaments and reputation are not affected by the stance; it is not a
      stat and it is not a gate.
- [ ] The band shows "undecided" plainly, without a nudge to choose.

## M7b-T03 — Authored moves

- [ ] Six to ten moves on scenes that already exist: the Ugaritic temple, the Cypriot
      shrine, a stranger's misidentification, a companion's question, a cult claim, and one
      ending-adjacent scene. Each offers embrace, rejection, investigation, and "I do not
      know" where the scene can honestly hold all four.
- [ ] Every stance is reachable in the slice; no stance is a lockout, and refusing to
      answer is `undecided`, not a failed check.
- [ ] No scene states which reading is correct, and no move is priced, rolled or gated on
      a virtue.
- [ ] Relationships move where the scene authored it (a priest's trust, a companion's
      ease); the stance itself moves nothing numeric.

## M7b-T04 — The mystery guard

- [ ] A prose or narrative gate rejects narration, a codex entry, a journal entry or an
      ending line that states divinity as fact, and equally one that states it is
      certainly false. Every supernatural event keeps at least one mundane reading.
- [ ] Ending conditions may read `selfUnderstanding` (The Divine Name accepted, rejected or
      evaded), but no ending treats the stance as evidence about the metaphysics.

## M7b-T05 — Save, tests, docs

- [ ] Pre-release save policy (ADR-0032): add the field, bump the format, rewrite the
      checked-in fixtures, no migration.
- [ ] Tests: each stance reachable; repeat move idempotent; a scene cannot take two
      stances; relationships move only where authored; the ending gate reads the stance
      and proves nothing; a codex entry that confirms or denies the nature fails the gate.
- [ ] Update `DATA_MODEL.md`, `NARRATIVE_SYSTEMS.md`, `SCALING.md`, `STATUS.md`,
      `WORKLOG.md`, and `docs/design/02-protagonist.md` with the implemented shape.

## Acceptance

- The player can reach all four stances through play, and can change their mind.
- Nothing in the game, including the codex and the endings, answers the question.
- The stance is visible in one place, in the protagonist's voice, without a meter.
- No engine path treats the stance as a virtue, a score or a requirement.

## Exit criteria

- Stance round-trips in a save at the current format.
- The mystery guard passes on the slice and fails on a planted confirmation.
- The Status band and journal entry are legible in the running build.

## Sequencing

M7b needs T03's powers and cults, T04's registers, and M6's recurring cast, so it follows
M7-T10. It does **not** wait for M15–M17; the ending *conditions* read the stance later, and
the milestone leaves the ending prose to those waves. M8's authoring tools may consume this
shape but do not block it.
