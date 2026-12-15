# Session 01 — Mira, museum educator, 2026-12-14

- **Persona:** curious traveller; reads everything, opens every panel.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `slice-ugarit-001`
- **Start checkpoint:** `ugarit-arrival` — Ugarit, day 1, 117 shekels on screen
- **Mechanism:** browser (headless Chrome over CDP). This session drove the People tab only;
  it did not press a map mark. The pointer mechanism that opens marks is named in
  `00-index.md`.
- **Session type:** agent session (not human evidence)
- **Presses:** 7, all on `People`. **Scenes answered:** 0.

## Story of the session

The checkpoint opened on the map cockpit. Mira read the place list, then pressed `People`
to see who she had met. The panel showed one person, Hannu, last seen in Ugarit on day 1,
regard neutral. Then the session ended: the only controls left were the top tabs, and
pressing `People` again changed nothing. Seven presses, one screen read.

## Quoted screens

First screen, header and map:

> YEAR 1230 BCE · MONTH 4 · DAY 1 · Ugarit · **117 shekels** · WEATHER The air is clear and the
> new leaves move in it. · HEALTH 8/8 · FOOD 5 DAYS · WATER 5 DAYS

> Map of Ugarit · HERE · UGARIT · Year 1230 BCE · month 4 · day 1 · Ugarit · World Map ·
> Pass a day · Rest three days · 1 The market · 2 The harbor · 3 The palace gate ·
> 4 The temple · 5 The workshop quarter · 6 The archive · 7 The high city · you are here ·
> a place you know · a crossing · The tell above two harbors, its palace wall and temple on
> the crown. Choose a mark to read it.

People, after one press:

> PEOPLE · Faces you have met, what you speak, who has noticed you, and what is working on
> you. · People 1 · Languages 1 · Factions 0 · Record · Hannu · here now · Last seen:
> Ugarit, Year 1230 BCE · month 4 · day 1 · Regard: neutral

## Step log

1. **Step 1 — map, no reading — nothing to ask.** (the checkpoint's own screen)
2. **Step 2 — People, day 1.** Saw: one face, Hannu, neutral; Languages 1; Factions 0. Meaning: the panel counts what I have met, and I have met one man. Choice: press `People` again, `Map`, `Journal`, `Caravan`, or the place marks. Prediction: a mark opens the place card.
3. Steps 3–7 — `People` pressed five more times: the screen did not change and no mark could be pressed. Nothing more to ask.

## Friction

| Where         | What the player was trying to do | What cost time or confidence                                                     |
| ------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| People, day 1 | Leave the panel and open a place | No close or back control is rendered in the panel; the top tabs stay             |
| Map, day 1    | Open "1 The market"              | Not tried here: a mark needs a real pointer at its screen centre (`00-index.md`) |

## Bugs

None claimed. The place cards this session did not open are reachable with real pointer input;
the mechanism is named once in `00-index.md`.

## Outcome counters

- Purse 117 shekels on the first screen; no coin moved.
- Contracts, standing and health: **not observed** — the session never opened the Record tab.
- Days spent 0; scenes 0; places read 1; people met 0 (one already known).
- Where it stopped: the People panel, day 1, with nothing new to press.

## Verdict

Not enough evidence to judge the reader's playstyle. The panel is legible and the counts
are honest; the session could not get past it.
