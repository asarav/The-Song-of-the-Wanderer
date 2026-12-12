---
status: draft
---

# Local plans

Each destination carries a `localPlan` in its content file: the line of its wall, the
citadel inside it, the streets from its centre, the mole at its water. The quarter sketch
draws that plan; the seeded ground (fields, sheds, trees) is the only generated part, and
it stays outside the wall. Coordinates are the same 0–100 quarter space as a place's
`mapPosition`, so a plan and its buildings sit where both were authored.

**Status: `plausible`.** These are reconstructions of each site's known shape — the hill,
the river bend, the two harbours, the palace court — not surveys. Where a site's plan is
disputed or excavated only in part, the plan takes the version the travel fiction needs and
says so below. No plan adds a place the destination does not already have.

## The ten plans

| Town    | Identifying features placed in plan                                                                                                               | Basis                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Ugarit  | The tell, the palace quarter and temple on its crown, **two** harbours with their moles, streets down to the water                                | The tell with the royal palace and the temple of Baal on the acropolis, and the harbour installations north and south of it |
| Hattusa | The lower city inside its great wall, the **upper city on the ridge** inside its own wall, the Great Temple in the lower city, the tablet archive | The Büyükkale acropolis above the lower town, the temple in the lower city, the archive on the acropolis                    |
| Knossos | The palace as a worked hill, its **central court** at the middle, the town around it                                                              | The palace's central court with the west and east wings, the town spreading north and west                                  |
| Emar    | The town inside a wall on the **river bend**, its quay below, the temple and elders' court on the terrace                                         | Emar on the bend of the Euphrates, with its terrace and its river landing                                                   |
| Cyprus  | A harbour town on its bay, the mole, the inn by the north gate, the smithy uphill                                                                 | The coastal port with one enclosed basin and the town rising behind it                                                      |
| Kadesh  | The **tell** above the Orontes ford, the citadel on the tell, the ford below the walls                                                            | Kadesh on the tell above the Orontes crossing                                                                               |
| Mycenae | The walled citadel with the **Lion Gate** and the ramp, the lower town below                                                                      | The acropolis wall, the gate and the ramp turning up to it                                                                  |
| Pylos   | The palace on its hill above the **bay**, the harbour below the town                                                                              | The palace of Nestor on the ridge above the bay of Navarino                                                                 |
| Rhodes  | The harbour town on its headland, the **mole**, the shrine above the anchorage                                                                    | The port on the headland with its enclosed harbour                                                                          |
| Byblos  | The tell above its harbour, the **temple court** at its top, the mole                                                                             | The tell with the temple of the Lady of Byblos, the harbour below it                                                        |

## What the drawing does with a plan

- The wall is the plan's polygon, drawn as a rampart: a wide bank with a dark face and a
  hatched core (ADR-0095).
- The town's gates stand where the plan's streets leave the wall and where the mole meets
  the shore, at most four of them. No towers are spaced along the circuit for decoration.
- A citadel polygon is drawn inside the wall as the town's second line and its walled shelf.
- A street is drawn from the centre to the wall it crosses and stops there; the place
  marks keep their own short approach roads.
- A mole is drawn at the water as a double line (the structure and its light edge).
- The town's one-line note stands in the map caption instead of the generic line.

## The drawn vocabulary

The period decides the shapes, and ADR-0095 fixes them:

| Place kind | Drawn as                                                                 |
| ---------- | ------------------------------------------------------------------------ |
| market     | a walled yard with two awning bars over the stalls                       |
| harbour    | a stone mole with a quay along the shore                                 |
| palace     | a block around an open court, with one flat-roofed gate tower            |
| temple     | a broad room with a porch of two pillars and a step, under one flat roof |
| archive    | a flat storeroom block with a court and two rows of shelves              |
| workshop   | a low shed beside a domed clay kiln with a stoke hole                    |
| quarter    | a run of flat-roofed houses with parapets, one of them with a court      |
| high city  | two flat walled platforms on the tell, with one low gate tower           |

Outside the wall the ground is strips: long field plots turned along the slope, low olive
and thorn crowns, and small flat outbuildings with a court line. The sea is a flat two-tone
wash with fine ripples and an ink shoreline, never whitecaps.

A destination without a `localPlan` still draws the older shared shape; all ten current
destinations have a plan, and `tools/map-accuracy.ts` fails if one is missing or if a
building is drawn outside its own wall.

## The coastal pair

Ugarit and Byblos are joined by two drawn ways, the shore road (`route.ugarit-byblos`,
22 leagues) and the coast by water (`route.ugarit-byblos-sea`, 20 leagues). The road is
walked at the caravan's pace and the lane is sailed at the coastal pace, so one land mark
beside Byblos is quoted both ways: **5 days on foot, 3 days by boat**. The boat is faster
because the sea lane is shorter and its pace is higher; the walk is slower because it
follows the shore road. Both towns keep their own plans: Ugarit's tell with two moles,
Byblos's tell with its temple court and harbour below.

Where only one kind of way exists, the other mode is refused with a reason: a boat cannot
reach an inland town, and a walker cannot cross open water. The authored way decides the
medium; the ground between the towns gives the reason when no way of that kind is drawn.

## Sourcing note

The outlines are drawn at a scale where one sketch unit is a few dozen metres. They are
deliberately coarse: a plan says where the wall runs and what stands inside it, and no
claim is made about a street's width or a house's size.
