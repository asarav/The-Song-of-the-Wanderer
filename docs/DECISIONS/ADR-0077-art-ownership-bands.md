# ADR-0077 — Art ownership is measured per scene type

**Status:** accepted · 2026-12-07
**Related:** [Assets](../ASSETS.md) · [Content](../CONTENT.md) · [Guardrails](../GUARDRAILS.md) · [ADR-0075](ADR-0075-a-deep-mediterranean-palette.md) · [ADR-0050](ADR-0050-an-agent-may-review-a-plate.md)

## Context

The art-review contract checked that a plate had been looked at against its prose. It did
not check whether a replacement belonged to the same picture family as the shipped set.
Four repaints of Ugarit's palace gate, Cyprus's landing, the water-jar handoff and Pylos's
landing were generated to correct anatomy and object errors. When viewed at full size they
were too pale, too high-key and too flat: saturation roughly halved, more bare paper, a
narrow value range and no warm side-light. They also carried non-palette errors — a
signature, metal door hinges, a teapot-shaped lamp, chimney stacks, a lateen sail and a gull
standing on water. A prose-hash review would have passed them; a reviewer's eye alone had
already missed them once.

The shipped set is not one global palette. Portraits and market thumbnails are pale and
high-key on paper; water plates hold deep green water and warm wood; night plates are dark
and cool. A single average band would either reject valid portraits or admit pale scene
plates. The ownership contract therefore has to be per scene type and derived from the
plates that already passed review.

## Decision

- `content/art-scene-types.json` names every one of the 265 shipped plates as `day`,
  `water`, `interior`, `night`, `portrait` or `good`. The five scene types are the visual
  contract; `good` is a separate object-thumbnail band because the 20 market pictures are
  close-ups, not scenes.
- `content/art-ownership.json` is derived by `pnpm art:ownership:derive` from the pixels of
  the plates currently in `public/art`. For each scene type it records:
  - the 12-bin hue distribution and the maximum Jensen–Shannon divergence from that
    distribution;
  - chroma bands for mean saturation, painted saturation and the 10th/90th percentile;
  - value-structure bands for mean value, value standard deviation, paper, deep shadow and
    highlight;
  - warm/cool bands for warm fraction, cool fraction, balance and paper warmth;
  - the bright-edge range and a named dominant light direction, with the set of directions
    already present in the approved type. The direction is the bright-minus-dark centroid,
    so it names the side the light comes from.
- The file pins a digest of the shipped image bytes, the scene-type mapping and the
  catalog. `art:ownership` refuses a stale file: changing a shipped plate or its type
  requires a deliberate re-derivation and review, not a silent widening.
- `art:ownership` runs in `pnpm check`, `preflight:m9` and CI. It fails any shipped plate
  outside its band, any extra or missing image in `public/art`, and any candidate that
  passes when it was expected to fail. A failure prints the measured value and the accepted
  range for each named measure.
- The four repaint candidates are copied to
  `tools/fixtures/art-ownership/quarantine/`, never to `public/art`. They are the proof that
  the gate bites: the gate must reject all four. A fifth, supplemental water-jar repaint
  keeps the earlier disembodied-arm defect as a fixture.
- `tools/fixtures/art-ownership/fixtures.json` records the human-annotated content defects
  on those candidates: signature, metal hinges, teapot lamp, chimney, lateen sail,
  gull-on-water, misdirected pour and disembodied limb. The gate checks every required
  defect has a fixture and a description, validates the annotated box, and measures the
  region's ink, edge, bright or white fraction against the stated minimum. It does not
  pretend to recognise a hinge or a sail semantically; the annotation is the review, the
  region measurement proves the annotation is on the picture, and the quarantine proves no
  rejected candidate can ship.
- The band file's reject rules live in `tools/art-ownership.ts`, so `--derive` cannot
  silently drop them. The source of truth for the pictures remains `public/art`; the
  source of truth for the classification is the authored scene-type file.

## Consequences

- A new or replaced plate fails until the owner reviews it, adds or changes its scene type,
  and runs `pnpm art:ownership:derive`. The derivation is a visible diff to
  `content/art-ownership.json`, not a hidden library default.
- If a shipped plate fails its own derived band, that is a derivation bug: correct the
  classification or the measurement and re-derive. It is not a reason to widen the gate to
  nothing.
- The four repaints are not installed. `public/art` remains exactly the 265 approved plates.
- The gate covers palette and documented content defects; it is not a substitute for the
  prose-to-picture review in `content/art-reviews.json`. A plate that passes the bands still
  needs its depiction, exclusions and prose hash review.
- A future palette change is a reviewed re-derivation plus a repaint, never a CSS filter or
  a global colour grade (ADR-0075).
