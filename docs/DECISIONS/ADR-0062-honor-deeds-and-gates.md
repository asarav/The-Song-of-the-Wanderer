# ADR-0062 — Honor deeds, caught consequences and gates with a way around

Status: accepted (Act I rev 6, decision 8).

## Context

ADR-0055 made honor one axis with bands, but nothing authored the deeds that move
it, nothing made being caught a real consequence, and no honor gate had a way around
it. A gate risked becoming a wall.

## Decision

Honor content is one entity folder (`src/content/packs/slice/honors/`), validated by
`HonorDeedEntrySchema` and `HonorGateEntrySchema` with fiction-only provenance:

- a **deed** names its `deed` kind (helped, stole, robbed, murdered, …) and, where a
  caught deed hurts someone, the `faction` whose standing falls;
- a **gate** names the honor `requires` and at least one authored escape:
  restitution (silver), debt (days), blame (an ally's trust) or leaving town.

The engine (`src/engine/honor/`) is pure: a deed moves honor through `DEED_HONOR`, a
caught deed also drops the faction's band one step and records a witness in
`narrative.witness`, and a gate opens on honor alone or by one of its authored
escapes, recorded in `player.flags`. Faction standing stays the existing reputation
record; there is no per-faction honor.

## Guardrails

- `pnpm honor:audit` is a gate in `pnpm check`: it asserts provenance, deed/faction
  references, gate thresholds and escapes, a caught deed's standing drop and witness,
  that every gate has a way around at low honor, determinism, and that the pinned
  `honor-tables` block in `docs/design/honor.md` matches `DEED_HONOR`, the band edges
  and the authored gate thresholds.
- The gate is non-vacuous: perturbing one deed's movement fails it.

## Consequences

Save v22 carries `narrative.witness`; `migrateV21ToV22` adds it as null. New honor
content is authored JSON; no engine branch is needed per deed or gate.
