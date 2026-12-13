---
status: canon
---

# Copy review

## Why this exists

A scene can be clear, grammatical and mechanically sound and still say nothing. The
existing gates answer three questions: can the player understand it (`clarity:audit`), does
it obey the prose rules (`prose:lint`), and does the scene model hold (`model:check`)?
They cannot answer the editorial questions: is this worth reading, does the line do work,
and does the arc earn its length?

Copy review is two passes over the same material:

- **The forest.** The arc, storyline, contract or mission: what it promises, what each
  scene changes, and whether the whole thing has a shape rather than a sequence.
- **The trees.** The beat, the answer, the journal entry: whether each sentence carries a
  concrete observation, a want, a cost or a consequence.

Neither pass is a quality score. The tool finds candidates; a reader decides. The rule is
not "make it prettier". The rule is **every piece of authored copy must do at least one
job, and the scene must be able to say which job it is.**

## The economy test

A line earns its place if it does at least one of these:

1. reveals character through what someone notices, wants, refuses or hides;
2. advances a want or applies pressure to one;
3. establishes a place through a detail that could not be moved elsewhere unchanged;
4. gives the player a real choice, or makes the consequence of one visible;
5. pays off a setup, callback or promise;
6. teaches a fact the player needs in order to choose.

If it does none, cut it. If two lines do the same job, keep the shorter one. If a scene
does none of these, it is not a scene; it is a transition, a lore dump or a mood board.
Move the necessary fact into a scene that has a want, or cut the scene.

This is the test behind the house voice in `07-player.md` §8: "The harbor is busy" is a
label. "The clerk has counted your silver twice and is pretending not to look at your
shoes" is a scene. The second line does work: it establishes the place, the clerk's
attitude and the traveler's standing in one image.

## The forest pass

Read the whole arc, not a scene at a time. A story is a promise, an escalation, a cost and
an aftermath. The slice's arcs need at least one situation with more than one plausible
route; `ways-through.md` is the grammar for that.

For each story, answer in the story's `## Review` section:

1. **Promise.** What does the first scene make the player expect? Does the ending answer
   that expectation, complicate it, or deliberately refuse it?
2. **Change.** What is different at the end: money, cargo, access, knowledge, obligation,
   a relationship, a place, a life? If nothing changes, the arc is a tour.
3. **Earned length.** Which scene could be cut without losing a choice, a fact the player
   needs, or a consequence? Cut or merge it.
4. **Causality.** Does each scene happen because of the previous choice, or does it happen
   because the writer needed the next scene? Replace coincidence with a decision where
   possible.
5. **Return.** If the player cannot pass a situation now, what concrete thing can they do
   and where can they come back? A door with no handle is a wall.
6. **Voice.** Does every scene have one detail that only belongs here? If the same harbor
   sentence would work in any harbor, it is not yet written.

A scene contract is the forest in miniature: `goal`, `obstacle`, `turn`, `stakes`, and
where useful `want` and `callback`. `pnpm copy:review -- --structure` prints every contract
in one view. The contract is not decoration; `pnpm model:check` requires it on recurring
scenes and `pnpm copy:check` warns when a field is too thin to direct one.

## The tree pass

Read a scene aloud, beat by beat. Each beat should pass the economy test. Then check the
failure shapes below. The first list is a gate; the second is a review queue.

Four further questions come from `writing-guardrails.md`: the removal test (is this a ledger
entry?), the war question (does the choice change a documented outcome?), the sentence count,
and the service that earns the audience. They are written there once; do not restate them here.

### Hard failures

These are modern summary voice or stock phrasing, not a style choice:

| Shape                                 | Example                                           | Repair                                                  |
| ------------------------------------- | ------------------------------------------------- | ------------------------------------------------------- |
| Testament / significance announcement | "It was a testament to the harbor's patience."    | Show the patience; cut the plaque.                      |
| Fate announces itself                 | "Little did she know..."                          | Let the next line carry the reversal.                   |
| Generic world                         | "In a world where..."                             | Name the harbor, household or road.                     |
| Tapestry / dance metaphor             | "a tapestry of trade", "a dance of knives"        | Name the threads, the goods, the people moving.         |
| Palpable / unspoken mood              | "The tension was palpable."                       | Name the behavior that made it noticeable.              |
| Air thicker than air                  | "The air was thick with meaning."                 | Give one sensory detail a person would actually notice. |
| Something shifted                     | "Something shifted between them."                 | Name what changed and who noticed.                      |
| Helpless discovery                    | "She couldn't help but...", "He found himself..." | Give the choice a reason; say what they did.            |

### Review queue

These can be literal or deliberate, so they warn rather than fail:

- **Vague filler.** _something, things, stuff, someone, somewhere, very, really, quite,
  simply, began to, started to, decided to, in order to._ A single use is usually fine;
  three in one beat is a signal that the concrete thing is missing.
- **Generic framing.** _a sense of, a kind of, the weight of, a mix of, almost as if,
  seemed to, in that moment._ Keep "the weight of the grain" when the grain has weight;
  cut "the weight of the moment".
- **Abstract stakes.** _fate, destiny, meaning, truth, power, soul, spirit, energy,
  connection, tension, presence._ One may be a character's belief. Two or more in one
  passage usually means the scene has not named the household, cargo, room or obligation
  that is actually at risk.
- **Rhetorical padding.** "not just X but Y", "wasn't just X". Say the second thing
  plainly; let the scene make the contrast.
- **Thin contract.** A goal, obstacle, turn or stakes field under three words, or one that
  only says "deal with it", "find out the truth" or "the situation".
- **Repeated contract.** The turn repeats the goal or the obstacle. If nothing changes
  between the opening and the close, the scene has no turn.

### Terminology and voice

- Use American spelling in player-facing prose (`docs/CONTENT.md`); `prose:lint` enforces
  the mechanical list.
- Use one name for one thing. A _mina_ is a weight and a unit of account; do not drift to
  "pound" in one scene and "mina" in the next unless a character is translating.
- Period terms must be anchored by use, not explained in a parenthesis. If the player must
  know the word to choose, the scene says what it does.
- No modern therapy-speak, no quips from the writer's sitting room, no faux-archaic
  "thee" and "thou". The house voice rules in `07-player.md` §8 govern.
- A character may be funny, wrong or evasive. The narrator may have an attitude. Neither
  may be vague on purpose when the player needs a fact to choose.

## The pipeline

1. **Brief before draft.** The scene card or story brief states the want, obstacle, turn
   and stakes. If the brief cannot say what changes, do not draft the scene.
2. **Draft.** Write the scene, then run `pnpm prose:lint` and `pnpm clarity:audit`. Fix
   errors before the editorial pass; do not ask a reader to review a broken sentence.
3. **Tree pass.** Run `pnpm copy:review`. Read every error. Read the warnings and decide:
   rewrite, or keep with a reason in the scene's review note. `--strict` also fails on
   warnings, for a clean pass before review.
4. **Forest pass.** Run `pnpm copy:review -- --structure` and read the contracts beside
   the arc. Answer the six forest questions in the story's `## Review`. Run
   `pnpm story:check`, `pnpm model:check` and `pnpm playtest:review` for the structural
   evidence.
5. **Independent read.** The reviewer sees only the brief and the draft, applies the
   economy test first, then taste. A finding without a repair is not a review.
6. **Gate.** `pnpm copy:check` runs in `pnpm check` and fails on hard slop only. Warnings
   stay visible in the report; they do not fail the build, because a literal "weight of
   the grain" is not a bug. The editorial queue is cleared as scenes are revisited, not by
   a sweep at the end.

`copy:review` and `copy:check` do not replace `prose:lint`, `clarity:audit`, `model:check`,
`story:check` or `playtest:review`. They cover the gap those gates leave: whether the
authored copy has a purpose, an edge and a reason to exist.

## Scope

The gate reviews player-facing prose in dialogue nodes and answers, journal entries,
ambient observations, codex entries, phase/observance/astronomy/weather copy, contract names
and summaries, route/segment/waypoint/mode/service copy, destination introductions, night
and place descriptions, and event titles and descriptions. It does not review IDs, provenance
notes, condition text, generated tables or design documents; those are checked by
`content:lint`, `docs:check` and human review.

## Status

At adoption (2026-11-30): 0 errors and 3 warnings across 54 dialogues, 286 nodes, 1,088
beats, 520 choices and 29 scene contracts. The warnings are the first editorial queue, not
a claim that the copy is finished. The three are two literal uses of "the weight of" and
one deliberate "a kind of work". The one thin stakes field the first run found was
rewritten to name what Sibtu can lose.

After the scope expansion (2026-11-30), the same run covers 57 dialogues, 300 nodes, 1,311
beats, 546 choices, 32 scene contracts, 6 contracts, 1 route, 4 services, 2 destinations
and 47 events. It reports 0 errors and 5 warnings. The two additions are the destination
introductions: Cyprus's "a kind of writing" and Ugarit's "the weight of" are intentional
or literal in their scenes, so both are held rather than rewritten. The original three
remain the editorial baseline; no prose was changed to make the broader scan quiet.
