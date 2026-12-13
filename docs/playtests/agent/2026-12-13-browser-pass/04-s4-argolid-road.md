# S4 — the Argolid road, old branch

**Session type: agent session (not human evidence).**
**Date:** 2026-12-13. **Start:** checkpoint `road-conflict` (resumed authored state,
`m9-act1-road` step 77), Pylos, month 6 day 10, 122 shekels, 5/8, food 1, water 0.
**Build:** HEAD `8e31260`, dirty tree. **Server:** `http://127.0.0.1:5180`.
**Persona:** helper. **Duration:** not measured. **Played:** the road to the Mycenae curtain, twice on this checkpoint and once more from the `kadesh-arrival` checkpoint.

## Story of the session

The checkpoint is described as resuming on the land road with "the first road scene open and
the bandit fight ahead". It resumed on the map at Pylos with nothing open, in a starved state
(five health, one day of food, no water, THIRSTY). The world map read well: every port I knew
with no road from here said "known but no open road from here", and only Knossos and Mycenae
offered a way. I opened the Argolid road, saw the caravan and the walk, pressed "Set out" on
the caravan and got "Take a place aboard before you travel."; I booked a place (seven shekels,
122 to 115), joined the caravan, and left on the long road. The departure bought bread the
pack did not get, so I started hungry and thirsty, five health to three. The gate guard took my
word for where the road ended; at the ford I crossed where the carter crossed (one health),
came out wet to the waist, and on day 18 gave a woman at the roadside the water's direction
rather than the bread. I stopped there; the pass, the bandits and Mycenae were not reached.

## What worked

- The world map's "known but no open road from here" reading is exactly the fix the 2026-12-09
  sweep asked for, and it holds at Pylos.
- Booking then joining works and is explained: "Book a place, then join it" is in the sheet,
  the fare is taken at booking, and "Join the caravan" appears in "Your place aboard".
- The ford is a good scene: a carter who says the crossing is possible twice while watching
  your face, reeds bent flat where the current runs hardest, one health for the crossing, and
  a carter who is still watching the reeds when you are across.
- The road's people are not errands. The woman with two children asks whether the road ahead
  has water and waits for the answer; the smaller child watches your load, not your face.

## The rest of the road

After the first sitting stopped at day 18, the same route was played to the end: the woman at
the roadside, the grain spilled from a broken sack, and the road up through the Argolid to the
Mycenae curtain. The last two choices on the road are answered in `01-s1-cold-start.md`'s
pattern (the standing answer, then the truthful road); the grain scene's first answer is "Stand
between the field men and the grain", and the driver's reply is "You did not have to stand
there… I know."

**No bandit conflict was drawn on this route in two runs.** The Argolid road arrived at Mycenae
with no fight, at day 18 in the first run and day 18 in the second. The ambush is the storylet
`evt.act1.road-ambush` (`src/content/packs/slice/events/road-ambush.json`), scoped to four
roads including this one, one-time and weighted; the scenario this checkpoint replays
(`m9-act1-road`) has no conflict step at all. The checkpoint's name and description promise a
fight the build does not guarantee. The fight itself was reached and played twice on the
Kadesh road; `06-s7-checkpoint-sweep.md` has both runs.

## What did not

**R11 — the checkpoint does not hold what it says.** The row reads "Road — the Argolid pass…
Resumed on the land road from Pylos to Mycenae; the first road scene is open and the bandit
fight lies ahead." On load there is no open scene and no road taken; the state is the Pylos map
on day 10 of month 6. The row's own metadata (no `scene:` suffix) agrees with the state, so the
description is the stale part. Two more checkpoints have the same fault; the list is in
`05-issues.md` R11.

**R1 again, on a land route.** The caravan row's "Set out" refuses with the sea-side message
"Take a place aboard before you travel." The working action is "Book a place" on the same
route's service row. The reducer rejects a mode travel whenever the route offers services; the
button stays enabled.

**R9 again.** The departure said bread was bought; FOOD was 0 and the header said HUNGRY and
THIRSTY. The leg spent food and water that were not there, and health fell from 5 to 3 before
the first road scene.

**Still not judged:** the fight on this road (it did not draw), the Argolid pass at 0 health,
and whether a starved traveller can finish the leg. The road itself ran to Mycenae in 2/8
health and 0 food, with no death and no stuck state.

## One-line recommendation

Refresh the two checkpoint descriptions against the saves they now produce (`road-conflict` and
`cyprus-arrival` were both repaired once before for the same reason), and decide whether a mode
row on a serviced route should be hidden or should book.
