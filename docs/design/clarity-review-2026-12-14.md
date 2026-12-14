---
status: draft
---

# Clarity review — plain where the player must act

The second reading, 2026-12-14. `clarity-review-2026-12-13.md` is the first and it stands: 103 rows
applied, 5 dismissed, no open row. This page does not repeat one row of it. It records the shapes that
reading could not see, because it read the dialogue files for labels, idioms and bare nouns and left
the time, the aim and the opening's own labels alone.

Read this time: the six spine dialogues a full cold walk meets (`slice-opening`, `ugarit-arrival`,
`ugarit-hannu-gate`, `ugarit-faction-request`, `rhodes-arrival`, `act1-curtain`), three journal entries,
the letter's follow-up event, three rumours, three ambient passages, two codex pages, two contracts
and one epilogue power — against `clarity-rubric.md`, the conversation card for
`dlg.ugarit.hannu.gate`, and the allowlist, which is still empty.

Out of scope for this page, on purpose: everything the first page dismissed or owns. The traveller's
nature, the two worn letters on the grave, Hannu's indirection and every rumour variant stay as they
are. This page judges whether a player can act, never whether a line is pretty.

## Verdict

The prose holds. Nine edits in six files, and each one puts a fact the player acts on where the player
looks before choosing. No voice was flattened: Hannu still asks without asking, and the second hour is
still his phrase.

The three shapes:

1. **A time the game never shows.** "Come back at the second hour" is an instruction. `src/ui/Shell.tsx`
   prints a day mark and no clock, so no screen could tell the player when the second hour is, and no codex
   page explained it. Rubric rule 4 and rule 6.
2. **A label that hides its own action.** "Stand a moment, and name what I am here for" asks for a
   choice and never says that a choice follows.
3. **A fact that arrives after the action that needs it.** "Choose the harbor that writes the receipt"
   uses the receipt before any scene has shown it.

## Applied

| file:node                                                | was                                                                                                                                     | now says                                                                                                                                                      | rule |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `ugarit-hannu-gate:errand`, `:again`                     | `Come back **at the second hour** and stand where the wall is in shadow.`                                                               | unchanged in the scene; the plain gloss went to the journal and the event (below)                                                                             | 4, 6 |
| `journal.slice.letter`                                   | `The next step is **the palace gate at Ugarit**, at the second hour.`                                                                   | `The next step is **the palace gate at Ugarit**, at the second hour, which is the hour after the gate opens tomorrow.`                                        | 4, 6 |
| `evt.ugarit.letter-followup` description                 | `The palace gate keeps its **second hour**, and Hannu is not a man who waits twice.`                                                    | `The palace gate keeps its **second hour**, the hour after the gate opens tomorrow, and Hannu is not a man who waits twice.`                                  | 4, 6 |
| `slice-opening:shore` label, `slice-opening:price` label | `Stand a moment, and name what I am here for.`                                                                                          | `Choose what you came for.`                                                                                                                                   | 3    |
| `slice-opening:aim` beat                                 | `There is room in a life for one direction before the harbor starts spending it for you.`                                               | `There is room for one direction to begin with, and you have to choose it before the harbor starts spending the day for you.`                                 | 3    |
| `slice-opening:aim-second` beat                          | `One direction is a beginning, not a whole life. There is room for one more, if you are honest about it. Or the first can stand alone.` | `Your first choice is a beginning, not a whole life. You can name one more direction here, or stop at one; either is enough.`                                 | 3    |
| `rhodes-arrival:read` label                              | `Choose the harbor that writes the receipt.`                                                                                            | `Ask which harbor keeps the record.`                                                                                                                          | 3, 4 |
| `ugarit-hannu-gate:passing`                              | `Everyone is passing. Some of them are passing through my ledger.`                                                                      | `Everyone is passing. Some of them are passing through my ledger. You are in it now.`                                                                         | 4    |
| `ugarit-faction-request:ask`                             | `The palace needs a thing carried to the island and not written down. A seal.`                                                          | `The palace needs a **seal** carried to the island, and not written down. It is a token, not a letter: you will **show it to Kinyras** and say nothing else.` | 2, 4 |

The three labels cost no re-seal, because a choice label is not a passage. The five passage texts are
re-pinned: `art.good.palace-seal` (two links), `art.prologue.purse`, `art.ugarit.hannu-baskets`,
`art.ugarit.harbour`, `art.ugarit.workshops` and `art.ugarit.palace-hall`. Each was read against its
recorded depiction before the hash moved: the balance and the seal pick up the new wording better than
the old, and no plate now shows something the beat does not name.

## Dismissed, with the reason the line stays

| Where                                      | Line                                                                           | Why it stays                                                                                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dlg.act1.curtain:gate`, `:kept`, `:going` | the act's closing beats                                                        | The act ends on a question the player carries into M10. There is no action to take and nothing to be confused about: the endings are read, not played.                          |
| `journal.act1.grave`                       | `Under it are two worn letters that no one in the house can read any more.`    | The mystery is the protagonist's, and the rubric calls a withheld answer a decision. Excusing it would need an allowlist entry, and the line breaks no rule the audit enforces. |
| `rumor.*` variants                         | the `distortion: 0.5` and `0.6` lines                                          | A rumour may be wrong on purpose (ADR-0004). The base variant carries the plain fact.                                                                                           |
| `codex.*`                                  | every page read                                                                | Each one already says its in-play meaning in plain words — "in play, Akkadian improves the price you are offered" — which is the model the applied rows follow.                 |
| `ugarit-hannu-gate:wants`                  | `A man who can carry a thing from one gate to another **without opening it**.` | The scene answers it two beats later, and the card names the withholding as Hannu's.                                                                                            |

## Counts

- 6 dialogue files, 3 journal entries, 1 event, 3 rumours, 3 ambient passages, 2 codex pages,
  2 contracts and 1 epilogue power read.
- 9 edits: 5 passage texts, 1 event description, 3 choice labels. 6 plate reviews re-pinned.
- 5 dismissed rows, none filed as a defect.
- `clarity.allowlist.json` stays `[]`: nothing in this pass needed excusing.
- After the pass: `clarity:audit` 0 errors, 1 warning (the pre-existing `dlg.ugarit.temple.hymn-short`
  pronoun), `prose:lint` 0 findings, `card:check` 0 problems, `copy:check` 0 errors and 0 warnings,
  `art:ledger --check` 0 problems, `art:review --strict` 341 plates and 0 problems.
