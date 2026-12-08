# cyprus-letter — checkpoint session (letter carried to Ugarit; delivery not reached)

**Session type: agent session (not human evidence).**

**Checkpoint:** `cyprus-letter` · **Seed:** `slice-cyprus-001` · **Save record:** day 102,
Cyprus, 124 silver, `carries.palace-letter`, `kinyras.met`, `promise.shipti.brother: open`,
journal ending `journal.slice.letter`, `arc.cyprus.kinyras-share` at `resolve/player-present`,
no contracts, no pending scene.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800.
**Persona:** curious.

## Run

1. _The inn_ mark → _Speak_: Shipti looks at the tablet under the tunic — **"Still carrying it.
   Good. Wear it where it does not show, and do not read it in the yard… If a man asks what you
   are carrying, say a debt. It is true often enough."** Options offered: _Who buys copper
   here?_, _Say nothing and drink what you are given._, _Ask what a person does on this island
   when nothing is arranged._ The letters/shelf branch is **not** offered — the promise is
   already open, so the save is past the moment she hands it over.
2. _Say nothing…_ → _Go to bed._ → _The landing_ → _Choose a road on the map_: the crossing list
   reads **"Byblos · the cedar coast · 3 days · from 7 shekels"** and **"Ugarit · The Cyprus
   crossing · 3 days · from 1 shekel"** (B6 again: day count from one passage, fare from another).
3. Ugarit → four passage cards (_merchant sailing_ 8s today, _master's packet_ 14s today,
   _port's errand_ 1s **in 6 days**), all four buttons named only **"Book a place"**. Booked the
   merchant sailing: **124 → 116**.
4. _Board the boat_: journey departed 102, arrives **107**, legs at 104 / 106 / 107,
   `mode.coastal`. Boarding cost **food 5 → 3, water 5 → 1**.
   - day 104 `dlg.road.sea-help.boat-in-distress` → _Come alongside and take them off._ →
     `helped.sea.boat: true`, "The sea keeps its own account."
   - day 104 `evt.road.weather.squall` → _Take a bucket and bail_ (**health 6 → 5**).
   - day 105 `dlg.road.sea-help.leaking-hull` → _Take the pump and work it_ (**health 5 → 4**).
   - day 107 `dlg.road.wreckage.broken-hull` → _Call out across the water._
5. Arrival at Ugarit, day 107, water **0**, health **4**: the arrival chain replayed
   **`dlg.slice.opening@shore`** — "You are a trader. Courier, translator and creditor… Stand a
   moment, and name what I am here for." — then the **gate** scene (`dlg.ugarit.arrival@gate`,
   declare the oil for 3 shekels or say nothing). Chose _say nothing about the cargo_.
6. The session ended inside that arrival chain. `evt.ugarit.shipti-brother` (storylet, pool
   `harbor`, condition `promiseOpen promise.shipti.brother`) never presented; the promise is
   **still open**.

## Marks

| Branch                                                       | Class              | Mark                                                                                                             |
| ------------------------------------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `dlg.cyprus.shipti.inn` carried-letter node                  | **crossed**        | Shipti's warning, three options                                                                                  |
| `route.ugarit-cyprus` (Cyprus → Ugarit, `mode.coastal`)      | **crossed**        | booking 116 silver, journey 102 → 107, 3 legs                                                                    |
| `evt.road.sea-help.boat-in-distress` rescue                  | **crossed**        | `helped.sea.boat: true`                                                                                          |
| `evt.road.weather.squall` / `evt.road.sea-help.leaking-hull` | **crossed**        | health 6 → 4                                                                                                     |
| `promise.shipti.brother/delivered`                           | **cost**           | the brother's harbor storylet did not present before the session ended; still `open`                             |
| `promise.shipti.brother/timeout` (envoy deadline)            | **cost**           | not reached                                                                                                      |
| inn _letters_ → _shelf_ branch                               | **blocked[state]** | the promise is already open, so the "Any letters from the mainland?" node is replaced by the carried-letter node |

## What it showed

- The crossing is real play: four road events, two of them costing health, and the supply
  counters moving exactly as the boarding said.
- **The arrival at the starting city replays the opening scene** (persona introduction, the aim
  line) on top of the gate scene. Filed as **B24** — it contradicts itself ("Nobody on this
  mole does [know you]") after 17 days and several acquaintances, and it re-offers the aim.
- Two legibility notes: every passage card's button is named "Book a place" (four identical
  accessible names, no service or fare in the name), and the crossing list pairs one passage's
  days with another's minimum fare.
