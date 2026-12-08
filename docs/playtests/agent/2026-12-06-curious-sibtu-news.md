# sibtu-news — checkpoint session (dead end, then the news fires by itself)

**Session type: agent session (not human evidence).**

**Checkpoint:** `sibtu-news` · **Seed:** `slice-sibtu-news-001` · **Save record:** day 95, at
sea on `route.ugarit-cyprus`, 94 silver, health 6/8, food 5, water 5, 2 oil + 1 grain,
`promise.sibtu.cloth: settled`, journal ending `journal.slice.sibtu-cloth-settled`,
7 arcs present (`arc.ugarit.sibtu-house` at `resolve/player-present`), pending
`dlg.travel.squall@weather`.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800.
**Persona:** curious.

## Run

1. Loaded the save. The header read **"A scene is waiting. Answer to use the other screens."**;
   the scene panel read **"Nothing is waiting."**; there was **no button** that would resolve the
   pending scene or pass the day.
2. Diagnosis: the save's pending id `dlg.travel.squall` **does not exist in this build** — the
   travel dialogues were renamed to `dlg.road.weather` (nodes `squall / fog-bank / headwind /
after`), and `travel-squall.json` is deleted from the pack. The pending can never resolve.
   Filed as **B23**.
3. To reach the checkpoint's actual subject I re-pointed the pending **in the browser save**
   (no repo file touched) to `dlg.road.weather/squall`, reloaded, and played on:
   - squall: _Hold the rope the boy cannot reach._ → "By dark the weather has gone round…
     The boy shares a corner of bread without meeting your eye."
   - _Sleep before your turn._ → _Pass a day_ (96) → **landfall at Cyprus**, arrival scene at
     the inn ("the woman in the doorway has already decided you have come to buy").
   - _In a small boat, and I paid for the privilege._ → _Take the room_ (96 → 97, 94 → 91
     silver).
   - _Pass a day_ (97 → 98): **`journal.slice.sibtu-news` appeared in the journal.**

## What the "news" decision turned out to be

There is no scene and no choice. `evt.cyprus.arrival-news` is a **storylet with effects only**
(`kind: storylet`, condition `hasJournalEntry journal.slice.sibtu-cloth-settled`, `once`,
pool `arrival`): faction `faction.ugarit.merchants` trust +1, journal `journal.slice.sibtu-news`,
knowledge fact `sibtu.household-settled` (`told`, 0.8). The news is delivered by arriving, not
by deciding.

## Marks

| Branch                                       | Class                  | Mark                                                                                                |
| -------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------- |
| `evt.cyprus.arrival-news`                    | **crossed**            | `journal.slice.sibtu-news` written on the day pass at Cyprus                                        |
| news **not** delivered                       | **no path (content)**  | the storylet has no scene, no choice and no refusal; the only way to withhold it is never to arrive |
| `dlg.travel.squall` (the save's own pending) | **blocked[dead id]**   | "Nothing is waiting." — B23                                                                         |
| squall / rescue branch                       | **crossed** (adjusted) | `dlg.road.weather/squall`, rope-to-the-boy, then `after`                                            |

## Verdict

Two findings, one of them the pass's most serious after B21:

- **B23 — a pending scene whose dialogue id no longer exists soft-locks the run.** The header
  claims a scene is waiting, the panel says nothing is, and no control advances. Any save that
  survives a content rename becomes unplayable with no way out and no message.
- The "news delivered vs not" pair has **one side**: it is an effects-only storylet. A contrast
  pair was listed in the plan for a decision the content does not contain.
