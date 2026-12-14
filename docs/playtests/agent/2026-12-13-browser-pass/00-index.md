# Browser pass, 2026-12-13 — Act I, the new Mycenae thread and Carchemish

**Session type: agent session (not human evidence).** Every session here was played in the
real browser against a dev server. No `M4-T01`/`M4-T02`/`M4-T05` box may be ticked from
this folder.

- **Date of play:** 2026-12-13, UTC.
- **HEAD:** `8e31260` (_docs(plan): scope Act II's Levant ports and the Cargo_). The tree was
  dirty: 265 changed paths, including the Act I/Mycenae content pass, the ten story pages,
  the writing guardrails and 44 checkpoint saves. Nothing in this folder was fixed; the
  defects below are filed, not patched.
- **Dev server:** `pnpm exec vite --port 5180 --host 127.0.0.1 --strictPort`, real Chromium in
  the Desktop preview panel, incognito profile. The panel did not report a viewport width, so
  no width claim is made; every reading below is from the accessibility tree and page text.
- **Not checked:** screenshots, 768-wide layout, keyboard-only traversal of the whole app,
  sound. Console showed only Vite and React dev messages; there were no console errors and
  every captured network request returned 200.
- **Checkpoints added (data only):** `mycena-door` (`m9j-name-taken`, step 1), `carchemish-arrival`
  (`m9-carchemish-crossing`, step 0) and `carchemish-register`
  (`m9-arc-carchemish-register-answered`, step 1). `pnpm playtest:build` writes 44 checkpoints
  and exits 0. All three were played in the second sitting.
- **Two sittings.** The first played S1–S4 and stopped where the checkpoints ran out; the second
  resumed S4's road from `road-conflict`, then took seven checkpoints the first sitting never
  opened. `06-s5-checkpoint-sweep.md` holds the second sitting, and S4's file carries its own
  continuation. No fact in the second sitting is repeated in the first four files.

## Sessions

| File                        | Persona        | Start                              | What it covers                                                                                                                             | Stopped at                                              |
| --------------------------- | -------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `01-s1-cold-start.md`       | Curious trader | Title, seed `quern-and-quince-97`  | Prologue, new-journey form, Ugarit gate, market, Tiro, booking, sea crossing, Cyprus arrival                                               | Cyprus, day 6, Shipti's inn                             |
| `02-s2-mycena-door.md`      | Helper         | Checkpoint `mycena-door` (Mycenae) | The new main thread: the door, the borrowed life, the season, the naming, the Act I curtain, the Journal after the curtain                 | Act I complete card, Mycenae                            |
| `03-s3-carchemish-road.md`  | Curious trader | Checkpoint `carchemish-arrival`    | The new destination: river gate, Zida's register, the landing, the Emar road, toll clerk, two road encounters                              | Emar, day 8, Dagan-bēlu's gate                          |
| `04-s4-argolid-road.md`     | Helper         | Checkpoint `road-conflict` (Pylos) | An old branch: world map readings, booking the Argolid caravan, the ford, the road, the Mycenae curtain                                    | Mycenae, Act I card, day 167                            |
| `06-s5-checkpoint-sweep.md` | Mixed          | Seven checkpoints                  | Cyprus arrival side, the Carchemish register arc, the Emar count, both curtain endings, the honour gate, the Kadesh road and its conflicts | Each entry ends clean; R11 and R13 are the faults found |

`05-issues.md` is the deduped list. R1–R4 are the ones that change a player decision;
the rest are copy, feedback or checkpoint hygiene.

## Checkpoint coverage

`pnpm playtest:build` writes 44 checkpoints. The two sittings opened ten of them.

| Checkpoint family                                                                                                                                                                   | State                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `road-conflict`, `mycena-door`, `carchemish-arrival`, `carchemish-register`, `kadesh-arrival`, `cyprus-arrival`, `emar-count-settled`, `curtain-kept`, `curtain-road`, `honor-gate` | Played in this pass; results in `02`, `03`, `04` and `06`                                                                               |
| `mycena-before-curtain`                                                                                                                                                             | Not played. The gate it stops before was played twice from `curtain-kept`/`curtain-road`                                                |
| `honor-debt`                                                                                                                                                                        | Not played. Same gate node as `honor-gate`, debt side                                                                                   |
| `byblos-road-present`, `hattusa-arrival`, `rhodes-road`, `knossos-road`, `pylos-road`                                                                                               | Not played. No session reached those legs                                                                                               |
| `*-settled` arc rows (`abiram-settled`, `hannu-settled`, `sibtu-settled`, `kinyras-settled`, `teshub-settled`, `belet-settled`)                                                     | Not played. Two arcs were closed through their own checkpoints (`emar-count-settled`, `carchemish-register`); these six were not opened |
| `crime-*`, `contract-*`, `epilogue-*`                                                                                                                                               | Not played                                                                                                                              |

## What this pass cannot say

- It cannot say the old branches are good. The second sitting added the bandit fight (both
  outcomes), the Mycenae curtain (both endings), the Cyprus arrival side, the Carchemish
  register arc, the Emar count and the honour gate. It did not open Byblos, Hattusa by sea,
  Rhodes, Knossos, Pylos as a destination, the crimes, the contracts, the epilogue or the
  remaining arc closings, so none of those can be called clean.
- It cannot say anything about width, contrast or overlap. No screenshot was taken and no
  width was set; a visual pass is still owed.
- It says nothing about how people in general play. Each finding is what one reader met.
- The Acts II–IV docs written alongside this pass are not playable content and were not played.
- Two of the pass's own claims were withdrawn after the second sitting: that S4 reached the
  bandit conflict (it did not, twice), and that `carchemish-register` was built and left
  unplayed (it was played). Neither claim survives in the session files.

## Two measurement notes

1. **A pointer click on a local-map mark did nothing twice** (Carchemish river gate, Mycenae).
   A keyboard Enter on the same focused mark opened the card, and a pointer click on the Ugarit
   market mark opened its card earlier in the same session. This is the same mixed result the
   2026-12-09 sweep recorded as a harness artefact. It is **not** filed as a product bug; a
   human should confirm the marks take a normal mouse click at both places.
2. **Long page scripts time out at 10 s** when they click and wait repeatedly. Every session
   was advanced in steps of three to seven clicks; two early loops were cut off mid-scene but
   left the game in a coherent place.

## Recheck, later the same day

`07-cockpit-recheck.md` covers a second sitting on `715c32a`: title, prologue, new journey, the map
at both depths, the market and harbour cards, Cargo, Journal, People, Settings, text size, the Roads
sheet and a booked crossing. It files six findings, all fixed in that pass, and owns them; nothing
here is repeated there and nothing there is repeated here.
