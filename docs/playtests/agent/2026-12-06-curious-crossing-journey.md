# crossing-journey — checkpoint session (Amnit's scale, played)

**Session type: agent session (not human evidence).**

**Checkpoint:** `crossing-journey` · **Seed:** `slice-001` · **Save record:** day 90, at
Ugarit (`dest.ugarit`), 98 silver, 2 oil + 2 grain, flags `amnit.met` and `amnit.harbour`,
journal `journal.slice.amnit-met`, `journal.slice.rumour`, **no `arcStates` at all**, no
contracts, no promises, no pending scene. The name is misleading: the save is _after_ the
crossing, standing at Ugarit with Amnit already met.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800.
**Persona:** curious.

## Run

1. _Continue a saved journey_ → chart; _Pass a day_ (90 → 91).
2. `evt.ugarit.market-weighing` presented at the market: Amnit with a tally and a caravan
   clerk with a fixed stone: **"Hold the beam. Call it when it is level. I have to write…
   A measure is a week's grain for a household, and I am one short."**
3. Options: _Hold the beam and call it level when it is._ / _Rest your thumb on the pan and
   call it level early._ / _Say you will not call another person's weight._
4. Chose **the thumb**: "Your thumb steadies the pan and the beam comes level a finger early.
   The clerk marks it and moves on. Amnit watches your hand, then writes. At the end she counts
   **five shekels** into your palm. 'For the hour,' she says. 'The rest is between me and the
   measure.'" → _Put the silver away._

## Marks

| Branch                                          | Class                     | Mark                                                                                                      |
| ----------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------- |
| `evt.ugarit.market-weighing`                    | **crossed**               | scene presented day 91                                                                                    |
| shaded-weighing branch                          | **crossed**               | `deed.ugarit.market-weighing/bargained`, journal `journal.slice.weighing-shaded`, +5 shekels for the hour |
| _Hold the beam and call it level_               | not taken                 | same node                                                                                                 |
| _Say you will not call another person's weight_ | not taken                 | same node (the honor refusal)                                                                             |
| any Amnit arc beat                              | **blocked[no arcStates]** | the save carries no arc record, so `arc.amnit.ledger` cannot advance from it                              |

## What it showed

- A dishonest weighing is recorded as a **deed** (`bargained`) and a journal line, and it moves
  **no honor and no crime record** — honor stayed at 50, `player.crimes` empty, no witness
  response. If the honor axis is meant to carry this, it does not; that is the B19 thread.
- With no `arcStates`, this checkpoint cannot produce any arc beat: it is a market-and-tally
  save wearing a journey's name.
