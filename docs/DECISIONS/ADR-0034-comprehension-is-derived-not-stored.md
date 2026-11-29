# ADR-0034 — Comprehension of a related language is derived, not stored

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T04

> **Historical note.** This ADR explains why the v12 → v13 step remains in the migration
> chain. The current save version is **v15**; the "current-format" fixtures mentioned below
> were v13 at the time and have since moved to v15.

## Context

M7-T04 asks for language families, scripts, a mutual-intelligibility matrix, per-language
XP thresholds, interpreters and learning paths. Before this, every language advanced on one
fixed table, `languageAtLeast` read the stored tier, and nothing made two related languages
help each other. The slice has three languages: Akkadian (the trade tongue), Ugaritic (the
same Semitic family, a different script) and Cypriot (unrelated, with an undeciphered
script).

The tempting shape is to grant a tier in the related language when the player learns one.
That writes a fact the player never earned: a traveller who studied Akkadian would "know"
Ugaritic in the save, and every later scene would treat it as study.

## Decision

1. **Study is stored; understanding is derived.** `player.languages[lang]` holds only what
   was studied: XP and the tier that XP buys. Comprehension of any language is computed at
   read time from that record plus the authored `related` edges.
2. **The matrix has three bands.** An edge at 0.75 or above keeps the related language's
   tier; 0.41–0.74 drops one tier; 0.40 or below drops two. The derived tier is never
   higher than the related language it came from, so a partial relation can never become
   free fluency.
3. **Every reader uses the derived tier.** `languageAtLeast`, the price and haggling tier,
   the `textByLanguage` variant choice, and the Languages screen all call one function.
   The stored tier is what the player studied, not what a scene should assume.
4. **Each language may author its own thresholds.** A trade language used daily is cheaper
   (Akkadian 15/45/110/240); an unrelated island tongue is dearer (Cypriot 30/90/200/400).
   Thresholds must strictly increase; the loader enforces it.
5. **Exposure is capped.** Living where a language is spoken adds XP per day up to a
   lifetime cap per language (`learning.exposure`). The cap makes waiting insufficient:
   tutors, documents, ritual and work remain the ways past it. The spent allowance is
   stored in `player.languageExposure` so a reload cannot farm it.
6. **Interpreters are characters, not a service.** A recurring character may carry
   `interpreter.pairs` and a fee, but the scene that mediates is authored: the fee is a
   choice, and the omission or softening in the translation is written, not rolled.

## Alternatives considered

- **Store the derived tier.** Rejected: it launders comprehension into study and makes the
  matrix a one-time grant rather than a relation.
- **A universal "language family" bonus.** Rejected: it would make every Semitic language
  interchangeable and erase the scripts and the trade tongue's distinct role.
- **Uncapped exposure.** Rejected: waiting in a port would become the cheapest way to
  learn, and the learning paths would be decoration.
- **A general interpreter engine with generated translations.** Rejected: interpreter
  omissions are the point (spec §11.5), and generated prose cannot own them.

## Consequences

- A fluent Akkadian reader follows the shape of Ugaritic at Basic without paying for it;
  the gate can be read, and Yada's paid translation is still worth its fee for the parts a
  related tongue misses.
- Cypriot has no shortcut and no readable documents; its undeciphered script is a limit,
  not a bug.
- The save format gains `player.languageExposure`; v12 saves migrate by opening with an
  empty allowance.

## Why the v12 → v13 step survives, against the pre-release rule

ADR-0032 says a pre-release shape is replaced, not migrated, and the approved T04 plan
accordingly asked for v13 with rewritten fixtures and **no** migration. The fixture chain
proves that cannot hold here. The checked-in saves are versioned inputs — the v0, v1, v3,
v5, v6 and v7 files exist precisely to exercise migrations 0–11 — so they must still load.
With the `12: { from: 12, to: 13 }` entry removed and nothing else changed, the
migrated-fixture test fails on the actual load, not on a schema assertion:

```
$ pnpm vitest run src/engine/save/save.test.ts -t "migrated fixture"
FAIL  src/engine/save/save.test.ts > checked-in fixtures > serialises the migrated fixture back to the same bytes
Error: No migration from save version 12.
 ❯ src/engine/save/save.test.ts:407:27
```

The only way to have no step and still load the v0–v7 inputs is to delete those fixtures
or raise their versions, which removes the v0–v11 regression coverage the plan requires.
The step is therefore kept, and it is a structural default: an old save opens with an
empty exposure allowance, which is true of it. Nothing is reinterpreted, and no legacy
content flag is read. At the time, the current-format check-in fixtures
(`round-trip-v7-migrated.json`, `v0-migrated-state.json`) were rewritten to v13 with
`languageExposure: {}`; they have since moved to v15 with the contract ledger and the
passage booking.
