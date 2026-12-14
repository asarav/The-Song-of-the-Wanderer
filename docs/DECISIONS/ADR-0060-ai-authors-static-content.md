# ADR-0060 — AI authors static content, never runtime content

**Status:** accepted · 2026-12-05
**Related:** [AI authoring](../design/ai-authoring.md) · [Content](../CONTENT.md) · non-negotiables 2 and 4

## Context

The owner asked to use AI to author a large amount of content without a radiant
system: the AI is on our side, and the games we reference are fully authored. The
non-negotiable says content is data and is authored, never generated. These are
reconcilable only by saying exactly where AI sits.

## Decision

1. **AI writes files ahead of play.** Its output is committed JSON, reviewed like any
   other content. Nothing calls a model at runtime, and the engine stays pure and
   deterministic.
2. Every AI-drafted passage carries **provenance**: a draft tag, the prompt that
   produced it, and the reviewer who accepted or rewrote it.
3. AI may not invent **canon** silently: names, dates, places and character facts are
   checked against dossiers, and a claim without a source is rejected.
4. The existing gates stay: `content:lint`, `model:check`, `prose:lint`, the art ledger,
   the mechanics fingerprint, and `pnpm check`. AI content gets no exemption.
5. **Variation is authored, not generated**: an encounter's variants, weights and
   clamped conditions are files, and the engine picks among them.

## Consequences

- Content schema adds `provenance: { drafted: boolean; prompt?: string; review: string }`.
- `pnpm content:coverage` (new) reports the share of passages with provenance and a
  named reviewer; the count must be 100%.
- The linter rejects an AI passage with no reviewer, and rejects a variation that is
  computed at runtime.

## Alternatives rejected

- Runtime generation: it would break determinism, replay and reviewed content.
- Hand-authoring only: it is slower, but it remains the fallback when AI output fails
  review, and the plan does not remove the writer.
