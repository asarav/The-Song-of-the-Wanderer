# ADR-0101 — A character's words sit in quotes

**Status:** accepted · 2026-12-13
**Context:** `src/content/packs`, `tools/prose-lint.ts`, `docs/CONTENT.md` §"Speech is quoted"

## Decision

Anything a character says is inside double quotes, followed by a speech tag: `"The twelfth went
somewhere," she says.` A line that only reports the act of speaking gives no words and stays
narration: `He asks for water.`, `She says nothing.`, `He tells you, and the number is small.`
A reported question stays narration too, because it names no words. Written matter is not speech:
a letter or a tally is read, not said.

`pnpm prose:lint` fails a line that reports the content of speech in the third person.

## Why

A reader could not tell dialogue from description. `She tells you the second tally is the one the
temple keeps for itself` gives the words and the fact in one flat sentence, so the reader has no
signal that a person spoke, and the interface has nothing to set apart. The scene already quoted
its direct speech in most places, so the same page mixed both forms.

The alternative was to leave reported speech and mark it with a style instead, but the words were
already there. The form that says them aloud is the one that shows a reader who is talking, and it
costs no new text.

The rule is narrow on purpose. Flagging every speech verb would fail `He asks for water`, which is
an action with no words to quote, and a mechanical rewrite of every line would flatten the
narration into dialogue. The sweep beside the rule is editorial: the rule reads the clear shapes,
and a person reads the rest.

## Consequences

- `reportedSpeechProblems` walks every authored string in the packs, not only the content index, so
  a rumor, an event description and a codex line are held to the same rule as a scene.
- A choice label is an action the traveller takes, not speech, so labels are skipped.
- The words in a quote carry the same emphasis rules as the rest of the prose: a price or a count
  of days a reader must keep is bold, and a place or a person takes the name colour.
- The pictures did not change, so the changed passages were re-sealed against their plates rather
  than repainted.
- The trap is doubled speech: a character who quotes another character keeps the inner quote, and
  the prose uses a single set of marks with a comma before the tag.
