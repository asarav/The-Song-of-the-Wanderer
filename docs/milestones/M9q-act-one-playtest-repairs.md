**Status:** closed, T01 included · 2026-12-13, amended 2026-12-14. Every row below has an outcome; see
"Outcomes, 2026-12-14" at the end for what changed in the game and what proof exists. **T01's design
question is settled: ADR-0104 makes the Act I thread a promise record**, and the task implements it.
**M10 remains the active milestone**; this file was the queue behind it.

## Tasks

### M9q-T01 — A thread appears only when it is given

Findings G1, G31. Owner of the design question: `2026-12-13-browser-pass/05-issues.md` R4.

- [x] Give a thread its giver at the node that offers it, and create it only on the answer that
      accepts (G1: P1 — "The gate errand · GIVEN BY Hannu" after saying nothing to him; and "Tell Shipti's
      brother in Ugarit that she has not forgiven him" invented after a promise to collect a tablet).
      Done 2026-12-14: an arc row needs a presented beat (`thread.known`), never a known owner;
      old saves are backfilled by the v25 migration.
- [x] Make the Act I card count the threads the run closed, failed or left open, and name them
      (G1: the card read "0 threads closed or failed" after the grain contract was paid). Done
      2026-12-14: the main thread is `promise.act1.bag`, opened on taking the bag and settled at
      Alkmene's door, so the card counts a real record (ADR-0104).
- [x] Let Amnit answer the delivery line when the grain is in the hold, or say what is missing
      (G31: P1 — "I have the measure for the share" refused as "You have no measure, or no share open"
      with two measures carried; the same measures then paid Hannu 18 shekels at the harbour). Done
      2026-12-14: the answer and the note read one rule, "a share open and one measure of grain".
      `src/content/thread-granting.test.ts` carries the measure and asserts the answer is available.
      Walked in the browser 2026-12-14: with the share open and grain carried she says "The share is
      yours. You brought it in time."; after settlement the answer is disabled and the note reads
      "You need a share open and one measure of grain with you." — in both authored copies.

### M9q-T02 — The ending card is an ending, not a receipt

Finding G2.

- [x] Replace "The Nile is M10 work" with the next road in the world's words. The card now reads
      "What you carried and what you learned go with you." (`src/ui/MapScreen.tsx`).
- [x] Put the heading, the body and the counts on one card with no toast over them, at 1280 × 800
      and at the smallest text size. Done 2026-12-14: the shell renders no toast or day note while the
      card is open (`App.m9q.dom.test.tsx`). The 1280 × 800 capture at the smallest text is not taken;
      the card only appears after the curtain closes.

### M9q-T03 — One press, one outcome

Findings G3, G4.

- [x] Stage the dying man where the party is standing — the town edge, the road out, the cistern —
      not a mountain path reached from a town quarter (G3: P3, the workshop quarter day pass; P4 met
      him on the road out of Ugarit).
- [x] Hold a scene's outcome until the player presses Continue, so the next scene cannot replace it
      (G3, G4: P3 lost the man's death; P5 lost the oar).
- [x] Make "Take the oar" keep the oar and "Take a bale aboard" bring the bale aboard. Both now read
      the other branch's text (G4: P1, steps 18 and 26 — "The oar turns past the stern and is gone",
      "The bales fall behind, two by two").

### M9q-T04 — The helpful answer is answered

Finding G5.

- [x] Let "Ask what she needs done" produce Sibtu's offer, or say in her voice that the offer comes
      tomorrow (G5: P3, `sibtu-offer`; the checkpoint description still names the work-and-cloth
      branch).

### M9q-T05 — A known road can be booked and sailed

Findings G6, G10, G30.

- [x] Draw and list the road the save knows; do not say "You know of no crossings yet" over a route
      in the state (G6: P6, `byblos-road-present`, `kadesh-arrival`).
- [x] Show a booking after a resume on the map and the harbour card, with its sailing day and toll
      (G10: P5, second sitting).
- [x] Make the landfall's only exit a road to Mycenae, or name where it goes. "Go on toward
      Mycenae. Costs 2 days" spent two days and left the party at the harbour it came from, and the
      world map offered no Mycenae road (G30: P1, the landfall).

### M9q-T06 — The crossing sheet says one thing per column

Findings G7, G11.

- [x] Quote the days and the fare of the same passage in the road summary, or give a range with the
      range beside it (G7: P6, Hattusa → Rhodes, "3 days fastest · fares from 8"; the rows were
      3 days/12s and 4 days/8s).
- [x] Call health a cost, not a condition, and show the health the player lands with (G7: boarding
      took 4 health from 8 with no warning).
- [x] Put the days next to each fare in Tiro's own lines (G11: P4, P5 — "Eight if we hug the shore…
      fourteen if we go straight across").

### M9q-T07 — The market can be read, and can be used

Findings G8, G9, G14, G28.

- [x] Retire "You can count the silver, but not yet judge whether the price is fair" once the player
      has stood in a second market, and show the last price paid or asked there (G8: four of six
      players read it as a refusal).
- [x] Name the real blocker in the reason chip and recompute it after every trade (G9: "purse short"
      on a copper row where the hold was full).
- [x] Open the place card on the first click of a map mark, and stop telling the player to "choose a
      mark" once the mark is chosen (G14: P4, P5, P2 met the second click; P1 met the label on every card — "Choose a mark to enter it" appeared after the click that chose it).
      Done 2026-12-14 for the wording: the inspector hint now reads "The card is open: Go in takes
      you there." as soon as a mark is chosen. The first click already opens the place card; the
      second press is "Go in" on that card, which is the cockpit rule, not a dead click.
- [x] Let the inn sell a bed. The Cypriot inn shows no lodging action at all and says only that
      Shipti "cannot name you yet"; the only way to sleep is the map's "Rest three days" (G28: P1, the Cypriot inn).

### M9q-T08 — The prologue is shorter than the world

Finding G12.

- [x] Two pages of world, then the shore; the other seven lands wait in the Codex as they are
      learned (G12: P4, P5, P1 all slowed at the fourth court). Done 2026-12-14. The seven land pages
      this left open were authored in `9e3ec3e` — `codex.knossos`, `.mycena`, `.pylos`, `.rhodes`,
      `.kadesh`, `.hattusa` and `.carchemish` — so every land the prologue names has its page.

### M9q-T09 — The form fits one screen

Finding G13.

- [x] Put "Step ashore" above the road cards at 1280 × 800 and at the largest text size (G13: the
      page was 966 px tall in an 800 px window).

### M9q-T10 — The rail agrees with itself and with the weather

Findings G15, G16, G26.

- [x] Give each region its own weather lines, or drop the line when it says nothing (G15: "The hills
      behind the town have gone green" in five places).
- [x] Write "1 day" (G16: "WATER 1 DAYS").
- [x] Reconcile the dying man's "Your waterskin is empty" with the rail's five days of water, or
      make the scene spend them (G26: P1, the landfall — the line played twice with WATER 5 DAYS on the rail).

### M9q-T11 — Setting out reads as setting out

Finding G17.

- [x] Two or three departure beats chosen by ground, and no line that disagrees with the counters
      ("You buy bread for more days than you can carry in one hand" with food 0).

### M9q-T12 — The last press is a choice

Finding G24.

- [x] Give a one-option node a verb the player chooses, or end the scene without asking (G24: P3,
      P2, P1 — "Remember it.", "Leave him to the count.", "Let the road run on.").

### M9q-T13 — The archive answers the aim it is offered for

Finding G25.

- [x] Put something to read in the archive, or say why there is nothing today. With the aim "Learn
      what the scribes write", the archive offered no action, no person and an empty "Today at The
      archive" (G25: P1, the Ugarit archive).
- [x] Let the Ugaritic lesson change a refusal somewhere. The winter lot refuses "Read the tally…"
      with "You cannot read the hand", one screen after Amnit names "the Ugaritic to read the hand"
      as one of the three ways in, and one step after the lesson granted +15 xp (G25: P1, Amnit's winter
      lot).

### M9q-T14 — A sea leg is not a repeat of the last one

Finding G27.

- [x] Vary the crossing's opening: the boy, the bench and "the harbor wall is still close enough to
      touch" played word for word on the Cyprus and the cedar-coast legs (G27: P1, the Cyprus and cedar-coast crossings).

### M9q-T15 — A choice does not name what never happened

Finding G29.

- [x] Cut or set up Ada's "Ask what the morning she named actually is." She named no morning (G29: P1, Ada's smithy).
      Done 2026-12-14: the ask is now "Ask what the bench needs before the morning is out." Ada names
      the morning only after the promise is made, so the old wording asked about a thing she had not
      yet said.

### M9q-T16 — The plates carry their captions

Finding G18. **Needs the art decision in `docs/ASSETS.md` §1.4.**

- [x] Repaint or re-caption `art.hattusa.court`, `art.knossos.palace`, `art.travel.fishing-hull`, the
      dying man's plate and `art.ugarit.market`, or withdraw their `pass` seals (G18: six players,
      six moments; the ledger still seals two of them `pass`).
- [x] Show a portrait plate as a portrait. `art.emar.belessunu` is ~180 px centred in a 1,224 px
      band of flat beige (G19).

### M9q-T17 — The checkpoint tool builds and lands

Finding G20.

- [x] Fix the step count: `pnpm playtest:build` fails with "Checkpoint `sibtu-settled` asks for 10
      steps, but `m9-arc-sibtu-settled` has only 9" (`tools/playtest.ts:98`).
- [x] Open a loaded checkpoint at the moment the page promises, not on the title.

### M9q-T18 — The dev surface stays out of the play surface

Findings G21, G22, G23.

- [x] Hide "Skip to the story" outside a dev build (G21).
- [x] Let Kinyras' nine be taken after he names it, or do not name it (G22: P2 paid ten, heard nine,
      could not act).
- [x] Attribute or cut the elders' "Salt before food, and no question about the road until it is
      eaten" (G23: P1, Emar, no speaker). Cut 2026-12-14: the guest custom in `cultures/emar.json` now
      reads "Salt comes before food in Emar, and no one asks about the road until it is eaten." — a note
      on the place, not an unattributed line of speech.

### M9q-T19 — One encounter, one set of verbs

Finding G32.

- [x] Render the road watch once. The visible panel is duplicated, so a press by element reference
      resolves against a stale copy and nothing happens, while a press by screen position advances
      it (G32: P1, the Orontes road, night 23).
- [x] Give a stealth encounter stealth verbs. The panel read "Outlaws · Wary · At arm's length ·
      hurt" beside "They will not hear you now" and offered "hook its ankle" and "its shield arm"
      (G32). Closed 2026-12-14 as not reproducible: no stealth encounter exists in the engine or the
      content. Reopen it if one is authored.

### M9q-T20 — A road leg cannot strand the player

Finding G33.

- [x] Make work reachable where a leg lands, or price the leg so the purse survives it. At Kadesh,
      day 26, the purse was 0, water 0 and health 1, every way onward read "Fare short" or "Health 1
      of 2", and the nearest quay work was ten days back (G33: P1, Kadesh).
- A second case of the same class appeared on 2026-12-14 and is not this task: the Argolid road
  was reported to stop at `dlg.road.water` → `spring-filled`. It was filed as **M9r T1** (finding
  F5) and then withdrawn: the same build leaves the spring when the press lands on the answer, so
  no road repair was needed. This task stays closed on its own evidence.

### M9q-T21 — The plates load, so the art shows

Finding G34. **Fixed 2026-12-13. This one blocked the image log and every art review.**

- [x] Load the plate eagerly. At HEAD `a98731d` a plate was an `<img>` marked `loading="lazy"`
      inside a figure with no height, so it computed to 1.6 px tall; the browser never treated it as
      visible, never fetched it, and no plate appeared. `src/ui/ArtPlate.tsx` now renders
      `loading="eager"` with the reason in its header comment; one plate is on screen at a time, so
      nothing was being deferred.
- [x] Prove it from a cold start. With the dev server started fresh and the page loaded once, the
      prologue's plate is `complete`, 1,392 × 752 natural, and laid out at **682 × 272** in a
      1280 × 800 window — the band the first sitting drew, not a 2 px strip.
- [x] Add the check that would have caught it: one UI measurement asserting a scene plate is taller
      than 40 px with its image complete. (`pnpm ui:check` measures layout budgets, not this.)

## What this milestone does not do

- **It no longer waits on R4.** ADR-0104 settled it — the main thread is a promise record — and T01
  implements the decision.
- **It does not re-argue the art seals.** T16 asks the art record to decide; it does not overrule it.
- **It does not re-file a finding.** The reports hold the testimony, `07-issues.md` holds the
  routing table, and this file holds the repair. No id is written out twice.

### M9q-T23 — The blank tag can be asked about

Finding G36, from the supplementary walk after Kadesh (step 80a).

- [x] Let the player ask whose name the blank tag waits for (G36: the Mycenae gate gave two tags and
      no answer). Fixed 2026-12-14: `dlg.mycena.klymenos:account` now offers "Ask whose name the
      blank tag is waiting for", and the new `blank-tag` node gives the gate's rule — a house with no
      name still needs a tag, the gate writes the load and leaves the name, and the tag comes down if
      the caravan does not pay.

### M9q-T24 — An arrival is not the last arrival

Finding G37, from the supplementary walk (step 75a).

- [x] Vary the fourth gate. Knossos asked what the player carried in the same shape as the three
      arrivals before it, and the player pressed the first option to get past it (G37). Fixed
      2026-12-14: the gate officer asks for a name the steward knows, and says the cargo can wait.
      The yard — people whose word is not enough — is now the first thing the scene offers, not the
      fourth version of the same question.
- Evidence 2026-12-14: the guard would have caught it. Put the Ugarit cargo question back on the
  Knossos gate and `src/content/arrival-openings.test.ts` fails — "expected [ 'dlg.ugarit.arrival:gate', …(1) ]
  to have a length of 1 but got 2"; on the authored text it passes 3/3. Re-proven 2026-12-16 on
  the committed tree at `f72cbd7`: `pnpm -s vitest run src/content/arrival-openings.test.ts`
  passes 4/4 (1.83 s); the fourth test, covering every destination's arrival event, was added by
  the whole-content repair pass. Re-proven on 2026-12-17 on the playtest-fix tree: `pnpm -s vitest
run src/content/arrival-openings.test.ts` passes 4/4 (2.23 s), exit 0. G38 is closed by the user's decision of 2026-12-14 and is
  untouched.

### M9q-T25 — A stop can be left after one node — **withdrawn**

Finding G38, from the supplementary walk (step 74a).

- Withdrawn 2026-12-14 by the user's decision (project owner). Three nodes to a verdict is the
  authored length of the Rhodes stop, and a stop can be left from the map at any time. The row
  stays in `07-issues.md` as testimony; nothing is repaired.

### M9q-T22 — Kadesh has nowhere to buy water — **closed, not reproducible**

Finding G35. Owner of the design question: the Kadesh destination file.

- Closed 2026-12-14. The ford market has been a `market` place with grain, oil, textile and copper
  since M9 (`90ed553`), with its own mark on the local map and Amat in it; the Orontes gives water.
  No repair is needed. The run that reached Kadesh with 0 shekels and health 1 is G33, and that was
  fixed under T20.

### M9q-T26 — Two checkpoint cards disagreed with their saves — **fixed**

Finding F1, from the ten-playstyle pass of 2026-12-14
(`docs/playtests/agent/2026-12-14-ten-playstyles/12-findings.md`).

- [x] `ugarit-arrival`: the card said 120 silver; the save and the screen show 117. The card
      now reads 117 (`tools/playtest/checkpoints.json`, rebuilt). The description was wrong;
      the save and the game were right.
- [x] `crossing-journey`: the card promised "a journey scene is waiting on the boat". The save
      holds a paid booking — `Place held: The master's packet · Ugarit → The Cypriot harbor ·
sails today · fare paid 14 shekels` — and no pending scene. The card now names the
      booking and says to board at the harbour.
- [x] Withdrawn: "`sibtu-offer` opens nothing". It opens Sibtu at the loom with a `Continue`.
      The earlier report was a harness fault (it waited for a choice button or a day-pass).
- [x] Add a test that reads every checkpoint save and fails when a description's purse,
      location or booking disagrees with the state. Done 2026-12-15: `tools/playtest.test.ts`
      "describes the save it loads: purse, standing place, booking, waiting scene" replays every
      prefix and reads the description against the state. It found a third stale card, so
      `ugarit-arrival` now reads 117 silver, `hattusa-arrival` 64 shekels, and
      `crossing-journey` names the held booking and says no scene is open.
- [x] Reopen the ledger after a delivery. It was read on 2026-12-14 and shows the row
      `delivery · completed`, the cargo `2 × Grain to Ugarit for Hannu. 18 shekels`, and the payment
      day `paid Year 1230 BCE · month 4 · day 1` (`06-orhan.md`). Honor stayed
      `An ordinary traveler.` The "did not open" was a press aimed while the scene-exit card was
      still settling, not a fault in the ledger.
- [x] Add a test that reads a delivered save and asserts the contract row renders `completed`.
      Done 2026-12-15: `src/ui/App.contract-delivered.dom.test.tsx` replays `slice-contract-grain`
      through the runner and renders the People screen; the row reads `completed` and `paid`.

### M9q-T27 — An answer that cannot work returns the same scene — **fixed 2026-12-15**

Finding F2, from the ten-playstyle pass of 2026-12-14
(`docs/playtests/agent/2026-12-14-ten-playstyles/12-findings.md`, session 09).

- [x] Make `dlg.ugarit.yada.queue`'s `Read the tablet yourself.` answer leave the scene or
      cost something. Fixed: `read-tablet` now grants its Ugaritic experience and moves to its
      own `read-it` node (`next: "read-it"`), so it no longer returns the identical six-answer
      queue.
- [x] Apply the same rule to the two priced answers that loop: `Take the steering oar and
bring her round. Costs 1 health` (`05-nadia.md`, four presses) and `Take an oar.
Costs 1 health` (two presses). Fixed: both carry `health: -1` and move on — to `after`
      (`road-sea-help-man-overboard.json`) and to `after-headwind` (`road-weather.json`).
- [x] Add a test that no scene answer whose note announces a limit returns the same node
      unchanged; it must redirect, refuse with a cost, or be absent. Add a second test that
      any answer labelled `Costs N health` either spends N health or does not appear. Done
      2026-12-15: `src/content/priced-answers.test.ts` (3 cases) holds both rules over every
      authored dialogue; the four self-looping work answers in `dlg.act1.borrowed-life` pass
      because each one sets its own flag and cost.

### M9q-T28 — Theft pays every press and no one answers — **fixed under M9r T3**

Finding F4, from the ten-playstyle pass of 2026-12-14
(`docs/playtests/agent/2026-12-14-ten-playstyles/08-tarek.md`). Repaired in
`docs/milestones/M9r-browser-pass-defects.md` T3 and seen in the app on `127.0.0.1:5173`:
`Take from the stall` pays once (109 → 112) and the second press is refused that day with the
crime's own `repeat` line, the purse flat at 112.

- [x] Give the market place card's `Take from the stall` a consequence. Done: one theft a day,
      kept in `player.flags['crime.day:<crime>']`, the refusal the crime's own `repeat` line
      (`market-steal.json`).
- [x] It must at least answer the crime pillar: a witness, a guard response, a regard loss, a
      ban from the stall, or a run-end risk. The audit for that pillar is `pnpm crime:audit`:
      3 crimes, 5 conflicts, 0 problems; the witnessed theft opens its guard conflict.
- [x] Add a test that a theft action cannot be taken twice in one day without a recorded
      consequence. Done: `src/engine/crime/engine.test.ts` — "allows one attempt a day, and the
      second finds the stall watched", which also checks the next day pays again.

### M9q-T29 — Withdrawn: the two checkpoints open and advance

Filed from sessions 07 and 10 as "no scene and no way out", then withdrawn on the same day.
Both checkpoints open on their maps, and `Pass a day` moves the calendar: Pylos day 10 → 11,
Carchemish day 4 → 6. The earlier "eighteen presses changed nothing" was the harness pressing
at stale coordinates. Nothing is repaired; the row stays as testimony.

- [x] One design question outlived the withdrawal: `Rest three days` at Pylos did nothing with
      water 0 and food 1, and said nothing. Closed 2026-12-15 as not in the shipped content: no
      action of that text exists in `src/content/packs` (`Rest three days`, `rest-three` and
      `three days` with rest find nothing), so there is no refusal to word. If an author adds
      such an answer later, the question reopens with that answer's author.

## Outcomes, 2026-12-14

Each line says what is true in the game now, not what the plan asked for. Proof is the test or
audit named in brackets.

- **T01 — done.** R4 is settled by ADR-0104: the main thread is a promise record, a thread is shown
  only after it is given, and a refusal names the whole rule. [src/content/thread-granting.test.ts]
- **T02 — done.** While the Act I card is open the shell renders no toast or day note, so the
  heading, the counts and the body are one `status` region. [App.m9q.dom.test.tsx] The 1280 x 800
  capture at the smallest text was not taken; the card only appears after the curtain closes.
- **T03 — done.** The dying man opens on the road out of town beside the cistern. `dlg.road.wreckage`
  splits into `after-cargo-took`/`after-cargo-left` and `after-oar-took`/`after-oar-left`, so taking
  the oar keeps the oar and taking the bale brings the bale aboard. An outcome is held on the scene
  exit card until Continue. [content:lint, simulate scenarios]
- **T04 — done.** `dlg.ugarit.sibtu.ask` gains `need-now` ("Say you have hands now, not tomorrow"),
  where she hands over the cloth and the five-shekel debt at once; the tomorrow path stays.
- **T05 — done.** A booking now prints on the map footer and on the harbour card as "Place held:
  <service> · from → to · sails <day> · fare paid <n>", so a resume shows it. A known route is never
  answered with "You know of no crossings yet". The landfall's exit is now "Walk on into town", with
  no two days spent going nowhere; the bag event still follows.
  [App.booking.dom.test.tsx, m9j-dying-man scenario]
- **T06 — done.** The road board quotes one passage's days and fares, as a range where the ways
  differ ("3–4 days · fares 8–12 shekels"), states health as a cost with the landing health, and
  Tiro's two prices now carry their days (eight and five days, fourteen and three).
- **T07 — done.** The "cannot judge whether the price is fair" line is gone; the market shows the
  last price once the player has traded. The row blocker checks hold, then purse, then the stall's
  own limit. The Cypriot inn sells a bed when its lodging gate is open. The map hint reads "The card
  is open: Go in takes you there" once a mark is chosen.
- **T08 — done, with one limit.** The prologue is five beats: two pages of world, then the shore;
  the seven court pages are gone. The claim that the other lands "wait in the Codex" was never made
  in copy and is not made now: only Ugarit, Cyprus, Emar and Carchemish have codex entries, and the
  seven new lands have none. Adding them is content work for M10, not a repair of this finding.
- **T09 — done.** "Step ashore" now sits above the difficulty cards, so the largest text at
  1280 x 800 does not hide the way in.
- **T10 — done.** Each region has its own weather lines; the rail says "1 day"; the dying man no
  longer says the waterskin is empty under a full rail.
- **T11 — done.** The long road buys bread for two days, matching the food the scene grants.
- **T12 — done.** Five one-option statements are player verbs now: `ugarit-arrival:work`,
  `ugarit-hannu-gate:wants`, `ugarit-yada-lesson:work`, `cyprus-kinyras-meeting:grain`,
  `act1-bag:close`.
- **T13 — done.** The archive says why the baskets are shut and names Yada on the step; the Ugaritic
  lesson grants enough for one lesson to open Amnit's "Read the tally" refusal.
- **T14 — done.** A route may now name its `departureVariant`, and the setting-out draw keeps that
  variant when it is named. `route.ugarit-byblos-sea` names `sea-short-b`, a new event and a new
  scene node where the traveller comes aboard last, after the jars, and takes an oar; the Cyprus
  crossing keeps `sea-short`. [src/content/sea-departure.test.ts: the two openings must differ, every
  named variant must exist, and no two sea routes may share a scene]
- **T15 — done.** Ada's ask names the bench, not a morning she has not named.
- **T16 — done.** `art.hattusa.court`, `art.knossos.palace`, `art.ugarit.market` and
  `art.travel.fishing-hull` are repainted; two seals are now honest residuals. `art.travel.passenger`
  is unsealed rather than repainted, because it carries twenty other passages and the dying scene
  needs its own plate. `art.emar.belessunu` has a portrait frame.
- **T17 — done.** `sibtu-settled` asks for 9 steps and `pnpm playtest:build` writes 44 checkpoints; a
  test replays every checkpoint prefix. A loaded checkpoint lands in the run, not on the title.
- **T18 — done.** The skip link reads "Skip to the main screen" and stays off-screen until focused;
  Kinyras' nine can be bought for nine shekels; the Emar salt line is a note on the place.
- **T19 — done.** The road watch renders once, and a test fails if a second "A conflict" region
  appears. The stealth-verb half is not reproducible: no stealth encounter exists in the engine or
  content. Reopen it if one is authored.
- **T20 — done.** The cause was the place card, not the economy: the engine has always allowed a
  day's work at a market, harbour or workshop, but the button showed only on a harbour. It now shows
  where the engine rule allows it. [stranded.test.ts Kadesh case, PlaceCard.work.test.tsx]
- **T21 — done.** A UI test asserts the plate is complete, eager and larger than 40 px, and
  `tools/ui-measure.ts` gains the browser check that fails on an unfetched plate.
- **T22 — closed, not reproducible.** The ford market exists with grain, oil, textile and copper, and
  the Orontes gives water.
- **T23, T24 — done.** The Mycenae blank tag can be asked about; the Knossos gate asks for a name.
- **T25 — withdrawn** by the owner.
