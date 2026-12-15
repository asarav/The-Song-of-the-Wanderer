# Session 05 — Nadia, 25 minutes a night, 2026-12-14

- **Persona:** time-poor; books a leg, quits, resumes next evening.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `crossing-journey` checkpoint state
- **Start checkpoint:** `crossing-journey` — card says "Open-water passage paid; a journey
  scene is waiting on the boat", day 90, `journey: null`. It opens on the Ugarit map, **day 1**, and the harbour card shows
  98 shekels and the paid place: _"Place held: The master's packet ·
  Ugarit → The Cypriot harbor · sails today · fare paid 14 shekels."_ So the card's claim about
  the passage is true and its day is wrong. See `12-findings.md` F1.
- **Mechanism:** browser — headless Chrome over CDP with **real pointer input** at the mark's
  screen centre.
- **Session type:** agent session
- **Presses:** 13 — the harbour mark, `See the roads you know`, the road, `Board the boat`, and
  nine scene answers — plus one reload of `/?resume=1`.

## Story of the session

The harbour card already held a place, so Nadia did not have to book: she opened the roads,
chose the Cyprus crossing, read three sailings with three fares, and boarded the one she had
paid for. Boarding took three health and set the header to _The Cyprus crossing_. Six scene
answers carried her out of the mole and into open water; the man-overboard scene then came
four times with the same two answers, charging nothing, and the rowing scene twice with
`Costs 1 health` and no health lost. She broke both loops by taking the other answer, slept,
and came ashore at the Cypriot harbor on day 4 with 97 shekels, health 5/8, and Shipti
waiting. A reload of `/?resume=1` came back to the same place, day, purse and scene.

## Quoted screens

Harbour card, on opening:

> What you can do · **See the roads you know** · Place held: The master's packet · Ugarit →
> The Cypriot harbor · sails today · fare paid 14 shekels. · Work a day on the quay · Who is
> here · Hannu · harbor official · palace servant · Speak · Tiro · shipmaster · Speak

Roads, then the crossing:

> ROADS YOU KNOW · Choose a road from Ugarit. It opens that crossing's ways to go. ·
> **The Cypriot harbor** · The Cyprus crossing · 3–7 days · fares 1 shekel–14 shekels

> THE CYPRUS CROSSING · THE CYPRIOT HARBOR · **OPEN** · By sea · moderate risk · 3 days
> fastest · fares from 8 shekels · plus 1 shekel toll at the gate, paid when you board ·
> Your place aboard · The master's packet · Ugarit → The Cypriot harbor. · Departs Year 1230
> BCE · month 4 · day 1 · fare paid 14 shekels · plus 1 shekel at the mole ·
> **Board the boat** · **Give up your place**
>
> WAYS TO GO · The merchant house's sailing · DEPARTS today · DAYS 5 · FARE 8 shekels ·
> **Book a place** · The master's packet · DEPARTS today · DAYS 3 · FARE 14 shekels ·
> **Booked** · The house's priority berth · DEPARTS tomorrow · DAYS 5 · FARE 6 shekels ·
> **Book a place**

Boarded:

> YEAR 1230 BCE · MONTH 4 · DAY 1 · **The Cyprus crossing** · 97 shekels · HEALTH 5/8 ·
> FOOD 5 DAYS · WATER 5 DAYS · A scene is waiting. Answer to use the other screens.

The two repeating scenes:

> A boy goes over the side between the hulls. He comes up once, close, and the wash takes him
> under again. The crew are shouting at the sail and at each other, and nobody has hold of a
> rope. · **Take the steering oar and bring her round. Costs 1 health** · **Shout the alarm and
> keep the cargo lashed.**

> The wind holds against the boat all day. … There is a place on the bench beside them. ·
> **Take an oar.** · Costs 1 health · **Watch how the master holds the oar.**

Landfall:

> YEAR 1230 BCE · MONTH 4 · DAY 4 · **The Cypriot harbor** · 97 shekels · HEALTH 5/8 ·
> WEATHER The carob trees are in leaf and the coast road smells of thyme. · Shipti is waiting
> for an answer. · SHIPTI · The inn is two rooms and a courtyard, and the woman in the doorway
> has already decided you have come to buy and is prepared to be wrong about it. ·
> **Continue** · Road learned — The cedar coast is open. It is on the Roads sheet.

Resumed at `/?resume=1`:

> YEAR 1230 BCE · MONTH 4 · DAY 4 · The Cypriot harbor · 97 shekels · HEALTH 5/8 · Shipti is
> waiting for an answer. · SHIPTI · The island comes up gray and long, and by afternoon the
> smell reaches you before the harbor does …

## Step log

1. **Step 1 — map, day 1.** No reading — nothing to ask. Pressed `The harbor`.
2. **Step 2 — harbour card.** Saw: a paid place, Hannu and Tiro, two actions. Meaning: I am
   booked and only need to board. Meters: card header 98 shekels. Choice: `See the roads you know`.
3. **Step 3 — roads.** Saw: one road, 3–7 days, fares 1–14. Meaning: my fare is the top of the
   range, and the 3-day boat is the one held. Choice: `The Cypriot harbor`.
4. **Step 4 — the crossing.** Saw: three ways, fares 8 / 14 / 6, days 5 / 3 / 5, health costs
   2 / 3 / 2, "Place held elsewhere" on the two I cannot book. Prediction: boarding spends 3
   health. Objection: the held fare (14) is the most expensive of the three and not the
   fastest by much. Choice: `Board the boat`.
5. **Step 5 — aboard.** Saw: header `The Cyprus crossing`, 97 shekels, health 5/8, and "A
   scene is waiting." Learned: the fare and the health cost are spent on boarding.
6. **Step 6 — the boy and the bench.** Choice: `Ask the boy what he does on the boat.`
7. **Step 7 — the mole.** Choice: `Hold the rope and watch the coast.`
8. **Step 8 — the light.** Choice: `Wake the master.`
9. **Step 9 — the place by the oar.** Choice: `Take the place and keep it.` — the game gives
   you the steersman's place in exchange for telling about the light.
10. **Step 10 — the man overboard.** Saw: two answers, one priced `Costs 1 health`. Choice:
    `Take the steering oar and bring her round. Costs 1 health`. Result: the same scene again.
11. **Steps 11–13 — the same scene, three more times.** Same text, same two answers, health
    still 5/8. Objection: an answer priced in health that repeats without charging.
12. **Step 14 — the other answer.** Choice: `Shout the alarm and keep the cargo lashed.`
    Result: the scene moves on — `The boy who went over sits wrapped in a sail`.
13. **Step 15 — the watch.** Choice: `Keep the watch you were given.`
14. **Steps 16–17 — the oars.** Saw: `Take an oar. · Costs 1 health · Watch how the master
holds the oar.` Pressed the priced answer twice; health stayed 5/8 and the scene returned.
15. **Step 18 — the other answer.** Choice: `Watch how the master holds the oar.` Then
    `Sleep before your turn.` — landfall.
16. **Step 19 — the Cypriot harbor, day 4, 97 shekels, health 5/8.** Saw: Shipti waiting, a
    road learned. No reading — nothing to ask.
17. **Step 20 — resume.** Opened `/?resume=1`. Saw: the same place, day, purse and scene.

## Friction

| Where               | What the player was trying to do | What cost time or confidence                                                                                                              |
| ------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Crossing, overboard | Take the brave answer            | It returns the same scene, and the price in the label is not charged                                                                      |
| Crossing, oars      | Row                              | The same: `Costs 1 health`, no health lost, same scene again                                                                              |
| Landfall            | Continue the story               | Shipti's scene is open but the header still says answer it before the other screens — correct, but it hides the map after a long crossing |
| Resume              | Pick up the evening              | The resumed scene opens on a different line of the same scene (`The island comes up gray`), not on the line the player left               |

## Bugs

- **F2 — the two priced answers loop.** `Take the steering oar and bring her round. Costs 1
health` returns the identical scene; so does `Take an oar. Costs 1 health`. Neither charged
  health in this session. See `12-findings.md` F2 and `M9q-T27`.
- **F1 — `crossing-journey`'s card says day 90 and no journey; the save is day 1 with a paid
  place.** The place itself is real.

## Outcome counters

- Purse 98 on the harbour card → 97 after the mole toll → 97 at landfall.
- Days 1 → 4; scenes 9 answered; health 8/8 → 5/8 at boarding, unchanged after.
- Roads learned 1 (The cedar coast).
- Contracts, standing, refusals and deaths: **not observed** — none appeared on a screen the
  session read.
- Where it stopped: the Cypriot harbor, day 4, in Shipti's opening scene, reopened by resume.

## Verdict

Booking, travel and resume **work**: the place is held, three sailings with fares and health
costs are readable, boarding spends the fare and the health, scenes carry the passage, and a
reload returns to the same moment. The weak point is the loop in F2: two priced answers
repeat and do not charge.
