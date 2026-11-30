# ADR-0043 — An object has one placement, and knowledge of it is a separate record

**Status:** Accepted · **Date:** 2026-11-30 · **Milestone:** M7-T09

## Context

`DATA_MODEL.md` §12 says objects have a holder, a location, a condition and a knowledge
path, and that a seal, letter, token or relic must not be in two places at once. Until
T09, every such thing was either cargo (`good.palace-seal`) or a pass (`pass.ugarit.*`).
Neither can say where a physical tablet is, who has it, or whether the traveller has seen
it. A pass is a right, not a thing.

The slice's letter is the first genuinely object-shaped record: Hannu gives a tablet to
the traveller, the traveller carries it to Shipti, and it can be lost or handed over. The
right it carries (a palace pass) still has its own issuer, grant day and revocation.

## Decision

1. **An object is content, its movement is saved state.** `ObjectDef` authors a stable id,
   kind, name, description, an optional starting holder or location, and an optional
   condition. `world.objects` stores only objects whose placement differs from the
   definition. Reading placement merges the saved override over the definition.
2. **One placement.** A definition and a saved record each carry a holder or a location,
   never both. A holder is the player, a character, a faction, or a place; a place holder
   is stored as `location`. No array of owners, no partial shares.
3. **Knowledge is not truth.** `knowledge.objects` records that the traveller has seen or
   been told about an object, with the day and source. The object view reads only this
   store, so a world truth does not leak into the journal. Holding an object does not by
   itself prove the traveller has learned what it is; the effect that moves it can also
   set `learn`.
4. **The DSL gets two atoms, not a system.** `object` moves an object and optionally
   records knowledge; `holdsObject` reads the placement. The content registry rejects
   unknown ids, an object with two placements, and holders that do not exist. The effect
   is skipped, with an `EffectSkipped` event, when content names no such object.
5. **A pass remains a pass.** A letter can be an object that grants a pass. The object is
   the tablet; the pass is the right. Revoking the right does not teleport the tablet.
6. **Objects are not cargo.** They have no weight and no price. A seal that should be
   weighed or sold is cargo, not an object.

## Alternatives considered

- **Put objects in the inventory.** Rejected: cargo already means weight, price and a
  market; an object can be a token with none of those.
- **Store the full object in the save.** Rejected: definitions are authored, and derived
  placement from an untouched definition is not state (DATA_MODEL §14).
- **One `holder` string with a prefix.** Rejected: it hides the kind, cannot be validated,
  and makes the player's own case a magic string.
- **Make the letter only a pass.** Rejected: then it cannot be carried, dropped or handed
  over, which is what the scene is about.

## Consequences

- Save v16 adds `world.objects` and `knowledge.objects`; v15 saves open with neither.
- The contract's letter moves through the object ledger while keeping its palace pass.
- The synthetic fixture pack uses the same schema and effect with no engine change; it is
  a test fixture under `src/content/__fixtures__`, never in the shipped manifest or map.
- Ordinary local flags stay flags. T09 converts only records that are genuinely things.
