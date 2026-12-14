# sibtu-kept — checkpoint session (Sibtu arc: the refused branch)

**Session type: agent session (not human evidence).**

**Checkpoint:** `sibtu-kept` · **Seed:** `slice-sibtu-kept-001` · **Loaded:** day 91,
Ugarit, 122 silver, `promise.sibtu.cloth` **broken**, arc `arc.ugarit.sibtu-house` at
`resolve`.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** helper. **Why this checkpoint:** the contrast half of the pair with
`sibtu-paid` — same day, same arc, opposite choice.

## Run

1. _Pass a day_ (91 → 92): `dlg.ugarit.sibtu.arc` at the workshop door.
2. _Bring the neighbors in and count it._ (entry) → the five-option node.
3. _Let the household man take the cloth._ → `sibtu.refused: true`; in-scene close ("The
   cloth goes out the door with the household's man… 'We will weave another,' Sibtu says. She
   does not say when."), ending on _Leave anyway._
4. _Pass a day_ (92 → 93): arc moved to **`refused`, `visibility: "offscreen"`**.
   `dlg.ugarit.sibtu.refused` never presented; a night-watch event took the screen.

## Branches

| Branch                                                                     | Class                 | Mark                                                        |
| -------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------- |
| `arc.ugarit.sibtu-house`→`sibtu.refused`                                   | **crossed**           | flag set; in-scene closing beat                             |
| `dlg.ugarit.sibtu.refused`                                                 | **blocked[B21]**      | beat offscreen; scene never shown                           |
| `promise.sibtu.cloth/broken`                                               | **loaded, confirmed** | save carries `status: "broken"`; the refusal left it broken |
| _Buy the bolt_ (5s) / _Stand in the door and refuse_ (−2 health) / _Leave_ | not taken             | three options of the same node remain unplayed              |

## Verdict

Both halves of the Sibtu pair now exist on disk: settled in `sibtu-paid`, refused here, each
with the same silent second beat. The refusal is the stronger scene of the two — the bare
loom and "She does not say when" carry more than the success does.
