# S5 — perilous, fresh seed

**Session type: agent session (not human evidence).**
Seed `salt-marsh-94` · difficulty **perilous** (24 shekels, 6/8 health) · HEAD `d925ac3` · tree
fingerprint `1623229df47cdbacb888810cc66e4cfa8a086fdd` at the time of the run · 1280×800.
Route: title → prologue → form → Ugarit gate → harbour → Tiro → Roads → crossing → Cyprus (day 5).

Both save keys were cleared first (`song-of-the-wanderer.autosave.v1`, `.save.v1`) so this is a real
fresh start; the title then said "No saved journey to continue on this device yet."

## Day by day

| Day | Screen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | State after                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | **New journey**, seed `salt-marsh-94`, PERILOUS. The card promises "24 SHEKELS · 6 OF 8 HEALTH".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 24 shekels, 6/8, food 5, water 5                                                    |
| 1   | **Opening.** The mole, the palace's Akkadian, a porter who does not know you. Ends on _Go up the hill to the gate._                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | —                                                                                   |
| 1   | **The gate.** Same two options. I chose _say nothing about the cargo_. Hannu: "**A man who will not give a name gives me a problem, not a crime.**" … "And if you are still here at dark, do not be still here at the gate."                                                                                                                                                                                                                                                                                                                                                                                                                                                           | **24 shekels — unchanged**, no flag beyond `arrived.ugarit`                         |
| 1   | **Harbour.** _Choose a road on the map_, **Work a day on the quay**, Hannu, Tiro, and _Other work / Take the grain from the quay_.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | —                                                                                   |
| 1   | **Roads, empty.** "ROADS YOU KNOW / You know of no crossings yet. A master at the harbor keeps the passage lists, and travelers will tell you where they came from. / **Close and read the harbor**".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | good empty state; the control works                                                 |
| 1   | **Tiro**, five options. I chose _I can work aboard, if there is work._ → "**It will not pay your passage; the fare is still the fare.** But a man who works is easier to take than one who does not." … "And bring your own bread."                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `met.tiro`, `tiro.passage`                                                          |
| 1   | **Roads again.** One row: _The Cypriot harbor / The Cyprus crossing / 3 days fastest · fares from 1 shekel_. The sheet: "BY SEA · MODERATE RISK · 3 days fastest · fares from 1 shekel". **No own-pace block at all** — only SCHEDULED PASSAGES: "The merchant house's sailing" (8 shekels, the merchant households) and "The master's packet" (14, Tiro). **OTHER PASSAGES (2)**: _The house's priority berth_ (6, "The house keeps this berth for traders it has counted with") and _The port's errand_ (1 shekel, 4 minas, "Your cargo is too heavy; it takes 4 minas"). Two of the four _Book a place_ buttons are `disabled`; the two live ones are not visually distinguishable. | —                                                                                   |
| 1   | Booked the 8-shekel sailing. **24 → 15** (8 fare; the extra shekel is not itemised anywhere on the sheet). Boarded with the button **"Board the boat"**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | day 2, health 6 → **4**, food 5 → 3, water 5 → **1**                                |
| 2   | **Man overboard.** "A boy goes over the side… nobody has hold of a rope." _Take the steering oar and bring her round._ **Costs 1 health** vs _Shout the alarm and keep the cargo lashed._ I took the oar.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | health 4 → 3; **the boy is saved** ("The man who went over sits wrapped in a sail") |
| 3   | **Fog and sounding.** _Take the weight and sound the depth._ **Costs 1 health** vs _Stay where the master put you._ I sounded.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | health 3 → 2                                                                        |
| 3   | **Wreck against the rocks.** _Go aboard._ **Costs 1 health** vs _Call out across the water._ I called out (health 2 is too thin for a 1-health gamble).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `called.wreck`                                                                      |
| 5   | **An oar with a name cut into the loom.** _Take the oar._ / _Let it pass._ I took it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `took.oar`                                                                          |
| 5   | **Arrival, Cyprus.** The harbourmaster's question, three answers (_In a small boat, and I paid for the privilege._ / _What is the price of a room?_ / _I sleep where I land._).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | **day 5, health 2/8, food 2, water 0, 15 shekels**                                  |

Flags written across the leg: `arrived.ugarit`, `met.tiro`, `tiro.passage`, `helped.sea.man`,
`sounded.depth`, `called.wreck`, `took.oar`. **No `aff.thirst`** despite water reaching 0 before
arrival, and no thirst line on the arrival scene.

## Perilous against gentle (S1)

|                         | S1 gentle          | S5 perilous                         |
| ----------------------- | ------------------ | ----------------------------------- |
| Start                   | 60 shekels, 8/8    | 24 shekels, **6/8**                 |
| Gate                    | declared, −3       | said nothing, **±0**                |
| Passage booked          | 8 (scheduled)      | 8 (scheduled); own pace not offered |
| Health at boarding      | 8 → 5 over the leg | 6 → **4** at boarding alone         |
| Health on arrival       | 3/8                | **2/8**                             |
| Food / water on arrival | 4 / 3              | **2 / 0**                           |
| Scenes                  | 5                  | 4                                   |
| Money on arrival        | 49                 | **15**                              |

The difficulty is legible in the numbers: two fewer health, one fewer day's food and all the water,
a third of the purse. What it does _not_ do is change the decisions — the same five options appear,
the same costs are printed, and the only difference is that at 2/8 health I stopped taking the
1-health options (which is the intended behaviour of a risk system, and the clearest moment of
"perilous" in either run).

## Rubric

**Clear.** More than gentle, surprisingly: the empty Roads sheet tells you exactly who to ask, the
passage sheet states the risk band, and each choice prints "_Costs 1 health_" before you take it.
The unclear parts are inherited: no own-pace row on this route, "fares from 1 shekel" pointing into a
collapsed group whose 1-shekel passage is closed to your cargo, and an unexplained shekel on the
fare.

**Exciting.** Yes — the best twenty minutes of the round. The boy over the side, spending a health
to bring the boat round, and then _seeing him wrapped in a sail_ is a complete risk loop in one
screen.

**Addicting.** The purse does the work: at 15 shekels the next port matters. This is the only run
where I wanted the next day.

**Frictionless.** Four scenes in three days, still with the same closer each time; the water falls
from 5 to 1 in one leg and to 0 before arrival, and nothing in the UI explains the arithmetic
("FOOD / WATER EACH LEG 1 / 2 days" on a three-day crossing cannot produce −4).

**Visually appealing.** Same frames as S1; the difficulty shows only in numbers and chips (THIRSTY
appears on the map, not in the arrival scene).

## Limits

- One leg, one seed; I did not continue to Byblos or test health 0 on perilous.
- The 1-shekel difference between the quoted fare (8) and the money spent (9) was not traced.
- Audio not heard.
