# M9p — Art verification and repaint

**Outcome:** every shipped plate is read where a player meets it, not only on a contact sheet,
and a plate that fails that look is repainted rather than re-recorded. The 26 plates added on
2026-12-13 carry the verdicts the running game earned them; the eight generator-signed plates
and Amnit's weighing board are repainted; the finished-passage frame stops shrinking a 16:9
plate to a strip; and a plate is on screen at the first painted frame.
**Depends on:** M9j (the Act I thread's plates), M9l (the new cities' art). **Feeds:** M18a.
**Design:** `docs/ASSETS.md` §1.4 is the defect record and owns every id below; §2.12.1 is the
review contract and §2.12.2 the palette bands. This file holds the work only, so no defect is
described twice.

**Status:** open · 2026-12-13. The look that opened this file is done and its verdicts are in
the ledger; nothing has been repainted. **M10 is the active milestone, at M10-T01**; this file
is not the milestone being worked, and its boxes stay unticked until each plate is looked at
again.

## Tasks

### M9p-T01 — Repaint the eight plates the generator signed (D-1)

- [ ] Repaint `art.act1.gate-guard-bag`, `art.act1.road-empty-hands`, `art.act1.road-unfound`,
      `art.byblos.abiram-tally-corner`, `art.byblos.tally-brazier`,
      `art.cyprus.amnit-wedding`, `art.cyprus.kinyras-manifest` and
      `art.cyprus.kinyras-seal-open`, each for the beat it already serves and with the lower
      frame given to shadow or plain ground.
- [ ] Read every repaint full size at the lower edge before it ships, not only at the centre,
      and re-seal each one to its passage; remove a monogram residual only when the corner is
      clean on the shipped file.
- [ ] `art:ownership` and `art:ledger --check` stay at 0 problems, and no repaint may change a
      `beatArt` id, a passage or the plate's scene type.

### M9p-T02 — Make the weighing board read as a balance (D-4)

- [ ] Repaint `art.cyprus.amnit-wedding` so the object in Amnit's hands reads as a beam balance
      with pans and a weight, or recompose so the board is not the only thing a player can read.
- [ ] Read the other three boards on the same pass — `art.cyprus.amnit-board-again`,
      `.cheap-boat`, `.boy-board` — and re-seal only the plates that changed.

### M9p-T03 — The finished-passage frame (D-2)

- [ ] Decide one frame for a finished passage and write the reason beside it: a height that
      follows the plate's own ratio up to a cap, `cover` with a crop the plate survives, or 26
      plates re-cropped to the shipped 3:2. The blank beige bars are not acceptable at any
      width.
- [ ] Implement the choice in `src/ui/reading.tsx` and the owning stylesheet, not in a plate.
- [ ] `ui:check` passes at 360, 768, 1280, 1920 and 3840, and `ui:a11y` stays at 0 problems, so
      the fix is measured rather than assumed.

### M9p-T04 — A plate on the first painted frame (D-5)

- [ ] Preload a passage's `beatArt` when its node opens, or hold the beat until the first plate
      has decoded, so Continue never reveals an empty frame.
- [ ] Test the first painted frame in the scene DOM test: the plate element exists and has a
      source on the frame the beat is drawn.
- [ ] Re-check the same beat in the running game and record whether the gap is gone.

### M9p-T05 — The Byblos tablet's signs (D-6)

- [ ] Repaint `art.byblos.abiram-tablet-lines` with cuneiform wedges or an undeciphered linear
      hand, then re-seal it. The residual may stand only if a roll clears every other band and
      the letters remain; it may not be removed to tidy the count.

### M9p-T06 — Look at the rest of the set in the running game

- [ ] Play the Act I destinations' scenes and read every plate in place at 1280 and 768 —
      including the older plates the in-game look has never covered, not only the 26.
- [ ] Record each plate's date and verdict in `content/art-reviews.json`, and file a defect in
      `docs/ASSETS.md` §1.4 only when the plate is at fault; a layout fault is D-2's kind, not a
      new plate residual.

## Acceptance

- Every id in `docs/ASSETS.md` §1.4 is either closed by a looked-at repaint or re-declared with
  a named residual and a reason that outlives this pass.
- The ledger's pass and residual counts match the files in `public/art`, and no residual is
  removed without a look.
- `pnpm check` is green, and the plates are seen in the running game at both widths.
