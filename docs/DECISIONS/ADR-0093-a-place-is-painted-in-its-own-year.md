# ADR-0093 — A place is painted in its own year, not in its ruin

- **Status:** accepted
- **Date:** 2026-12-12
- **Related:** ADR-0075 (deep mineral colour), ADR-0078 (regional ground contract),
  ADR-0079 (epic painted staging and the story-beat field), ADR-0010 (horizon)

## Context

The 2026-12-12 review opened all 293 served plates in contact sheets. Two failures were
matters of direction rather than of one bad take:

- **The plates painted monuments as archaeology.** Giza showed bare, stepped pyramid
  masonry, Karnak showed grey unpainted pylons, and the whole world gallery leaned on a
  smooth aerial render. In 1230 BCE those buildings were new: the pyramids still wore
  their Tura limestone casing, the Great Pyramid kept its gilded capstone, the temple
  façades carried their paint, and a ziggurat raised a few generations earlier still read
  as new work. Painting them weathered makes the Late Bronze Age look like a museum.
- **The Sphinx is the exception, not the rule.** It was already eroded and had lost most
  of its pigment by 1230 BCE, and Thutmose IV had cleared the sand and built the
  restoration masonry and the dream stela between its paws. That is the one monument whose
  correct state in this year is damaged-but-repaired.

The same review found figures without ground under them, one gallery in another style, and
prop clusters that were one room painted many times. Those are defects of execution; this
ADR fixes the rule they broke.

## Decision

1. **A place stands in 1230 BCE.** Style v7 adds one sentence to `STYLE_BLOCK`: fresh
   plaster and lime wash, pigment on every painted face, a pyramid with its casing on and
   its capstone gilded, painted temple pylons, a newly built ziggurat. `docs/ASSETS.md`
   §2.2 carries the same words, and `art-style.test.ts` pins them.
2. **The Sphinx keeps its damage and its restoration.** Its early erosion, its lost
   pigment and the Thutmose IV masonry and stela between the paws are required, not
   tolerated. `art.world.giza` names them in `depicts` and excludes an unworn face.
3. **Every figure stands on something.** A foot, hoof or hull must have ground, paving,
   ford stone or freeboard beneath it; a figure on open water fails review, including on a
   ford plate, where the crossing is stone under shallow water rather than a floating island.
4. **A failing plate is repainted, not argued with.** Eighteen plates were regenerated from
   `pnpm art:prompt` under the locked block, resized to the plate's canonical size, and
   re-encoded to the set's weight; the superseded takes are archived under
   `assets/exploratory/superseded/2026-12-12-art-audit/`. Their ledger entries, alt text and
   `depicts` were rewritten on the same day, so the picture and the words that describe it
   cannot drift apart.
5. **Reuse is judged by the eye, not by the hash.** No file was served twice, yet
   twenty-six weaving plates, thirteen shrine plates, fourteen net-and-shelf plates and
   twenty-four tablet plates were visibly one room. All seventy-seven were repainted, each
   composed for its own beat with a different viewpoint, subject, light and colour key, and
   the ledger names the staging of every one (`docs/ASSETS.md` §1.2). The mechanical sweep
   still proves 0 exact and 0 near-duplicate pairs; it is evidence, not the verdict.
6. **A re-roll that drifts is rolled again.** The first painted conflict plates came back
   as medieval European soldiers — helmets, chainmail, boots, a portcullis — because the
   generator's prior for "guard" and "bandit" is not the Late Bronze Age. Eight were rolled
   again with the period named in the prompt and the later kit excluded by name, and four
   small defects that survived two wordings are recorded as named residuals rather than
   passed.

## Consequences

- New monument plates are painted as new buildings; a ruined or bare-faced monument is now
  a review failure with a name, not a matter of taste.
- The Sphinx is the only place where "it looks old" is correct, and the reason is written
  down in the style block.
- The review ledger's verdicts stay honest: a repainted plate is re-read and re-dated, and
  a plate still short of the standard keeps a named residual.
- The prop clusters and the photographic plates are replaced, so the ledger's pass count
  rose from 100 to 168; the remaining 125 residuals are named objects inside plates, not
  whole plates waiting for a first look.
- A later European register is now a review failure with a name, not a matter of taste, and
  a drifted re-roll is re-rolled instead of argued about.
