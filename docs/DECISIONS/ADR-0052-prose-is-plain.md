# ADR-0052 — Prose is plain

**Status:** accepted · 2026-12-05
**Related:** `docs/CONTENT.md` §4, `tools/prose-lint.ts`, ADR-0004, ADR-0047, spec §22.1

## Context

The dialogue and ambient prose leaned on comparison: a man mends a rope "which is what
a man does when he is deciding whether to like you", a scribe counts "as if counting
a flock", a woman speaks "the way a woman speaks of a creditor who has never once been
early". Each line asks the reader to build a second picture and then map it back onto
the first. The owner read the build and asked for it to stop: the prose is bad at it,
the comparisons confuse more than they show, and the voice should read like Hemingway
or Steinbeck instead. This is a voice decision, not a content idea; without a rule a
later author would write the same lines again.

## Decision

- **Plain prose.** A sentence says what a thing is, what a person did, and what it
  cost. No simile, no metaphor, no comparison: not "as if", not "as though", not "the
  way a", not "like a". A liking verb is not a comparison: "I like a man whose face
  does not change" passes.
- **The rule is a gate, not a taste.** `prose:lint` reads every authored JSON string
  in the packs, not only dialogue text, because a destination intro and an object
  description are prose the player reads. A comparison is an error, and the message
  says what to write instead.
- **The rewrite is content, not a find-and-replace.** Each comparison was replaced by
  a sentence with the same information: what the person did, what was seen, what it
  cost. Nothing was dropped from a scene to make it plain.
- **Voice stays plain elsewhere too.** The clarity rubric's "vivid world" is carried
  by concrete detail — tar, fish, wet rope, a burnt porridge — not by a comparison.

## Consequences

- A comparison fails `pnpm prose:lint` and therefore `pnpm check`. The broken fixture
  in `tools/prose-lint.test.ts` pins the exact failure, so a gate that stops checking
  fails the test gate.
- 70 comparisons were rewritten across 57 pack files, including the Tiro opening, the
  arrival, the market, the harbor, the codex entries and the object descriptions.
- 59 plates were looked at again against the new prose: 83 passage hashes were re-pinned,
  and two claims that named things the pictures do not show were rewritten (Amnit's
  tablet and jars, Tiro's bare head and rope coil).
- No schema, save or engine change. Prose is content; the mechanic and the knowledge
  rules are untouched.
- New prose is written plain from the start. Reintroducing comparison needs a new ADR,
  not a style preference.

## Alternatives rejected

- **A soft warning instead of an error**: the owner said "no more", so a warning would
  be ignored the way the earlier ones were.
- **Only linting dialogue**: the worst offenders were ambient, codex and destination
  text, which no dialogue lint reaches.
