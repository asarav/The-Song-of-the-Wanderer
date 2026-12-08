# palace-errand — checkpoint session (Hannu errand: answered vs unopened)

**Session type: agent session (not human evidence).**

**Checkpoint:** `palace-errand` · **Seed:** `slice-palace-errand-001` · **Loaded:** day 91,
Ugarit, 117 silver, `hannu.errand` set, palace gate open.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800.
**Persona:** helper. **Why this checkpoint:** it is the only save in hand with the palace
errand taken, so both ways of answering it can be played from the same line.

## Runs

| Run          | Choice under test                                                                                                            | What the UI showed                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 (answer)  | _Pass a day_ → Hannu's arc scene → _Offer to act before the tide or the clerk._ → _Carry the answer to the envoy in public._ | `hannu.settled: true`; the arc's closing beat played **inside** the scene ("The seal is broken in front of the watch… 'That is the last one of those I will spend'") and ended on _Leave it settled._ Then a day passed: the arc moved to **`settled` with `visibility: "offscreen"`** and `dlg.ugarit.hannu.settled` never presented; a night-watch event took the screen. |
| R2 (refuse)  | Same scene → _Offer to act…_ → _Send the letter back unopened._                                                              | `hannu.refused: true`; in-scene close ("The letter goes back to the palace unopened… Hannu keeps his post. He does not keep the seal."). Next day the arc moved to **`refused` `offscreen`** — `dlg.ugarit.hannu.refused` never presented.                                                                                                                                  |
| R2a (detour) | _Say this is not your affair._                                                                                               | Node `close`, **no flag set**; the same scene re-offered the next day at `open`. A defer, not a branch.                                                                                                                                                                                                                                                                     |

## Branches

| Branch                                         | Class            | Mark                                                                                         |
| ---------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| `arc.ugarit.hannu-gate/resolve`                | **crossed**      | both runs; `lastAdvanced` 92                                                                 |
| `arc.ugarit.hannu-gate`→`hannu.settled`        | **crossed**      | flag set, in-scene closing beat                                                              |
| `arc.ugarit.hannu-gate`→`hannu.refused`        | **crossed**      | flag set, in-scene closing beat                                                              |
| `dlg.ugarit.hannu.settled` (second-beat scene) | **blocked[B21]** | beat marked offscreen; scene never shown                                                     |
| `dlg.ugarit.hannu.refused` (second-beat scene) | **blocked[B21]** | same                                                                                         |
| Hannu errand from `ugarit-arrival`'s gate      | not reached      | the gate's only _Speak_ opens Yada's lesson; the errand scene fires on a day advance instead |

## Verdict

- **B21 reproduced twice more** (fourth and fifth): every arc's second beat is consumed
  without its scene, on both the settled and the refused path.
- The Hannu arc's own text is strong: the seal, the envoy's tide, the two clerks. What is
  missing is only the delivery of its second scene.
- **A refusal with no flag** (R2a) is deliberately a defer — the scene re-opens next day.
  Worth knowing, not a bug: the arc has no way to be _declined_, only deferred or answered.
