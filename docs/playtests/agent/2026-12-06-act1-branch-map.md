# Act I branch map — what exists, how it is reached, what was crossed

**Session type: agent session (not human evidence).** A static inventory plus the branches
actually crossed in the browser on 2026-12-06. It does not tick a human-playtest box.

**Build:** branch `act-one-redesign`. The map was written against HEAD `a22f689` with a dirty tree
(`git diff` blob `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`, 656 changed paths; 429 under `src/`) — not the
tree of the 2026-12-06 report (`f851bdec…`, 648 paths) — and **updated on HEAD `9ae81a7`** by the E4/E5
sessions. Rows that rest on `a22f689` say so; rows observed on `9ae81a7` name that HEAD and their seed.
The E5 run was served a tree carrying a concurrent workstream's uncommitted edits (notably
`emar-temple-count.json`, which moves the refusal option onto the court's opening node) — see
`2026-12-07-hand-emar-E5.md` §header.
**App:** Vite dev servers `http://127.0.0.1:5173` (2026-12-06) and `:5177` (E4/E5, 2026-12-07), Chrome
1280×800.

**Coverage tally at this revision.** 124 table lines in §1–§9; **`unknown`: 0**; 46 lines classed `cost`
(not attempted, each with its one-sentence reason and what would reach it); 3 carrying a `blocked` note,
left as history of `a22f689`; every line marked crossed carries its seed, day(s) and the mark that proves it.
The only lines still `unverified` are the two bug entries B19 and B25, in the main report's ledger.

## How to read this

Every row is one branch node. `Reached` says what actually happened in this pass:

- **crossed** — entered in the browser and the outcome was recorded.
- **loaded** — a checkpoint or save that *contains* this state was verified present, but the
  branch's own decision was not taken this pass.
- **blocked[code]** — the code path that would show it cannot show it (the blocker is named).
- **cost** — reachable, but needs a run/progression this pass did not spend.
- **no path** — content exists with no route to it from the Act I start.

The source is the content index, not memory: `src/content/packs/slice/{arcs,promises in
dialogues,contracts,routes,honors,crimes,conflicts,wilds,collapses,epiloguePowers}` plus the
flag/condition graph read with a script (`promise`, `settlePromise`, `contract`, `honor`,
`crime` effect keys; `conditions`, `hiddenWhenUnavailable`, `next`, `resolves` in dialogues).

---

## 1. Arcs (8 arcs, 25 beats)

Each arc is `resolve → settled | refused`. The resolve scene sets a flag; the second beat
exists only if that flag is present.

| Branch ID | Reached | Evidence / note |
| --- | --- | --- |
| `arc.amnit.ledger/terms` | loaded | Open at save-load; `dlg.ugarit.amnit.meeting` gated on `flag amnit.met`. Crossed in the earlier report's R1 (Amnit's tally scene). |
| `arc.amnit.ledger/collection` | cost | Needs the crossing back to Cyprus with the tally; R1 reached the ledger opening only. |
| `arc.amnit.ledger/settled` | cost | Needs `promise.amnit.witness` open + `amnit.ledger-collected`. |
| `arc.amnit.ledger/bad-credit` | cost | The branch when the witness promise is *not* open. |
| `arc.byblos.cedar-debt/resolve` | cost | Needs `abiram.met` **and** `act1.seen.kadesh` — Byblos via Cyprus, then Kadesh. 3+ crossings. |
| `arc.byblos.cedar-debt/settled` | cost | Behind `/resolve`. |
| `arc.byblos.cedar-debt/refused` | cost | Behind `/resolve`. |
| **`arc.cyprus.kinyras-share/resolve`** | **crossed** | `palace-seal` checkpoint, Cyprus day 99 → *Pass a day* (day 100). Gated on `palace.seal-shown`, which the save carries. Scene `dlg.cyprus.kinyras.arc` presented; *Offer to act before the tide or the clerk.* → five options (*Send for the partner*, *Cover with silver* 7s, *Take the chisel* −2 health, *Let the clerk open it*, *Leave*). |
| **`arc.cyprus.kinyras-share/settled`** | **crossed, scene lost** | *Send for the partner at the hill press.* → `kinyras.settled: true`, closing beat inside the scene ("Write that down"). Next day the arc advanced to `settled` `offscreen` and `dlg.cyprus.kinyras.settled` never presented — sixth reproduction of `B21`. |
| `arc.cyprus.kinyras-share/refused` | cost | Needs a second run from `palace-seal` taking *Let the clerk open the seal* or *Take the chisel*; not played. |
| **`arc.emar.temple-count/resolve`** | **crossed four times, both outcomes** | Checkpoint run 19:52 (*Say the temple's count aloud* → `emar.count-told`) **and** `phase3-emar-21` day 16, where the arc presented `player-present` with no carry-over save at all (E2), **E4 (`shekel-and-dust-47`, `9ae81a7`) day 16, where the arc presented `player-present` and the court scene played** (`pending.node: open`), **and E5 (`barley-and-rain-58`, `9ae81a7`) day 16: the court's opening node → *Set the temple's count where the elders can read it.* → *Let Bēlessunu give the count in her own voice.* → `emar.count-told` + `emar.count-hers`, trust +1.** |
| **`arc.emar.temple-count/settled`** | **crossed at HEAD — `dlg.emar.temple-count.settled`, two day-passes late** | **E5 (`barley-and-rain-58`, HEAD `9ae81a7`)**: choice day 16 → arc `settled` `offscreen` on the pass to day 17 with no scene → `dlg.emar.temple-count.settled` presented on the pass to day 18 ("The eldest man draws one line under the temple's count…" / "Eight measures… Now it is a question with a clerk's name on it") → `Leave the court.` settled the promise. On `a22f689` this scene was skipped by `B21` and the promise stayed `open`. — `2026-12-07-hand-emar-E5.md` |
| **`arc.emar.temple-count/refused`** | **crossed — and at HEAD the closing scene plays, two day-passes late** | E2 (`phase3-emar-21`, `a22f689`): day 16 refuse → **`emar.count-silent`**; day 17 `refused` `offscreen`, no scene, promise left `open`. **E4 (`shekel-and-dust-47`, HEAD `9ae81a7`): refusal at day 16, `refused` `offscreen` on the pass to day 17, then `dlg.emar.temple-count.refused` presented on the pass to day 18 — "The elders close the count on the palace copy…" — and `Leave the yard.` closed it.** — `2026-12-07-hand-emar-E4.md`. (E3, `phase3-emar-22` on `a6a40c2`, saw the same deferral at days 24 → 26; that seed is inside the excluded `phase3-*` family, so E4 is the fresh-seed evidence and E3 the second observation.) |
| `arc.kadesh.oath/resolve` | cost | Needs `teshub.met` at Kadesh (Cyprus → Byblos → Kadesh). |
| `arc.kadesh.oath/settled` | cost | Behind `/resolve`. |
| `arc.kadesh.oath/refused` | cost | Behind `/resolve`. |
| `arc.ugarit.belet-votive/resolve` | cost | Gated on `belet.oil` or `belet.hymn`; the temple-side scenes exist at Ugarit, no checkpoint holds them. |
| `arc.ugarit.belet-votive/settled` | cost | Behind `/resolve`. |
| `arc.ugarit.belet-votive/refused` | cost | Behind `/resolve`. |
| **`arc.ugarit.hannu-gate/resolve`** | **crossed** | `palace-errand` checkpoint, Ugarit day 91 → *Pass a day* (day 92). `dlg.ugarit.hannu.arc` presented; *Offer to act before the tide or the clerk.* |
| **`arc.ugarit.hannu-gate/settled`** | **crossed, scene lost** | *Carry the answer to the envoy in public.* → `hannu.settled: true`; in-scene close ("That is the last one of those I will spend"). Then `settled` `offscreen`, `dlg.ugarit.hannu.settled` never presented — fourth reproduction of `B21`. |
| **`arc.ugarit.hannu-gate/refused`** | **crossed, scene lost** | Same checkpoint, reloaded: *Send the letter back unopened.* → `hannu.refused: true`; in-scene close, then `refused` `offscreen` — fifth reproduction. *Say this is not your affair.* sets **no flag** and the scene re-offers next day. |
| **`arc.ugarit.sibtu-house/resolve`** | **crossed** 19:56 | `sibtu-paid` checkpoint, Ugarit day 92 → passed a day. Five options at `choice`: *Bring the neighbors in* (taken), *Buy the bolt* (5 shekels), *Stand in the door and refuse* (−2 health), *Let the man take the cloth*, *Leave*. Set `sibtu.settled`. |
| **`arc.ugarit.sibtu-house/settled`** | **crossed, scene lost** | Advanced `offscreen`; `dlg.ugarit.sibtu.settled` never presented. Same defect, second arc — `B21`. |
| **`arc.ugarit.sibtu-house/refused`** | **crossed, scene lost** | `sibtu-kept` checkpoint (day 91, `promise.sibtu.cloth` already **broken**). Passed a day → resolve scene → *Bring the neighbors in* → *Let the household man take the cloth*. The refusal's closing beat plays **inside** the arc dialogue ("We will weave another… She does not say when"), then the arc advanced to `refused` `offscreen` and `dlg.ugarit.sibtu.refused` never presented — third reproduction of `B21`. |

**Systemic note, corrected at HEAD.** On `a22f689` every `resolve` beat was presented and every
`settled`/`refused` beat after it was consumed by `runDirector` without its scene — 8 arcs × 2
second-beats. At `a6a40c2` the second beat is **deferred, not consumed**: `runDirector`
(`src/engine/narrative/director.ts:171-196`) transitions to the next beat and excludes the arc from the
same pass's due-beat loop (`:198`), so the closing scene presents on a later day pass — in E4 and E5 the second
one, on **both** the `refused` and the `settled` beat
(observed on `arc.emar.temple-count/refused`, seed `shekel-and-dust-47`). The remaining second beats in this table are all
from `a22f689` and have **not** been re-observed at HEAD.

## 2. Promises (9, 3 outcomes each: settle / break / time out)

| Branch ID | Reached | Evidence / note |
| --- | --- | --- |
| `promise.sibtu.cloth` open | loaded | `sibtu-offer` checkpoint — but note its greeting defers the offer a day ("Ask me tomorrow"), so the offer was not answered from that save. |
| `promise.sibtu.cloth` settled | **crossed** | Sent back to `settled` by the arc choice; the promise was already settled in the checkpoint. |
| `promise.sibtu.cloth` broken | **loaded, confirmed** | The `sibtu-kept` checkpoint's save carries `status: "broken"`; the arc's refusal then left it broken. |
| `promise.emar.count` open | **crossed** 19:50 | Opened by *Offer to carry the temple's number to the elders* (day 15). |
| `promise.emar.count` settled | **crossed at HEAD, compliant seed** | **E5, `barley-and-rain-58`**: tell branch day 16, `dlg.emar.temple-count.settled` on the pass to day 18 → **`status: "settled"`, `closedDay: 18`**, journal *Eight measures* ("The elders entered the temple's count beside the palace copy… Bēlessunu kept her place. The court kept the river."), "Bēlessunu is warmer with you." |
| `promise.emar.count` broken | **crossed at HEAD, compliant seed** | **E4, `shekel-and-dust-47`**: refusal day 16, closing scene on the pass to day 18 → **`status: "broken"`, `closedDay: 18`**, journal +1, "Bēlessunu is wary of you." (E3 reproduced it at day 26 on the excluded seed.) |
| `promise.amnit.witness` | cost | Opened in `cyprus-amnit.json`; settled in `cyprus-amnit-ledger-settled.json`. R1 opened it; not settled in any run. |
| `promise.ugarit.ilu-habdu-wage` | cost | `ugarit-ilu-habdu.json` settles/breaks it; no checkpoint. |
| `promise.law.amnit` | cost | Opened from `dlg.ugarit.law`; the `ugarit-day-law` event fired in the earlier report's R3 (day 3) but the promise was not taken. |
| `promise.shipti.brother` | cost | Opened from the Cypriot inn / return letter; settled or broken in `ugarit-shipti-brother.json`. |
| `promise.ada.bench` | cost | `cyprus-hospitality.json` → `cyprus-ada-smithy.json`. |
| `promise.sibtu.roof` | cost | `ugarit-hospitality.json` both opens and closes it. |
| **`promise.emar.wool-credit`** | **crossed at HEAD (E5)** | `barley-and-rain-58`, day 18: *Ask for the measure on credit.* opened it (`kind: debt`, flags `emar.wool-credit`, `emar.market-name-given`); *Put four shekels on the scale.* (costs 4) settled it the same day — 55 → **51** — **with no journal entry written**. `emar-shaggar-abu-market.json` both opens and settles it. |

## 3. Contracts (11, three fates each)

| Branch ID | Reached | Note |
| --- | --- | --- |
| `contract.ugarit.grain-palace` | loaded | `palace-errand` checkpoint is named for this errand; not played to completion this pass. |
| `contract.ugarit.grain-share` | cost | Accepted from `amnit-meeting` and from nine road events. |
| `contract.ugarit.letter-shipti` | cost | `ugarit-hannu-gate` / `cyprus-shipti-inn`. |
| `contract.ugarit.escort-sibtu` | cost | `amnit-meeting` / `cyprus-amnit`. |
| `contract.cyprus.copper-buyer` | loaded | `cyprus-counter` checkpoint holds the haggled deal; not played forward. |
| `contract.cyprus.tin-ada` | cost | `cyprus-ada-smithy`. |
| **`contract.emar.feast-measure` complete** | **crossed at HEAD (E5)** | `barley-and-rain-58`, day 18: market → *Ask whether the temple needs a measure carried.* → *Take the measure to the temple.* (accepted day 18, due 21, reward 7, penalty 2, grain +1) → temple → *Set the measure beside the offering jar.* → **`status: "completed"`, `closedDay: 18`**, **48 → 55**, journal *A measure for the feast* settled. |
| `contract.emar.feast-measure` fail / abandon | cost | Fail needs a second Emar arrival accepting the errand and idling past `dueDay` (3 days); on the E5 save the `again-credit` node displaced the errand, so it could not be re-taken. No abandon action surfaced (E5 §3–4). |
| `contract.byblos.cedar-road` | cost | Byblos, 3 crossings away. |
| `contract.kadesh.grain-ford` | cost | Kadesh, 3 crossings away. |
| `contract.rhodes.copper-knossos` | cost | Rhodes, 4 crossings away. |
| `contract.pylos.oil-mycenae` | cost | Pylos, 6 crossings away. |

All 11 accept a `deadlineDays` term; `contracts.ts:61` computes the due day at acceptance. The
"fail" and "abandon" fates for any of them were not crossed.

**No checkpoint carries a contract record.** All 13 saves in `public/playtests/` have an empty
`narrative.contracts`, including `cyprus-counter`, whose description names a closed copper
deal — the deal is recorded as flags and journal lines, not as a contract. So the contract
family has zero checkpoint support and every one of its branches needs a hand run.

## 4. Routes (9 routes, 2–3 modes + 1–4 services each)

| Branch ID | Reached | Note |
| --- | --- | --- |
| **`route.ugarit-cyprus/mode.coastal`** (5 d, 1 food) | **crossed, measured** | `ugarit-arrival` → *The merchant house's sailing*, 8 shekels: 117 → 109; boarding **food 5→4, water 5→3, health 8→6**; departs 90, arrives 95. |
| **`route.ugarit-cyprus/mode.open`** (3 d, carrier) | **crossed, measured** | `ugarit-arrival` reloaded → *The master's packet*, 14 shekels: 117 → 102; boarding **food 5→5, water 5→5, health 8→5**; departs 90, arrives 93. The carrier spends none of your provisions. |
| `route.ugarit-cyprus/mode.errand` (7 d, 1 food, carrier) | cost | The palace errand passage, 1 shekel; `palace-errand` was played but the passage was not booked. |
| `route.ugarit-cyprus/service.*` (8 / 14 / 6 / 1 shekels) | **crossed** (2 of 4) | merchant sailing 8 and master's packet 14 booked and boarded; priority and palace services not booked. |
| **`route.ugarit-emar/mode.caravan`** (12 d) | **crossed three times** | R3 on a save; `phase3-emar-21` (E2, the `phase3-*` family, kept as an earlier fresh start); and **E4 on `shekel-and-dust-47` (compliant fresh seed, HEAD `9ae81a7`)**: Tiro's *road inland* unlocked `route.ugarit-emar`, the elders' caravan booked for **9 shekels (60 → 51)**, `departureDay 2`, boarded day 2, **arrived Emar day 15**; boarding **food 5→4, water 5→3, health 8→6**; five road scenes crossed (`guarded.spilled-grain`, `testified.parcel-sealed`, `filled.muddy-spring`, `crossed.high-ford` −1 health, `returned.lost-child`), plus the 3-shekel fine (`law.fine-paid`, 51 → 48). |
| `route.ugarit-emar/mode.own-pace` (16 d) | cost | Walking the inland road alone; R1 began it but did not finish. |
| `route.cyprus-byblos` | cost | 1 crossing past Cyprus; **the Cyprus leg is now proven bookable on a fresh seed** (Tiro grants `route.ugarit-cyprus`, E2), so this is a two-leg hand run, not a gate. |
| `route.byblos-kadesh` | cost | 2 crossings out (Ugarit → Cyprus → Byblos → Kadesh). |
| `route.kadesh-hattusa` | cost | 3 crossings out. |
| `route.hattusa-rhodes` | cost | 4 crossings out. |
| `route.rhodes-knossos` | cost | 5 crossings out. |
| `route.knossos-pylos` | cost | 6 crossings out. |
| `route.pylos-mycenae` | cost | 7 crossings out; the last route in the network. |

The whole network is reachable in principle from Ugarit — Cyprus is the hinge — but each
further ring costs a passage, a day count and a purse. None of the seven eastern/western
routes has a checkpoint. **E2 settled the one thing this table could not answer before: road
knowledge is granted per route by `unlockRoute` in dialogue (`src/engine/dsl/effects.ts:1037-1042`),
never by the Roads panel, and Tiro's `ugarit-tiro-passage` grants the first two (Cyprus and Emar).**

## 5. World branches

| Branch ID | Reached | Note |
| --- | --- | --- |
| `honor.steal.market` | cost | Needs a witnessed theft at Ugarit market. |
| `honor.gate.gate-watch`, `honor.help.stranger`, `honor.murder.road`, `honor.rob.caravan` | cost | Tied to gate/road events. |
| `crime.ugarit.market-steal`, `crime.levant.road-rob`, `crime.levant.night-murder` | cost | None crossed; `ugarit-day-law` (the board scene) fired in the earlier pass without a crime. |
| `conflict.road.bandits`, `conflict.ugarit.guards` (7 actions each) | cost | Road/port trouble; not encountered in the two crossings played. |
| `crossing.halys` | no path | Hattusa-side crossing; the region is 3 crossings beyond Kadesh and the crossing itself is not on an Act I route. |
| `conflict.wild.lion` (4 actions) | cost | Wild terrain event. |
| `wild.canyon`, `wild.cave`, `wild.forest`, `wild.mountain`, `wild.ruin`, `wild.tomb` | cost | Wild places need off-road travel; the inland caravan does not enter them. |
| `collapse.levant.first-winter` | cost | End-of-act collapse; not reached. |
| `power.epilogue.hold-road`, `power.epilogue.remember-language` | cost | Epilogue powers; require the act to end. |
| difficulty `gentle` | **crossed** earlier pass | R2, R3. |
| difficulty `wanderer` | **crossed** earlier pass | R1. |
| difficulty `perilous` | cost | Never played; starting purse 24, health 6, hazard +10. |

## 6. Narrative gates (the 12 `hiddenWhenUnavailable` choices)

These are the choices that vanish rather than show a reason. None was crossed in a state
where it should have been visible, so none is verified: `amnit-meeting:57`,
`cyprus-ada-smithy:69`, `cyprus-amnit:48`, `cyprus-shipti-inn:57`, `ugarit-arrival:84`,
`ugarit-sibtu-ask:113` and `:130`, `ugarit-tiro-passage:159`, `:186`, `:275`, `:318`,
`ugarit-yada-lesson:73`. Class: **cost** — each needs the state that reveals it.

---

## What this map says

- **5 of 25 arc beats crossed** (three resolve beats, two settled/refused beats), and **all
  three second-beats lost their scene** to `B21` — Emar settled, Sibtu settled, Sibtu refused.
- **3 promise states observed** (Sibtu settled, Sibtu broken, Emar open), and the one that
  matters for the act — `promise.emar.count` — was blocked on `a22f689` by `B21`; at HEAD it settles (E5, day 18).
- **2 of 9 routes** travelled; **0 of 11 contracts** completed; **0 of 8** world branches.
- The gap is not interest or effort: it is distance. Every further arc sits 3–7 crossings out,
  and the only checkpoints are in Ugarit and Cyprus.

## 7. Phase 2 — what the 13 checkpoints yielded (2026-12-06, second pass)

One session report per checkpoint, all under `docs/playtests/agent/`. "Played" means the
checkpoint was loaded in the browser and carried past the decision it exists for.

| Checkpoint | Played? | What it crossed | Report |
| --- | --- | --- | --- |
| `ugarit-arrival` | **played, both sides** | passage pair: coastal (food −1, water −2) vs carrier (0, 0); `evt.road.quiet` *Share the passenger's water* → no change | `2026-12-06-trader-ugarit-arrival.md` |
| `ugarit-market` | **played** | grain bought on the sheet: 109 → 105 silver, grain 2 → 3; no journal or deed written | `2026-12-06-trader-ugarit-market.md` |
| `sibtu-offer` | **played** | offer next day → *I will take it to the market* → `promise.sibtu.cloth` open, `good.sibtu-cloth` ×1, `carries.sibtu-cloth`, `sibtu.cloth-taken` | `2026-12-06-helper-sibtu-offer.md` |
| `sibtu-paid` | **played** | `arc.ugarit.sibtu-house/settled` (B21) | `2026-12-06-helper-sibtu-paid.md` |
| `sibtu-kept` | **played** | `arc.ugarit.sibtu-house/refused` (B21) | `2026-12-06-helper-sibtu-kept.md` |
| `sibtu-news` | **played (after a dead end)** | the save's pending `dlg.travel.squall` no longer exists → "Nothing is waiting." (B23); re-pointed to `dlg.road.weather`, crossed, landed, and `journal.slice.sibtu-news` fired by storylet | `2026-12-06-curious-sibtu-news.md` |
| `palace-errand` | **played, both sides** | `arc.ugarit.hannu-gate` settled (B21) and refused (B21) | `2026-12-06-helper-palace-errand.md` |
| `crossing-journey` | **played** | day pass → `evt.ugarit.market-weighing`; thumb on the pan → `deed.ugarit.market-weighing/bargained`, `journal.slice.weighing-shaded`, +5 shekels | `2026-12-06-curious-crossing-journey.md` |
| `cyprus-arrival` | **played** | `dlg.cyprus.arrival` door → room booked (day +1, −3s) | `2026-12-06-curious-cyprus-arrival.md` |
| `cyprus-market` | **played, both sides of the copper pair** | run 1: *Agreed.* 100 → 124, grain −1; run 2: *Does it matter?* (respect +1) → haggle live → *Thirty-six…* → node `hard`, **100 → 136**, `deed.copper-agreed` | `2026-12-06-trader-cyprus-market.md` |
| `cyprus-counter` | loaded (receipt) | after-deal node ("The count is settled"); its 136-silver state is now reproduced by the `cyprus-market` haggle run | `2026-12-06-trader-cyprus-counter.md` |
| `cyprus-letter` | **played (crossing), delivery not reached** | inn carried-letter node; booked + boarded the passage (124 → 116), crossed 102 → 107 through rescue/squall/pump (health 6 → 4, water 5 → 0), arrival chain replayed the opening (B24); `promise.shipti.brother` still open | `2026-12-06-curious-cyprus-letter.md` |
| `palace-seal` | **played** | `arc.cyprus.kinyras-share/settled` (B21) | `2026-12-06-helper-palace-seal.md` |

**Counts after the second Phase-2 pass:** **12 of 13 checkpoints were played** in the browser
(4 of them on both sides of a pair); `cyprus-counter` is a receipt and cannot re-run its
decision from its own state. **Every row in this map carries a settled class** — crossed, blocked
with a named blocker, `cost`, or `no path`; nothing is left open. Arc beats crossed
**11 of 25**, arc beats lost to `B21` **7** (the seventh is Emar's refusal, E2, §9); contracts
**0 of 11** — still no checkpoint carries a contract record.

The plan's named pairs: **Sibtu settled vs refused** ✔ both played; **errand answered vs
refused** ✔ both played; **self passage vs carrier** ✔ both played with measured deltas;
**Kinyras counter-offer accepted vs refused** ✔ **both played from `cyprus-market`** — at his
price (24) and, after *Does it matter?* raised respect, the successful haggle (36, node `hard`,
100 → 136 silver) — which is exactly the state `cyprus-counter` ships with.

## 8. Bugs filed from the second Phase-2 pass

| ID | Finding | Verdict | File & line |
| --- | --- | --- | --- |
| **B23** | A pending scene whose dialogue id no longer exists **soft-locks the run**: the header says "A scene is waiting. Answer to use the other screens.", the panel says "Nothing is waiting.", and no control resolves the scene or passes the day. Reproduced on `sibtu-news`, whose save points at `dlg.travel.squall` (deleted; now `dlg.road.weather`). | **valid, major** | the scene panel's empty state and the pending-resolution path — `src/ui/` scene surface + `src/engine/views/` pending selector; the id itself: `src/content/packs/slice/dialogues/road-weather.json` (renamed from `travel-squall.json`) |
| **B24** | Arriving at **Ugarit** at day 107 replays **`dlg.slice.opening`** — the game's opening scene — before the gate scene: "You are a trader. Courier, translator and creditor…", "Stand a moment, and name what I am here for", and "Nobody on this mole does [know you]" after Sibtu, Amnit and Hannu have all met you. | **valid** | `src/content/packs/slice/events/ugarit-arrival.json` fires `scene: dlg.slice.opening` with no once/return guard; `src/content/packs/slice/dialogues/slice-opening.json` |
| Copper offer's haggle is a hidden two-state choice | The lag line is refused with a good note ("He does not respect you enough…") and nothing tells you *Does it matter?* is what unlocks it | **valid, minor** | `src/content/packs/slice/dialogues/cyprus-kinyras-meeting.json:96` (the only `respect` source) + `cyprus-copper-offer.json` `thirty-six-or-i` conditions |
| Trade rows look unlabelled | Not a bug — my selector read the `td` not the `tr`; the row carries name, unit, buy, sell, stock, carried and loss | **not a bug (driver error)** | `src/ui/place.ts` market table |
| Four passage cards all named "Book a place" | Accessible name identical on four different fares (8 / 14 / 1 shekel, one departing in 6 days) | **valid, minor** | passage sheet in `src/ui/` (the card heading and the button are separate nodes) |
| Opening gate: mapping a dishonest weighing | Shading the scale records `deed…/bargained` + a journal line but moves **no honor and no crime** | **valid, small — joins B19** | `src/content/packs/slice/dialogues/ugarit-market-weighing.json` (`shade` node effects) |

## 9. Phase 3 — fresh-seed hand runs (this pass)

Five hand runs on fresh seeds, none of them `run01`–`run03`, none of them a checkpoint restore:
**G1** gentle `phase3-emar-11` (aims), **P1** perilous `phase3-perilous-11`, **E1/B1/K1** the
travel attempts from G1, **C1** crime/honor, and **E2** gentle `phase3-emar-21` — the run that
found the road gate (`unlockRoute` from Tiro) and carried Emar's arc to its refusal. Reports:
`2026-12-06-hand-gentle-aims-G1.md`, `-hand-perilous-P1.md`, `-hand-emar-E1.md`,
`-hand-byblos-B1.md`, `-hand-kadesh-K1.md`, `-hand-crime-honor-C1.md`, `-hand-emar-E2.md`.

| Branch | Class | Mark or reason from the run |
| --- | --- | --- |
| **aim path — second aim offered** | **crossed** | `aim.letters` + `aim.crossing`; journal `journal.slice.aim-letters`, `journal.slice.aim-crossing`; "That is already the direction you chose." (`slice-opening.json:73`, `:90`) |
| difficulty `gentle` / `perilous` | **crossed** | gentle 60 shekels · 8/8; perilous 24 shekels · **6/8**; first decision identical in both |
| **`route.ugarit-emar/mode.caravan`** | **crossed (E2)** | Tiro: *What will it cost?* → *I will think on it.* (`route.ugarit-cyprus`) then *What about the road inland?* → *Then I will ask about it when the caravan is full.* (**`route.ugarit-emar`**). Elders' caravan booked **9 shekels**, `service.emar.caravan`, `mode.caravan`, `departureDay 2`; boarded day 2, **arrived Emar day 15**; days 4/11/13/14 road scenes all resolved |
| **`arc.emar.temple-count/resolve` / `/refused` / `/settled`** | **crossed (E2, E4, E5)** | Court day 16: arc `player-present`. *Say nothing and let the palace copy stand.* → **`emar.count-silent`**; *Let Bēlessunu give the count in her own voice.* → **`emar.count-told` + `emar.count-hers`**. On `a22f689` (E2) day 17 went `refused` with the scene lost; **at HEAD both scenes play on the pass to day 18 — E4 closed `promise.emar.count` as `broken`, E5 closed it as `settled` (`closedDay: 18` for both)** |
| `route.cyprus-byblos`, `abiram.met`, `contract.byblos.cedar-road` | **cost** | Not a gate any more — E2 proved the Cyprus leg bookable from a fresh seed; Byblos is a two-leg hand run, and its resolve additionally needs `act1.seen.kadesh` |
| `route.byblos-kadesh`, `arc.kadesh.oath/*`, `contract.kadesh.grain-ford` | **cost** | three legs out (Ugarit → Cyprus → Byblos → Kadesh), each with a passage, a day count and a purse |
| `crime.ugarit.market-steal`, `honor.steal.market` | **cost** | the market sheet offers Buy / Sell only — no theft action |
| honor refusal at Amnit's scale | **cost (offered, not taken)** | option seen: "Say you will not call another person's weight." |

**New findings from Phase 3** (full triage in the main report's §14):

| ID | Finding | Verdict | File & line |
| --- | --- | --- | --- |
| **B25** | On the dev server instance on `:5173` the app rendered an empty `#root` — no text, no controls, no console error — with and without a save; a second dev server started fresh on `:5175` rendered normally. | **unverified — dev-server/HMR artefact, not filed as a game bug** (same family as B17) | `vite` dev-server state; not reproducible on a fresh process |
| **B26** | A new journey does not clear the saved one: after typing seed `phase3-emar-11`, choosing gentle and pressing *Step ashore*, the run resumed the **previous** save (`scenario-001`, wanderer, day 93, 98 silver). Two keys persist — `SAVE_KEY` and `AUTOSAVE_KEY` — and only clearing both gives a real fresh start. | **valid — the form silently continues an old journey** | `src/store/gameStore.ts:47-48` (both keys), `:392` (`start`), `:165` (`hasSavedJourney`); `src/ui/App.tsx:331`, `:706` |
| Harbor panel's *Go down to the harbor* did not open the harbor page (three presses) | **not a bug — driver error, superseded by E2** | second look: the button is real (`visitPlace(harbour.id)`, `src/ui/App.tsx:3491-3498`) and the harbor page opens from the harbor **mark** (`aria-label="The harbor"`), where *Speak* lists Hannu and Tiro. My synthetic click on the sheet button was ignored; no code fault. Withdrawn |
| **Caravan lands you at Emar on zero water** | **valid, small — tuning, not a state error** | `phase3-emar-21` arrives day 15 with **water 0 (`THIRSTY`)** and food 2; 13 days at 3 legs × water 2 spends a 5-water start. Nothing in the passage card warns; the toll on day 14 takes the last spare coin | `src/content/packs/slice/routes/ugarit-emar.json` (`mode.caravan.provisions: 2`, `supplies.water: 2` per leg) |

**No path at all** (kept separate from cost, and not counted against coverage):
`evt.cyprus.arrival-news` has no refused side — it is an effects-only storylet, so "news not
delivered" is not a branch the content contains; `conflict.halys` still has no route in the
Act I network; and every arc or contract that needs **Byblos, Kadesh or further west** remains
outside the routes a single hand run can pay for in this build. (Emar is no longer in this
group: E2 entered its arc and crossed the refusal.)

## 10. Discoverability notes — content, not bugs

These are **not filed as bugs and carry no B-number**. Nothing fails: the state is correct, the
scenes render, the grants fire. What is wrong is *where the grant sits and how little is said
about it* — a content and copy matter, decided in `src/content/packs/slice/dialogues/`.

### D1 — a road is learned by declining, and nothing announces it

Observed in E2, then read from the tree.

1. **The grant is on the refusal.** `route.ugarit-cyprus` is granted by *"I will think on it."*
   (`ugarit-tiro-passage.json`, `price` node). That option reads as *leave without committing*,
   so a player shopping for passage is steered away from the one choice that works. The
   companion grant, *"I would sooner work aboard than sit idle."*, is gated on
   `languageAtLeast lang.akkadian basic`.
2. **A second road hides behind an invisible re-entry.** `route.ugarit-emar` sits on the
   `again` node, and `again` is reached only through the dialogue's `entries` when `met.tiro`
   is already set — i.e. **close the conversation and Speak again**. Nothing says that
   re-entering a conversation yields new options.
3. **No grant is ever acknowledged.** `grep knownRoutes src/ui` finds exactly one use, the
   harbour hint at `App.tsx:1496`; there is no toast, no journal line and no "new" mark. The
   arrival events unlock every onward leg the same way — `cyprus-arrival.json`,
   `byblos-arrival.json`, `kadesh-arrival.json` — and of those only Cyprus carries journal
   text, about arriving rather than about now knowing the road.
4. **The clearest instruction comes after the puzzle.** `App.tsx:1496` ("Ask the harbor master
   about a crossing. You need to know a route before the map offers it.") is on the harbour
   card, i.e. only once the harbour is already open. The empty Roads panel (`:3481`) is honest
   and names the mechanism, but makes the player translate "a master at the harbor" into
   *open the mark, Speak, then pick the pessimistic option*.

There is a second source for the inland road — `amnit-meeting.json`, node `harbour`, *"Which
road goes inland?"* — but it is gated on `amnit.met` and is just as unannounced.

**Recommendation (content only, no engine work):** echo the grant (a journal line or a
"road learned" line in the Roads panel); duplicate the grant onto an accepting choice so no
route is learnable only by saying no; put *"What about the road inland?"* on `greet` rather
than only on `again`, or have Tiro mention the inland road in his price speech; leave the empty
state as written, it is the strongest copy in the flow.

**Why it is worth writing down at all:** this one content decision cost an entire playtesting
phase, and the failure is silent — the player concludes the build is empty, not that they
missed a line.
