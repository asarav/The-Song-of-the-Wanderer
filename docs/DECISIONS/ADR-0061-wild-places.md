# ADR-0061 — Wild places are authored scenes, gathered with the engine

Status: accepted (Act I rev 6, decision 7).

## Context

Forest, canyon, mountain, cave, tomb and ruin were only prose. Gathering had no
authored model, and nothing stopped a wild place from forcing a fight.

## Decision

A wild place is a content entity (`src/content/packs/slice/wilds/`), validated by
`WildPlaceSchema`: kind, the authored actions it offers (`hunt`, `forage`, `mine`,
`harvest`), optional goods/knowledge/thread, and weighted variants with clamped
conditions. The engine (`src/engine/wild/`) opens a place with the seeded RNG, picks a
variant whose conditions hold, and resolves one gather as the authored base plus a
seeded spread. A gather either feeds (food, water), sells (silver), carries (goods),
or, the first time only, gives knowledge or a quest-line thread.

Entering a wild place never opens a conflict; there is no dungeon crawl and no combat
by default. Variation is authored ahead (weights and clamped conditions), never
generated at runtime.

## Guardrails

- `pnpm wild:check` is a gate in `pnpm check`: it asserts the content shapes, the
  references (goods, journal, codex, events), that entering sets no conflict, that
  gathering changes food and silver deterministically, and that the pinned
  `wild-tables` block in `docs/design/wild-places.md` matches `WILD_ACTIONS_TABLE`.
- The gate is non-vacuous: perturbing one authored weight or yield fails it.

## Consequences

Save v21 carries `narrative.wild`; `migrateV20ToV21` adds it as null. A new wild
place is authored JSON with provenance; no engine branch is needed per place.
