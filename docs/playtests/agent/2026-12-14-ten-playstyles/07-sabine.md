# Session 07 — Sabine, danger-seeker, 2026-12-14

- **Persona:** wants a fight at sea or on a road; measures a session by risk taken.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `slice-road-conflict` checkpoint state
- **Start checkpoint:** `road-conflict` — card: "Resumed on the Pylos map, day 10 of month 6,
  with the road to Mycenae drawn and no scene open. The bandit ambush is a weighted road beat,
  so it may or may not come." It opens on the Pylos map, **month 6 · day 10, 118 shekels**.
  Card and save agree.
- **Mechanism:** browser — headless Chrome over CDP, **real pointer input**.
- **Session type:** agent session
- **Presses:** 2 (`Pass a day`, `Rest three days`), with the screen read after each.

## Story of the session

The checkpoint opens on the Pylos map with the road to Mycenae drawn and no scene. Sabine is
thirsty: water 0 days, food 1 day, health 5/8. One `Pass a day` moved the calendar to day 11
and changed nothing else. `Rest three days` did nothing at all — the calendar stayed on day 11,
so rest is refused while the skins are empty. No fight came, and none could: the ambush is a
weighted road beat on the road to Mycenae, and this session never travelled.

## Quoted screens

The first screen, quoted in full for the header:

> YEAR 1230 BCE · MONTH 6 · DAY 10 · Pylos · 118 shekels · WEATHER The meltemi comes down the
> channel every afternoon and the boats wait it out. · HEALTH 5/8 · FOOD 1 DAY · WATER 0 DAYS ·
> **THIRSTY** · Map · Caravan · People · Journal · Settings · SOUND ON

After `Pass a day`:

> YEAR 1230 BCE · MONTH 6 · **DAY 11** · Pylos · 118 shekels · … HEALTH 5/8 · FOOD 1 DAY ·
> WATER 0 DAYS · THIRSTY

After `Rest three days`:

> YEAR 1230 BCE · MONTH 6 · **DAY 11** · Pylos · 118 shekels · … (unchanged)

## Step log

1. **Step 1 — map, day 10, 118 shekels.** No reading — nothing to ask. Pressed `Pass a day`.
2. **Step 2 — day 11.** Saw: same place, same weather, still thirsty. No reading — nothing to
   ask. Pressed `Rest three days`.
3. **Step 3 — refused.** Saw: day still 11; no scene, no message about the rest. Objection: a
   control that does nothing gives no reason.

## Friction

| Where     | What the player was trying to do | What cost time or confidence                                                                                                            |
| --------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Pylos map | Recover strength                 | `Rest three days` changed nothing and said nothing; the likely cause is 0 water, which the header shows but the control does not        |
| Pylos map | Find a fight                     | No road control on the map; the road to Mycenae is drawn but the crossing is booked at the bay landing, which this session did not open |

## Bugs

**None claimed.** An earlier pass recorded this checkpoint as offering no scene and no way
out; the day-pass works and the map is the authored opening screen. The finding is withdrawn in
`12-findings.md` F3. Whether `Rest three days` should refuse silently is a design question, not
a proof of a fault.

## Outcome counters

- Purse 118, unchanged. Days 10 → 11. Scenes 0. Health lost 0. Deaths 0. Refusals 0 spoken.
- Where it stopped: the Pylos map, day 11, thirsty. The road was taken in a later run (§2).

## Verdict

The checkpoint opens and plays. This session stayed in port, so the road itself was taken in a
later run.

## Follow-up

The road was taken in a later run on the same build: it runs from day 10 to day 15, both tolls
charge their prices, and no ambush drew. The earlier report of a block at `dlg.road.water` →
`spring-filled` is withdrawn as a harness fault (F5). Full record: `13-open-items.md` §2.

What the close-out added — the wild gather at `127.0.0.1:5173` and the 49/53 gate — is not this
session's: it is `13-open-items.md` §3 and §5.
