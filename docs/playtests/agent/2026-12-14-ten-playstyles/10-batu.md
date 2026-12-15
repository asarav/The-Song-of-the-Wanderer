# Session 10 — Batu, wanderer, 2026-12-14

- **Persona:** leaves the roads, probes the edges, wants the wilds.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `slice-carchemish-arrival` checkpoint state
- **Start checkpoint:** `carchemish-arrival` — card: "Resumed at Carchemish knowing the Emar
  and Hattusa roads; the gate and the landing are open." It opens on the Carchemish map,
  **month 5 · day 4, 40 shekels**. Card and save agree.
- **Mechanism:** browser — headless Chrome over CDP, **real pointer input**.
- **Session type:** agent session
- **Presses:** 2 (`Pass a day` twice), with the screen read after each.

## Story of the session

Carchemish opens as a map with a river gate, a landing and a market, at 40 shekels and full
health. Two day-passes moved the calendar from day 4 to day 6 and changed the weather from
brief showers to wildflowers and loud bees. No scene came. The wilds Batu came for are not on
this map as controls the session pressed: the edge places are marks behind the place cards, and
this session did not open them.

## Quoted screens

The first screen, quoted in full for the header:

> YEAR 1230 BCE · MONTH 5 · DAY 4 · Carchemish · 40 shekels · WEATHER Brief showers pass and
> the gutters run brown. · HEALTH 8/8 · FOOD 5 DAYS · WATER 5 DAYS · Map · Caravan · People ·
> Journal · Settings · SOUND ON

After two `Pass a day` presses:

> YEAR 1230 BCE · MONTH 5 · **DAY 6** · Carchemish · 40 shekels · WEATHER Wildflowers stand in
> the ditches and the bees are loud. · HEALTH 8/8 · FOOD 5 DAYS · WATER 5 DAYS

## Step log

1. **Step 1 — map, day 4, 40 shekels.** No reading — nothing to ask. Pressed `Pass a day`.
2. **Step 2 — day 5.** Saw: new weather. No reading — nothing to ask. Pressed `Pass a day`.
3. **Step 3 — day 6.** Saw: the same. No scene, no edge, no city beyond this one.

## Friction

| Where          | What the player was trying to do | What cost time or confidence                                                                            |
| -------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Carchemish map | Leave for the wilds              | The map shows places, not wilds; a wild would need a place card or a travel leg, and neither was opened |
| Map            | Spend the day meaningfully       | Day-pass advances the calendar and the weather, and gives no scene or report                            |

## Bugs

**None claimed.** An earlier pass recorded this checkpoint as static; it advances. That finding
is withdrawn in `12-findings.md` F3.

## Outcome counters

- Purse 40, unchanged. Days 4 → 6. Scenes 0. Health lost 0. Deaths 0. Epilogue powers 0.
  New cities 0.
- Where it stopped: the Carchemish map, day 6.

## Verdict

The checkpoint opens and plays. This session opened no place card and no travel leg, so the
wilder side of the map was tested in a later run.

## Follow-up

The Carchemish map carries no wild place, and the wild that exists was played at Cyprus in a
later run on the same build. The finding is F6; the full record is in `13-open-items.md` §3.
