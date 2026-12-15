# Ten playstyles — index

Ten browser sessions on 2026-12-14, one per playstyle, plus four follow-up runs that closed the
items they left open. Each session starts from a playtest checkpoint in the running app
(`pnpm dev`, `pnpm playtest:build`, 44 checkpoints) and is driven in headless Chrome over CDP.
Every screen a session quotes is the running app's own text.

- **Build:** `d3577ab`, tree dirty with another process's Aleppo, Miletus and Wilusa content.
- **Server:** `pnpm dev` at 127.0.0.1:5173, 200 on `/`; checkpoints rebuilt after the card
  corrections ("Wrote 44 checkpoints").
- **Browser:** headless Chrome 1400 × 900, `/playtest.html` → checkpoint → `?resume=1`.

## Files in this folder

| File                        | Holds                                                                   |
| --------------------------- | ----------------------------------------------------------------------- |
| `00-index.md`               | this page: method, the ten sessions, the file list                      |
| `01-mira.md` … `10-batu.md` | one session each: story, step log, friction, bugs, counters             |
| `11-comparison.md`          | the counters, the follow-up numbers, and the two answers                |
| `12-findings.md`            | F1–F7: cards, loops, theft, the road block, the paying wild, what works |
| `13-open-items.md`          | the one record of the four follow-up runs: sale, road, wilds, picture   |
| `captures/`                 | `fault-*`: the fault as played; `after-*`: the same screens repaired    |

## How a session presses (named once, used by every session)

**Real pointer input at the control's screen centre**: `Input.dispatchMouseEvent`
`mouseMoved` → `mousePressed` → `mouseReleased`, `button: 'left'`. Tabs, scene answers and cards
all answer it.

Three weaker activations were tried and failed, each for a known reason:

| Activation                         | Result  | Cause                                                                                    |
| ---------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `element.click()` on a mark        | nothing | a mark is an SVG `<g>`; `SVGElement` has no `.click()`, so the call throws               |
| `focus()` + a document-level Enter | nothing | the key handler sits on the `<g>`, not on the document                                   |
| dispatched pointer/mouse events    | nothing | the sketch resolves a press from its client coordinates in a frame-level capture handler |

A second harness rule, learned the hard way: **not every scene opens with a choice button.** The
loom opens on a single `Continue`; a check that waits for `.choice` calls a working checkpoint
dead.

## The ten sessions

| #   | Persona               | Checkpoint            | Presses | Scenes | What it reached                                                       | Stopped at                    | Follow-up |
| --- | --------------------- | --------------------- | ------: | -----: | --------------------------------------------------------------------- | ----------------------------- | --------- |
| 01  | Mira, museum educator | `ugarit-arrival`      |       7 |      0 | map, People panel                                                     | People panel                  | —         |
| 02  | Deniz, importer       | `ugarit-market`       |       7 |      0 | **market: buy, sell, prices, purse**                                  | after buy-buy-sell            | —         |
| 03  | Ruth, care worker     | `sibtu-offer`         |       7 |      1 | **Sibtu's loom, the bundle, the promise**                             | the Journal thread            | §1        |
| 04  | Kai, newcomer         | `ugarit-arrival`      |      15 |     12 | the road's dying man                                                  | the bag thread                | —         |
| 05  | Nadia, time-poor      | `crossing-journey`    |      13 |      9 | **booking, boarding, crossing, landfall, resume**                     | Shipti's scene                | —         |
| 06  | Orhan, broker         | `open-contract-grain` |      12 |      1 | **contract list, delivery, payment, ledger showing completed · paid** | the map after the ledger read | —         |
| 07  | Sabine, danger-seeker | `road-conflict`       |       2 |      0 | **Pylos map, day-pass, a refused rest**                               | the Pylos map, day 11         | §2        |
| 08  | Tarek, thief          | `ugarit-market`       |      12 |      0 | **theft: nine presses, +27 shekels**                                  | the stall, still offered      | —         |
| 09  | Ilse, linguist        | `palace-errand`       |      18 |     15 | gate queue                                                            | the gate queue, eleven times  | —         |
| 10  | Batu, wanderer        | `carchemish-arrival`  |       2 |      0 | **Carchemish map, two day-passes**                                    | the Carchemish map, day 6     | §3        |

The `Follow-up` column gives the section in `13-open-items.md` that continues that session.

## What the pass settles

1. **Every checkpoint opens.** `sibtu-offer` is a real scene (Sibtu at the loom, 117 shekels);
   `road-conflict` and `carchemish-arrival` open and advance by day-pass. The three earlier
   "opens nothing" reports were harness faults, withdrawn in `12-findings.md` F3.
2. **The cards now match their saves.** `ugarit-arrival` says 117 silver, not 120;
   `crossing-journey` names the held booking instead of promising a scene. The "day 90 vs
   day 1" scare was the same date in two formats.
3. **All five flows work**: market (02), contract to delivery with the ledger quoted afterwards
   `completed · paid` and standing unmoved (06), theft (08), booking and travel (05), resume
   (05).
4. **Theft was a free moneymaker** (08): `Take from the stall` paid 3 shekels every press and no
   one answered. F4, repaired in `M9r` T3 and seen working.
5. **Two sea scenes loop without charging their printed price** (05, 09). F2. The road's two
   prices do charge (`13-open-items.md` §2).
6. **No style is blocked.** The road's block is withdrawn (F5): the 17 presses showed where the
   harness aimed, not what the game did. The route runs from day 10 to day 15 and both tolls
   charge. The danger-seeker still played no fight, and that is marked as unplayed.

## The four follow-up runs

Four items were open after the ten sessions. All four were played on the same build and each has
one record in `13-open-items.md`; no other file repeats their screens:

| Item               | Outcome                                                  | Record |
| ------------------ | -------------------------------------------------------- | ------ |
| Sibtu's cloth sale | the sell row pays five and the promise closes            | §1     |
| the Pylos road     | the spring releases and two tolls charge; no fight drew  | §2     |
| the wilds          | none at Carchemish; the Cyprus tomb pays once a day (F6) | §3     |
| the picture        | six screens; six layout faults closed, one blocked       | §4     |

The gather was witnessed at `127.0.0.1:5173` (`wild.tomb`, purse 91 → 94, then refused) and the
gate closed at 49/53. Both live in `13-open-items.md`: the run in §3, the gate and its two files
in §5.

Two things remain outside what the browser could play, and both are marked with their cause: a
road fight (no ambush drew on the leg, F5's replacement note), and one layout fault that needs a
scene from before the settle (`13-open-items.md` §4, fault 6).

## What a later pass already answered

The ledger after a delivery **is** readable: session 06 reopened it and read
`delivery · completed · paid`, with `Honor: An ordinary traveler.` unchanged. The earlier
"ledger did not open" was a press aimed while the scene-exit card was still settling.

`11-comparison.md` holds the counters and the two answers. `12-findings.md` holds the findings.
Each session holds its own story, step log, friction, bugs and counters.
