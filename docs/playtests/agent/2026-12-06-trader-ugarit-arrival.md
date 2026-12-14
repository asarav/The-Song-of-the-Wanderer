# ugarit-arrival — checkpoint session (passage pair: self vs carrier)

**Session type: agent session (not human evidence).** No human-playtest box may be ticked
from this.

**Checkpoint:** `ugarit-arrival` · **Seed:** `slice-ugarit-001` · **Loaded:** Year 1230 BCE,
month 1, day 90, Ugarit, 117 silver, two jars of oil, every Ugarit place open.
**Build:** branch `act-one-redesign`, HEAD `a22f689`, dirty tree
(`cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`, 656 paths). Chrome, 1280×800,
`http://127.0.0.1:5173`.
**Persona:** trader. **Why this checkpoint:** it is the only state where the harbour is open
with a full purse, so the same decision can be taken twice with only the passage changed.

## Runs

| Run | Choice under test                                                                            | What the UI showed                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | The palace gate, looking for Hannu                                                           | _Speak_ at the gate opened **Yada the scribe's lesson**, not Hannu ("Teach me the alphabet. Costs 5 shekels"). Hannu's errand was not reachable from this checkpoint's gate in one click.                                                                                                                                                                                                                                                                        |
| R2  | **Self passage** — _The merchant house's sailing_, 8 shekels, `mode.coastal`                 | Booked (117 → 109), then _Board the boat_: **Food 5 → 4, Water 5 → 3, Health 8 → 6**. Journey departs day 90, arrives day 95, three legs of 1 food / 2 water. First leg event `dlg.road.quiet` _calm-day_: chose _Share the passenger's water_ — **Water 3 → 3, Health 6 → 6**, nothing changed; the beat then closed with the doubled sentence ("gives you a place that is neither the bow nor the stern… The master gives you the place by the steering oar"). |
| R3  | **Carrier passage** — _The master's packet_, 14 shekels, `mode.open` (`suppliedBy: carrier`) | Booked (117 → 102), then _Board the boat_: **Food 5 → 5, Water 5 → 5, Health 8 → 5**. Journey departs 90, arrives 93.                                                                                                                                                                                                                                                                                                                                            |

## Branches

| Branch                                                    | Class       | Mark                                                                                                       |
| --------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `route.ugarit-cyprus/service.ugarit.merchant-sailing`     | **crossed** | booking `{service: merchant-sailing, mode: mode.coastal, farePaid: 8}`; journey `{departs 90, arrives 95}` |
| `route.ugarit-cyprus/mode.coastal` (self-provisioned)     | **crossed** | food −1, water −2 at boarding                                                                              |
| `route.ugarit-cyprus/service.ugarit.master-packet`        | **crossed** | booking `{service: master-packet, mode: mode.open, farePaid: 14}`; journey `{departs 90, arrives 93}`      |
| `route.ugarit-cyprus/mode.open` (`suppliedBy: carrier`)   | **crossed** | **0 food, 0 water** spent at boarding — the carrier's provisioning works as designed                       |
| `evt.road.quiet.calm-day` / _Share the passenger's water_ | **crossed** | no supply or health change                                                                                 |
| `arc.ugarit.hannu-gate` from this gate                    | not reached | gate _Speak_ resolves to Yada                                                                              |

## Verdict

- **The passage accounting is correct**, and this is the cleanest evidence in the pass:
  the carrier passage spends nothing of yours, the self passage spends 1 food and 2 water.
  B7's "the counters are broken" claim is wrong; what is missing is a way to _buy_ supplies
  in port (no market provisioning anywhere in the pack).
- **A choice that promises water does nothing.** _Share the passenger's water_ leaves both
  counters untouched — the same result as the earlier pass, now measured from a clean save.
- **B6 reproduced in the sheet:** the Roads row reads "The Cyprus crossing · 3 days · from
  1 shekel" — 3 days is `mode.open`'s day count, 1 shekel is the palace errand's fare; the
  two numbers come from different passages. The passage cards themselves still show no day
  count.
- B5 reproduced: the calm-day beat closes twice and repeats its closing line in the next beat.
