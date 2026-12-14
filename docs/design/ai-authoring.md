---
status: draft
---

# AI authoring

Source: [ADR-0060](../DECISIONS/ADR-0060-ai-authors-static-content.md). AI writes
files ahead of play. It never runs inside the game.

## 1. Where AI sits

```
now (human or AI, with review)     runtime (engine only)
──────────────────────────────     ─────────────────────
draft content JSON        →        read static content
review, lint, gates       →        deterministic reduce
art review, prose review  →        no model call
```

An AI draft is **content**, exactly like a hand-written draft. It has a provenance
tag, a reviewer, and the same gates. Nothing calls a model while the game runs.

## 2. What AI may write

- Dialogue, ambient text, journal entries, rumours and object descriptions.
- Encounter variants, their weights and their clamped conditions.
- Wild-place produce, encounters and exits.

## 3. What AI may not do

- Invent canon silently: names, dates, places and character facts are checked
  against dossiers before they ship.
- Bypass a gate: prose, art, mechanics, canon and coverage apply unchanged.
- Write at runtime: no live model, no generated scene, no generated quest.

## 4. Provenance

Every AI passage records:

- that it was drafted, and by which prompt or brief;
- who reviewed it, and whether they accepted or rewrote it;
- the source it references, if it makes a historical claim.

`pnpm content:coverage` reports the share of passages with provenance and a named
reviewer. The target is 100%. A passage without provenance fails.

## 5. Variation, not generation

An encounter's variants and weights are files. The engine selects among them from
clamped conditions (season, phase, stats, standing). The same save always selects
the same variant, and a different save may select another.

## 6. Process guardrails

- A review queue: a drafted passage is invisible to the game until accepted.
- A coverage report: what share of each region is drafted, reviewed and shipped.
- A named owner for the authoring pipeline.
- No AI output merges without its scenario test and its gate.
