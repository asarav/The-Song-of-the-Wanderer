# ADR-0078 — Generation prompts carry the region's ground, foliage and materials

**Status:** accepted · 2026-12-07
**Related:** [Assets](../ASSETS.md) · [Content](../CONTENT.md) · [ADR-0075](ADR-0075-a-deep-mediterranean-palette.md) · [ADR-0077](ADR-0077-art-ownership-bands.md)

## Context

The asset document has said since the first art pass that one desert is the default failure
of this subject. It names Cyprus as wooded, the Levant as a fertile coast under wooded
hills, Anatolia as oak and pine woodland, and Egypt as a green ribbon at the edge of the
desert. The prompt builder did not carry that knowledge. It carried a name (`--region
"Cyprus"`) and a scene preset; everything else was left to the model's "ancient world"
prior, which returns sun-bleached sand, bare rock and date palms almost everywhere.

The result is visible in the shipped set: Emar's road reads as a fortified desert hill,
Pylos's palace carries a dust-and-sand register, Byblos's market is drier than its coastal
setting, and palms appear where the regional brief does not put them. The palette gate
from ADR-0077 catches some of these as value/chroma failures, but it cannot know that a
plate is geographically wrong. The previous repaint round fixed four desert-dominant
plates by hand; that is not a repeatable process.

## Decision

- `tools/art-regions.ts` defines a named profile for each region in the slice: Levantine
  coast, Cyprus, Emar, Kadesh, Hattusa, Aegean, Egypt, Mesopotamia, Indus, Yellow River,
  the sea, and a handled object. Each profile has a palette, actual ground, period foliage,
  materials and a short list of regional traps.
- `buildArtPrompt` resolves `--region` or `--region-key` and injects the profile before the
  composition. The line is positive first — "red-brown soil, green scrub and wooded
  hills" — and then names the trap: "no dunes", "no sand desert", "no palms in the
  Aegean", "no open desert" for the green regions. Egypt is allowed its ochre plateau,
  date palms and papyrus; the Aegean is not.
- The regional line is selected by plate type. A day plate gets ground and plants; a water
  plate gets coast and water; an interior gets materials and only the outside view; a
  portrait or good gets materials and an explicit "no landscape background". This prevents
  a portrait from acquiring a desert behind the sitter.
- Compact prompts use short regional fields, not the full prose. They keep the same
  contract and must fit the generator's 2,000-character limit for every region × type.
- `tools/art-style.test.ts` pins the profiles to the asset document and builds every
  region × scene type in compact form. The test fails a missing palette, ground, foliage
  or materials line, and fails a prompt that exceeds the limit.
- A future plate that changes region or setting must be prompted through this builder.
  A hand-written prompt is not an alternate route; the style block and the regional line
  are the contract.
- The profiles are defaults, not a claim that a region has one biome. A beat may add an
  orchard, marsh, mountain or season; it may not silently turn Cyprus into sand or Mycenae
  into palm groves.

## Consequences

- Prompts are longer. The compact form is now a tested budget, not a best effort. A
  subject that cannot fit with its region and beat must be split or shortened, not stripped
  of its ground contract.
- The gate still cannot see a palm in a picture. The regional line makes the right answer
  the default; the prose review and the ownership bands remain the checks for what was
  actually painted.
- The region profiles are the source of truth for generation. If a profile and the asset
  document disagree, the test fails and the document or the profile is corrected.
- This ADR changes prompt construction, not the rendered style. Palette, finish, anatomy
  and the wardrobe rule remain under their existing ADRs.
