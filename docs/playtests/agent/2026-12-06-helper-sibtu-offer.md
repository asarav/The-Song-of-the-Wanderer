# sibtu-offer — checkpoint session (the offer, crossed)

**Session type: agent session (not human evidence).**

**Checkpoint:** `sibtu-offer` · **Seed:** `slice-sibtu-paid-001` (shares its seed with
`sibtu-paid`) · **Save record:** day 90, Ugarit, 117 silver, two jars of oil, pending
`dlg.ugarit.sibtu.ask@greet`, no promises, 8 arcs at `resolve/offscreen`.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800.
**Persona:** helper.

## Run

1. Pending scene → _Do you need anything?_ → **"Tomorrow. Ask me tomorrow, when the children
   are out… come in the morning, when I have not yet decided to be proud."** → _Tomorrow, then._
2. _Pass a day_ (90 → 91). An unrelated event took the screen first
   (`evt.ugarit.refugee-ask`), and behind it the loom scene: "the children are out… a bundle
   of cloth on the table, folded twice and tied with cord."
3. Sibtu: **"Three more pairs of hands and no flax to spin. I need a buyer who will not cheat
   me on the weight. I cannot go to the market here myself. Someone would decide I am for
   sale."** Three options:
   - _I will take it to the market and sell it at what it is worth._
   - _I can lend you the silver instead._ (15 shekels)
   - _I have my own affairs to think of._
4. Chose the **market** option → **"Then I am owed," she says. "What it fetches, when it is
   sold." … "I will not forget it, and I will not mention it again."** → _Take the bundle._

## Marks

| Branch                                         | Class       | Mark                                                                    |
| ---------------------------------------------- | ----------- | ----------------------------------------------------------------------- |
| `dlg.ugarit.sibtu.ask` need → offer (next day) | **crossed** | offer scene presented day 91                                            |
| `promise.sibtu.cloth` **open**                 | **crossed** | `status: "open"`                                                        |
| carrying branch                                | **crossed** | `good.sibtu-cloth` ×1, flags `carries.sibtu-cloth`, `sibtu.cloth-taken` |
| _I can lend you the silver_ (15)               | not taken   | same node                                                               |
| _I have my own affairs to think of_            | not taken   | same node                                                               |

## What it showed

The offer is one day behind the checkpoint that holds it — the scene replies "tomorrow" and
the session has to spend a day. Once it is live the branch is clean: taking the bundle sets
the promise, the item and two flags, and writes **no journal entry** (every other transaction
in the slice writes one).
