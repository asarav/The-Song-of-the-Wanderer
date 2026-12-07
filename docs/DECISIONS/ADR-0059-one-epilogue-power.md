# ADR-0059 — One epilogue power, once, at a cost

**Status:** accepted · 2026-12-05
**Implemented by:** [ADR-0064](ADR-0064-the-epilogue-power-is-spent-once.md)
**Related:** [Power](../design/power.md) · [The protagonist](../design/02-protagonist.md) · [Honor](ADR-0055-honor-is-one-axis.md)

## Context

The protagonist's divine nature must stay unconfirmed and must never be a power
fantasy. The owner allowed a power fantasy **only in the endgame, extremely limited**,
with guardrails: testing, modeling, enforced rules and process.

## Decision

1. **One authored act of power exists**, in the epilogue only. It is a choice in an
   authored scene, not a stat, an ability bar or a combat action.
2. It is **irreversible and costs something visible**: standing with a faction, a
   relationship, health, or a thread the traveller cannot get back.
3. It is **never combat power** and **never an answer to the mystery**. Every use keeps
   at least one mundane reading, so the divine question stays open.
4. **No power before the epilogue.** `pnpm power:budget` fails any power effect used
   before the epilogue, any second use, and any power with no visible cost.
5. The power is **modeled and tested**: its numbers live in `docs/design/power.md` as a
   pinned table, and a scenario proves the once-only rule.

## Consequences

- Content marks the power scene `epilogue: true`; the engine refuses it earlier.
- `pnpm power:budget` is a new gate; it reads the playtest scenario and the save.
- A human review signs the scene, as with any authored content.

## Alternatives rejected

- A skill tree or divine abilities: it is the power fantasy the canon forbids.
- No power at all: the owner asked for one limited moment at the end.
- A second use on a harder difficulty: "once" would become "twice", and the cost
  would stop biting.
