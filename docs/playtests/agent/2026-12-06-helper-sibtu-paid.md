# sibtu-paid — checkpoint session (Sibtu arc: the settled branch)

**Session type: agent session (not human evidence).**

**Checkpoint:** `sibtu-paid` · **Seed:** `slice-sibtu-paid-001` · **Loaded:** day 91,
Ugarit, 117 silver, `promise.sibtu.cloth` settled, arc `arc.ugarit.sibtu-house` at `resolve`.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** helper. **Why this checkpoint:** the arc's resolve is live and one day away.

## Run

1. _Pass a day_ (day 91 → 92): `dlg.ugarit.sibtu.arc` presented — the household's man at the
   workshop door with two neighbours and a rope, "The cloth is mine. The woman is not."
2. _Bring the neighbors in and count the weave._ (entry) → the five-option node:
   _Bring the neighbors in_ / _Buy the bolt_ (5 shekels) / _Stand in the workshop door and
   refuse_ (−2 health) / _Let the household man take the cloth_ / _Leave_.
3. _Bring the neighbors in and count it._ → `sibtu.settled: true`; closing beat inside the
   scene ("The neighbours count the weave at the door… She thanks the loom").
4. _Leave it settled._ → _Pass a day_: arc moved to **`settled`, `visibility: "offscreen"`**,
   `lastAdvanced` 92. `dlg.ugarit.sibtu.settled` never presented; the night-watch event took
   the screen instead.

## Branches

| Branch                                    | Class                 | Mark                                                  |
| ----------------------------------------- | --------------------- | ----------------------------------------------------- |
| `arc.ugarit.sibtu-house/resolve`          | **crossed**           | scene presented at day 92                             |
| `arc.ugarit.sibtu-house`→`sibtu.settled`  | **crossed**           | flag set; in-scene closing beat                       |
| `dlg.ugarit.sibtu.settled`                | **blocked[B21]**      | beat offscreen; scene never shown                     |
| `promise.sibtu.cloth/settled`             | **loaded, confirmed** | save carries `status: "settled"`                      |
| the other four options at the choice node | not taken             | one run, one branch; see `sibtu-kept` for the refusal |

## Verdict

The arc's first half is the best-written situation in the slice so far — the rope, the
neighbours, the loom as the thing she thanks. The defect is that its conclusion is applied
in the dark: the beat is marked settled and the player never sees the scene that says so.
That is B21, second reproduction.
