---
status: canon
---

# 07 — The player

Every scene is written for one reader. This document says who that is, so a writer does not
have to guess and a reviewer does not have to correct the same mistake twice.

**Related:** [Ways through](ways-through.md) · [Aims and means](aims-and-means.md) ·
[ADR-0041](../DECISIONS/ADR-0041-a-situation-is-a-door-not-a-wall.md)

## 1. Who they are

A modern adult who has never heard of Ugarit and does not know the Late Bronze Age. They
read money as coins rather than weighed silver. They have no reason to know what a clay
tag, a steward, a mina, a votive, a beam scale or a mooring stake is. They are intelligent,
impatient, and reading for people rather than for a lecture. They will learn what the
scene makes worth learning.

## 2. What we may assume

- They know what a harbor, a temple, a market, a net, grain, a debt, a funeral and grief
  are. Those are human, not period knowledge.
- They learn the interface from the interface: the prologue, the first-step hints and the
  screen itself teach the mechanics.
- They can follow a scene with two or three speakers and a clear want.
- They may read the codex, but they will not read it to understand a choice. The codex is
  reference, never a prerequisite.

## 3. What we may not assume

- That they know the period, the region, the city, the script, the pantheon or the units.
- That they know the game's vocabulary: reserve, regard, witness, promise, arc, band.
- That a term explained in another scene, another story or the codex will be remembered.
- That a modern idea (a coin, a state, a wage, a police force, a nation) maps onto this
  world without being shown.

## 4. Rules for authored prose

1. **One unfamiliar term at a time.** Introduce it where the player needs it, not in a
   cluster.
2. **Anchor it in action or need.** A tag is something a character unties and reads; a
   measure is something a clerk weighs and a household eats. If nobody in the scene needs
   the word, cut it.
3. **The fact needed to choose must be sayable plainly in the scene.** It may also be in
   the codex; it may not be only there.
4. **No narrator lecture.** The narrator reports what is seen and heard; a character may
   explain what they need the other person to understand. Never "as you know".
5. **Compare only with universal human things.** A week's food, a hand's width, a load a
   person can carry. No clocks, coins, shops, forms or other modern objects.
6. **Name the stake in household terms.** A measure of grain, a net, a room, a name on a
   list, a hymn at a funeral. Not "reputation" or "status" in the abstract.
7. **If a term can be cut, cut it.**

## 5. The reader test

After the beat, can the player say:

- what is happening,
- what is at stake,
- and what each answer does,

using only this scene and the scene before it? If not, the beat is not finished. Mystery
may withhold an answer; it may not withhold the choice.

## 6. Terms that need an anchor when first used

| Term          | The plain thing it is                                                             |
| ------------- | --------------------------------------------------------------------------------- |
| shekel        | a weight of silver, not a coin; the purse is weighed                              |
| mina          | fifty shekels; a load, not a coin                                                 |
| tablet        | a clay sheet written on while wet and kept hard                                   |
| tag           | a small clay label tied to a basket, saying what is inside and who may open it    |
| archive       | the room where the palace keeps its written accounts                              |
| steward       | the official who holds the keys and decides who works in a room                   |
| votive        | a gift promised to a god, not goods for sale                                      |
| offering      | oil, grain or wine poured or set out for a god; nobody drinks it                  |
| beam scale    | a bar with a pan at each end and a fixed stone; it is level when the pans balance |
| measure       | a standard basket of grain; about a week's food for a household                   |
| mooring stake | the post a boat is tied to                                                        |
| tide          | the sea rising and falling; it will take what is left on the shore                |
| hymn          | a song for a god, sung at a temple and at funerals                                |
| feast         | a temple day of eating and singing, not a private meal                            |

## 7. Where this is enforced

- **Standing counsel.** Every gate and every promise the slice ships has a person who
  will answer for it, offered as one option at the top of that person's conversation and
  repeated on every visit. The answer names a place, a person or a cost in plain words;
  counsel may not pay, unlock or promise anything (ADR-0031).
- Every approved story carries `## Reader`: what it assumes and what it must teach.
- Every scene card's **What the player must understand** is written for this reader, in
  plain words.
- The room brief includes the story's Reader section and two house-style lines about this
  reader.
- The independent critique applies the reader test before it discusses taste.
- The clarity rubric repeats the test; `playtest:review` and the room review record where
  existing prose fails it.

## 8. House voice

The reader rules are the floor, not the style. Clear prose can still read like a museum
label. Every scene should sound as though it was written by someone who has an attitude
about the world, while still letting the player make the choice.

| Register         | Sound                                                  | Use                                                  |
| ---------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| Narrator         | dry, tactile, present; short sentences; concrete verbs | what is seen, weighed, carried, broken or waited for |
| Character        | shaped by work, status, place and need                 | argument, negotiation, humor, grief, counsel         |
| Archive / ritual | formal, repetitive, translated-feeling                 | tablets, hymns, legal phrases, remembered stories    |

Rules:

- **No faux-archaic diction.** No "thee", "thou", "mayhap" or invented Olde Speech.
  Period texture comes from what people care about and how they argue, not from costume
  language.
- **No modern therapy-speak or quips.** A character may be funny, but the joke should come
  from their work, status or world, not from the writer's sitting room.
- **One detail that only belongs here.** Every scene carries at least one concrete detail
  that could not be moved to another harbor, market or temple without changing it. That
  detail is the edge.
- **Attitude is not cruelty.** The narrator can be wry, impatient or tender, but not
  nihilistic, exotic or triumphal. The tone guardrails in `03-acts.md` still apply.
- **The choice stays legible.** Voice may color a line; it may not hide the stake, the cost
  or what an answer does.

Illustration, not canon: "The harbor is busy" is a label. "The clerk has counted your
silver twice and is pretending not to look at your shoes" is a scene.

The editorial pass that applies this voice line by line and arc by arc is
`copy-review.md`; `pnpm copy:review` prints its evidence.
