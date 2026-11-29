# ADR-0028 — Powers are local, cults keep a subset, and a work is known by the variant you heard

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T03a, M7-T03b

## Context

The spec asks culture to be an authored local interpretation rather than a costume (§13.1),
asks religion to stay local and plural, and rules out both a god-favour meter (§13.5) and a
universal pantheon or generic god-favor system (§21). The data model described a
`CultureDef`, a `ReligionDef` / `CultDef` and a `CulturalWorkDef`, but none of the three
existed: `CultureSchema` held a name and a provenance, the codex had no shelf for either a
religion or a work, and nothing in a save recorded what the traveller had heard.

Three problems followed from that.

1. **Lore had nowhere to live.** A god could only appear as dialogue prose or as an
   invented buff, and both were wrong: prose cannot be indexed or required by a later
   scene, and a buff is the meter the spec forbids.
2. **No statement of locality.** Without a structural rule, two coasts could quietly end up
   worshipping "the same" storm under two names, which is the exact conflation §21 rejects.
3. **A remembered work lost its wording.** A traveller who heard the palace's four-line
   hymn and the temple's long one had no way to remember which one they heard, so a later
   scene could not say "you know the short version".

## Decision

1. **A power belongs to exactly one religion, and lives inside it.** `ReligionSchema`
   carries `powers: PowerSchema[]` (id, name, epithets, domains, one characterisation,
   provenance). Powers are not top-level entities and there is no shared registry of gods.
   The registry rejects a power id declared by two religions: "powers are local, never
   shared". This makes the no-universal-pantheon rule a validation error rather than a
   writing guideline.
2. **A cult is a place keeping a subset.** `CultSchema` names one religion, one place that
   already exists in a destination, and powers drawn from that religion. The registry
   checks all three. A cult adds no numbers and cannot grant anything; it is a statement of
   where and how a religion is practised in the slice.
3. **A work is an entity with real variants.** `CulturalWorkSchema` carries kind, culture,
   language, medium, `variants[]` (id, text, context, performer), knowledge facts and a
   performance context. The variant is content: the temple's wording and the palace's cut
   are different authored texts, not one text with a flag.
4. **Knowledge records what was heard.** Save v12 adds `knowledge.cultures[]`,
   `knowledge.powers[]` and `knowledge.works[workId] = { learnedDay, variant, misquoted? }`.
   Learning is idempotent and knowledge-only: `learnPower` pushes an id and an event and
   touches nothing else, and a test asserts that no other part of the state moves. A second
   correct hearing of the same variant may clear a misquote; it never silently rewrites
   which variant was heard.
5. **The codex gains two shelves.** `religion` and `work` join the codex categories, and a
   power or religion entry is unlocked by `powerKnown` / `cultureKnown`. Reading is the
   only reward, which is the point.
6. **Address forms are authored lines, chosen not generated.** A culture authors forms per
   audience and register. `culture/address.ts` picks the exact audience, then falls back to
   the familiar register at trust 4 or more and to plain otherwise. No prose templating:
   the line shown above a speaker's first beat is one of the culture's own sentences.
7. **Names are checked, exceptions are argued.** `narrative:check` requires every named
   character to fit their culture's declared stock or to appear in `names.exceptions` with
   a reason. The reason is schema-required, so an exception is a written decision; a name
   that fits nothing still fails.

## Alternatives considered

- **Powers as top-level entities with a shared domain taxonomy.** Rejected: a shared list
  invites the equivalence the spec forbids, and nothing in the slice needs a god to be
  reachable from two religions.
- **Powers granting small numeric favors.** Rejected: that is the god-favour meter under
  another name (§13.5). The traveller's own edges are a separate, authored system (ADR-0029).
- **One canonical work text with a `variant` flag on the player's knowledge.** Rejected:
  the variants differ in wording that later scenes must be able to quote, and a flag cannot
  hold the text.
- **Generated address sentences from culture fields.** Rejected: it produces fluent prose
  nobody wrote, and it makes the register invisible to the reviewer.

## Consequences

- The slice's two religions carry eleven powers, of which five are reachable; the rest are
  authored for M9's deeper destinations, and later regions write their own pantheons.
- `content:lint` counts religions, cults and works; the registry refuses foreign cult
  powers, duplicate power ids and unknown sacred places.
- Save v12 is one bump for knowledge and knacks together; v11 saves migrate by adding empty
  ledgers.
- A scene can now require `powerKnown` or `workKnown` without any new screen: the codex is
  the reading surface, and no number changes.
