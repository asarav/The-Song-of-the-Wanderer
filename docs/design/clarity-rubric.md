---
status: canon
---

# Clarity rubric

## The reader

Every scene is written for the player in `07-player.md`: a modern adult who does not know
this period. The test is simple. After the beat, can they say what is happening, what is
at stake, and what each answer does, using only this scene and the scene before it? A fact
the player needs in order to choose must be sayable plainly in the scene; the codex may
support it but may not be the only place it exists. Deliberate mystery withholds an
answer, never the choice. The card's **What the player must understand** is written for
this reader, not for a historian.

Communication ambiguity is a bug. Mystery is a decision. The two look identical in a
finished line, so the difference is whether somebody chose it and can say why.

This rubric keeps a scene legible. It does not decide whether the scene is worth reading;
that is the editorial pass in `copy-review.md`, which covers economy, slop shapes and the
forest-level review.

`pnpm clarity:audit` applies the deterministic half of this rubric to every beat and every
answer in content. Findings are node-level and carry a fix hint. `error` findings fail
`pnpm check`; `warning` findings are printed and do not. Deliberate ambiguity is allowed by
naming the dialogue, the node, the rule and the reason in
`docs/design/clarity.allowlist.json`; an entry that matches nothing is stale and fails, so
the allowlist cannot outlive the prose it excuses.

## The seven rules

1. **Pronoun with a referent.** A beat that opens on _he, she, it, they, this, that_ must
   name the person or thing somewhere in the same beat. Enforced: `pronoun-open`
   (warning).
2. **Clear subject.** Every sentence has one. The audit cannot see this; the prose pass
   and the conversation card's "what the player must understand" do.
3. **The answer means something.** A choice says what the traveler does, not only how they
   feel about it. Enforced: `bare-answer` (error) for polarity-only labels.
4. **No essential fact from poetry.** A hymn, a proverb or a fragment may carry mood and
   may carry a clue, but a fact the player needs to act must also be sayable plainly in the
   scene — and not only in the codex.
   Reviewed in the card's "what the player must understand" line.
5. **Character knowledge against narrator knowledge.** The narrator may report what is
   seen and heard; it may not install a fact in the player's head. Enforced:
   `narrator-knowledge` (error).
6. **No unexplained time or place jump.** A beat that moves the clock says what moved it —
   a day mark, a place, a thing that changed. Enforced: `unexplained-time` (warning).
7. **Mystery is a decision.** If something is deliberately withheld, the card says what is
   withheld and the allowlist carries the reason. If nobody decided, it is a clarity bug.
8. **The label is an action, not a mood.** Vague labels are errors: `The moment closes`,
   `Choose what you came for`, `Stand a moment...`, `Ask about the winter lot`, and
   `Remember ...` closing lines. Say what the traveller does to the person or place in
   front of them. Enforced: `vague-label` (error).
9. **Every exit exists.** A choice either names a real next node or dialogue, or declares
   its exit with `next: null`; no node may fall off the graph. The retired phrases
   `the moment closes` and `winter lot` are errors in beats, choices and outcomes.
   Enforced: `missing-exit`, `dangling-exit`, `dangling-dialogue`, `retired-copy` (errors).
10. **Introduce a term before the choice that uses it.** A named stake, contract or custom
    (for example `winter grain share`) must appear in the beat or an earlier beat of the
    same dialogue before an answer names it. Enforced: `introduced-term` (error).

## Severity

- Errors are shapes with no legitimate use in this game: an answer that only says yes, a
  narrator telling the player what they know.
- Warnings are shapes with legitimate uses that read badly when overused. They are printed
  on every run so the queue is visible, and cleared as scenes are revisited rather than
  by a sweep at the end.

## Status

At adoption (2026-11-28): 0 errors, 0 warnings, 0 allowlist entries across 43 dialogues.
The allowlist is empty because nothing needed excusing — the two findings that did were
prose that wanted rewriting, not mystery that wanted protecting.

On 2026-12-16, after the Act I audit and the choice/exit/term guards: 0 errors, 0 warnings,
0 allowlist entries across the full slice dialogue pack. The wording, exit and term
checks now run on every dialogue in the pack, not only the opening.
