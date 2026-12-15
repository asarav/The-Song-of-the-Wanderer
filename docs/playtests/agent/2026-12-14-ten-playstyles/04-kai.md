# Session 04 — Kai, newcomer, 2026-12-14

- **Persona:** student; skips prose, presses fast, wants to know what to do.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `ugarit-arrival` checkpoint state
- **Start checkpoint:** `ugarit-arrival` — the plan called for a cold start; the browser
  run used this checkpoint so the session could be compared with 01 on the same screen.
  The deviation is recorded here rather than hidden.
- **Mechanism:** browser (headless Chrome, `pnpm dev` at 127.0.0.1:5173)
- **Session type:** agent session
- **Presses:** 15 (12 scene answers, 3 day-passes). **Scenes answered:** 12.

## Story of the session

Kai never read a line. The cockpit offered `Pass a day`; one press produced a scene, and the
next twelve presses took the first answer on each screen without reading it. The game held
him in one thread — the dying man on the road, his family, his bag, his letter — and never
told him that he had left the market he came for. He answered the same question twice (the
bag) because the screen offered it twice.

## Quoted screens

> YEAR 1230 BCE · MONTH 4 · DAY 1 · Ugarit · **117 shekels** · HEALTH 8/8 · FOOD 5 DAYS ·
> WATER 5 DAYS

> He lies with his back against the stone and a rope-tied bag beside him. His hands are
> split across the palms, and one leg is wet to the knee. ·
> **Go to him.** · **Ask what he wants from the path.**

> **Ask who else is in the house.** · **Ask what is in the bag.**

## Step log

The step block is short because Kai read nothing: each step is what the screen offered, then
the first answer.

1. **Step 1 — map, no reading — nothing to ask.** `Pass a day`.
2. **Step 2.** `Go to him.` (first answer)
3. **Step 3.** `Ask who else is in the house.`
4. **Step 4.** `Take the bag and say you will carry it.`
5. **Step 5.** `Take the bag and promise to carry it.` — the same offer, twice.
6. **Step 6.** `Walk on into town.`
7. **Step 7.** `Read the letter.`
8. **Step 8.** `Put the letter back.`
9. **Step 9.** `Leave the gift sealed for his mother.`
10. **Step 10.** `Ask what the old woman is like.`
11. **Step 11.** `Walk on with the bag.`
12. **Step 12.** `Ask what he is looking for.`
13. **Step 13.** `Thank him and go.`
    Steps 14–15 are day-passes.

## Friction

| Where        | What the player was trying to do | What cost time or confidence                                                                                                         |
| ------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Map, day 1   | Find out what to do first        | The only obvious control is `Pass a day`; the place marks need a real pointer at their screen centre, which this session did not use |
| The road     | Understand the goal              | Twelve presses, no statement of what the scene is for                                                                                |
| Bag question | Answer once                      | Two near-identical answers, both accepted                                                                                            |

## Bugs

None claimed. The place cards this session did not open are reachable with real pointer input
(`00-index.md`).

## Outcome counters

- Purse 117 shekels on the first screen. Days 1. Scenes 12. Deaths 0. Refusals 0.
- Contracts, standing, health and the end purse: **not observed** — the session answered scenes
  only and never opened a ledger.
- Where it stopped: the dying-man thread, day 2, budget spent.

## Verdict

A fast presser is not punished by the interface — every screen had a first answer — but the
session never reached a place, a market or a contract.
