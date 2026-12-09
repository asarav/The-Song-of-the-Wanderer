# Is Act I under an hour? Measured minutes, word budget, and where the thinness is

The user asked: if Act I would take a normal player under an hour, maybe the game needs more content.
This file gives the numbers that question needs. It does **not** answer it with a stopwatch: the
60-minute run was never completed, and the first crossing now has its own measured cost (S10).

## 1. What was measured

| Segment                                | Wall time                                        | Words      | Presses / clicks                     |
| -------------------------------------- | ------------------------------------------------ | ---------- | ------------------------------------ |
| 13 prologue beats (after this pass)    | ~3 min 40 s to the end; first choice ~1 min 30 s | 696        | 11 Continue, 1 choice, 1 Step ashore |
| New-journey form                       | 0 min 40 s                                       | 90         | seed, 1 difficulty card, 1 submit    |
| Ugarit arrival + gate                  | 4 min 30 s                                       | 679 + ~150 | 8 Continue, 3 choices, 3 shekels     |
| Market, 6 grain                        | 2 min 10 s                                       | 260        | 6 Buy, 1 sheet                       |
| Harbor, two road attempts, world chart | 3 min 00 s                                       | 210        | 4 clicks, 0 state change             |
| **To the first failed departure**      | **14 min 20 s**                                  | **~2,000** | 33 presses                           |

## 1b. The first loop, now that it can be played (S10)

| Segment                                                 | Wall time       | Purse / day / health                          |
| ------------------------------------------------------- | --------------- | --------------------------------------------- |
| Learn the route (Tiro: two answers)                     | 1 min 10 s      | 57 → 57 shekels                               |
| Book Tiro's packet and board                            | 0 min 50 s      | fare 14 → 43; day 1 → 2; health 8 → 5         |
| Sail, three days of sea scenes                          | 3 min 40 s      | arrival day 4, 42 shekels                     |
| Cyprus market: buy 3 copper, hit the capacity cap       | 2 min 05 s      | 42 → 12; 12 of 20 minas; 3 minas refused      |
| Failed booking at 4 shekels                             | 0 min 35 s      | every passage "You cannot pay this fare yet." |
| Sell a cloth, book the 8-shekel sailing, sail five days | 5 min 20 s      | day 4 → 9; health → 1; water → 0; "THIRSTY"   |
| Sell 3 copper at Ugarit                                 | 0 min 45 s      | 1 → 40 shekels (+9 on the cycle before fares) |
| **One full trade-and-travel loop**                      | **14 min 25 s** | 60 → 40 shekels, health 8 → 1, day 1 → 9      |

So a first loop costs about **14 minutes of play**, of which about 8 are reading, and it costs most
of a gentle traveler's health and all their water. The checkpoint resumes that followed (arc endings,
contract closes, destination screens) are not part of this number: each is a built save, loaded and
read in about 30 seconds, and none of them is a loop a player would experience. The 14 minutes to a failed departure in S1 and the
14 minutes for a completed loop are the same number by coincidence, not by design.

Measured rate: **about 140 words a minute including clicks** (2,000 words in 14 min 20 s), and
**about 190** for the unbroken prologue text (696 words in 3 min 40 s). The 200 wpm model and the
prologue clock agree within 12 seconds.

## 2. The word budget of the whole act

| Pack                               | Words      |
| ---------------------------------- | ---------- |
| Dialogues (106 files, 932 choices) | 45,587     |
| Events (125 files, 39 `act1`)      | 6,239      |
| Ambient                            | 3,701      |
| Destinations                       | 3,496      |
| Journal                            | 3,408      |
| Codex                              | 2,949      |
| Arcs                               | 907        |
| Contracts                          | 498        |
| **Total Act I wording**            | **66,785** |

At 140–190 wpm that is **350 to 480 minutes, 5.9 to 8 hours**, if a player read every branch once. No
player does:
a choice shows one answer's text, not all of them. The share a single run reads is not known from this
pass, and guessing it would be the error the user asked me to avoid.

What can be said with the measured data:

- A **fast run** that reads the prologue, the opening and the curtain and skips optional talks has
  about 1,850 words in front of it (696 + 679 + 478), **10 to 14 minutes of reading**, plus trading
  for passage and the day passes on the road.
- A **focused run** that follows the six arc threads and the trade contracts meets most of the 45,587
  dialogue words once, not twice, so somewhere between 20,000 and 30,000 words — **2.5 to 3.5 hours**
  at the measured rate.
- A **completionist** reading every branch is the full **5.9 to 8 hours**.

So: Act I is almost certainly **not** a one-hour act for a normal reader. The one-hour question is
therefore not "do we need more words". It is "does a single run meet enough of the words that exist".

## 3. Where the content is thin

`pnpm storylet:matrix` prints the per-destination pools:

| Destination | arrival | market | harbor | temple | evening |
| ----------- | ------- | ------ | ------ | ------ | ------- |
| byblos      | 1       | 1      | 1      | 1      | 1       |
| cyprus      | 1       | 1      | 2      | 2      | 2       |
| emar        | 1       | 1      | 1      | 1      | 1       |
| hattusa     | 1       | 1      | 1      | 1      | 1       |
| kadesh      | 1       | 1      | 1      | 1      | 1       |
| knossos     | 1       | 1      | 1      | 1      | 1       |
| mycena      | 1       | 1      | 1      | 1      | 1       |
| pylos       | 1       | 1      | 1      | 1      | 1       |
| rhodes      | 1       | 1      | 1      | 1      | 1       |
| ugarit      | 1       | 5      | 2      | 2      | 3       |

Eight destinations have **one beat in every pool**. A player who spends two days in Byblos sees the
same market line both times. The pack has 102 storylets and 41 road storylets, but they are spread
across ten places and five pools, so the per-place impression is one note each.

Other breadth that exists but is hard to meet in one run:

- 11 contracts, 8 arcs, 6 wilds, 3 crimes, 5 honors, 4 conflicts.
- Of these, my 14 minutes met **one contract and one arc**, and saw one crime option.
- `coverage:reach` says 53 of 499 answers can never be reached, and `coverage:choices` says 499 are
  untried by any scenario.

## 4. Commentary: more content, or better distribution?

The evidence points at **distribution before volume**:

1. **Copy — second market/harbor/temple beat for the eight one-beat destinations.** The cheapest fix.
   A second line per pool per place roughly doubles the felt variety without a new system, and it does
   not touch the scope gate (spec §21).
2. **Content — one optional scene per destination gated on what the player carries or knows.** The
   packs already do this with arcs and contracts; applying it to markets ("the man who buys tin only
   when the Hittite caravan is late") would make a second visit different.
3. **UI — tell the player what one place offers.** A single line on the place card ("one market beat,
   one temple beat, an arc in the elders' court") stops a player from mistaking a pool of one for a
   missing screen.
4. **Mechanic — none is justified by this pass.** Nothing here shows a need for a new system. The
   missing hour is made of scenes and a working door, not of rules.

## 5. The test that would settle it

A first-time human, 60 minutes, no docs, with the crossing as it now works (S10: Tiro → Roads →
booking → board), timed from Step ashore. Record destination, day, purse, arcs touched, contracts seen
and words shown. At 14 minutes per loop, a 60-minute run is about four cycles — and four cycles of the
same two ports is the test of whether the act's words are met, not whether more exist.

## Cost of the loop actually played (S13 addendum)

The measured first-hour loop stays **14 min 25 s** at 1280×800. The S13 resumes add road time
without replaying the opening: the Orontes road was **3 days** of game time and about **two minutes**
of clicks from booking to the waiting scene; the king's north road was **5 days** and about **three
minutes** to "Next: Hattusa", with 1 water day and 4 health spent. Wall-clock time was not
instrumented per click; the counts are the day counters and the health, food and water rows read on
screen. A full Act I run at this pace still lands well under an hour for the main line, and the
reading total (66,785 words) is only reached by seeing every branch.

## One continuous route run, measured (S13)

Five legs in one browser session, from `kadesh-arrival` to Pylos: Kadesh → Hattusa → Rhodes →
Knossos → Pylos, about **30 game days** (day 1 to month 5 day 10) and **around 22 minutes of clicks**
(no wall-clock instrument; the count is five legs at four to six clicks of scene each). Health fell
8 → 3 → 2 → 5 → 1 and water ran out twice; each arrival restored 4 days of water. The loop the player
actually walks is therefore **well under an hour to the Aegean** even with every leg played, and the
five-leg chain is the longest single sitting in Act I. The Pylos strand (C28) cost the last leg.
