# ADR-0064 — The epilogue power is implemented as one authored act, spent once

**Status:** accepted · 2026-12-06
**Related:** [ADR-0059](ADR-0059-one-epilogue-power.md) · [Power](../design/power.md) · [Acts](../design/03-acts.md)

## Context

ADR-0059 accepted the decision — one epilogue act of power, irreversible, at a
visible cost, never combat power and never the answer to the mystery — but nothing
in the engine spent it, refused a second use or made its cost observable, and no
gate enforced the rules. A decision without an implementation is a hope.

## Decision

- **Content.** `src/content/packs/slice/epiloguePowers/` holds two authored forms:
  `power.epilogue.hold-road` (6 silver, one night) and
  `power.epilogue.remember-language` (three days, two measures of Amnit's trust).
  Each carries fiction-only provenance and a named human review. Its authored
  `effects` run through the ordinary effect pipeline; a nested `power` effect is
  refused because the record is written first.
- **Reachable only in the epilogue.** The engine reads `act.epilogue`, the flag an
  authored ending scene sets (decision 1's endings set the next flags). Without it,
  the effect is skipped with `EffectSkipped`, before any cost is considered.
- **Irreversible.** `narrative.power` records `{ id, act, day }` once; a second
  attempt is skipped and changes nothing. Save v24 (`migrateV23ToV24`) adds the
  null record; it is never cleared.
- **The cost is real and visible.** Silver is checked before it is spent, days
  advance through the ordinary calendar, and a relationship cost is refused if
  `before + delta` would leave its range — refused, never clamped to the edge.
  Every power carries a required `costText` line, and the gate asserts each
  declared number appears in it, so the player reads the cost before committing.
- **Never combat power.** The gate refuses any `health`, `conflict`, `affliction`
  or `treatment` effect; Body, Wits, Presence, health, honor, afflictions and
  conflict state are carried.
- **Never the answer to the mystery.** The gate refuses `knowledge` and
  `learnPower`, and any `flag` naming mystery or divine. Facts (`knowledge.entries`)
  carry untouched; an authored road or culture may be the power's consequence.

## Guardrails

`pnpm power:budget` is a counted gate in `pnpm check`. It asserts provenance,
named review, a declared visible cost with known cost keys, no combat or mystery
effect, one authored act, offered-only-in-the-epilogue, spent-once (the second
attempt refused), the authored cost spent, the pinned `power-tables` block in
`docs/design/power.md`, and identical same-seed replay. It is non-vacuous: changing
one authored cost fails the pin, and dropping a number from `costText` fails the cost
line check.

## Consequences

- New powers are authored JSON; no engine branch is needed per act.
- The ending scene that sets `act.epilogue` belongs to the M17 act content, which is
  still open; until then the power is reachable in tests and the studio by setting
  the flag, and never in Acts I–IV.
