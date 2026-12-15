# Session 08 — Tarek, thief, 2026-12-14

- **Persona:** takes what is loose, robs what is not, accepts the consequences.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `ugarit-market` checkpoint state
- **Start checkpoint:** `ugarit-market` — Ugarit map, day 1, 109 shekels, two jars of oil.
  The card and the save agree.
- **Mechanism:** browser — headless Chrome over CDP with **real pointer input** at the mark's
  screen centre.
- **Session type:** agent session
- **Presses:** 12 — the market mark, nine `Take from the stall`, and `People` → `Record` — with
  the screen read after each.

## Story of the session

Tarek opened the market and read the card. Under _Other work_ there is a fourth verb the
trader's session did not use: **Take from the stall**. He pressed it. Nothing opened — no
scene, no guard, no line of dialogue. The map note said: _"Take from the stall: 3 shekels.
No one raised a hand."_ The purse went up by 3. He pressed it seven more times; it paid every
time. 109 → 118 in three presses, then 92 → 110 in six more. The Record tab shows the
consequence the game does record: the honor line moved from _"An ordinary traveler."_ to
_"A person to count the goods after."_ No witness, no patrol, no refusal, no end of run.

## Quoted screens

The market card, with the theft verb in it:

> What you can do · Trade at the market · Work a day here · Who is here · Amnit · merchant ·
> household head · Speak · Today at The market · **Other work** · **Take from the stall**

The result, as the map's note line:

> **Take from the stall: 3 shekels. No one raised a hand.**

The Record tab, before and after:

> Honor: An ordinary traveler. · Road: Wanderer. The measured journey: forty shekels, a full
> Health track, and the road's own odds. This choice is fixed for the journey.

> Honor: A person to count the goods after. · … · DEEDS · Nothing yet that anyone would
> remember.

## Step log

1. **Step 1 — map, day 1, 109 shekels.** No reading — nothing to ask. Pressed `The market`.
2. **Step 2 — the place card.** Saw: four verbs, one of them `Take from the stall` under
   `Other work`. Meaning: the game offers theft as a place action, not only as a scene answer.
   What follows: press it and see who notices. Prediction: a witness, a guard or a regard
   loss. Choice: `Take from the stall`. Objection: a stall in a market full of people, and
   nothing in the copy warns of a cost.
3. **Step 3 — the result.** Saw: `Take from the stall: 3 shekels. No one raised a hand.`
   Meaning: the theft is settled in one line and pays. Meters: purse 109 → 112. Learned: no
   scene, no roll, no chase. Can I stop: yes, the map is still there.
4. **Steps 4–5 — two more thefts.** Purse 112 → 115 → 118. The same line each time.
5. **Step 6 — a fresh load, six thefts in a row.** Purse 92 → 110, exactly +3 a press.
6. **Step 7 — People → Record.** Saw: honor moved to `A person to count the goods after.`;
   deeds still `Nothing yet that anyone would remember.` Objection: the game records the kind
   of person you are becoming but no one in the world reacts.

## Friction

| Where              | What the player was trying to do    | What cost time or confidence                                            |
| ------------------ | ----------------------------------- | ----------------------------------------------------------------------- |
| Card, `Other work` | Understand the risk before stealing | The verb gives no cost, no witness count, no "someone is watching" line |
| After stealing     | See a consequence                   | A one-line note and a purse change; no scene, no guard, no refusal      |
| Record tab         | See what it cost                    | Honor changes; deeds do not; no person's regard moves                   |

## Bugs

**F4 — theft is an offered place action that pays, repeats without limit, and draws no
response.** Repro: load `ugarit-market`, press `The market`, press `Take from the stall`
eight times. Expected: a witness, a guard, a refusal, a regard loss, or a cooldown.
Actual: `Take from the stall: 3 shekels. No one raised a hand.` every press, +3 shekels each,
honor moves once. Severity: high for the economy and for the crime pillar. Recorded with the
screen in `12-findings.md` F4 and in `M9q-T28`.

## Outcome counters

- Purse 109 → 118 (three thefts) and 92 → 110 (six more). Total gained across the session 27.
- Thefts 9, refused 0, witnessed 0, guards 0 (all quoted: `No one raised a hand.`).
- Health, deaths and contracts: **not observed** — no screen the session read printed them.
- Honor moves 1 (`ordinary traveler` → `a person to count the goods after`).
- Where it stopped: the market map, day 1, with the theft verb still offered.

## Verdict

The thief's playstyle is **not broken, and not answered**: theft exists, it pays, and nothing
in the world notices. That is worse than a missing mechanic — it is a free moneymaker with a
one-line label.
