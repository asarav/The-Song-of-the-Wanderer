---
status: draft
---

# Road danger

**Status:** draft · 2026-12-13 · implementation `src/engine/world/danger.ts`

How dangerous a road is, and what sort of trouble it holds, is derived from the road, the
region, the ground and the era. Nothing is stored: a save carries the seed and the day, and
the same crossing reads the same way after a reload.

## 1. What the model reads

| Input                   | Where it comes from                                                 | What it moves                                                 |
| ----------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------- |
| The road's risk         | `risk` on the route (`low`, `moderate`, `high`)                     | hostility, and how much authority the road is assumed to have |
| The region's order      | `danger.law` on the region, 0–1                                     | patrols, enforcers, tolls                                     |
| The region's country    | `danger.wild` on the region, 0–1                                    | animals                                                       |
| The ground              | route kind and segment kinds (`pass`, `canyon`, `desert`, `steppe`) | wild, a little hostility                                      |
| The port it leaves from | `war`, `unrest`, `famine` pressures on the origin                   | hostility, and law down                                       |
| Word on the road        | `routeStates[route] === 'risky'`                                    | hostility                                                     |
| The era                 | the collapse record, else the region's phase, else the gap after it | hostility up, law down                                        |

The era is the part that changes between acts:

| Era        | When                                            | Hostility | Law   |
| ---------- | ----------------------------------------------- | --------- | ----- |
| `palaces`  | a phase covers the day (1230–1185 in the slice) | —         | +0.12 |
| `strained` | after the last phase, before the collapse       | +0.12     | −0.20 |
| `collapse` | `narrative.collapse` is set                     | +0.34     | −0.50 |

A band follows the hostility: below 0.30 **quiet**, below 0.55 **watched**, above it
**lawless**. A lawless road carries one more beat per leg than its length alone would give, so
travellers are stopped more often, not merely stopped harder. That extra beat is drawn from the
violence and wildlife entries only: a road with no law has no gate to stop a traveller and no
patrol to ask their name, so what stops them is men or the country. If the deck holds neither,
the beat falls back to the whole deck.

## 2. What sort of trouble

Each entry in a route's encounter deck may name its `kind`; where it does not, the event's own
archetype decides. Three kinds are reweighted by the road:

| Kind                   | Weight                | Reads as                                         |
| ---------------------- | --------------------- | ------------------------------------------------ |
| `violence` (ambush)    | 0.1 + 2.6 × hostility | men with a reason and no one to answer to        |
| `wildlife` (beast)     | 0.2 + 3 × wild        | lion, boar, wolf, bear — the country, not a plot |
| `authority` (patrol)   | 0.2 + 3 × law         | a road that is somebody's asset                  |
| `authority` (enforcer) | 0.25 + 2 × law        | a debt or a temple with men to collect it        |
| `authority` (toll)     | 0.2 + 2.5 × law       | a gate that takes a fee                          |

Everything else — water, cargo, weather, wreckage, people, quiet — keeps its authored weight.
A dry well is not a bandit and must not be priced as one.

**Ambient violence.** Until this pass the road's only unconditional violence was the act-one
ambush, which fires once per run, so a lawless road had no way to be more violent than a
patrolled one. Two ambient ambush scenes now carry it: `evt.road.ambush.watched-road` (men who
say the road is watched, and watching is paid for) and `evt.road.ambush.held-ford` (men
standing in the water). Both are thread-free, drawn by weight like a toll, and sit in the decks
of the four inland roads. The three thread-gated ambushes stay scripted: an open contract or
promise still authors one, and `road:audit` still refuses a scripted scene without a thread.

## 3. The numbers, and why

| Region                                   | Law  | Wild | Basis                                                                                               |
| ---------------------------------------- | ---- | ---- | --------------------------------------------------------------------------------------------------- |
| Anatolia (Hattusa)                       | 0.75 | 0.70 | Hittite garrisons and road obligations on the plateau; bear, wolf and lion in the hills             |
| Levant (Ugarit, Byblos, Emar, Kadesh)    | 0.70 | 0.50 | royal patrols and tolls on the sea and river roads; lion and boar in the Orontes and Jordan valleys |
| Cyprus                                   | 0.60 | 0.30 | harbor-town authority over a short coastal ring; no large predator on the island                    |
| Aegean (Knossos, Pylos, Mycenae, Rhodes) | 0.55 | 0.50 | chariot roads near the centers, wolf and boar beyond them                                           |

Confidence: **plausible**. The garrisons, tolls and patrols are documented in the Hittite and
Ugaritic archives; the animal ranges are read from Bronze Age iconography and later royal hunt
records, not from a faunal survey of 1200 BC. The numbers are authored for play and are not a
claim about any single road.

## 4. What a player feels

- In the palace century the inland road is **watched**: a toll clerk, a dry well, a family
  walking the other way, and an ambush now and then. The danger is local and answerable.
- After the collapse the same road is **lawless**: more stops per leg, more ambush, fewer
  gates, and the lion is no longer the strangest thing on it.
- A quiet road stays quiet: the low-risk Byblos road never leaves the quiet or watched band,
  even after the collapse, and it never meets an ambush at all — only the gate.
- The sea carries no wildlife at all; its trouble is weather, and after the collapse, raiders.

## 5. What is checked

- `src/engine/world/danger.test.ts` — the arithmetic: the collapse raises hostility and lowers
  law, the sea has no wildlife, broken ground is wilder, and each kind is priced by the right
  reading.
- `src/content/road-danger.test.ts` — the shipped content: every region declares order and
  wildness, every route reads in both eras with the collapse worse, and the inland road's deck
  shifts toward violence and away from authority after the collapse, with more beats on the
  same twelve days.
- `src/content/road-danger.journey.test.ts` — a real crossing, driven by `travel` and
  `advanceTime` through `reduce`, with every scene answered: the three era checkpoints on the
  inland road, the Aegean pass as a second region and ground, and the policed Byblos road. It
  records the table below and fails if any of those claims stops being true.

## 6. A recorded run

The numbers below come from `vitest run src/content/road-danger.journey.test.ts`, which walks
`mode.own-pace` from the route's origin to its end and reads the scenes that actually fired.
Twenty-four crossings per era on the inland road, sixteen on the Aegean, twelve on the policed
road. Shares are of hostile beats, not of all beats.

| Era      | Road                  | Band    | Beats | Hostile | Violence | Authority | Wildlife |
| -------- | --------------------- | ------- | ----- | ------- | -------- | --------- | -------- |
| palaces  | `route.ugarit-emar`   | watched | 8.88  | 3.83    | 61%      | 25%       | 14%      |
| strained | `route.ugarit-emar`   | watched | 8.50  | 3.79    | 65%      | 19%       | 16%      |
| collapse | `route.ugarit-emar`   | lawless | 10.33 | 4.46    | 66%      | 12%       | 21%      |
| palaces  | `route.pylos-mycenae` | watched | 6.00  | 2.44    | 85%      | 0%        | 15%      |
| collapse | `route.pylos-mycenae` | lawless | 7.75  | 3.94    | 75%      | 0%        | 25%      |
| palaces  | `route.ugarit-byblos` | quiet   | 5.00  | 1.00    | 0%       | 100%      | 0%       |
| collapse | `route.ugarit-byblos` | watched | 5.00  | 1.00    | 0%       | 100%      | 0%       |

The inland road after the collapse carries 16% more hostile beats on a crossing, a larger
violence share and less than half the authority share of the palace century. The Aegean pass
has its own shape: no gate at all, and a quarter of its hostile beats are animals after the
collapse. The policed road never leaves quiet or watched, and never draws an ambush.

The strained checkpoint is the palace century with the patrols thinner: the same band, the same
hostile count, more violence and less authority in the mix.
