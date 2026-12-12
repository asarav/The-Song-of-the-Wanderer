# Playtest report — S20–S24, the branch families this tree now reaches, 2026-12-10

- **Persona:** none chosen; every session here is a checkpoint resume, so each says **resumed
  authored state**. No discovery impressions are claimed.
- **Seeds:** none drawn. Each checkpoint carries its own seed from
  `tools/playtest/checkpoints.json`; no new seed string exists in this sitting.
- **Build:** working tree at `f84fa2a` with three checkpoint entries added as data (39 total).
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, Chromium 1280×800 in
  the preview panel.
- **Session type:** agent session (not human evidence).

## Why this sitting exists

The first sweep recorded honors, the decline control and three of four conflicts as unplayable
because no content or control reached them. That changed: `honorDeed` and `honorGate` now have a
caller in `dlg.kadesh.ahat-milku`, `People → Record` offers "Set it down" for an open contract, and
`evt.act1.road-ambush`, `evt.act1.wild-lion` and `evt.act1.halys-crossing` now sit in the land
decks. This sitting asked one question: **does each of those families reach a player and pay off?**

## S20 — the wall debt at Kadesh (resumed, `honor-debt`)

Checkpoint `honor-debt` is `m9-act1-honor-debt` replayed two steps: Ahat-milku's `close` node with
the tally refused. Day 1 of month 4, **20 shekels**, health **8/8**, food and water 5.

| Step                                      | Observed                                                                                                                                                               |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `close` node                              | Five answers. "Ask the watch to open the postern on your name" is present but **unavailable**: "The watch has not heard your name often enough."                       |
| "Stand three nights on the wall instead." | Outcome card: "Three nights on the wall. On the fourth morning the watch opens the postern without being asked." **Day 1 → day 4**, purse **20 → 20**, health **8/8**. |
| Talk to her again                         | The `postern` node opens: "Ahat-milku has already heard. 'The postern opened,' she says…"                                                                              |
| Journal                                   | **Threads 0 · Entries 0 · Conversation 1** — the gate leaves no ledger row.                                                                                            |
| People → Record                           | People 1, Languages 2, Factions 0; **DEEDS: "Nothing yet that anyone would remember."**                                                                                |

The save at the end reads `honor.gate.gate-watch` = `debt`. The gate, the three days and the
read-back node all work.

## S21 — the deed and the paid postern (resumed, `honor-gate`)

Checkpoint `honor-gate` is five steps: the porter's load already carried, her `close` node open.
Day 1, **20 shekels**, health 8/8, weather "Wildflowers stand in the ditches".

| Step                               | Observed                                                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Save read before the gate          | `honor` **54**, flag `honor.deed.honor.help.stranger` set                                                              |
| People → Record → DEEDS            | **still "Nothing yet that anyone would remember."**                                                                    |
| "Take the porter's load" again     | The answer is offered again, with the same outcome text. `honor` stays **54** — the effect is one-shot, so no farming. |
| "Pay six shekels for the postern." | **20 → 14 shekels**, honor **54**, flag `honor.gate.gate-watch` = `restitution`, **same day** (day 1).                 |

So both escapes work and cost differently (3 days against 6 shekels), and the free way is behind
honor 70 with an honest refusal line. What is missing is any readout: `grep -rn honor src/ui src/store`
finds no score and no list, and `honorDeed` raises `player.honor` and the flag but pushes no
`player.deeds` record (`src/engine/dsl/effects.ts:344–373`); the Record's Deeds list reads
`state.player.deeds` (`src/engine/views/self.ts:324`). The player is told what the gate cost and
never told what the deed earned.

## S22 — the Argolid road: two conflicts and a zero-health walk (resumed, `road-conflict`)

Checkpoint `road-conflict` is `m9-act1-road` replayed 77 steps: the Argolid caravan booked, the
crossing unresolved. **Day 159** (month 6 day 10), **132 shekels**, health **3/8**, food 0, water 0,
HUNGRY and THIRSTY.

| Step                      | Observed                                                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Water scene               | "The spring is there, but the cattle have been in it." → "Wait your turn and fill carefully." Food 0 → 3, water 0 → 3. |
| **THE ROAD WATCH**        | "Two armed men share bread where the road narrows." morale 4, condition 4.                                             |
| Persuade                  | Fails: health **3 → 2**, the fight opens at distance 1.                                                                |
| Strike → Strike → Trip it | Health **2 → 1 → 1 → 0/8**; morale 4 → 1; condition 4 → 3; distance 0.                                                 |
| Flee                      | "The road opens again." The traveler stands at **0/8** and can step back.                                              |
| Day 15                    | **A LION AT DUSK**, morale 5, condition 5 — a second conflict at 0 health.                                             |
| Fight → Drive it back     | Distance 2 → 1; morale 5 → 4; condition 5 → 4; health stays **0/8**.                                                   |
| Flee → Step back          | Day 16; the road keeps drawing scenes ("You are no better and no worse").                                              |

Both conflicts that the first sweep recorded as dead now draw on this deck, and each has a
non-violent way out (silver, flee). The zero-health state is the surprise: on `wanderer`
`runOver` is false, so nothing stops the traveler — no card, no refusal, no note beyond "HEALTH
0/8". Recorded as C35.

## S23 — setting a contract down (resumed, `open-contract-grain`)

Day 1, **100 shekels**, palace grain open (18 shekels, due day 13, penalty clause unreadable).

| Step                        | Observed                                                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| People → Record → CONTRACTS | "Two measures for the palace · Amnit · delivery · open · … due month 4 day 13" with a **Set it down** button                     |
| "Set it down"               | Status **abandoned**, "closed month 4 day 1", purse **100 → 96**, no confirmation step, no on-screen word about the four shekels |
| Journal                     | Threads **1**, Entries **1**, DONE 1: "Two measures for the palace / **FAILED** / 2 × Grain to Ugarit for Hannu"                 |

The decline family is real now (C26 closed). Two frictions remain: the control says "Set it down",
which is not the word for declining a contract, and one click spends four shekels with no
warning — the penalty clause is described as unreadable, so the player cannot know the price first.
Recorded as C38.

## S24 — the river crossing, and why the run-over card was not played

### The north road (resumed, `kadesh-arrival`)

Kadesh, day 1, 80 shekels. Roads listed Hattusa twice (own pace 18 days / 5 shekels; "The king's
caravan" 13 days / 12 shekels). Booked the caravan, then **"Join the caravan"** — the land label C29
asked for — health **8 → 5**, purse **80 → 68**, day 1 → 4.

| Beat                     | Observed                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| On boarding              | **A LION AT DUSK** at once; flee.                                                               |
| Road scenes              | dry well (share water), grain spill (stand between), a lost boy (walk him to the cart)          |
| **THE ROAD WATCH** again | "Offer silver" → **68 → 63 shekels**, "The road opens again" — the pay-off path, no health lost |
| Arrival                  | **Hattusa, day 14**, 63 shekels, health 5/8, water 0, THIRSTY                                   |

No river crossing appeared on this road, and the reason is in the content: `halys-crossing.json`
scopes the event to `route.byblos-kadesh` only. The Halys is a Hittite river north of Hattusa, so
the file name, the conflict id and the road disagree. Recorded as C37.

### The Orontes road (resumed, `byblos-road-present`)

Byblos, month 5 day 1, 60 shekels. Booked the 8-shekel, 7-day passage, joined the caravan: day 3,
52 shekels, health 6/8. Then **THE RIVER IN SPATE** drew — `conflict.crossing.halys`.

| Choice             | Observed                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| "Cross the ford"   | Health **6 → 5**, distance 2, morale 5, condition 5 — nothing else changes. Again: health **5 → 4**, same numbers. |
| "Go around (days)" | **2 days pass**, purse **52 → 49 → 46**, "The road opens again".                                                   |

So the third conflict is reachable and has two endings, but "Cross the ford" is a repeatable health
cost with no progress counter and no end: a player can click it down to 0 and, on `wanderer`, keep
clicking. Recorded as C36.

### The run-over card

`m9-perilous-end` starts a perilous run at 0 health, so a checkpoint entry for it was added and
then removed: the store deliberately refuses to resume a dead run — "A save of a dead perilous run
is a record of an ending, not a run to continue" (`src/store/gameStore.ts:247`) — and the title says
"No saved journey to continue on this device yet." The card itself exists (`src/ui/RunOverScreen.tsx`),
has captures at 1280 and 768, and a DOM test; it is reachable only by dying in play. This sitting did
not get there, so the run-over screen is **unplayed**, and C30 stays closed on code and capture
evidence only.

## What changed in the report because of this sitting

- **C22:** the honor half is now content **and** played (S20, S21). The residue is the invisible
  deed and the missing honor readout (C34), not a missing caller.
- **C26:** closed — "Set it down" abandons an open contract with its authored penalty and a
  FAILED row in the Journal (S23).
- **C29:** closed — land bookings say "Join the caravan" (`src/ui/RoadsScreen.tsx:45`), seen on
  Kadesh and Byblos.
- **C32:** closed — all three formerly dead conflicts draw (road watch and lion on the Argolid road
  and the north road; river crossing on the Orontes road).
- **New:** C34 (honor deed invisible), C35 (zero health on wanderer), C36 ("Cross the ford" sink),
  C37 (Halys scoped to the wrong road), C38 ("Set it down" wording and silent penalty).
