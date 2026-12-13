# Recheck, 2026-12-13 — title, prologue, new journey, map, cargo, journal, people, settings

**Session type: agent session (not human evidence).** Played against a dev server at
`127.0.0.1:5173`, real Chromium in the Desktop preview panel. Every finding below is either fixed
in this pass or carries the reason it stands. No milestone box may be ticked from this file.

- **HEAD:** `715c32a`, tree dirty.
- **Covered:** title, prologue beats, the new-journey form and its three roads, the opening scenes,
  the Ugarit map at both depths, the market and harbour cards, a scene with Amnit, Cargo, Journal,
  People, Settings, text size at Default and Largest, one width change (1280 then 390 wide), the
  Roads sheet, booking a place aboard and boarding the Cyprus crossing.
- **Not covered:** trade, a wild place, a road conflict, a branch on a road with no service, sound,
  keyboard-only traversal.
- **Readings are from the accessibility tree, page text and geometry.** In the hidden preview panel
  the browser freezes CSS animations at their first frame, so every fade stayed at zero opacity:
  screenshots came back blank, art plates read as empty, and a map sheet's wash sat invisibly over
  the chart and swallowed clicks. That is the panel, not the game. Setting the animation and
  transition durations to zero from the page revealed the same sheet with every row and button
  in place.

## C1 — Cargo showed a raw content id (major, fixed)

- **Was:** `good.alkimos-bag × 1  unknown · 1 mina` in the hold.
- **Cause:** `dlg.act1.dying-man` granted `item: "good.alkimos-bag"`, and no good with that id
  existed in any pack, so the Cargo list fell back to the id.
- **Fixed by replacing the grant, not by defining the good.** The bag is a story object carried by
  the `carries.alkimos-bag` flag; it is never sold, weighed against a price or delivered as cargo,
  and there is no plate for it in the catalog. A good with no plate and no market would have been a
  second fiction to keep true.
- **Seen on screen after the fix:** the hold reads `6 of 20 minas used`, `i · on foot`,
  `Olive oil × 2`, `food · 6 minas`. No id and no "unknown" category.
- **The hole is closed too.** `content:lint` now runs `findUndefinedItemIssues`
  (`tools/content-lint.ts`): every `item` in a dialogue answer's effects and every event's effects
  must name a defined good. Re-planting the grant made the gate exit 1 with
  `dialogues/dlg.act1.dying-man:refused: item "good.alkimos-bag" is not a defined good`; the grant
  was then removed again and the gate returned to 0 errors.

## C2 — Amnit's scale was read, then watched (minor, fixed)

- **Where:** `amnit-meeting.json`, node `greet`.
- **Was:** "The woman at the scale reads the beam and lets it settle. … and she watches the beam."
- **Now:** "… and she watches the pan."
- **Seen on screen:** the greet node renders "reads the beam and lets it settle … watches the pan",
  so the repair is in the run and not only in the file.

## C3 — Settings stated autosave twice (cosmetic, fixed)

- The summary block under the seed no longer repeats "after every action"; the Play list keeps the
  one line. **Seen on screen:** one "Autosave" row, one "after every action".

## C4 — Two "Text size" controls on one screen (minor, fixed)

- The Settings page no longer mounts its own control; the rail's one stays, and it is the one the
  page needs on a narrow window too. **Seen on screen:** one visible select, labelled "Text size".

## C5 — "Today" as a heading twice in the place card (cosmetic, fixed)

- The day passage's eyebrow is now "What the day holds", so the card heads the day once.
  **Seen on screen:** one "Today", inside "Today at The market".

## C6 — Tiro worked the splice twice (minor, fixed)

- **Where:** `ugarit-tiro-passage.json`, first node.
- **Was:** "He is fretting a splice between his fingers. He works the splice as he talks."
- **Now:** "He works it as he talks." Same class as C2 and the 2026-12-13 exit repairs.
- **Seen on screen:** a second run spoke to Tiro at the Ugarit harbour and the node renders "He is
  fretting a splice between his fingers. He works it as he talks." One splice, one verb.

## The travel path — working, both kinds

The earlier pass left "Set out" refusing on any route that also runs a service. Two things changed,
and both were seen in a run:

- **A mode the route sells as a scheduled passage is offered as a booking only.** At the Ugarit
  harbour the Cyprus crossing's ways-to-go list shows the merchant house's sailing and the master's
  packet, each with "Book a place", and no "Set out" row. Booking gave "Your place aboard … fare paid
  8 shekels · plus 1 shekel at the mole", and "Board the boat" started the crossing: the rail moved to
  `The Cyprus crossing`, 31 shekels, health 6/8, Food 4 and Water 3, and the first sea scene fired.
- **A self-paced mode keeps its "Set out", and it travels.** On the inland road to Emar, "On your own
  pace · About you set the pace · Set out" is enabled (fare 4 shekels, hold 6 of 12, health 3). Pressing
  it moved the traveller: the rail went from `Ugarit, 37 shekels, health 8/8, Food 5, Water 5` to
  `The inland road, 33 shekels, health 5/8, Food 4, Water 3`, and a road scene opened.

No enabled control in either sheet was seen to end in a refusal. That is what was observed on these
two roads; a road outside this session's reach was not tried.
