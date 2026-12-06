# ADR-0045 — Women are opaque and covered; men may be bare-chested

**Status:** Accepted · **Date:** 2026-12-03 · **Milestone:** M9-T06b

## Context

The `kore-portrait` plate painted a wool factor in a thin, clinging shift that showed
her nipples through the cloth. That is a content-rating risk and a sexualised reading the
project does not want for working people.

The image style has one builder (`tools/art-style.ts`) and no negative-prompt channel,
so the fix cannot be a per-image tweak. The rule has to be in the locked style block
and in the exclusions, and it has to survive compact prompts and every new plate.

The project also has to dress men and women correctly: men's work in this world can be
bare-chested, and a moderate neckline or midriff is period-plausible and not a rating
problem. The rule protects against nudity and show-through, not against skin.

## Decision

Style v3 adds one wardrobe rule to `STYLE_BLOCK`, `COMPACT_STYLE_BLOCK` and the
`NEGATIVES` / `CORE_NEGATIVES` lists:

- clothing is opaque and not sheer;
- women wear period clothing that covers the breasts; men may be bare-chested where
  their work and region support it; all figures are covered below the waist;
- no see-through, clinging or translucent fabric, no visible nipples or areolae
  through cloth, and no exposed female breasts;
- moderate necklines, sleeves and midriffs are allowed; a low neckline by itself is
  not a rejection.

A plate that shows anatomy through cloth is rejected, not softened. Repair is a re-roll
with the rule in the prompt; there is still no crop or composite step.

The rule is a safety and age-rating floor, not a claim about every Bronze Age garment.
It does not add a mechanic, region or currency, and it does not change the rendering
medium.

## Consequences

- Every prompt built through `pnpm art:prompt` carries the rule, compact prompts
  included.
- `tools/art-style.test.ts` fails if the rule or its exclusions leave the block, and
  fails if the exclusions start banning moderate necklines, cleavage or midriffs.
- `docs/ASSETS.md` and the M18 art direction name style v3 and the rule.
- The `kore-portrait` was rebuilt. Six other portraits were repainted with higher
  necklines during the sweep; they remain compliant, and no further low-necked plate
  needs a new take under this ADR.
