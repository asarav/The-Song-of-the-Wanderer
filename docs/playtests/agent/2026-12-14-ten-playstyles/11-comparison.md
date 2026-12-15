# Comparing the ten playstyles, 2026-12-14

Every figure in the table is quoted in the session it comes from. A false cell is marked
**not observed** and sits in no ranking. Build `d3577ab` (dirty tree), `pnpm dev` at
127.0.0.1:5173, checkpoints from `pnpm playtest:build`, real pointer input on every control.

## Counters

| #   | Persona | Presses | Scenes |    Days | Purse (quoted)      | Contracts       | Where the session stopped      |
| --- | ------- | ------: | -----: | ------: | ------------------- | --------------- | ------------------------------ |
| 01  | Mira    |       7 |      0 |       0 | 117 → 117           | not observed    | People panel                   |
| 02  | Deniz   |       7 |      0 |       0 | 109 → 104           | not observed    | market, after buy-buy-sell     |
| 03  | Ruth    |       7 |      1 |       0 | 117 → 117           | not observed    | Journal, promise open (§1)     |
| 04  | Kai     |      15 |     12 |       1 | 117                 | not observed    | the bag thread                 |
| 05  | Nadia   |      13 |      9 |   1 → 4 | 98 → 97             | not observed    | Shipti's scene, after a resume |
| 06  | Orhan   |      12 |      1 |       0 | 100 → 110           | **1 completed** | map, after the ledger read     |
| 07  | Sabine  |       2 |      0 | 10 → 11 | 118 → 118           | not observed    | Pylos map, day 11 (§2)         |
| 08  | Tarek   |      12 |      0 |       0 | 109 → 118; 92 → 110 | not observed    | the stall, still offered       |
| 09  | Ilse    |      18 |     15 |   2 → 2 | not observed        | not observed    | gate queue, ×11                |
| 10  | Batu    |       2 |      0 |   4 → 6 | 40 → 40             | not observed    | Carchemish map (§3)            |

## Counters from the four follow-up runs

The table above holds each session as it was played. Sessions 03, 07 and 10 were then extended;
their full records are in `13-open-items.md`. These are the numbers the answers below rest on:

| Item            | Run                                            | Purse               | Days            | Other                                   |
| --------------- | ---------------------------------------------- | ------------------- | --------------- | --------------------------------------- |
| cloth sale (§1) | `sibtu-offer` → sell → Sibtu                   | **117 → 122 → 117** | 0               | hold 7 → 6 minas; `PROMISE · CLOSED`    |
| Pylos road (§2) | `road-conflict` → caravan → spring → two tolls | 118 → 111, flat     | day 10 → **15** | health **5/8 → 1/8**, two tolls charged |
| wild (§3)       | `Cyprus — arrival` → bench tomb                | **91 → 94**         | 0               | `Sibtu's cloth × 3`, 3 presses          |

Post-pass repairs, not in these counters: theft and the wild gather each pay once a day from
`M9r` T3 and T2, and both refusals were read on screen after the pass (`12-findings.md` F4, F6).
The pass stays the record of the build it was played on. The close-out — the gather at
`127.0.0.1:5173` and the 49/53 gate — is `13-open-items.md` §3 and §5.

**Counters that only one session quotes.** Health: `8/8 → 5/8` in session 05 only — the
`Health 3 costs` spent on boarding. Standing: session 06 only, and it is **0 moves**: `Honor: An
ordinary traveler.` before and after, Amnit and Hannu both `Regard: neutral`, `DEEDS` empty.
Deaths: no session reached a death screen; that is the absence of evidence, not a count.

## Is any playstyle broken?

**None is, on the evidence of the re-run.** The one candidate was the road, and its block is
withdrawn: the 17 identical presses were aimed at the paragraph above the answer, not at the
button. With the press on the control, the Argolid caravan leaves the spring (day 11 → 12), takes
the ford's health price (`3/8` → `2/8`), reaches the watched road on day 15 and takes that price
too (`2/8` → `1/8`). Full record: `13-open-items.md` §2.

One mechanic is still unplayed, and it is marked as unplayed, not as broken: the danger-seeker
never got a fight. Both road beats are parleys — pay coin, or pay health — and no `road-ambush`
event drew on this leg. So conflict on the road is untested by this pass, and the health bill of
the leg (`5/8` → `1/8` before the mountains) is the number to watch when it does draw.

What each style reached:

- **Trader (02)** — grain quotes `4 shekels` to buy and `3` to sell, `paid 4 each` is remembered,
  and the purse moves 109 → 105 → 101 → 104. Quoted.
- **Broker (06)** — the contract is accepted with issuer, 18 shekels and a due day, delivered by
  a spoken answer that checks the goods, paid on the spot, and the ledger afterwards reads
  `delivery · completed · 18 shekels, paid Year 1230 BCE · month 4 · day 1`. Quoted.
- **Care worker (03)** — the loom runs a full scene with a refusal, a deferral, a decisive
  answer, and a promise recorded in the Journal with a place and an action. The sale and the
  settle then close it (§1). Quoted.
- **Thief (08)** — theft exists and pays: `Take from the stall: 3 shekels. No one raised a
hand.` Quoted. It is not broken; it is unanswered (F4).
- **Time-poor (05)** — a held place, three sailings with fares and health costs, boarding that
  spends `Health 3`, landfall on day 4, and a resume that returns to the same day and scene.
  Quoted.
- **Linguist (09)** — the gate queue prints the price of a translation and the limit of the free
  attempt, then loops. Quoted (F2).
- **Danger-seeker (07)** — the route exists (`route.pylos-mycenae`, five ambush events bound to
  it), the booking works, the journey runs and two tolls charge their prices. No fight drew: the
  road gave coin-or-health parleys. §2.
- **Wanderer (10)** — the checkpoint's own map has no wild place; the wild that exists
  (`wild.tomb`) is at Cyprus, and it paid every press there (F6, §3; repaired in `M9r` T2). Not
  broken, but not where the session was sent.

## Is any playstyle easier?

**The thief is the only style that gains silver without a cost**, and that is a quoted fact:
nine presses of one verb gave +27 shekels in one day (`08-tarek.md`). From `M9r` T3 that verb pays
once a day, so the ranking describes this build, not the next one. Next is the broker:
`100 → 110`, a real margin of 10 on a delivery completed on time. The trader loses 5 on a
same-day round trip, and the time-poor spends 1 across three days. The wild is the second
free-paying action (`91 → 94` in three presses, §3), though it sits outside the ten sessions.
Ruth, Mira, Kai, Ilse, Sabine and Batu show no quoted money change.

**The silver-per-day ranking is dropped.** Only session 05 both moved money and spent days
(98 → 97 over three days), so a per-day figure for the other nine cannot be computed from quoted
screens — most moved money without spending a day, and one quotes no purse at all. What survives
is silver per session: Tarek +27, Orhan +10, Deniz −5, Nadia −1.

Caveat kept: the checkpoints start on different days (1, 4, 10) and at one fixed day-90 opening
(month 4 · day 1), with purses from 40 to 118 shekels and different cargo. A +27 from one
repeatable verb is not a difficulty signal for the other nine.
