# Issues — 2026-12-13 browser pass

**Session type: agent session (not human evidence).** Every entry was met in the browser on
HEAD `8e31260` with the tree dirty. Nothing was fixed in the session. Severity is what one
reader lost, not a schedule: `major` changes a decision or breaks the fiction, `minor` costs
time or confidence, `cosmetic` is a wording or format wart.

## R1 — "Set out" on a mode row always refuses (major)

- **Where:** Roads sheet → "Ways to go", any route that also offers services. Met at Ugarit
  (Coastal) and on the Argolid road (Caravan).
- **Steps:** open the harbor card → See the roads you know → the Cyprus crossing → press
  "Set out" on the row marked "Short / Coastal / Any day".
- **Expected:** the crossing begins, as it does for a self-paced route (Carchemish → Emar
  departed on the same button).
- **Actual:** a status line, "Take a place aboard before you travel.", nothing else. The row
  offers no "Book a place", so that mode cannot be taken at all.
- **Cause, from outside:** the reducer rejects a mode travel when the route has services
  (`src/engine/kernel/reduce.ts:487`); the UI gives every mode row an enabled "Set out"
  (`src/ui/RoadsScreen.tsx:283`). The 2026-12-07 pass filed the same behaviour as N2 and the
  button is still enabled.
- **Evidence:** Ugarit, day 1, purse 29; the status region held the message. Argolid road,
  day 10, purse 122, same message.
- **Fix direction:** hide mode rows on a route that has services, or make "Set out" book the
  nearest service. Do not leave an enabled control whose only outcome is a refusal.

## R2 — the Act I inciting scene plays at sea (major)

- **Where:** `dlg.act1.dying-man`, fired on day 3 of the Cyprus crossing; then `dlg.act1.bag`
  on the same boat, days 5–6.
- **Steps:** cold start, seed `quern-and-quince-97` → book the merchant sailing → board →
  Continue through the two journey beats.
- **Expected:** the dying man is met on a road out of Ugarit, with a path, a cistern and rocks
  that keep the day's heat; his closing answer takes the traveller toward Mycenae.
- **Actual:** the scene presents while the header reads "The Cyprus crossing". Its answer,
  "Go on toward Mycenae. Costs 2 days", advances the crossing from day 3 to day 5 without
  leaving the boat, and the bag scene follows on the boat. It is the first thing a player who
  walks to the harbor does.
- **Cause, from outside:** `src/content/packs/slice/events/act1-dying-man.json` has
  `"place": "anywhere"` and the reason "The dying man is met on whatever road the traveller
  takes out of the first port". A sea leg is not a road out of the port; the scene is scheduled
  for the day after the Ugarit arrival regardless of where the traveller is.
- **Evidence:** header "The Cyprus crossing" at day 3 and at day 5; scene text quoted in
  `01-s1-cold-start.md`.
- **Fix direction:** give the event a condition on being on a land leg or in a destination
  (or a `place` that excludes `route.*` sea legs), and keep a fallback so the promise is still
  met if the player sails first. The fixture `m9j-dying-man` already plays the scene from a
  land start.

## R3 — borrowed-life jobs are silent and the yard text never updates (major)

- **Where:** `dlg.act1.borrowed-life`, node `work`, and the Iphigenia beat after `evening`.
- **Steps:** checkpoint `mycena-door` → "Say his name first" → "Come inside" → "Say you will be
  him" → "Sit down on his bed" → "Ask what wants doing first" → mend the press, bring the
  bread, fill the jar.
- **Expected:** each answer says what it bought (the choices already carry `outcome` lines),
  and the yard stops listing work that is done.
- **Actual:** each answer removes itself, changes one counter, and returns to the same node
  with the same three sentences: the press still leaks, the bread is still in the oven, the jar
  is still cracked. No prose appears after any of them. "Let her look." behaves the same way.
- **Cause, from outside:** the three answers return to `work` and the node text is static;
  `outcome` is not rendered on this screen.
- **Evidence:** health 8→7, food 5→4, water 5→4 across the three presses; text unchanged.
  The deterministic pre-pass agrees: `pnpm playtest:review -- --persona curious` (exit 0) names
  "Unavailable answer has no player-facing reason at dlg.act1.borrowed-life:work" as its first
  recommendation. That is machine evidence and not a session; the browser run is the
  confirmation.
- **Fix direction:** one short return node per job, or render the `outcome` line in the scene
  log. The counter alone is not a consequence a reader can feel.

## R4 — the main thread is not in the Journal (major) — **decided 2026-12-14**

- **Where:** Journal after the Act I curtain; the Act I card on the map.
- **Steps:** play `mycena-door` to the curtain (S2), open Journal.
- **Expected:** the promise to Alkmene (keep being him for good) is an obligation a player can
  see: open, then closed or failed at the naming.
- **Actual:** the Journal reads "Threads 0". The Act I card reads "0 threads closed or failed".
  The four journal entries for the thread are all present. An old save that reached the same
  curtain with more behind it read "2 threads closed or failed", so the count follows promises
  other arcs closed, never the main thread.
- **Contrast:** the Carchemish register arc does enter the ledger. After Zida writes the name,
  the Journal reads "Threads 1" with "The name in the register" already CLOSED, and the map
  card counts it. The mechanism is not broken; the main thread is the one that never becomes a
  promise record. `06-s5-checkpoint-sweep.md` has the quotes.
- **Cause, from outside:** the thread is recorded as flags and journal entries, not as a
  promise record; the card counts promise threads (`src/ui/MapScreen.tsx:991`).
- **Decision (ADR-0104):** record the main thread as a promise. Taking the bag opens
  `promise.act1.bag`, owed to Alkmene; handing it over at her door settles it. The Journal and
  the Act I card read that record through the same derived view, so the card counts a record
  that exists. The same ADR says a thread is shown only after it is given, and a refusal names
  the whole rule it tests. `src/content/thread-granting.test.ts` holds all three.

## R5 — two date formats on one screen (minor)

- **Where:** the Act I card at Mycenae, under a header that reads "MONTH 5 · DAY 12".
- **Actual:** "Day 131". The card uses the day of the year; the header uses month and day.
- **Fix direction:** print the header's format, or label the number ("day 131 of the year").

## R6 — the cloth is tied twice (minor)

- **Where:** `dlg.act1.season`, the beat after the old woman dies.
- **Actual:** "Alkmene closes her eyes and ties the cloth herself" is followed by the answer
  "Take the cloth and finish it."
- **Fix direction:** name the thing that is unfinished (the shroud, the washing, the folding),
  or let Alkmene hand it over instead of tying it.

## R7 — the place words do not match the cards (minor)

- **Where:** Carchemish local map and its cards.
- **Actual:** the key reads "quarter · landing · market · high city · temple"; the river gate's
  card header says "CARCHEMISH · QUARTER"; the landing's says "CARCHEMISH · HARBOR".
- **Fix direction:** give the key the words the cards use, or add "gate" and "harbor" to the
  key. The 2026-12-09 pass fixed the same class of mismatch at Ugarit.

## R8 — the harbor hint promises a crossing the card does not hold (minor)

- **Where:** "Next step" line at the harbor, after Tiro names the fare.
- **Actual:** "Choose a crossing from the harbor card"; the card has "See the roads you know",
  "Work a day on the quay", two people and a crime, and no crossing. The crossing is one level
  down, in the Roads sheet.
- **Fix direction:** "Open the roads you know and choose a crossing", or put the learned
  crossing on the card as a row.

## R9 — the departure buys bread the pack does not get (minor)

- **Where:** `dlg.road.departure` node `road-long`, used by both the Emar and the Argolid road.
- **Actual:** "You buy bread for more days than you can carry in one hand and stow it in the
  pack", while FOOD reads 4 (Emar) or 0 and HUNGRY (Argolid). Nothing in the leg restores food.
- **Fix direction:** either the departure should top up food to what the copy says, or the copy
  should not promise bread on a leg that has none.

## R10 — the shepherd's track is promised and cannot be taken (minor)

- **Where:** the dry-well scene on the river road, after sharing water.
- **Actual:** the man draws a shorter track, the wind takes it, and there is no answer to look
  for the stones and no later scene that remembers it.
- **Fix direction:** add the answer ("Look for the stones") with a small effect, or cut the
  offer to what the scene can keep.

## R11 — checkpoints promise branches their saves do not hold (minor)

- **Where:** `road-conflict`, `curtain-kept` and `curtain-road` in
  `tools/playtest/checkpoints.json`.
- **Actual, `road-conflict`:** the description says "the first road scene is open and the bandit
  fight lies ahead"; the save resumes on the Pylos map with no scene, day 10 of month 6, and the
  road drawn from it reached Mycenae twice without a conflict. The scenario the row replays
  (`m9-act1-road`) has no conflict command at all, so no step count can put the fight at the
  front — the ambush is a weighted storylet (`evt.act1.road-ambush`), not a scripted step.
- **Actual, `curtain-kept` and `curtain-road`:** both descriptions say the curtain gate is
  answered; both saves open on the unanswered gate, with "Name what you are carrying" and
  "Leave the names for the road" on screen. The endings behind them are fine.
- **Fix direction:** describe the state the prefix produces (map, day, purse), or give the
  conflict row a scenario that scripts the ambush. `cyprus-arrival` and `sibtu-news` were
  repaired for the same reason in the 2026-12-09 pass.

## R12 — a heading with a negative under it (cosmetic)

- **Where:** the Emar reading on the world map.
- **Actual:** "Work waiting here" followed by "No work for you in Emar."
- **Fix direction:** drop the heading when there is no work, or say "Nothing waiting here".

## R13 — a lion is addressed as "them" (cosmetic)

- **Where:** the lion conflict on the Kadesh → Hattusa road, `A LION IN SPRING`.
- **Actual:** the fight action reads "Draw on them. Talk and pay end here." on an animal the
  same screen calls "Animal" and "it" ("It is thin from winter"). The section header above it,
  "There is no honor in this", is animal-specific and correct, so the wording knows what it is
  looking at; only the shared action label is not.
- **Fix direction:** give the animal conflict its own draw line ("Draw on it"), or make the
  label depend on the enemy type.

## Observed, not filed

- Arrival at Cyprus kept WATER 0 and THIRSTY while the harbor copy offers no refill; the market's
  free "Draw water" is the only answer. This may be intended scarcity, but the arrival does not
  say so.
- The arrival plate at Ugarit reads "after dark… low moon" while the header is a raining day 1.
- The "Stock" column does not fall when you buy. ADR-0036 says a trade never depletes stock and
  the number is an authored band, so this is by design; the column label still reads as live
  inventory.
- A pointer click on a local-map mark did nothing twice (Carchemish, Mycenae), while keyboard
  Enter on the same mark worked and a pointer click on the Ugarit mark worked. Recorded as the
  known harness artefact; a human should confirm the mouse path.
- The bandit fight is presented over a day card that is still waiting ("THE ROAD …, Next:
  Hattusa, Continue"). The card's Continue stays in the accessibility tree under the conflict,
  and the conflict is what has to be answered. Nothing misbehaved in this run, and Tab order
  was not tested, so this is a note for a keyboard pass rather than a filed defect.
- The fight moved health 5 → 2 across three exchanges and never printed the damage. The lion
  was then met at 2/8 with the same options as at 5/8; no warning about the health band.

## Closed since this pass (2026-12-13, later in the day)

- **R5 — closed.** The Act I card now prints the rail's own date format (`formatDisplayDate`), so the
  card and the header show one date, not a month-and-day beside a day of the year.
- **R7 — closed.** The place card takes its kind word from `LOCAL_MARK_KEY`, the table the quarter's
  key is drawn from, so the landing reads "landing" on the card as it does in the key.
- **R8 — closed.** The harbor hint now reads "Open the roads you know and choose a crossing": the
  crossing is one level down, and the hint says so.
- **R11 — closed.** The three descriptions now name the state the prefix produces; `road-conflict`
  says the ambush is a weighted beat that may or may not come, and the two curtain rows say the gate
  is unanswered and which answer leads to which ending.
- **R12 — closed.** "Work waiting here" is printed only when there is work; the sentence under it
  carries the empty case.
- **R13 — closed.** `drawTitle` and `parleyLine` read the enemy's disposition, so an animal is drawn
  on as "it" and its line does not promise talk.

## R2 — closed: a scene staged `anywhere` waits for a stage

No prose changed, so no plate was re-sealed. `stageableNow` in `src/engine/narrative/scheduler.ts`
keeps a due scene staged `anywhere` in the queue while the traveller is on a route of kind `sea`,
and it opens at the next port or on the next road leg. The rule is written as ADR-0100. The Act I
dying man and the bag scene are both covered, because the rule reads the event, not the id. Four
whole-slice fixtures that are not about the Act I opening now set `act1.seen.dying-man` in `start`,
the convention M9j used: `slice-act-one`, `slice-crossing-amnit`, `slice-travel-alternates` and
`slice-travel-sleep-outside`. `scheduler.test.ts` proves both halves.

## R3 — closed: an answer that keeps its scene open still speaks

No prose changed, so no plate was re-sealed. The store now keeps the answered choice's `outcome` as
`answerOutcome: { node, text }`, and `SceneScreen` reads it under the prose while that same node is in
front of it, styled by the same rule as the exit card's outcome line. Picking a job on the borrowed
life's work list prints its authored line ("The seam holds, and your hands are split by noon.") and
the rail still shows the health, food or water it cost. `gameStore.test.ts` and
`App.scene.dom.test.tsx` drive the press answer through the real screen.

## R6 — closed: the cloth is tied once

Plates read: `art.mycenae.megaron` (a hall with a burning hearth and two figures standing still;
verdict pass) and `art.mycena.grave` (the grave circle at dusk; verdict residual, its two named
residuals unchanged). `dlg.act1.season:end` no longer has Alkmene tie the cloth: she dies, the room
holds still, and she says the grave is below the wall and the cloth is on the peg. The second answer
now reads "Take the cloth and tie the shroud." — one tie, one wording, one place. Both plates were
re-sealed against the new passage (`ba8e25a8a5be74d5`) with a 2026-12-13 date, and no other plate's
seal moved.

## R9 — closed: the bread reaches the pack

No prose changed, so no plate was re-sealed. Both answers at `dlg.road.departure:road-long` now carry
`{ "food": 2 }`, the bread the node says is bought. The scene's own plates (`art.travel.master-pays`)
still match the words beside them, so their seals stand. `src/content/road-browser-pass.test.ts`
walks the inland road with the player's own commands, answers the setting-out beat, and reads Food
+2 on the state that comes back.

## R10 — closed: the shepherd's track can be taken

No prose changed, so no plate was re-sealed. The dry well's shared-water node gains the answer "Look
for the stones he drew", which pays a day's water (`{ "water": 1 }`) and says the track is shorter.
The scene's plates (`art.travel.water-jar`, `art.travel.words`) are unchanged and still sealed. The
answer is drawn from the road storylet deck, so `coverage:choices` baselines it with that reason.
`src/content/road-browser-pass.test.ts` puts the well in front of a walking traveller, takes the
track, and reads Water 3 → 4 as the scene closes.

**Still open: R4 only.** The main thread is recorded as flags and journal entries, not as a promise
record, so the Journal reads "Threads 0" after the Act I curtain. Recording it as a promise or
changing the card's line are both real design choices, and neither is taken here.
