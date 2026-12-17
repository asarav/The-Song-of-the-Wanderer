# Act I whole-act pass — issue index

This file routes; it does not file. Every finding below was met in the running app by at least one
persona, has exactly one owner, and is written out once — in the record or task named in the Owner
column. The symptom is here so a reader can find the right row; the reproduction, the severity, the
player's requested change and the cost live with the owner.

`07` and the reports are testimony, not the fix. Two files therefore never repeat a finding: the
session report says what the player met and thought, and the owner says what will be done.

**Owner rule.** The clarity record owns the one design decision it already holds open; the browser
pass owns nothing new; every other finding is a task in
`docs/milestones/M9q-act-one-playtest-repairs.md`, written to the M9 lettering and structure. The
2026-12-06 record and the 2026-12-09 sweep supplied original evidence for some rows and are named in
the task, not made owners, because neither holds an open task.

| ID  | Symptom (one line)                                                                                 | Seen by                            | Owner                                                                                                                                                                    |
| --- | -------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| G1  | A thread appears that nobody offered, and the card miscounts closures                              | P1, P2, P3, P5                     | clarity record `2026-12-13-browser-pass` R4, settled by ADR-0104 — **fixed 2026-12-14**                                                                                  |
| G2  | The Act I card leaks "M10" and overlaps its own text                                               | P1, P2, P3                         | M9q-T02 — **fixed 2026-12-14**                                                                                                                                           |
| G3  | The dying man is staged on a path from a town quarter                                              | P3, P4                             | M9q-T03 — **fixed 2026-12-14**                                                                                                                                           |
| G4  | A choice resolves as the other branch, or its outcome is swallowed                                 | P3, P5, P1                         | M9q-T03 — **fixed 2026-12-14**                                                                                                                                           |
| G5  | Sibtu's helpful answer closes the door                                                             | P3                                 | M9o-T18 — **fixed 2026-12-14**                                                                                                                                           |
| G6  | A road in the save cannot be booked or drawn                                                       | P6                                 | M9q-T05 — **fixed 2026-12-14**                                                                                                                                           |
| G7  | A crossing summary mixes one passage's days with another's fare                                    | P6, P1                             | M9q-T06 — **fixed 2026-12-14**                                                                                                                                           |
| G8  | The market says the player cannot judge a price                                                    | P2, P3, P4, P5                     | M9q-T07 — **fixed 2026-12-14**                                                                                                                                           |
| G9  | The reason chip names the wrong limit                                                              | P2                                 | M9q-T07 — **fixed 2026-12-14**                                                                                                                                           |
| G10 | A paid booking is invisible after a resume                                                         | P5, P1                             | M9q-T05 — **fixed 2026-12-14**                                                                                                                                           |
| G11 | Fares are quoted without days                                                                      | P4, P5                             | M9q-T06 — **fixed 2026-12-14**                                                                                                                                           |
| G12 | The prologue is a gazetteer of nine lands before anyone speaks                                     | P1, P4, P5                         | M9q-T08 — **fixed 2026-12-14**                                                                                                                                           |
| G13 | The journey form is taller than the window and hides its button                                    | P4                                 | M9q-T09 — **fixed 2026-12-14**                                                                                                                                           |
| G14 | The first click on a map mark only names the mark                                                  | P1, P2, P4, P5                     | M9q-T07 — **fixed 2026-12-14**                                                                                                                                           |
| G15 | Weather lines repeat across regions and months                                                     | P1, P6                             | M9q-T10 — **fixed 2026-12-14**                                                                                                                                           |
| G16 | "WATER 1 DAYS"                                                                                     | P5, P6, P1                         | M9q-T10 — **fixed 2026-12-14**                                                                                                                                           |
| G17 | Departure prose contradicts the counters and repeats verbatim                                      | P6, P1                             | M9q-T11 — **fixed 2026-12-14**                                                                                                                                           |
| G18 | Plates that contradict their caption                                                               | P1, P3, P4, P5, P6                 | M9q-T16 — **fixed 2026-12-14**                                                                                                                                           |
| G19 | A portrait plate is stretched across the scene band                                                | P1                                 | M9q-T16 — **fixed 2026-12-14**                                                                                                                                           |
| G20 | `playtest:build` fails on `sibtu-settled`; loading lands on the title                              | P1, P2, P6                         | M9q-T17 — **fixed 2026-12-14**                                                                                                                                           |
| G21 | "Skip to the story" sits on the play surface                                                       | P4, P6                             | M9q-T18 — **fixed 2026-12-14**                                                                                                                                           |
| G22 | Kinyras names nine the ingot and nothing can be done with it                                       | P2                                 | M9q-T18 — **fixed 2026-12-14**                                                                                                                                           |
| G23 | The elders' "salt before food" line has no speaker                                                 | P1                                 | M9q-T18 — **fixed 2026-12-14**                                                                                                                                           |
| G24 | One-option nodes read as statements, not exits                                                     | P1, P2, P3                         | M9q-T12 — **fixed 2026-12-14**                                                                                                                                           |
| G25 | The archive answers no aim, and the alphabet changes no refusal                                    | P1                                 | M9q-T13 — **fixed 2026-12-14**                                                                                                                                           |
| G26 | "Your waterskin is empty" while the rail shows five days of water                                  | P1                                 | M9q-T10 — **fixed 2026-12-14**                                                                                                                                           |
| G27 | A sea leg replays the last one's opening word for word                                             | P1                                 | M9q-T14 — **fixed 2026-12-14**                                                                                                                                           |
| G28 | The inn has no bed, only an innkeeper who cannot name you                                          | P1                                 | M9q-T07 — **fixed 2026-12-14**                                                                                                                                           |
| G29 | A choice asks about "the morning she named"; she named none                                        | P1                                 | M9q-T15 — **fixed 2026-12-14**                                                                                                                                           |
| G30 | The landfall's only exit spends two days and goes nowhere new                                      | P1                                 | M9q-T05 — **fixed 2026-12-14**                                                                                                                                           |
| G31 | Amnit refuses the goods the player is carrying                                                     | P1                                 | M9q-T01 — **fixed 2026-12-14**, R4 settled by ADR-0104                                                                                                                   |
| G32 | A road-watch panel offers a fight at a stealth encounter; its duplicate swallows presses           | P1                                 | M9q-T19 — **fixed 2026-12-14**                                                                                                                                           |
| G33 | A road leg can strand the player with no purse and no water                                        | P1                                 | M9q-T20 — **fixed 2026-12-14**                                                                                                                                           |
| G34 | Scene plates never load and collapse to 1.6 px, so no art shows                                    | P1                                 | M9q-T21 — **fixed 2026-12-13**, proven at 1280 × 800                                                                                                                     |
| G35 | Kadesh has no market node, so a traveller who arrives with no purse cannot buy water or food there | content read (spine walk, step 65) | M9q-T22 — **closed 2026-12-14, not reproducible**                                                                                                                        |
| G36 | The blank tag is shown and cannot be asked about                                                   | supplementary walk (step 80a)      | M9q-T23 — **fixed 2026-12-14**                                                                                                                                           |
| G37 | The fourth arrival asks what the player carries in the same shape as the first three               | supplementary walk (step 75a)      | M9q-T24 — **fixed 2026-12-14**; `pnpm -s vitest run src/content/arrival-openings.test.ts` passes 4/4 at `f72cbd7` (2026-12-16) and on the playtest-fix tree (2026-12-17) |
| G38 | The Rhodes ropewalk takes three nodes before a verdict                                             | supplementary walk (step 74a)      | M9q-T25 — **closed, non-issue — user decision 2026-12-14**                                                                                                               |

## Reading the table

- **G1** waited on the browser pass's R4 decision. ADR-0104 settled it — the main thread is a
  promise record — and M9q-T01 is fixed 2026-12-14, so the row is closed like the others.
- **G5** is a task in M9o, where the rebuilt Sibtu lives; M9q does not restate it.
- **G14** was `unconfirmed` in the first draft of this file. The continuous P1 run of the same day
  met the behaviour its players described — the card says "Choose a mark to enter it" after the mark
  is chosen, and the place opens on the next click — so the row is now confirmed as a wording and
  press-count fault, not a dead click.
- **G35** was read from the content, not seen in the app. The ford market has been a `market` place
  with grain, oil, textile and copper since M9 (`90ed553`), and the Orontes is free water, so the row
  is closed as not reproducible. The run that reached Kadesh with 0 shekels and health 1 is G33, and
  that was fixed under M9q-T20.
- **G38** is closed as a non-issue by the user's decision on 2026-12-14. Three nodes to a verdict is the
  authored stop, and a stop can be left from the map at any time; the row is kept as testimony, not as a repair.
- **G37** is proven on the committed tree at `f72cbd7` on 2026-12-16: `pnpm -s vitest run
src/content/arrival-openings.test.ts` passes 4/4 (1.83 s). Re-run on the playtest-fix tree on
  2026-12-17: the same command passes 4/4 (2.23 s), exit 0. The file had 3 tests when the Knossos
  gate was accepted; the 2026-12-16 repair pass added the arrival-follow-up test. The Knossos gate
  opens on the name the steward knows, and the cargo question is Ugarit's own gate; no code was
  changed for G37.
- **The two plates the ledger still seals `pass`** (`art.hattusa.court`, `art.travel.fishing-hull`)
  are G18. `09-image-log.md` holds what each player saw.
