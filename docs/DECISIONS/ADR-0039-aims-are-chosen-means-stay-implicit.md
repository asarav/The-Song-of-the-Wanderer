# ADR-0039 — Aims are chosen; means stay implicit

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7 design (T12)

## Context

The ending families in M17 read accumulated state, but before this decision the player had
no explicit way to say what they were working toward. Arcs are owned and advanced by the
director, and contracts, promises and obligations are offers. A run could be rich in
incident and still feel as though things happened to the traveller.

The obvious correction — a commitments ledger with a power or readiness score — was
rejected. It would add an endgame layer that does not exist in the opening, turn named
people and ships into points, and invite a Mass Effect 3-style war-assets board. It would
also duplicate state the game already keeps: silver, goods, capacity, reserve, knacks,
languages, knowledge, passes, relationships, reputation and, later, a retinue.

## Decision

1. **Aims are explicit, light and chosen.** One or two active aims are chosen in dialogue
   at authored moments, beginning in the opening. They are shown as a journal entry, not a
   dashboard or a quest log. An aim can be revised at an authored moment at a cost; it is
   never a class, a menu at character creation, or a points track.
2. **Means stay implicit.** What the traveller can do is already in the save: purse, goods
   and capacity, reserve, knacks, languages, knowledge, passes, relationships,
   reputation/fear and, from T12b, named retainers. No commitment ledger, power screen,
   readiness score or second purse is added.
3. **A stake is an interaction, not a system.** A share in a cargo, a venture, or a debt is
   authored as a storylet, contract or scheduled consequence and appears where it was
   gained. A retainer is a person with a wage and a following edge. A caravan is cargo plus
   guards. None of them needs a new dashboard.
4. **The endgame reads the run.** Each M17 ending family reads aims, means, deeds, arc
   outcomes and the ways situations were navigated. It does not read a single number, and
   no ending is gated on a generic "power" total.
5. **The mechanic starts in the prologue.** Content from M9 onward seeds aims and small
   stakes before the late game; M15–M17 resolve and spend them. There is no endgame-only
   unlock.

## Alternatives considered

- **A commitments ledger with a power score.** Rejected: it is the endgame layer this ADR
  exists to prevent, and it would duplicate silver, goods, people and knowledge.
- **A quest log with objectives and rewards.** Rejected: it turns aims into a checklist and
  makes the director's arcs look like side content.
- **Inferred aims with no player choice.** Rejected: it preserves the feeling that things
  happen to the traveller.
- **Aim points earned by repetition.** Rejected by spec §16.4 and by the no-grind rule in
  ADR-0041.

## Consequences

- T12c resolves aims as ordinary journal entries plus a flag per aim; there is no aim
  record, points track or commitment record, and no save migration. The old entry remains
  visible as a past aim when a direction is revised.
- T12a's stake and T12b's retainer must be expressed through existing ledgers first; a new
  record needs its own ADR.
- M17's ending tables must name the aims and means they read, and no ending may require a
  single mandatory route or score.
- The design note is `docs/design/aims-and-means.md`; the situation grammar is
  `docs/design/ways-through.md`.
