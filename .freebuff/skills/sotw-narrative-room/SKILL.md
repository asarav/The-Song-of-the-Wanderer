---
name: sotw-narrative-room
description: Run one narrative pass in The Song of the Wanderer — direct a scene through story, card, brief, draft, independent critique, revision and acceptance, with the gates as editors.
---

# The narrative room

The room is a workflow, not a set of agents. One model may play every role inside a pass,
but each role has its own brief and its own output, and the pass is not finished until the
design owner accepts the prose. No model ever owns "does the story work".

## Roles

- **Narrative Director** — the design owner. Chooses the story, approves the story
  document, accepts or rejects the draft. The only role that can approve.
- **Character writer** — turns the card's wants/knows/conceals into what each person
  actually says, in their voice, given what they would not say.
- **Dialogue editor** — cuts. Beat length, bold discipline, choice clarity, the clarity
  rubric's seven rules. Refuses anything that explains itself.
- **Continuity editor** — checks canon: timeline, region, coin, names, who knows what, what
  the previous scene left open. Cites canon documents only.
- **Developmental editor** — checks the draft against the story's outline and audit
  section. Says when the story was wrong, not only the prose.

## The cycle

1. **Story** — `pnpm story:new story.<id>`, fill all seven stages, `pnpm story:check`.
   The Director marks it `status: approved`. No scene is wired before this.
2. **Card** — first read `docs/design/07-player.md`, then `pnpm card:new <dialogue id>`.
   Fill every field, including what changes and a plain-language **What the player must
   understand** line for that reader; then `pnpm card:sync`. The card is the brief for the
   conversation.
3. **Brief** — `pnpm room:brief story.<id>` or `pnpm room:brief <dialogue id>`; read
   `docs/design/briefs/<id>.md` and nothing else. The brief names what it left out.
4. **Draft** — write the prose against the brief.
5. **Independent critique** — a second pass that sees only the brief and the draft, never
   the reasoning that produced it, and answers: what does each person want in this beat,
   what does the player understand, what changed, what is doing work the card did not ask
   for, and the reader test from `07-player.md` — can a modern player who does not know this
   period say what is happening, what is at stake, and what each answer does from this scene
   and the last?
6. **Revise** — at most twice. A third failure means the structure is wrong: go back to the
   story or the card, not the sentences.
7. **Accept** — the Director reads the prose. Acceptance is a human act; the gates only
   say whether the deterministic rules hold.

## Rules of the room

- Every scene is written for the reader in `docs/design/07-player.md`. The codex may
  support a fact; the scene must carry it before the player has to choose.
- An approved story carries `## Reader` (what it assumes and must teach) and `## Review`
  (date, scenes read, reader-test verdict, findings, fixes, open items). Existing stories
  are re-read through the room after a content pass, not only the new ones.

- Deterministic editors run before a human reads: `pnpm check` (which includes
  `canon:check`, `story:check`, `card:check`, `clarity:audit`, `bench:check`).
- A benchmark page change needs a re-approval note (`docs/design/bench/approvals.json`);
  the standard does not drift quietly.
- Roles are prompts and briefs, not models. The best free model available does story
  architecture and dialogue; the artefacts carry the quality (ADR-0021).
- Canon may not be contradicted by a draft, and a draft may not be cited as settled. When
  the draft is right and canon is wrong, the Director changes canon first.

## Commands

```
pnpm story:new story.<id>      scaffold a story
pnpm story:check               outline, scenes, characters, coverage
pnpm card:new <dialogue id>    scaffold a card
pnpm card:sync                 render cards from docs/design/cards/cards.json
pnpm card:check                cards against node ids and effect kinds
pnpm room:brief <id>           assemble a budgeted brief
pnpm clarity:audit             the seven clarity rules
pnpm bench:snapshot | diff | check
pnpm canon:check               canon against working material
```
