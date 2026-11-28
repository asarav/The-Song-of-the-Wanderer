# ADR-0023 — Facts are declared, asserted and cited

**Status:** Accepted · **Date:** 2026-11-28 · **Milestone:** M5
**Related:** ADR-0004, `WORLD_MODEL.md` §5.1, `DATA_MODEL.md` §13–14,
`src/engine/world/facts.ts`, `docs/design/canon/facts.json`

## Context

Knowledge entries already carried `fact`, `source`, `reliability`, `belief`, `detail` and
`learnedAt`. But the fact id was only a string: nothing declared what it meant, nothing
recorded when it became true or stopped being true, and a typo in a dialogue was invisible
because nothing checked the id against anything. `docs/design/canon/README.md` already
registered a machine fact list; the file it named did not exist under `canon/`, and
`canon:check` passed silently because it filters registered JSON to files that exist.

Rumors had the same shape of problem: a rumor about "the road inland" had nowhere to point.

## Decision

Three separate things, each with one owner.

1. **Declaration (content).** A fact definition says what a claim is *about*: `subject`,
   `predicate`, `value`, `certainty`, provenance. Definitions live in `facts/*` in a pack.
   The narrative fact list `docs/design/canon/facts.json` stays the canon register of which
   ids the story may teach. It is generated from content by `docs:sync` so it cannot drift,
   listed in the canon register, and machine-checked by `canon:check`.
2. **Assertion (save).** `world.facts` holds records: `{fact, validFrom, validTo?, source}`.
   `assertFact` closes the previous value for the same subject and predicate the day before,
   re-assertion is a no-op, and an undeclared id returns a reason instead of throwing.
   `contradictions` reports two live values for one predicate and exclusive pairs
   (`alive`/`dead`, `open`/`closed`, `inhabited`/`abandoned`); it never resolves them by
   fiat.
3. **Citation (knowledge and rumor).** A `knowledge` effect and a rumor's `about` cite a
   declared fact, and `content:lint` fails an undeclared citation. No view reads
   `world.facts`: the player sees `knowledge.entries`, never the ledger (ADR-0004).

Rumors may be about an event (`aboutKind: 'event'`) or a fact, with a base delay, authored
hops and per-variant distortion. Delivery writes a knowledge entry with `source: 'rumor'`
and the variant's own words, so the interface can only render reported speech.

## Consequences

- A new fact is two files (definition and canon listing) or the gate fails. That is the
  point: the alternative is a silent typo that leaks an unanswerable claim into dialogue.
- Facts are content-versioned with the pack, and their truth is time-bounded, so a save
  can be migrated without rewriting what a character believed.
- The fact list lives inside the canon folder (`docs/design/canon/facts.json`) beside the
  register that names it; `canon:check` reads it there, and no second copy exists at the
  design root.
- Propelled faction control is an asserted fact (`<destination>.control`), not a new map
  on the save; a missing declaration clamps the propagation and says why.
