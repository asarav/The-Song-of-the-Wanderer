# Local map evidence — ten quarters at 1280 and 768

**Date:** 2026-12-07
**Command:** `pnpm local:capture`
**Page:** `measure.html` (the real cockpit, fixed to one destination by its `dest`
query; the first-run hint over the chart is hidden so it cannot cover the evidence)
**Images:** `local-<place>-1280.png` and `local-<place>-768.png` in this directory

Each image is the shipped local map at the stated viewport width, after fonts and two
paint frames. No map geometry is drawn by the capture tool.

| Quarter | Local water                   | Quay or ford                        | Authored position changes                                              | Result |
| ------- | ----------------------------- | ----------------------------------- | ---------------------------------------------------------------------- | ------ |
| Ugarit  | sea below the city            | harbour footprint meets the sea     | harbour y 74 → 75                                                      | pass   |
| Byblos  | sea off the cedar landing     | landing footprint meets the sea     | market (58, 52) → (62, 58), clear of “you” and its label               | pass   |
| Cyprus  | sea below the Cypriot landing | landing footprint meets the sea     | landing y 79 → 80                                                      | pass   |
| Emar    | Euphrates                     | river landing sits in the river     | landing y 78 → 81; market x 44 → 28; river gate (56, 64) → (46, 72)    | pass   |
| Kadesh  | Orontes                       | upper ford sits in the river        | ford y 77 → 78                                                         | pass   |
| Hattusa | none                          | —                                   | lower market (42, 56) → (28, 58); tablet house (64, 46) → (70, 54)     | pass   |
| Knossos | none                          | —                                   | town market (40, 54) → (30, 52)                                        | pass   |
| Mycenae | none                          | —                                   | lower town market (44, 50) → (28, 58); bronze yard (34, 52) → (24, 40) | pass   |
| Pylos   | bay below the palace          | bay landing footprint meets the sea | landing y 70 → 71; record room (44, 46) → (28, 58)                     | pass   |
| Rhodes  | sea around the twin harbor    | harbour footprint meets the sea     | harbour (84, 70) → (86, 71)                                            | pass   |

## What was checked on every image

- Every harbour or landing has water touching its quay footprint; no named land mark,
  wall or road stands in water. The water layer is painted over the wall/street layer,
  so an approach visibly stops at the shoreline rather than running into it.
- Emar's river landing and Kadesh's upper ford are on their rivers.
- Hattusa, Knossos and Mycenae have no invented coast.
- The shorelines and field outlines are curved; only architecture (buildings, quays,
  walls) stays rectilinear.
- Labels were read at both widths; the position changes above remove the crowds found in
  the first capture pass. The renderer was not given per-destination exceptions.

## Gate evidence

`map:accuracy` now checks the drawn footprint, not just a mark centre:

- a port must author a sea; every harbour, landing or ford footprint must enter water;
- no other footprint may enter water, and water no mark uses is rejected;
- Hattusa, Knossos and Mycenae are explicitly inland and may not grow water;
- a shoreline needs at least four authored points, no straight run over 30 units and no
  turn sharper than 60 degrees;
- the map view computes the smooth `outline` the sketch draws; the audit checks that
  exact path, and `App.render` asserts the UI paints it;
- every local field path must be a cubic `M`/`C`/`Z` path, with no straight or other
  command in it.

The gate was proved by deliberately mutating the content, running it, and restoring the
file: a rectangular Ugarit sea failed with three hard-corner messages; a Ugarit harbour
fifteen units inland failed the quay check; an invented Hattusa coast failed the inland
check. The restored tree returns to zero problems.

## Reaudit corrections

The first audit found a Pylos 768 label still crowding the “you” marker. The record room
moved from `(36, 54)` to `(28, 58)` and both Pylos widths were recaptured. The same pass
moved the smooth outline into `LocalWaterView`, so the audit reads the path the sketch
actually paints, and added the inland, footprint-centre and field-command guards above.
The new predicates have broken fixtures in `tools/local-map-audit.test.ts` (five tests).
