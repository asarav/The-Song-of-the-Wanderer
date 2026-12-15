# Session 09 — Ilse, linguist, 2026-12-14

- **Persona:** buys every translation, reads every fact; measures knowledge against rumour.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `palace-errand` checkpoint state
- **Start checkpoint:** `palace-errand` — Ugarit, day 2
- **Mechanism:** browser (headless Chrome over CDP). This session answered scenes only; it
  did not press a map mark. The pointer mechanism is named in `00-index.md`.
- **Session type:** agent session
- **Presses:** 18 (15 scene answers, 3 day-passes). **Scenes answered:** 15.

## Story of the session

The checkpoint opened on day 2. Hannu walked the mole with a lamp and told her the jars were
on the second shelf at a shekel a night. Then the gate queue: a petitioner with a sealed
tablet, and Yada, who will read the seal for two shekels. Ilse chose `Read the tablet
yourself.` — the screen had already told her she knew too little Ugaritic — and that answer
returned her to the same queue. She pressed it eleven times. The loop is the finding: the
game let her choose a refusal as if it were an attempt, and never sent her away or told her
why she was back.

## Quoted screens

Hannu on the mole:

> HANNU · The gate is shut, but the mole is not empty. A man with a lamp walks the mole — the
> long stone wall that shelters the boats — stopping at each hull. · Hannu lifts the lamp so
> it lights your face and not his. · "You are up late for a man with cargo to sell in the
> morning." · **Ask what he is looking for.** · **Say you could not sleep.** ·
> **Leave him to the stones.**

The gate queue, with its own warning under the answer:

> YADA · The petitioner has dust on his knees and a clay tablet wrapped in cloth. Yada has
> not opened the gate. "I can read it," he says, "or I can read the seal. I cannot read what
> is not there." · A seal is a name pressed into wet clay and left to harden. A tablet
> without one is a man talking to himself. · **Ask who holds the city.** · **Say you know the
> man's household.** · **Offer the gate fee yourself. Costs 2 shekels** ·
> **Read the tablet yourself.** _You know too little Ugaritic to read a petitioner's hand._ ·
> **Pay Yada two shekels to say it in Akkadian. Costs 2 shekels** ·
> **Step back and come back prepared.**

## Step log

1. **Step 1 — map, day 2.** No reading — nothing to ask. `Pass a day`.
2. **Step 2 — Hannu on the mole.** Saw: a lamp, a man who knows the harbor, a fee named.
   Meaning: he is telling me where my cargo is and what it costs. What follows: ask, excuse
   myself, or leave. Prediction: asking buys a fact. Choice: `Ask what he is looking for.`
   Objection: the caveat under the tablet answer is the only place the game admits a limit.
3. **Step 3.** `Thank him and go.` — the jars, the second shelf, a shekel a night.
4. **Step 4.** `Let the woman with the empty jar go ahead.`
5. **Step 5.** `Go on about the day.`
6. **Step 6 — Yada's gate queue.** Saw: a petitioner, a sealed tablet, a price for Akkadian,
   and my own ignorance printed under the answer.
7. **Steps 7–17.** `Read the tablet yourself.` eleven times. Each press returned the same
   queue with the same six answers.
8. **Steps 18.** `Ask what he is looking for.`

## Friction

| Where      | What the player was trying to do | What cost time or confidence                                                             |
| ---------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| Gate queue | Learn what the tablet says       | The honest answer (read it) is a dead end that repeats; the paid answer is the only exit |
| Gate queue | Notice the repeat                | No line says "you are back at the gate"; only the text is identical                      |
| Mole       | Track the 2 shekels owed         | The purse is not in the scene's text                                                     |

## Bugs

**F2 — an answer that cannot work returns the same scene with no change.** Reproduction:
load `palace-errand` (or any save at the gate queue), press `Read the tablet yourself.`
Expected: a refusal line, a time cost, or the scene moving on. Actual: the identical queue,
eleven times in one session. Recorded once in `12-findings.md` F2.

## Outcome counters

- Purse: no figure in the captured scene text; no coin spent (no fee paid).
- Days 2, unchanged. Scenes 15. Languages 1 (from the People panel in other sessions).
  Facts learned 1 (the warehouse shelf). Contracts 0. Deaths 0. Refusals 1 (the tablet).
- Where it stopped: the gate queue, day 2, eleven identical presses.

## Verdict

The linguist's playstyle shows the sharpest defect of the pass: knowledge gates are shown
honestly, but the unpriced attempt is an infinite loop instead of a closed door.
