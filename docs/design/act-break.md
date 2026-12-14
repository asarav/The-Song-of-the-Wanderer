---
status: draft
---

# The act break

**Status:** draft, not canon · **Date:** 2026-12-13 · **Owner:** M9 (Act I → Act II),
then each act milestone

The ask: when Act I is complete, the player should see the state of the world, what their
choice did, and the rulers, politics and lands that Act II turns to, in the same form as
the prologue. Every act should hand over this way.

The word here is **act break**: the read-only passage between two acts. It is not the Act I
curtain, which is the main thread's closing scene, and not a scene.

## 1. What the prologue already does

The prologue is thirteen beats read one at a time, each beside its own plate, behind a
Continue control with a row of dots. It says what the world already is, then puts the
traveller ashore. It holds one early choice, and that choice changes one later line.

The act break is not a new form. It is that form, after an act, holding what the act
produced instead of what the world already was.

## 2. What an act break shows, in four parts

1. **What you did.** The act's ending in the traveller's own history: the day it ended,
   the answer that was given, and the people the answer named. Not a score.
2. **What you carry.** The purse, the health, the threads still open, the names the
   traveller is known by, and the one thing the act left owing. One or two beats, not a
   dashboard.
3. **What the world did.** The skip: the calendar moved, and the towns the traveller
   knows have news. Told by people, prices and rumors the traveller could have heard,
   because the map and the journal hold knowledge, not truth (ADR-0004).
4. **Where you are going.** The next act's promise in three or four cards, each one plate
   and one paragraph: the land, who rules it, and the quarrel already running there.

The last beat is the road into the act. Its button returns the traveller to the map on the
next act's opening day.

## 3. The rules an act break obeys

- **Read-only.** No choices. The act's choices were the play; the act break does not offer
  a new one, and nothing in it is a menu.
- **Knowledge only, no hindsight.** It never says what will happen. The card for Act II
  says who holds Egypt now and what the court wants; it does not say the world will break.
  The claim gate reads it like any other authored line.
- **Every claim has provenance.** A ruler, a border or a war is sourced the way a
  destination's copy is. The card's lines come from the next act's dossiers, so no act
  break is written before the act it introduces has its research.
- **No new save field.** The act break reads `narrative.acts` (ending, day and flags,
  ADR-0053), the purse, the journal and the map knowledge. All of it already exists.
- **Short.** At most nine beats and four cards. The prologue is the longer passage on
  purpose: it has the whole world to introduce, and an act break has one act.
- **The same guardrails.** No ledger framing, no build talk, no simile, plain words, and
  a beat that carries one idea (`docs/design/writing-guardrails.md`).
- **Once.** It plays the first time an act's ending flag is set. After it the map is
  playable again, the roads stay open, and the journal records that the act closed. The
  journal can show the act break again on request.

## 4. Where each act break sits

| Act break        | Authored in                 | Who hands over                                                  |
| ---------------- | --------------------------- | --------------------------------------------------------------- |
| Prologue → I     | shipped (`src/ui/title.ts`) | the world in 1230 BCE, then the shore at Ugarit                 |
| Act I → II       | M9, with M10's dossiers     | the Hittite and Egyptian courts, and the war east of the Levant |
| Act II → III     | M15                         | the courts' standing after the cargo, and the roads still open  |
| Act III → IV     | M16                         | what stands after the collapse, region by region                |
| Act IV → V       | M16b                        | the smaller world and the generations that carry it             |
| Act V → epilogue | M17                         | what the traveller leaves                                       |

Act I already closes with a card that names the day, the purse and the threads. That card
is folded into the act break, not kept beside it: one handover per act, in one place.

## 5. What each act break needs

- The act's ending records, which ADR-0053 already writes.
- Six to nine beats, each with a plate, and three or four land cards, each with a plate.
  A card's plate is a plate of that land or city, not a new illustration of a ruler.
- The ruler, politics and land lines from the next act's dossier, with provenance.
- A journal entry for the act's close, and a way back to the act break from the journal.
- The act break read at 1280 and 768, and at 200% text, like every other passage.
- A scenario that reaches each ending and reads the act break that follows it.

## 6. Open questions

1. **Does the act break name the act?** Proposal: no number on screen. The eyebrow says
   where the traveller stands — "After the naming", "The second spring" — and the number
   stays in the documents. A number turns a story into a progress bar (ADR-0053).
2. **Does "what you carry" print numbers?** The purse and the health are already in the
   rail. The thread count waits for **R4**, which is the user's decision: until it is
   made, the beat names the open threads and prints no count.
3. **Does the merchant's own reading of the act belong here?** The protagonist's nature is
   never explained (ADR-0006, `02-protagonist.md`), so the act break stays on what people
   did and what the world says, and puts no interpretation in the traveller's mouth.
