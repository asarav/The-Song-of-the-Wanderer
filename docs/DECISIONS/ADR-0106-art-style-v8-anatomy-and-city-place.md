# ADR-0106 — art style v8: explicit anatomy, and the city named with its date

- **Status:** accepted, 2026-12-15
- **Milestone:** M9l / art repaint of the new city plates
- **Supersedes:** nothing. Related: ADR-0045 (the wardrobe rule), ADR-0075 (mineral colour),
  ADR-0078 (the regional contract), ADR-0093 (style v7, a place in its own year).

## Context

The 36 plates made for Tarsus (2026-12-14) and for Miletus, Wilusa and Aleppo (2026-12-15) were
prompted by hand, not through `pnpm art:prompt`, and were looked at on contact sheets rather than
at full size. A full-size review on 2026-12-15 found the locked guardrails missing from most of
them: classical pediments and columns, tiled and thatched roofs, crenellated stone walls, arched
gates, medieval and later-period dress, leather boots and metal buckles, paper, parchment, quills
and bound books, glass bottles and wall lamps, a television aerial, a metal pail, lettering on
sacks and entablatures, and generator signatures. Some figures also carried more than two arms
or more than two legs.

The style block already banned these things as negatives, but two gaps made the rules easier to
miss:

1. The locked block asked for "grounded human proportions" and said every limb must connect to a
   body; it did not state the count a figure must show.
2. The prompt builder let a plate be made without naming the real town and its date. A hand
   prompt could describe "a shrine" or "a market" in a generic Bronze Age register and still read
   as period-plausible to the writer, while the model filled the gap with its classical and
   medieval priors.

## Decision

Style v8 keeps the v1–v7 block and adds two rules:

- **Anatomy is explicit.** Every person has exactly two arms and two legs, two hands and two
  feet, and five fingers on each hand; no extra, missing or detached limbs. The sentence is in
  `STYLE_BLOCK` and `COMPACT_STYLE_BLOCK`, and `NEGATIVES` names extra limbs, extra arms, extra
  legs, extra fingers, six fingers, fused hands and detached limbs. The compact core negatives
  also carry the four `extra *` defects, so they survive the 2,000-character limit.
- **The city and the period are named together.** A real city or town gets its own regional
  profile in `tools/art-regions.ts` (`miletus`, `wilusa`, `tarsus`, `aleppo`) whose label carries
  the city and `c. 1230 BCE`, and every generation passes both `--region "<City>, … c. 1230 BCE"`
  and `--region-key <city>`. A plate of a real town that does not name the town and the date is
  not a valid prompt.

`NEGATIVES` also names the later-period defects this review found: thatch roofs, straw thatch,
parchment scrolls, bound books, bookshelves, portcullis, battlements, leather boots, iron straps,
metal belt buckles, glass bottles, medieval dress and later-period dress.

Every new plate is built with `pnpm art:prompt`; hand-written prompts are not allowed, and every
shipped plate is read at full size before its review is written.

## Alternatives considered

- **Keep style v7 and only re-run the same hand prompts with more exclusions.** Rejected: the
  plates failed because the builder was bypassed, not because its word list was short. The rule
  has to be enforced by the tool and the record.
- **Add a negative-prompt channel or a seed.** The generator accepts neither; words are the only
  lever, as `docs/ASSETS.md` §3 records.
- **Crop or retouch the failing plates.** The repo has no crop or composite step (recorded in
  `docs/ASSETS.md` §3); a plate that fails is repainted, not patched.

## Consequences

- `STYLE_VERSION` is 8; `docs/ASSETS.md` §2.2, §2.12.3, §2.12.4 and §3 record the same rules, and
  `tools/art-style.test.ts` pins the anatomy sentence, the extra-limb negatives and the four city
  place contracts.
- The 36 plates of Tarsus, Miletus, Wilusa and Aleppo are repainted through the builder, read at
  full size, archived under `assets/exploratory/superseded/2026-12-15-art-repaint/`, and re-sealed
  in `content/art-reviews.json`; `pnpm art:ownership:derive` re-derives their bands.
