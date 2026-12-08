# palace-seal — checkpoint session (Kinyras arc with the palace seal)

**Session type: agent session (not human evidence).**

**Checkpoint:** `palace-seal` · **Seed:** `slice-palace-seal-001` · **Loaded:** day 99,
Cyprus, 100 silver, `palace.seal-shown`, `good.palace-seal` in hand.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** helper.

## Run

1. _Pass a day_ (99 → 100): `dlg.cyprus.kinyras.arc` presented — the store room sealed with
   the palace seal on the top ingot, the clerk's chisel, the partner's lion mark.
2. _Offer to act before the tide or the clerk._ → the five-option node:
   _Send for the partner at the hill press_ / _Cover the missing copper with silver_ (7
   shekels) / _Take the chisel and break the seal_ (−2 health) / _Let the clerk open the seal_
   / _Leave_.
3. _Send for the partner at the hill press._ → `kinyras.settled: true`; in-scene close ("The
   man from the hill press stands at the door until the count is finished… Kinyras puts the
   broken seal in the clerk's hand. 'Write that down,' he says."), ending on _Leave it settled._
4. _Pass a day_: arc moved to **`settled`, `visibility: "offscreen"`**;
   `dlg.cyprus.kinyras.settled` never presented. The shrine event
   (`evt.cyprus.temple-votive`) took the screen instead.

## Branches

| Branch                                                            | Class                | Mark                                                     |
| ----------------------------------------------------------------- | -------------------- | -------------------------------------------------------- |
| `arc.cyprus.kinyras-share/resolve`                                | **crossed**          | scene presented at day 100, gated on `palace.seal-shown` |
| `arc.cyprus.kinyras-share`→`kinyras.settled`                      | **crossed**          | flag set; in-scene closing beat                          |
| `dlg.cyprus.kinyras.settled`                                      | **blocked[B21]**     | beat offscreen; scene never shown                        |
| the other four options (silver 7, chisel −2 health, clerk, leave) | not taken            | one run, one branch                                      |
| `evt.cyprus.temple-votive`                                        | **seen, not played** | it replaced the skipped arc beat on the day pass         |

## Verdict

The seal is a good gate: without it the arc cannot start, with it the scene is the strongest
staged moment in the slice (the chisel, the lion mark, the clerk who writes it down). And it
ends the same way as the others — the flag is set, the closing scene is swallowed. B21, sixth
reproduction.
