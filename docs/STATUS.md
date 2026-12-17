**The 2026-12-17 playtest fix plan is in the tree.** Layout now pins the title actions
below `Choose the road`, uses desktop width and shows whole plates without cover cropping.
Story fixes cover Belet's temple and arc, Hannu's sealed tablet, the dying man's reconsider
path and missing journal entry, Sibtu's thanks, the daytime three-beat opening, the shorter
arrival gate and Tiro's advice route unlock. Crime now shows deterministic witness state
and a `CrimeResultCard`; conflicts show person-aware labels, meters and last-exchange
feedback; the map names real blockers and keeps a refused trip open. Art repaints replaced
the malformed guards fight, gate fight, bandit fight, five wrong-woman Sibtu plates and the
workshop plate; Byblos dialogue uses Byblos plates. G37 stays proven by
`src/content/arrival-openings.test.ts` (4/4) and G38 stays closed as a non-issue.
The 2026-12-17 deep playtest fixed five more content faults (opening tally-board man,
Aleppo's duplicate tablet question and belt tablet, Miletus's premature tin question,
Tarsus's unnamed tin, and Sibtu's unasked assertion), refreshed locale and art-review
hashes, and updated the `coverage:choices` baseline and `mechanics.lock.json` for the
removed Miletus choice. Final clean `pnpm check`: **55/55 gates, exit 0**, 464.5 s wall
(315.7 s at reference speed, inside the 340 s budget), with `test:coverage` passing; G37
re-run 4/4 and `pnpm escort:gate:fast` 1/1 (39 cases) pass.

# Status

**The 2026-12-16 pre-human audit follow-up closed all five non-human open items**
(`docs/playtests/agent/2026-12-16-pre-human-audit/00-pre-human-audit.md`). World-map clicks now
resolve the nearest selectable place or known landmark in screen pixels with a 24 CSS px target
(`src/ui/mapHit.ts`, `MapSketch.tsx`), with unit and DOM tests and real clicks at 360 and 1280.
The Cyprus bench tomb and the ashlar ruin pay generic `good.textile`; the robbed tomb says "loose
pieces of silver"; the other wilds carry no cloth and no wild copy names coins (E5 ticked). The
`road-conflict` checkpoint now resumes at Pylos on day 159 with the Argolid route open and
`act1.ambush.road` unset (seed `road-conflict-001`), and the ambush was played with real clicks at
1280 and 360. The held-booking cancel clears the booking at 1280 and 360 (98 shekels and day
unchanged; the 14-shekel fare is forfeited). Audit evidence is tracked in `logs/final-check.md`
and `logs/review-verification.json`. G37 is proven by `arrival-openings.test.ts` (4/4); G38 stays
closed as a non-issue; `pnpm escort:gate:fast` (1/1, 39 cases) and `pnpm escort:gate` (5/5, 39
cases) pass. Final `pnpm check`: **55/55 gates, exit 0**, 501.4 s wall (269.1 s at reference speed, inside
the 340 s budget) — full output in
`docs/playtests/agent/2026-12-16-pre-human-audit/logs/final-check.md`. Human art sign-off,
local-water art, audio owner sign-off, copy read by a human and a human Act I play session stay
open.

**Act I ships fifteen destinations and the whole act can be played now.** Carchemish, Tarsus,
Aleppo, Miletus and Wilusa are all on `main`. **Miletus, Wilusa and Aleppo landed on `main` on
2026-12-15**, beside Carchemish and Tarsus (2026-12-14). The full gate on 2026-12-16 after the Act I gap repair and copy pass is
**55/55 gates in 451.3 s, exit 0** (305.0 s at reference speed, inside the 340 s budget).
The gate reads 15 destinations and 888 entities and the suite runs 274 scenarios and 3674
tests in 235 files, with every coverage floor held (129 engine modules).
**Knossos is now a post-palace town in every reachable text and in its codex (2026-12-15):**
its destination intro, old palace court, arrival, journal, events, faction and recurring people
name a local lord and his steward, and the old fact is
`knossos.wool-is-counted-in-the-old-storerooms`. On 2026-12-16 `art.knossos.hero` and
`.palace` were replaced with post-palace ruin takes (still `residual` with named defects),
while `art.knossos.record` kept its old take after the new take showed writing boards and a
roofed room; all three still read `residual` and human art sign-off stays open. **Aleppo's wool-count thread is recorded end to end:** `evt.aleppo.wool-count` →
`dlg.aleppo.wool-count`, nine scenarios, outcome flags `aleppo.wool-count.settled` / `.left`,
`journal.aleppo.wool`, `aleppo.wool-counted-by-bale`, `cast-threads.md` and
`act-one-threads-rebuilt.md` §10, pinned by `src/content/aleppo-wool-count.test.ts` (5 cases).
**The 2026-12-16 repaint pass installed 39 generated images** (42 built through `pnpm art:prompt`
with style v8 compact; 38 replacements plus the new `art.carchemish.night` plate; 3 rejected
takes kept their old plates). The catalog now has 373 plates: **213 pass, 160 residual, 321
named residual notes**. Four city plates now pass (`art.tarsus.temple`, `.landing`, `.tuwatta`,
`art.miletus.iasos`); the other installed plates stay `residual` with named defects
(crenellated walls, thatch or tiled roofs, triangular sails, columned temples, paper/books/
quills, later dress, signatures). The new `art.ugarit.sibtu-need-loom` now shows a mid-thirties
woman but stays residual (button placket, jointed frame loom, doorway ship) and unrouted.
`art.carchemish.night` serves Carchemish's night passage and four ambient passages; `art.emar.night`
is Emar-only. The image generator reached its 42-image limit during the pass, so further
retries wait; the 79-beat art debt stays within its 257 cap. All 42 attempts are under
`assets/exploratory/art-2026-12-16/` and the 38 replaced old plates under
`assets/exploratory/superseded/2026-12-16-art-repaint/`. `art:review --check` reads 373 plates,
373 reviewed, 0 problems; `art:ownership` passes 373/373; `art:ledger --check` reads 1515
beats, 0 missing, 0 stale, debt 79 (cap 257). **All five new cities own their ambience
since 2026-12-16:** Tarsus's four beds were built on 2026-12-15, and Miletus, Wilusa and
Aleppo each got four beds (`audio.ambient.<city>.gate`, `.market`, `.temple`, `.night`) from
`pnpm audio:build` on 2026-12-16 and wired in `src/ui/audio.ts`, so their day places are no
longer silent and their nights no longer fall back to the sea bed; routing tests cover all
three. `audio:check` reads 42 assets, 0 errors. The local-water art and the audio owner
sign-off for each new place are still human sign-off items.

**The 2026-12-16 cold-pass plan landed:** ambience defaults to 0.35 and a mix test holds music
above ambience; the title screen has its own Settings panel (music, ambience, text size, name
colour, Back); narrator copy names forefathers and distinct tongues; scene art sits in one
bounded frame with a scrolling reading column and choices keep their place on hover; every
choice intent has a cue (including `bargain`) and crimes carry a visible "Crime" tag; the
redundant opening aim screen is gone and the three first-step arrival choices open their
places directly through choice-level `nextDialogue`; local conversations return to the place
card with the outcome line, and Open quarter lands on the city card; the winter grain share
is named before its choice. Sibtu's bearded-man plate `art.ugarit.sibtu-need-loom` is rerouted
and recorded as residual with a canonical brief in `docs/design/act-one-character-art-briefs.md`
(now canon); replacement art waits on the image tool. The full Act I audit added
`pnpm clarity:audit` with tests, `src/content/character-art-consistency.test.ts`,
`src/ui/choice-semantics.test.tsx`, the cold scenario `slice-cold-act-one.json` and flow test,
`pnpm ui:tour` (740 nodes × 4 viewports), `pnpm ui:flow` (cold title-to-curtain flow,
first-step choices, local return, Open quarter), clarity rubric rules 8–10 and the playtest
README cold browser pass. Cold real-browser evidence is in
`docs/playtests/agent/2026-12-16-cold-act-one/` (24 screenshots at 360, 768 and 1280; report
`00-cold-act-one.md`). Blocked or human items stay as named: Sibtu replacement art (the
2026-12-16 retake stays residual), audio owner sign-off, and a human Act I play session.
**The 2026-12-16 Act I whole-content repair pass landed:** terminal scenes close inside the
scene with a closing step and one button (`Leave Amnit`, `End talk`), a visible and
accessible "Ends conversation" tag, no "Scene result" card, no top toast for dialogue
results and no dialogue in place sheets; dialogue and event copy is plain and literal,
terms are named before use and every choice names a concrete action. A due scene now waits
behind an open scene in the scheduler, ending a scene does not force the next day, work
shows a sticky note of pay, health and day, arrival follow-ups exist for every destination,
help hints dismiss and persist, multi-leg routes show legs and totals, wild map landmarks
open a place card, and route shortfalls show in red with the missing goods named. Four
terrain-matched land-road plates were added, then the 2026-12-16 repaint pass added one new
Carchemish night plate and replaced 38 takes (373 plates total, 213 pass, 160 residual, 321
residual notes); `dry-well` and four city plates pass, the rest of the new takes carry named
residuals. Browser captures of the
closing step, multi-leg card and wild card at 360 and 768 are in
`docs/playtests/agent/2026-12-16-act-one-repair/` with report `00-act-one-repair.md`.
Deferred payoffs and promise settling files are recorded in
`docs/design/act-one-deferred-payoffs.md`. G37 is proven by `arrival-openings.test.ts` (4/4
at `f72cbd7`); G38 is recorded as a non-issue; `pnpm escort:gate:fast` (1/1, 39 cases) and
`pnpm escort:gate` (5/5, 39 cases) both pass at `f72cbd7`. Human items stay open: city and
Knossos art residuals and sign-off (image generator limit reached after 42 takes), local-water
art, audio owner sign-off and a human Act I play session.
**The 2026-12-16 Act I gap repair, copy/transition pass and final playtests landed:** Ada's
smithy hub question now matches the bench ask, and the counsel engine has an optional `when`
condition so Sibtu's stale counsel line is hidden after `sibtu.cloth-settled`. Scene-less
storylets now show their authored title and description in a readable, dismissible day note;
Pylos's temple and evening storylets are covered by store and rendered UI tests. The day note
and outcome toasts use light text on their dark surfaces, the day note is centred and above
the map HUD, the scene toast sits above the stage, the Act I naming close has its own reply,
and the 360 enlarged-text navigation wraps instead of clipping Settings. The real browser
pass covered all fifteen destinations from a fresh Wanderer to the Act I curtain (day 328,
25 shekels, 2 threads closed, bag promise settled on day 318), 18 people/arc checks, a
low-purse pressure run with work, inn, market, theft, cave, a finished road conflict and
save/resume, and UI/night/evening probes at 360, 768 and 1280. Captures, logs and the report
are in `docs/playtests/agent/2026-12-16-act-one-final/` (`00-act-one-final.md`). Final
`pnpm check`: **55/55 gates, exit 0**, 451.3 s wall (305.0 s at reference speed, inside
the 340 s budget). Human item sign-off, copy read, art sign-off, local-water art and a
human play session stay open.

**The 2026-12-16 pre-human Act I bug hunt landed:** a real-browser agent pass opened the cold
start, all 44 checkpoints, all 15 destinations at 360/768/1280, deep Ugarit/Cyprus/wild/Sibtu
runs, road journey and conflict, 1440/1920, the largest text size, 640×400 zoom, zero purse,
contracts, held booking and market theft. It fixed 13 defects: sidebar vitals wrapping and
phone visibility, place-link target size, hint/map/caption/feedback overlap and ledger
Dismiss, tab wrapping, the in-run Reading control and its two-control sync, boat copy
spacing, 360 roads overflow, phone quarter 3:2 marks, the Miletus market mark blocked by the
player ring, the short-screen map stage, terminal outcome lines for the curtain and
Carchemish register, devmap closure and the playtest favicon 404. Regression cases were added
in `layout.test.ts`, `App.m9q.dom.test.tsx`, `act1-closeout.test.ts` and
`carchemish-register.test.ts`; focused tests 52/52 and `pnpm typecheck` pass. Evidence is in
`docs/playtests/agent/2026-12-16-pre-human-audit/` (`00-pre-human-audit.md`, checklist, raw
findings, 325 captures). Final `pnpm check`: **55/55 gates, exit 0**, 401.9 s wall (326.1 s at
reference speed, inside the 340 s budget). Human art sign-off, local-water art, audio owner
sign-off, copy read and a human play session stay open.

**Every destination now has its own plates
(2026-12-15):** 27 new plates, nine each for Miletus, Wilusa and Aleppo, replace all borrowed
scenes and people, sealed in `content/art-reviews.json`; the ledger reads 368 reviewed plates,
0 problems, and `art:ownership` passes 368/368. The named residuals that remain on the new
plates are listed in `docs/ASSETS.md` §2.12.4. **A full-size review on 2026-12-15 found that
the 36 new city plates (Tarsus, Miletus, Wilusa, Aleppo) were made without the prompt builder
and mostly show later-period or modern objects; the owner also reported figures with extra
limbs.**
All 36 reviews now read `residual` with the named defect (`docs/ASSETS.md` §1.6), the old takes
are archived under `assets/exploratory/superseded/2026-12-15-art-repaint/`, and style v8 adds
the anatomy rule, extra-limb negatives and city+date place contracts for the four towns
(ADR-0106). **The repaint ran on 2026-12-16:** the image tool worked; 42 takes were built
through `pnpm art:prompt` (style v8 compact), 39 were installed (35 of the 36 city plates,
Knossos `hero`/`palace`, Sibtu `need-loom`, new Carchemish night) and 3 were rejected. The
early 2026-12-15 attempts timed out; the 2026-12-16 pass ended at the image generator's
42-image limit. The reachability guarantee now runs on the real
travel path: `src/content/destination-reachability.test.ts` starts from
`STARTING_PLACES` (`src/store/startingPlaces.ts`) through `newGame`, then takes each road
through `resolveExploreLeg`, `routeProblem` and `quoteTravel` (the checks behind the map's
`explore` command) on a day the road is open. That test found a real gate: roads whose first
mode is a caravan with no authored caravan service were refused on foot, which cut Aleppo and
Carchemish off from the chart. `footMode` in `src/engine/world/unknown.ts` now picks own pace
first (no caravan unless it is the only way), and the test passes 3/3. Carchemish's night
plate is now its own `art.carchemish.night` (2026-12-16; `art.emar.night` is Emar-only).
The escort gate passes both ways from a clean tree at `8affff0`
(2026-12-16): full 5/5 in 3.4 s (4.05 s wall), fast 1/1 in 3.0 s (3.79 s wall), 39 cases
each; the fast path skips only `content:lint`, `model:check`, `prose:lint` and `price:check`.
See `docs/TOOLING.md` §14.7 and `M9l-act-one-destinations.md` §"Open work".

**The M9q playtest queue is worked through (2026-12-14):** every finding from the 2026-12-13
whole-act pass now has a real repair in the game, not a tick on paper — the wreckage endings keep the
oar or the bale that was taken, Sibtu can be helped on the day, the crossing sheet quotes one
passage's days and fares, a booking survives a resume, the Cypriot inn sells a bed, the way in sits
above the difficulty cards, the prologue is five beats, one press gives one outcome, Kinyras' nine
can be bought, Kadesh work is reachable from its own place card, and six plates were repainted or
unsealed with their captions. Two rows are closed as not reproducible (the Kadesh market and the
stealth encounter) and one is withdrawn by the owner (the Rhodes stop length). **T01 is done:
R4 is settled by ADR-0104.** The main thread is `promise.act1.bag`, opened on taking the dying man's
bag and settled at Alkmene's door, so the Journal shows it with its giver and the Act I card counts
it; an arc row waits for a presented beat, never a known owner; and Amnit's answer and her refusal
note name one rule. T14 is closed: a route may name its
`departureVariant`, and the coast crossing now opens on its own scene (`sea-short-b`) instead of
repeating the Cyprus opening. Health for this work: the full 53-gate `pnpm check` is green at
`a991859` — **53/53 gates in 345.6 s, exit 0** — and both escort gate modes pass at 39 cases.

**The M9r browser-pass repairs (2026-12-14):** the ten-playstyle pass left four items open and
each is now settled on evidence in `docs/milestones/M9r-browser-pass-defects.md`. Theft and a wild
gather pay once a day instead of on every press — `player.flags['crime.day:<id>']` and
`player.flags['wild.day:<place>']`, no save field and no migration (ADR-0105); the theft refusal is
the crime's own new optional `repeat` line, and both refusals were read on screen at
`127.0.0.1:5173`: the stall at Ugarit (109 → 112, then flat) and the bench tomb at Cyprus
(91 → 94, then flat). The
road's reported
block at `spring-filled` is withdrawn: the 17 presses were aimed at the paragraph above the answer,
not the answer, and on the same build the caravan leaves the spring, takes two tolls' health and
reaches the watched road on day 15. The "missing s" in control text was the harness's own text
cleaning; the DOM holds `Pass a day` in full. The picture is repaired: six of the seven layout
faults are now screen changes, re-viewed at 1280 × 800 and 1440 × 900 with an `after-*` capture
each, and fault 6 stays a named blocker (M9r T5). One item is still unplayed: a road fight, because
no ambush drew. The gate is green on the shared
tree: `pnpm check` passes every gate (53/53, exit 0); the run's date, counts and duration are in
`docs/playtests/agent/2026-12-14-ten-playstyles/13-open-items.md` §5. Three gates that failed at
the 50/53 mark were repaired
inside the other process's uncommitted work by the smallest additive edit: `format:check` (17 JSON
files formatted with prettier), `locale:check` (the catalog sentence for
`event.evt.carchemish.ferry-sealed.description`) and `coverage:floors` (a new ordering test for the
`visitPlace` handler in `reduce.ts`). No threshold, snapshot or check was weakened. That same §5
holds the earlier 49/53 record with its line-by-line proof for `src/ui/audio.ts` and
`src/engine/kernel/visitPlace.test.ts`.

**Escort work now repeats without becoming a tap (2026-12-14):** a contract definition can
carry `repeatable: true`, and acceptance clears the closed row first, so the ledger keeps one
row per job (ADR-0103). Three land escorts use it: Nebet on the coast road to Byblos (14
shekels, 9 days, 4 back), Teshub-milku on the cedar road to Kadesh (16, 11, 5) and Tiwata
on the northern road to Carchemish (28, 30, 8, two legs through Hattusa). Each is a person who lives at the destination and has
an errand that comes round with the season; the offers sit with Amnit, Abiram and Ahat-milku,
and each turn-in is the traveller's own scene. Failing one charges the forfeit and sets the
traveller to `missing`, so the destination has no one to meet; the next acceptance is the
search that finds them, and the engine brings a missing person back to `alive` and onto the
road. No new status, save field, board or generator. `src/content/slice-escort-land.test.ts`
walks all three from offer to payment, loss and re-signing (18 cases), and the engine holds
the reopen rule in `src/engine/contracts.test.ts`.

**Two plates answer the breadth question (2026-12-14):** every plate was read again on 21
contact sheets, and the ledger's descriptions were counted by subject. The owner's impression is
born out: 83 plates name a man against 53 for a woman and 19 for a child, and 81 name a man and
no woman or girl; 29 name a spear against 5 for a bow, 2 for a sling, 2 for a shield and 4 for an
axe, with no sword; eating, cooking, chatting, herding and begging are almost absent; nobles
appear on 4 plates and the poor on 1. Two plates were repainted where the prose already held the
scene: `art.ugarit.workshops` now shows a potter, a weaver and a boy with bread, and
`art.kadesh.barracks` shows a muster with a spear line, an archer, a slinger and a shield. Both
are residual with named notes. `art.mycena.workshop` was repainted on 2026-12-14: the smith now wears a
wool tunic, a cord belt, a head-band and sandals, and the plate reads pass. The ledger reads 332
verdicts, 222 pass and 110 residual. `docs/ASSETS.md` §1.5
holds the count, the two defects left open (`rhodes.ropewalk` has a wooden cross in the sand and
`yada-shelves` reads as books on a modern shelf) and the ranked next batch. No character was
added: a noble or a temple singer the player can talk to is content work and needs a decision.

**The shipped escort is walked end to end (2026-12-13):** Sibtu's crossing now has a content

test beside the engine tests, `src/content/slice-escort.test.ts` (7 cases): it takes Amnit's
offer, writes the record at 20 shekels with 8 days and a 5-shekel forfeit, marks Sibtu
travelling, pays at the Cypriot yard, puts her ashore, and brings her home with the forfeit
when the contract is set down or the deadline passes. Two gaps were closed. The offer stayed
in Amnit's Ugarit dialogue for ever, so a player who had finished the crossing could ask
again and press a button that changed nothing; it now closes as soon as any record exists.
The Cypriot turn-in moved Sibtu with its own effect before the engine paid, so a refused
completion would still have moved her; the effect is gone, `completeContract` moves her when
it pays, and the turn-in waits on her being alive. No engine change, no save change, no new
contract and no repeatable job.

**A tinted word is drawn a little heavier (2026-12-13):** a place in bronze and a person in
ink-blue read thin at play size, so every tinted run that is read as words now carries one hairline
of its own colour: the names in prose, the answer line under a scene, the line an exit card carries,
a gain or a loss in the market, and the tinted status lines in the roads panel, a conflict, a map
card and the journal's thread list. A tinted heading, label, chip, button or chart mark stays as it
is, because it is already set at 600 or 700 or drawn as chrome. The reading faces have only regular
and bold, so a weight step would jump to bold; the hairline thickens the glyph instead. The "Color
names" switch returns a name to the body colour and takes the hairline off every run above.
`docs/CONTENT.md` §"Names in the prose" states the rule. Read in the running game: the answer line
under `dlg.act1.borrowed-life:work`, the exit card of `dlg.ugarit.amnit.meeting:board-due`, and the
loss column of the Carchemish market, each with the switch on and off. The answer line was also
wrong before this pass: the reading surface outranked its tint, so it drew in body ink.

**A character's words are in quotes (2026-12-13):** a reader could not tell dialogue from description,
so every line that reported what a person said now puts the words in quotes with a speech tag, in 61
passages across the packs: 28 dialogue nodes, 21 journal entries, 12 ambient observations and the
Pylos arrival. A line that only reports the act of speaking, and a reported question, gives no words
and stays narration; a letter or a board is read, not said. `pnpm prose:lint` fails reported speech at
error severity (`reportedSpeechProblems` in `tools/prose-lint.ts`, choice labels skipped),
`docs/CONTENT.md` §"Speech is quoted" states the rule and `ADR-0101` records the decision. The 98
passage hashes bound to those passages were re-sealed against each plate's recorded depiction and no
plate was repainted. The plates that carry marks in the paint were then read at their own pixels, 1:1
in the running game: `art.good.palace-seal`, `art.byblos.nebet`, `art.emar.gate` and
`art.mycena.klymenos`. None is blurred, clipped or too small at that size, and no plate was repainted.
The seal's marks are repeated chevrons rather than wedges, so its recorded residual stands; the small
marks on Nebet's tablets and Klymenos's tags read as marks, not as words. The other 45 plates on the
changed list carry no marks in the paint and were read on a contact sheet and in the running game, not
at 1:1. Nothing is open in this family.

**The clarity reading is closed (2026-12-13):** all 118 dialogue files were read for lines that make a
reader stop on the way to a choice. 108 instances were found: 103 now say plainly what the traveller
does or what the scene holds, and 5 are dismissed with the reason the line stays. The shrine at
Cyprus now poses the question its answers reply to. The record is
`docs/design/clarity-review-2026-12-13.md`, and `M9o-T19` is closed; nothing in that family is open.

**Twelve of the browser pass's thirteen findings are closed, and R4 is the one design decision left
(2026-12-13):** the Act I card shows the rail's date instead of a day of the year (R5), the place card
takes the quarter key's own word for a kind of place (R7), the harbour hint names the roads list the
crossing is in (R8), "Work waiting here" appears only with work (R12), an animal is drawn on as "it"
and not asked to talk payments (R13), and three checkpoint descriptions name the state their saves hold
(R11). The prose findings are closed too: a scene staged `anywhere` no longer opens on a sea leg and
waits for a port (R2, ADR-0100), an answer that keeps its scene open prints the line it carries under
the prose (R3), the cloth is tied once and by one hand in `dlg.act1.season` (R6, both plates re-read and
re-sealed), the road departure's bread gives the pack its 2 food (R9), and the dry well's shepherd's
track can be taken for a day's water (R10). Open: **R4** — the main thread is not a promise record, so
the Journal reads "Threads 0" after the Act I curtain. This is a design choice for the user, not a
build question: either the main thread is recorded as a promise in the save (the Journal then counts
it, and every save written before the change needs a migration), or the card stops showing a thread
count when the main thread is the only one (the card then says what the act holds instead of a
number). Both are one small change; they differ in what the player is promised, so the choice is the
user's. Nothing is decided here. The record is `docs/playtests/agent/2026-12-13-browser-pass/05-issues.md`, and
`pnpm check` is **53/53** gates green, exit 0, with `art:ledger --check` reading 331 reviewed and 0
problems.

**Every changed plate was looked at again, and the 26 bare beats have pictures (2026-12-13):** the
prose sweep moved 344 passages, so all 133 plates whose words changed were re-read against their
contracts and re-sealed to the text that now sits beside them; no plate needed repainting. Two fell
from pass to residual on sight — the Mycenae smith wears a flat cap, and Ugarit's incised signs read
as letters rather than wedges. The 26 beats with no plate now have their own: four in Act I, nine in
Byblos, nine in Cyprus and four in Kadesh, mapped 18 day, 6 interior and 2 water. The ledger reads
331 reviewed, **0 problems**, 1,234 beats with none missing and none stale. All 26 were then
looked at in the running game: nine fell from pass to residual (eight generator signatures, one
tablet whose marks read as letters), five alt lines were corrected, and the defects that still need
a repaint or a code fix are recorded once in `docs/ASSETS.md` §1.4 with severity and owner
(`docs/milestones/M9p-art-verification.md`). The ledger now reads **222 pass, 109 residual, 180
named notes**. `pnpm check` is 53/53 gates green with 3,399 tests in 211 files, and nothing is
committed. The re-seal and its two plate residuals are in §1.3, the in-game look and its defects in
§1.4, and the WORKLOG entry of 2026-12-13 holds both.

**The seven broken threads are rebuilt, and the negative-action rule covers all shipped prose
(2026-12-13):** Sibtu, Belet, Amnit, Abiram, Teshub-milku, Kinyras, Emar and the register answer the
line the player just read, a refusal carries its own consequence, and no rebuilt decision has one
answer. Kinyras's share names what the right to be counted buys and pays it off in the scene.
`prose:lint` checks dialogue text, choice outcomes, journal, ambient, seasons and the reference pages
(codex, cultures, religions, works, conflicts, destinations, factions, families, routes, arcs,
characters, events) at error severity, 0 findings; the sweep's totals and whitelist are owned by
`docs/design/act-one-threads-rebuilt.md` §"The sweep is done". O1 and O2 are decided and implemented; the reason is in
`docs/design/storyline-review-2026-12-13.md` §"O1 and O2, decided". The single-answer audit is closed: `M9o-T18`
holds the count (271) and its reconciliation against `HEAD`, and the WORKLOG entry of 2026-12-13 holds
the repairs and the six-line resolutions. Nothing is committed.

**A storyline review names the shapes that repeat, and a milestone holds the work (2026-12-13):**
the audit read the five families that carry the story — the Act I thread and its cards, the nine arcs
and their endings, the twenty road decks, the systems copy (crimes, honour, wilds, offers) and the
reading surfaces — and filed 28 findings, each with a written replacement, plus the fault that
describes people by what they do not do (353 lines). Playtest R3 and R6 and the 2026-12-09 prose review
are pointed at by id, not filed again. The seven unsound threads are redesigned in
`docs/design/act-one-threads-rebuilt.md`: one want, one obstacle, the fact the player is told before
choosing, two or three actions that each change something. Design:
`docs/design/storyline-review-2026-12-13.md`; work: `docs/milestones/M9o-story-shape.md`, nineteen
tasks. Two wait on your sign-off (O1 the curtain's second question, O2 a refused dying man's road to
the house) and block nothing else; O3 is answered and the rebuild is ready. Four are audits of the
families nobody has read: the epilogues, the wild-place interiors, the remaining contracts and the
other dialogue files. Nothing in content was changed by the review.

**Road danger is derived from the place and the era, and now measured on a real crossing
(2026-12-13):** each region declares how much order it keeps and how much is dangerous country
(`danger.law`, `danger.wild`); each route keeps its `risk`; each deck entry may name its `kind`.
`roadDanger` reads the route, the region, the ground, the port pressures and the era (palaces,
strained, collapse), and `dangerWeight` prices violence by hostility, wildlife by wild country
and authority by law. A lawless road adds one beat per leg, drawn from violence and wildlife
only, and two ambient ambush scenes (`evt.road.ambush.watched-road`, `.held-ford`) make the
collapse able to be more violent than the palace century. Measured through `reduce` on the
inland road: palaces watched, 3.83 hostile beats a crossing, violence 61% of hostile and
authority 25%; collapse lawless, 4.46, 66% and 12%. The Aegean pass reads its own profile (no
gate, wildlife 15% → 25%) and the low-risk Byblos road stays quiet or watched in every era.
Design: `docs/design/road-danger.md` §6, ADR-0098 and ADR-0099; tests:
`src/content/road-danger.journey.test.ts`, `src/content/road-danger.test.ts`,
`src/engine/world/danger.test.ts`.

**Every place and every arc now names its piece, and Carchemish has its own rooms (2026-12-13):**
the one broad music table is three tables — place, city and arc — read in one order: pregame,
road, night, arc, place, city. All fifty authored places resolve to the piece their work calls
for, all eleven cities carry a piece on the map, and all nine arcs land where their name says:
the Carchemish register is _The Name in the Clay_, the Kadesh oath the _River Gate_, a household
the _Loom and the Lamp_. `liveArcFor` finds the live thread, so the arc outranks the place it
happens in while night still outranks both. `audio.routing.test.ts` enumerates the routing
against the content and fails on a wrong or missing piece. Carchemish also has four ambience
beds of its own — gate, market, temple, night — built from the cached CC0 recordings and the
generated room tone, measured −24.4 to −25.1 LUFS with no clipping, and the build now refuses
any bed that renders silent as well as any silent piece. `audio:check` reads 26 assets, 0
errors. Design: `docs/design/audio.md`.

**The score is written in motifs and has its own volume (2026-12-12):** the two old cues are
now eight named pieces — _The Wanderer's Road_, _Salt and Cedar_, _The Copper Yard_, _The
River Gate_, _A Hymn Practiced_, _Night Water_, _The Name in the Clay_, _The Loom and the
Lamp_ — each 156–184 seconds, each with a purpose, a form and the leitmotifs it states. Six
cells (`wanderer`, `road`, `water`, `name`, `hearth`, `seal`) are developed by transposition,
inversion, augmentation and sequence, so a cue says where the traveler stands. Instruments are
late-Bronze-Age eastern Mediterranean: lyre, long-necked lute, single and double reed pipes,
frame and hand drum, sistrum, cymbal, horn, struck box and the wordless voice, in
just-intonation Dorian, Mixolydian and Phrygian. The choice is a table (pregame, road, night,
place, city), never random; the road and the night carry no drum and the smithy works in seven
beats, so nothing becomes a march. Music and ambience have separate volume sliders in Settings,
stored on the device. Plan: `docs/design/audio.md`, ADR-0096; authoring:
`tools/audio-score.mjs`; `audio:check` reads 22 assets, 0 errors.

**Carchemish has a side thread and stops reusing a night plate only by a painter (2026-12-12):**
the cast through-line and the city's side thread are written. Zida and Tiwata are in
`docs/design/cast-threads.md` with their Act I jobs, and `arc.carchemish.register` ("The name in
the register") is the road that delays the bag in _A Borrowed Name_: last year a man crossed
south with a sealed bag and never came back, and at dusk the court's clerk seals the page. The
traveller can write his name into a public register or leave the bag under the seal. Scenes
`dlg.carchemish.register.stop` (time-critical situation, two non-violent routes) and
`dlg.carchemish.register.end` (entry-gated `settled` / `stayed` nodes); `scenario.m9.arc.carchemish.register.settled` and `.answered` pass in
`tools/simulate.test.ts`, `src/content/carchemish-register.test.ts` pins the wiring,
`model:check` reads 0 errors and `card:check` 0 problems. M9l-T04
boxes 1 and 2 are ticked on that evidence.

The night plate is still `art.emar.night`, because no attempt has produced a plate that is both
inside the band and a picture of this city. Six attempts are recorded under M9l-T05, the last of
them drawn from primitives rather than generated: one run met every night band (`meanS` 0.458,
`paintedS10` 0.160, `meanV` 0.244, `vStd` 0.130, `highlight` 0.006, `warm` 0.360, `cool` 0.433,
`edge` 0.061, light `SW`, `hueJSD` inside range) and was rejected at full size as a flat
elevation with a comb of black merlons and no depth. Re-dressing it broke the band (`edge` 0.052,
`hueJSD` 0.2426). That box stays unticked and **M9l-T05 is parked on the user**: the night plate wants a
hand-painted plate or an art-direction call, not another generator run.

**Next unit: contracts, promises and situations for Carchemish (M9l-T04, box 4)** — the side
thread and the cast through-line are now done, so this is the next authorable Carchemish work.
After it: the tin seed (M9l-T03, box 3) and the thin phase prose (M9l-T03, box 4).

**Carchemish has its own art (2026-12-12):** eight plates were made for the city and are wired
through the catalog: `art.carchemish.hero` for the destination, `art.carchemish.gate`,
`.landing`, `.market`, `.citadel` and `.temple` for the five places, and the portraits
`art.carchemish.zida` and `.tiwata`. Each plate was measured against the shipped art bands
(`art:ownership` 331/331 pass), opened at full size beside its copy, and the copy was corrected
where the picture disagreed: the clerk holds a wooden writing board, the guard wears a plumed
bronze helmet, the hero shows logs and horses. Every Carchemish beat now names the plate that
matches its place, and all 38 passages are stamped. The city still uses `art.emar.night`, because
a generated night plate could not meet the night band. `art:ledger --check` reads 331 reviewed and
0 problems, `art.test` passes 472/472, `portraitBriefs` passes 9/9.

**Carchemish exists and is green (2026-12-12):** the first M9l city
is in the world. `dest.carchemish` holds the river gate, the landing, the market, the citadel and
the temple, with the five pools covered (`evt.carchemish.arrival`, `market-talk`, `harbor`,
`temple`, `evening`), eight place observations, six travel observations, a market row of cedar,
grain, oil, wine, cloth, copper, tin and pottery, and the crossing toll in the copy. Two roads
make it reachable: `route.carchemish-emar` (river road, four modes, a court boat) and
`route.carchemish-hattusa` (the king's road north, three modes, the pass post). The cast is Zida
the crossing clerk and Tiwata the ferry pilot, each with wants, fears, a contradiction and a
voice; their dialogues are `dlg.carchemish.zida.gate` and `dlg.carchemish.tiwata.landing`, both
reached by `scenario.m9.carchemish.crossing`, so no dialogue is orphaned. Codex, two facts, two
journal entries and a rumour ride on them. `content:lint` reads 0 errors, `art:ledger --check`
reads 297 reviewed and 0 problems with all 38 new passages stamped, and `locale:check`,
`prose:lint`, `prose:beats`, `prose:ledger`, `card:check`, `road:audit`, `explore:audit`,
`ambient:check`, `map:accuracy`, `story:audit`, `docs:check` and `format:check` pass. Six M9l
boxes are ticked for Carchemish. The test tier that was red on `cast-matrix`, `destination-matrix`,
`art.test` and `portraitBriefs` is green. — a hero plate, place art
for the gate, landing, market, citadel and temple, and portraits for Zida and Tiwata, then the
side thread (now written, see the top of this file). The city still reuses one shipped night
plate, which breaks the "no plate is reused for two cities" rule; the milestone lists every
blocked box under "Blocked on the user".

**The Act I writing guardrails have no exception left (2026-12-12):** M9n's last two
mechanical tasks are closed. The eight main-thread beats that sat above the five-sentence
limit are rewritten to five or fewer with every fact kept — the scar at the gate, Alkmene's
name, the grandmother who must not be told, the six houses and the herald's reading — and
`content/prose-allowlist.json` holds no beat entry, so `prose:beats` reads 45 main-thread
beats at 0 problems. The derived view is now the **Thread map** (eleven names changed in
`docs/DATA_MODEL.md`, five design pages and four source comments; the UI label was already
"Threads"), and the four ledger entries are gone: `prose:ledger` reads 659 content and design
files with one entry left, a stall that sells a jar on credit. M9n-T06, the review pass that
records the four answers in each story's `## Review`, stays open. The rest of the Act I scope
is M9l (`docs/milestones/M9l-act-one-destinations.md`, 42 boxes: Carchemish, Aleppo, Tarsus,
Miletus and Wilusa, plus the Knossos correction), M9k (19) and M9b (25), and the human
acceptance boxes in `M9-act-i.md`.

**Updated:** 2026-12-12 · **Phase:** M10, Egypt (M9i, M9j closed)

**The act opens on a borrowed name, and it has been played (2026-12-12):** M9j is closed on
`docs/milestones/M9j-act-one-main-thread.md`, all 32 boxes, each backed by a replayed scenario.
The thread now runs from the Ugarit arrival: a dying man beside the road names his mother
Alkmene, his dying grandmother Theano, his betrothed Iphigenia and his friend Kleitos, and hands
over his bag; the bag scene gives the half-written letter, the sealed gift and the porter; the
Mycenae arrival hands a bag-carrier to the household's door and a traveller without one to the
shipped curtain, so no arrival dead-ends. The door, the borrowed life, the season, the grave
with its older cutting, and the gate where the son's name is read are one chain
(`dlg.act1.dying-man`, `-bag`, `-door`, `-borrowed-life`, `-season`, `-naming`), scheduled by
`schedule` and `advanceTime` effects rather than by a clock. The three answers set
`main.act1.name-taken`, `-refused` and `-silent` (plus `-silent-lie` / `-silent-truth`), all
declared terminal for M10-T00, and the shipped posture choices `name-what-you-carry` /
`leave-the-names` are two of the three answers' tails. Six new scenarios replay every outcome and
both the promise and its refusal; the two shipped curtain scenarios still pass after the arrival
hand-off. The drop cap is confirmed in a capture, not inferred: `docs/playtests/m9j/drop-cap-1280.png`
and `-768.png` show the 4.05em initial reading as one word in the place card. The four people the
thread introduced have portrait plates and briefs (`art.mycena.alkemene`, `.kleitos`, `.theano`,
`.alkimos`, each with a review verdict and its named residuals), the six scenes are planned in
`docs/design/stories/a-borrowed-name.md` and carry cards in `docs/design/cards/`, and the older
fixtures that met the dying man before their own scene start with `act1.seen.dying-man` set so
the road does not take their scene slot. `pnpm check` is **53/53 gates green**, `art:ledger --check`
reads 297 reviewed and 0 problems with the new passages stamped, and `playtest:review` reports
0 errors.

**The Act I playtest audits are addressed (2026-12-12):** the three reports of the 2026-12-09 branch
sweep (`25-ui-ux-review.md`, `26-prose-and-language-review.md`, `27-character-arcs.md`) were read as
the defect list, and every finding that holds was fixed at its owner. In the content, four meeting
scenes now open before the argument instead of after it (`dlg.byblos.nebet`, `dlg.hattusa.kupanta`,
`dlg.knossos.kore`, `dlg.pylos.echephron`), the doubled gesture in `dlg.amnit.meeting` is gone, and
the bay-water ambient line has its full stop. All twelve arc endings open on their own consequence,
name their own action, and keep the summary at the close; each now uses its own place's plates
instead of `art.cyprus.inn-interior` and `art.land.levant`. `arc.byblos.cedar-debt` and
`arc.kadesh.oath` gained distinct resolution and refusal text. The curtain journal entry names kinds
rather than people, Hannu, Bēlessunu and Abiram gained a `from` window, and `dlg.kadesh.teshub`
offers `close-after-byblos` when `abiram.settled` is set, so the two arcs now meet. `prose:lint` gained
a joined-sentence rule with ten tests. In the interface the 768 cockpit header wraps in two columns
instead of running past the edge (measured at 768×900: date on its own line, place and purse beside
each other, health on the line under them), the Roads sheet says **Book a place, then join it.**,
its column heads read 0.68rem instead of 9.28px, one-column scene prose takes the same 34rem measure
as the beat beside it, the speaker name is 0.95rem bold, **Speak** is no longer a small button, and
the drop cap is floated with a two-line box. `pnpm check` is 49/49; the plate ledger reads 293
reviewed and 0 problems; `coverage:choices` baselines the one conditional answer with its reason.
M9j (`docs/milestones/M9j-act-one-main-thread.md`, 32 open) and M9l
(`docs/milestones/M9l-act-one-destinations.md`, 42 open) remain the rest of the Act I scope, and the
UI review's U4, U5, U8–U10 and U12–U15 stay open.

**A messenger may pass, and one may die, and now it has been played (2026-12-12):** the road gains three rare beats at the
A courier goes by the other way with one sentence about the ford and the bridge. All three sit at weight 0.06 against the 1–3 of the beats beside them, and a headless soak of 200 real crossings each measures 6.5%, 1.5% and 0.5%. The tablet's letter allows 34 days, because the raft lands in Cyprus and the inland road to Emar is long; a run takes the tablet on day 5 and puts it in Šaggar-abu's hand on day 30 for the fee.
A courier comes ashore on a raft, dying, with a sealed tablet under his belt: take it and you carry
`contract.road.courier-tablet` to Šaggar-abu in the Emar market, sit with him and the tablet goes
into the water, or leave him. In a cove the tide leaves a drowned merchant, four bales and a jar:
the bales are one measure of cloth and a `stole` deed, covering him is a `preserved` deed, and
walking on is free. The delivery is a market choice that shows only while the tablet is carried.
`road:audit` reads 13 archetypes and 44 variants, `honor:audit` 0 problems, the ledger holds the
four passages these beats add. See `docs/design/road-and-quests.md` §3.1.

**The quarter is drawn in period vocabulary (2026-12-12):** the local charts were accurate in
plan and wrong in feel. Every town drew the same rounded wall with towers at even spacing, the
same white radial roads, gabled houses and whitecaps, so a Levantine tell, a river port and an
Aegean palace town read as one later walled town. The wall is now a rampart with gates where the
roads leave it (at most four), a lane stops at the wall it crosses, roofs are flat with parapets
and courts, a market is a walled yard, a temple a broad room with two porch pillars, a workshop a
shed beside a clay kiln dome, and the country outside is field strips, low olive crowns and small
flat outbuildings over a flat two-tone sea. The appended weight block is scoped to `.map-canvas-local`, and an A/B capture proves the world
chart is pixel-identical with and without it while the quarter changes at both widths. Twenty
captures were re-taken at 1280 and 768. See
ADR-0095 and `docs/design/local-plans.md`.

**Every plate looked at, 149 repainted (2026-12-12):** all 293 served plates were opened in
contact sheets. No file is served twice and no two files are near-duplicates, but the eye found
what the hash cannot: figures standing on open water, a monument gallery painted in a smooth 3D
render, pale portraits on a white void, and four prop clusters that are one room painted many
times. Sixteen plates were regenerated from `pnpm art:prompt` and replaced — the eight monument
plates (Giza, Karnak, Hattusa, Chogha Zanbil, Mycenae, Abu Simbel, Mohenjo-daro, the title gate),
the five water and ford plates (the Orontes ford, the Kadesh ford, the Levantine landing, the
water-jar boat, the Ugarit palace gate, the Pylos landing and harbour), the opening tablet, the
Byblos porter and Ada. Every figure now stands on paving, bank, ford stone or freeboard. Style v7 paints a place in its own
year rather than in its ruin — pyramids still cased with a gilded capstone, painted pylons, a new
ziggurat — with the Sphinx's early erosion and Thutmose IV restoration masonry as the one named
exception (ADR-0093). Alts and ledger verdicts were rewritten for all 149. The second pass
repainted the four reuse clusters — 26 weaving, 13 shrine, 14 net-and-shelf and 24 tablet plates —
so each beat has a picture of its own, plus the eight photographic conflict plates, the nine pale
portraits, `world.dur-kurigalzu`/`enkomi`/`anyang` and the three fight plates that showed no
fighters. The first conflict re-rolls came back as medieval soldiers and were rolled again. Twenty-one takes drifted
out of period at full size (glass, paper, metal fittings, dovetails, a meander, a dome) and were
rolled again from the full style block until each passed a full-size read; all 21 now ship, and
`docs/ASSETS.md` §1.2 keeps no open plate list. The mechanical sweep proves 0 exact and 0
near-duplicate pairs across 293 plates; the ledger reads 200 pass, 93 residual, 163 named notes. Five older plates with a named later-period defect (the prologue gate, the Mycenae citadel, Ugarit's temple terrace, the Knossos workshop and the Rhodes ropewalk) were repainted and read at full size, and twenty-three of the audited plates were rebuilt by recomposition. No shipped plate carried a visible defect when this pass closed; the three named limitations (Rhodes yard, Rhodes harbour and the Mycenae smithy) are in `docs/ASSETS.md` §1.2, and the 2026-12-13 re-look adds two named residuals in §1.3.

**A spent traveller comes back (2026-12-11):** the five defects the S20–S24 sitting found are
closed. The rule that returns a traveller who spends the last of their strength on a leg already
existed, but only the authored `health` effect raised its flag; conflict damage wrote the track
directly, so a lion could open at 0/8 and the walk went on. `spendHealth` is now the one writer, and
a fight or a ford cannot take the last point: on Gentle and Wanderer a lost fight leaves the
traveller beaten at 1 health and the road goes on, while thirst, a hazard or an authored effect can
still take the last point, and then the journey hands the traveller back to the port they left. A
ford that refused raises its odds on every later try (`acrossRetry`, +0.15) and a failed ford keeps
the scene a crossing instead of opening a fight, so "Cross the ford" is a cost and never a sink. The Halys
crossing is now the Orontes, matching the road it is on: `crossing.orontes`,
`evt.act1.orontes-crossing`, flag `act1.orontes.crossed`. An honor deed writes a `deeds` row and the
Record shows the honor band in words, so a good turn is no longer invisible. The answer that offers
a contract names its forfeit before the press, and the Record repeats the same sentence; a clause
that cannot be read says so in both places. See ADR-0092; `health.test.ts`, `engine.test.ts` and
`honor-reach.test.ts` prove each rule.

**The game is not a document (2026-12-11):** the page no longer takes a text selection. A drag
across the chart, a heading or a line of prose is a drag, and the pointer stays the arrow the
game draws; only a field a player types in keeps the text cursor, so the seed can still be
copied. A Tab stop must be something a player can operate: the journal's reading panel lost its
`tabindex` because it does not scroll on its own, and the world chart's wild landmarks lost a
pointer cursor that promised a press they never had. `ui:a11y` now reads the policy on all 126
measured surfaces and fails on selectable prose, a decorative Tab stop, or a field and copyable
string the rule has swallowed. A second reading presses Enter and Space on every Tab stop of the
title screen and the nine measured screens (72 stops) and fails on a stop that changes nothing;
a pressed toggle, the current tab and the chosen row are not asked to change. The Settings screen
shows the run's seed as a selectable line, so a player can copy it, and the wild mark on a town's
quarter now darkens its ring on focus like a building mark. A focus cue the gate cannot read is
now a failure that names the stop: all 24 readings it used to count were the chart's mark-a-point
target, whose cue lived on an ancestor frame; the target now paints its own dashed non-scaling ink
stroke, so the unread count is zero and 2,330 indicators are measured at 3:1 (ADR-0091).

**A wild place can stand on a town's ground (2026-12-11):** the bench tomb above the Cypriot
landing is now a place in the harbor, not only a mark on the chart. `WildPlaceDef` gains `at`
and `localPosition`, the quarter draws every place whose `at` is the town you stand in with the
chart's own ring and glyph, and choosing the mark opens a card with **Go in** and **Stay
outside**. Entering is the engine command `enterWild`, which refuses a place that is not here;
the Scene screen then reads "Outside the town", shows the place's drawn plate, and offers
**Back to the town**. A gather now says what it paid ("You take 3 shekels, 1 measure of Sibtu's
cloth."). `wild-reach.test.ts` proves the door and its refusals, `map.test.ts` proves the
quarter lists the place and no other town does, and `App.wild-tomb.dom.test.tsx` drives the
mark, the card, the door, the gather and the way back through the real store (ADR-0090).

**Every crossing opens with a setting-out beat (2026-12-11):** a journey places one
authored scene on its first day — the load, the gate, the crew, the bow turning out — chosen
by route, day and length band from a pool of four variants, never by a random stream (ADR-0086). `road:audit` exempts
the beat from the deck rule and fails if it lands on any other day; `journey.test.ts` proves
the day, the band and the stability of the pick. A leg then carries one drawn scene for every
two days it takes, at least one and at most four, with no random count (ADR-0087), so a long
road is busier than a short one; `road:audit` holds each leg to that budget and a test proves
a four-day leg draws more than a one-day leg on the same route and seed.

**The crossing has a control (2026-12-11):** a day on the crossing is a command. `advanceTime`
is allowed on the road one day at a time and then runs `continueJourney`, so "Sail on" or
"Walk on" passes a day and reads the crossing to its next stop or scene; a montage is still
refused. The crossing screen shows that control and the four day choices without a fold, the
fold holds only stops and water, and "road work" is gone from visible copy (ADR-0088). The
crossing measures one viewport at every size a player uses: at 1280x800, 1280x700, 1024x600,
768x600 and 390x664 the `.map-journey` scrollHeight equals its clientHeight (800, 700, 600, 500
and 562 px), with Sail on, its note and all four choices inside the panel, and Sail on still
advances the day and opens the next scene's copy at 390x664.

**The sea offers a line, not a hunt (2026-12-11):** on a sea route the crossing's first day
choice is "Fish from the deck", not "Hunt for game". A fishing day always lands a catch,
without the Foraging knack a hunt on land needs, and the fourth choice reads "Cook the catch";
the catch cooks like game, into the same three Food. On a road the first choice is still the
hunt. Each ground refuses the other's choice inside the engine ("A boat gives no ground to hunt
on. Fish instead."), and the sea's note no longer mentions a failed hunt (ADR-0089).
`survival.test.ts` proves the catch, the cook and both refusals, and `App.journey-day.dom.test.tsx`
drives the same loop through the rendered crossing (Fish, then Cook, Food +3, the galley-fire
line). The crossing's day note states the catch while one waits, and the status band docks under
the heading on a narrow screen so it never covers Sail on.

**Health:** `pnpm check` is 53/53 gates green on 2026-12-13, exit 0, and the tier budget (340 s) is now read at reference speed rather than off the wall clock (ADR-0097): two consecutive runs read 324.9 s and 294.9 s at reference speed, both inside budget, where raw wall time on the same host ranged 332.7–478.0 s for the same 53 gates. `prose:lint` reads 0 findings. 3,399 tests in 211 files, a **per-module**
coverage floor for all 127 engine modules (78.17% statements, 79.37% branches, 93.58%
functions, 79.81% lines overall) enforced inside the gate, and
`coverage:registry` fails if any engine file has no floor, the floors list a file that is gone, or
an entry lacks its four numbers, and `.gitattributes` pins LF so a fresh checkout passes
`format:check` under either line-ending setting,
`ui:check` 0
problems on nine current surfaces at 360, 768, 1280, 1920 and 3840, `ui:a11y` 0 problems
on 126 rendered surfaces at 1280 and 768 — per width, one title, fifteen gameplay surfaces in
each of four region lights (the People Record tab and the Roads booking panel included), and
the two failure panels — each width in its own browser and
its findings printed in a fixed width order, with a width that measures other than 63
surfaces failing the gate (2,194 controls; 88 images; 6,666 text pairs at rest — HTML and SVG
alike; 13,920 re-read with `:hover`, `:active` and `:focus-visible` forced; 2,330 focus
indicators at 3:1 (none unread); 1,874 Tab stops walked and 72 activated for focus order — none below their bar),
`format:check` clean, `capture:check` 69 entries against 69 images (the run-over card
included), and `map:accuracy`,
`explore:audit`, `road:audit`, `story:audit`, `prose:lint`, `art:ownership` and
`guardrail-audit` all at 0 findings. A render error or a failed content load draws a readable
panel with a Reload action instead of a blank page (`src/ui/ErrorBoundary.tsx`), eleven locked
dialogue answers now say why they are locked instead of the generic fallback, and the layout gate
measures all nine screens at 360, 768, 1280, 1920 and 3840, and the accessibility gate
reads both failure panels through the real error boundary and the real App. The content
fetch failure is driven through an injected fetcher in a test, and the panel is rendered in
the suite; `playtest:review` reports 0 errors and 0 warnings on the full scenario set. All
226 checked-in scenario fixtures pass, including the Act I curtain's
two endings and the direct Emar refusal, as well as unknown land, unknown sea, a
cancellation, a re-marked journey and Shipti's harbor promise settlement; the suite
proves every fixture in `src/engine/scenarios` is run. The six real-app sessions at
1280 and 768 have their console, page-error and failed-request output triaged clean,
with no page overflow. A fresh `pnpm build` emits the authored packs as one
`content-index.json` asset; the initial JS bundle measures 348,133 B gzip against the
unchanged 400,000 B `perf:budget` ceiling, and `perf:budget` measures 348,133 B. The
UI is one shell plus surface owners: `App.tsx` is 179 lines, and title, shell, scene,
map/sketch/place card, market, roads, people, cargo, settings, comfort and journal each
have their own module and stylesheet, with `ground.css` owning the cross-surface ground. The map
is measured with the other current surfaces at all five widths against its tightened 1.02
ceiling; the build does not inline the pack JSON files into the entry, and the app waits for
the index at startup before it renders. The audio pass leaves ten 140–180 second layered
beds and two 150–168 second melodic cues; `audio:check` rejects a looping bed under 90
seconds, and a visit enters a bed at a different point rather than replaying its opening.

**The journey chart's marks (2026-12-11):** every mark the route-over-terrain view can draw is
painted in the frame's space and was measured on a live render at Fit, 750% and 1300%: route
casing 2.6 px, route 1.5 px with 3.5/2.5 px dashes, stop edge 1.5 px, stop and origin dots 13 px,
next-stop ring 1.5 px over 13 px, destination ring 2 px over 21 px, halo 22 px, traveller 9 px,
coast 1.2 px, terrain edge 0.8 px, river 1.2 px, border 1 px — the same at all three zooms, on
caravan and horse on the coastal road, own pace on the same road, and coastal and open water on
the Ugarit–Byblos crossing. The view draws no direction arrow (`marker-end`, `<marker`, `arrow`
and `triangle` are absent from `src/ui`), no legend or mode marker inside the chart (no
`.map-travel-*` key rule exists; the mode is named in the panel), no selection ring
(`map-place-focus` belongs to the world chart, and the journey passes `places={[]}`) and no
per-mode style (`TravelMapView` in `src/engine/views/map.ts` carries no mode; `Sketch` in
`src/ui/MapSketch.tsx` draws one route for all of them). `src/ui/layout.test.ts` enumerates those
marks and fails if one returns to chart-unit sizing. The tile scaling is per view: only the
journey chart's sea, grid and fog tiles take the inverse zoom, so the world chart and the quarter
plan keep their tiles in chart units and their px tile strokes and render as they did before
(world at Fit/750%/1300%: grid 1.7 px, sea 1.3 px, land 1.3 px, border 1.1 px, no tile
transform; quarter plan: wall 6 px, street 12 px, boundary 3 px). The crossing chart keeps
chart-unit tiles: `TravelMap` passes `tileScale={routeKind === 'road'}` to `Sketch`, so a sea
route paints grid 1.4 px and sea 1.2 px with no tile transform, while a road journey scales its
tiles (grid 0.4, sea 0.3 in tile units). The crossing chart's recorded stroke weights are
unchanged: coast 1.2 px, casing 2.6 px, route 1.5 px, dashes 3.5/2.5 px, stop edge 1.5 px, destination
ring 21 px, halo 22 px. `mode.road-sea` (Hattusa–Rhodes) was rendered from a
crafted save and measured at Fit, 750% and 1300%: casing 2.6 px, route 1.5 px, dashes 3.5/2.5 px, stop
edge 1.5 px, stop and origin dots 8 px, next-stop ring 1.5 px over 8 px, destination ring 2 px
over 13 px, halo 14 px, traveller 5 px, coast 1.2 px, terrain 0.8 px, river 1.2 px, border 1 px —
identical at all three zooms, with the river and the terrain edges visible between the marks. The
quarter plan has no zoom control (`MapScreen.tsx` keeps `zoom` on `WorldView` only), so Fit is its
only state.

**Playtest (2026-12-09) — Act I branch sweep:** `docs/playtests/agent/2026-12-09-act1-branch-sweep/`
plays Act I only. Three fresh openings (gentle twice, perilous once); a route learned from Tiro, booked
and sailed both ways between Ugarit and Cyprus (fares 14 and 8; a failed booking at 4 shekels shows the
"You cannot pay this fare yet" gate), one buy–carry–sell cycle (+9 shekels, health 8 → 1), the Emar
feast-measure contract delivered for +7, both endings of the temple count, and both curtain endings from
checkpoints. A first claim that no crossing could be booked was a harness artifact and is withdrawn.
Three small player-facing contradictions were fixed and seen in play: a settled contract or failed arc
now leaves a Journal thread (Threads 1, Done, CLOSED/FAILED), Bēlessunu's invitation no longer promises
a question the screen locks, and the map key now names place kinds ("landing", "seat of power") instead
of Ugarit's shapes. A fourth fix in data makes the Ugarit quay crime committable where it is offered,
with a reach test. The sweep also repaired two stale checkpoint definitions that made
`pnpm playtest:build` fail at HEAD, then added ten more (29 checkpoints total) so each arc ending and the
contract paths can be resumed in one load. Measured length: one trade-and-travel loop is
14 min 25 s; 13 prologue beats are 696 words, about 3 minutes 40 seconds, with the first choice at about 1 minute 30 seconds; Act I wording is 66,875 words. Kadesh, Knossos, Mycenae, Pylos and Rhodes — the single-night calls on the homeward
legs — own one beat in every storylet pool, so a second night there repeats the market or
evening line; the other five stops carry two or more beats. Six wilds and two epilogue powers now have
reachable entry points. The five honor deeds and their gate now have a caller: Ahat-milku's
closing node in Kadesh offers four answers that call `honorDeed` and `honorGate` through the
DSL, so the honor engine runs in play (`m9-act1-honor-gate` scenario, `honor-reach.test.ts`).
Cyprus gained a second market and a second evening beat, so a two-day stay there no longer
repeats a line (`cyprus-distribution.test.ts`, `slice-cyprus-days`). The follow-up sitting also closed the two major gaps: a perilous run at 0
health now ends on a real screen, and the three Act I conflicts are in the route decks and eligible
at planning, with a reach test that plays each to an ending. Land bookings say "Join the caravan",
and People → Record can set an open contract down. No reachable dead end: `pnpm stranded:audit` plays 224,080 states — destination, health,
purse 0–120, food and water, 33 holds (empty, every good alone, heavy, full-capacity and mixed),
and one day per (season, phase) pair — with the real reducer and finds none where every
command is refused; the
Mycenae case (0 silver, no cargo, 1 health) now earns by work at the market, buys grain and
rests, and pays the own-pace fare to Pylos in `m9-mycena-empty-purse`, while a perilous run
at 0 health still ends (`m9-perilous-end`). Full findings: `11-issues.md`, verdict
`12-player-verdict.md`, length `13-length-and-content.md`.

**Dependencies, audited (2026-12-08):** `knip` reports **no unused and no unlisted package**; the
four runtime dependencies are unchanged (`react`, `react-dom`, `zod`, `zustand`). Two dev-time
packages were added with their justification: **`eslint-plugin-react-hooks`** (React's own rules —
it found three `set-state-in-effect` errors and four stale effect dependency arrays in the UI, all
fixed) and **`@vitest/coverage-v8`** (the Vite config already declared
`coverage.include: ['src/engine/**']` but the provider was absent, so `--coverage` failed; it now
reports **78.04% statements / 78.97% branches / 93.27% functions** over the engine; the
`test:coverage` gate enforces a floor per module — generated from a real run by
`pnpm coverage:floors` into `tools/coverage-thresholds.json` — so neither the total nor any
single module can slide).
`pnpm deps:audit` reports **no known vulnerabilities**: two advisories under ESLint's tree
(a critical and a high in `cross-spawn`, a low in `minimatch`) were pinned to their patched
releases in `pnpm.overrides` — dev-only, and now clean.

**Skills are routed (2026-12-08):** the 13 canonical skills in `.agents/skills/` are mirrored to
`.freebuff/` as well as the other harness directories, `docs/TOOLING.md` §1.2 lists each with the
trigger that says when to load it, `AGENTS.md`'s session protocol points there, and
`pnpm task:brief` prints the count and pointer at session start.

**Completed 2026-12-08 — M9i-T04 and M9i-T05:** `exactOptionalPropertyTypes` is on in
`tsconfig.json`; its 153 errors across 44 files were repaired at the declaring interfaces
(optional members that genuinely carry absence now read `x?: T | undefined`; the few one-offs
omit the key with a conditional spread, with no `any`, `@ts-ignore` or `@ts-expect-error`).
`ui:a11y` now resolves every visible text run against its painted background — ancestor layers
composited, gradient stops parsed from the computed `background-image`, the worst stop deciding
— and fails below WCAG AA. It found eight real failures, fixed at their owners: `--reading-muted`
read 4.08:1 on the stone ground and is now `#57503f`; the panel and title primary button's light
gradient stop read 4.45:1 and is now `#98543f`. The gate also measures each control's **focus
indicator** — outline, changed border or changed box-shadow — against the background behind it at
3:1, the **modal place card** and the **modal market sheet** are rendered surfaces (the market opened
by a real click on its trade action), and every surface's Tab order is walked with real keypresses,
asserting visible, non-zero, in-viewport stops in document order. The world chart is measured as
its own surface too, in mark mode as well, so its labels and fog target are read rather than assumed
to match the quarter. Current run: 126 surfaces, 2,162 controls, 88 images, 6,590 text pairs at rest, 14,496
forced-state pairs, 2,282 indicators, 1,826 Tab stops, 0 unresolvable backgrounds, 0 problems. The
People Record tab is opened by pressing its own tab, so the "Set it down" contract control is
measured, and the Roads booking panel holds a place for today so its boarding control is
measured; both sweeps found and fixed a tab focus cue whose border read 1.00:1 and 1.54:1, now
stated in the reading ink. The former
30-surface, 447-control run was the single-region harness; it was retired on 2026-12-09 (base `e87f8bd`)
when the gate began measuring every gameplay surface in each of the four region lights, so its totals are
historical only. One definition of "control" drives all of it, so inputs, selects, text areas,
disclosures and the map's `<g role="button">` buildings are measured too; widening it found and
fixed four map defects (a 1.50:1 focus stroke, a 1.50:1 selected cue, the fog target's invisible
cue, and labels at 4.31:1) and brought 126 SVG text runs into the reading. Measuring the world chart
then found the fog-target cue 84f3364 had shipped was invisible there (1.22:1 on the dark chart, on
an edge the frame crops): it is now a light stroke plus a dashed inset frame, and Enter marks the
chart's center.
Both checks are recorded in `GUARDRAILS.md` and run inside
`pnpm check`. Save-hop evidence is tabulated in `docs/save-hop-evidence.md`: eight authored
fixtures (v0, v1, v3–v7 and the v7-migrated save) reach v25, and v2 and v8–v24 carry a recorded
reason asserted in both directions by `src/engine/save/contract.test.ts`. The capture runners now
write one index — `docs/playtests/plan-v12/capture-index.json` and `.md`, 69 images each naming
the claim it proves — and `ui:capture` now refreshes the whole set in one run: the opening scene,
the quarter chart, the world chart at its regional scale, the journal, the crossing, scene,
people, cargo, settings and road sheets, and the twenty quarter plates, at 1280 and 768. `map:capture` photographs the quarter's focus and selected cues (real Tab presses
and a real click), the world chart's fog-target cue, and a keyboard mark made with a real Enter,
because the contrast rule computes those colours without ever looking at a pixel; all 22 map images
reproduce byte-identically, so no committed map capture shows the old colours. Reaudited on the 2026-12-08 tree: `pnpm check` 49/49, **3,026 tests in 181 files**,
`pnpm build` CSS 108.09 kB / 22.22 kB gzip and JS 247.40 kB gzip, `pnpm perf:budget` 5/5 at
245,712 B, `format:check` clean, `map:accuracy` 0 problems (10 places, 7 local waters, 8 terrain
patches, 388 fog cells), `road:audit` 0 (12 archetypes, 36 variants, 9 routes), `explore:audit` 0
on 22 commands, `story:audit` 0 (3 places, 8 arcs, 11 contracts, 106 dialogues, 19 codex, 59
journal, 3 rumors) and `guardrail-audit` 17/17. Record:
`docs/playtests/m9i-reaudit-2026-12-08.md`. Delivery hygiene is closed (M9i-T06): the closeout is
committed and `git status --porcelain` is empty, so `HEAD` is the program the gate tested.

**Audit (2026-12-08): 10/10 on measured coverage.** The dated audit
`docs/audits/2026-12-08-repo-audit.md` scored this tree's predecessor **7.5/10** at 44/45 gates and is
kept as a historical snapshot. Every one of its twelve findings is closed on the current tree and
re-scored in
`docs/audits/2026-12-08-audit-closure.md`: art bands re-derived after review (AUD-1), the closeout
committed so `HEAD` is the tested program (AUD-2), health numbers that now agree across `AGENTS.md`
and this file (AUD-3), `format:check` in the gate (AUD-4), the curve module tested (AUD-5),
`ui:a11y` measuring text at rest and in forced hover/active/focus states, focus indicators at 3:1 and
Tab order (AUD-6), working directories
ignored (AUD-7), `exactOptionalPropertyTypes` on with 0 errors (AUD-8), `no-console` with the
content loader's named exception (AUD-9), `App.tsx` a 179-line shell (AUD-10), per-hop save
evidence (AUD-11) and the capture index (AUD-12). Verified clean: engine purity and determinism,
sealed-module enforcement, knowledge-only UI, content as data, save version 25 with its migration
chain, four runtime dependencies, three-tier CI, and `pnpm build` 247.40 kB gzip with
`perf:budget` 245,712 B. The closure record scores all five bands **10/10**, each with the command
that demonstrates it. Verification earns the 10 because every colour a project stylesheet can paint
is read: text at rest and in three forced states for 447 controls in the then-current single-region
harness (Python-free, HTML and SVG), focus
edges at 3:1 including SVG strokes, and Tab order on every surface. The only unread states are
`:visited`, `::selection` and the caret, and `grep` shows no authored rule paints any of them; the
record states that adding one would create an unmeasurable state the gate cannot detect.

**Reaudit (2026-12-08):** this pass's independent reaudit is
[`docs/playtests/2026-12-08-foundation-reaudit.md`](playtests/2026-12-08-foundation-reaudit.md).
It scored the tree SPEC 7, DESIGN 5, CORRECTNESS 9 and QUALITY 6, and named the surface
split and delivery hygiene as the two conditions for a 10/10 claim. Both are closed: the
surface split by M9i-T03 and delivery hygiene by committing the closeout. A second adversarial
pass on T04/T05 found five more gaps, all closed: the primary button's **hover** gradient stop
was still 4.45:1 and is now `#9d5741`, with the gate forcing `:hover` and `:focus-visible` on
every visible control; the focus indicator's own 3:1 contrast is now measured rather than assumed,
proven by breaking a ring and watching the gate fail with 24 named findings; measuring the modal
place card found and fixed a skipped heading level; the save-hop reasons now name their own hop; the
T06 count and the "axe" wording are corrected; the bare-state fixture is excluded by name; and the
0.005 contrast tolerance is gone. The states that were measurable are no longer exempted: the
market sheet opens by a driven click, `:active` is forced like the other states, and Tab order is
walked on all 30 surfaces of the single-region harness then in use — each proven by breaking it and
watching the gate fail. What no script
can read — `:visited` colours, `::selection` and the caret, an SVG stroke play, and text over
artwork — is enumerated with the rule's concrete limit in
`docs/audits/2026-12-08-audit-closure.md`, and Verification is scored 9/10 for it.

**Reaudit (2026-12-07):** Plan v12's named gates are green at `408efc3de8da0d3daf0fc4b02d7b0bc8d5564c3b`:
44/44 gates, 2,789 tests in 165 files, 219 scenarios, 30/30 headless playthroughs,
three UI runs at each width, all five direction audits at 0 problems, and a 240.66 kB
gzip build (`perf:budget` 238,886 B). The five recorded playtest findings — the Act I
curtain, route acknowledgement, a silent booking lapse, the Emar refusal behind “tell”
and the no-op “Step back” — are closed with fixtures. E5's false purse note and
unbookable road fare are corrected; its remaining notes are recorded as design and
dev-server limits. The full record is `docs/playtests/plan-v12-reaudit-2026-12-07.md`.

**Active milestone:** M10 — Egypt and the Nile
**Active milestone file:** docs/milestones/M10-egypt.md
**Active task:** M10-T01 (geography). M9i is **closed**: T01 grain, T02 documents, T03 surface
split, T04 strictness and accessibility, T05 save and evidence integrity and T06 delivery hygiene
are complete, including the commit that made `HEAD` the program the gate tested.

**Completed 2026-12-08 — UI surface split (M9i-T03):** `App.tsx` is **179 lines** and owns
only the screen choice, stage class, backdrop and store wiring. The extracted owners are
`TitleScreens` 355, `Shell` 345, `SceneScreen` 363, `MapScreen` 679, `MapSketch` 976,
`PlaceCard` 222, `MarketScreen` 228, `RoadsScreen` 638, `PeopleScreen` 380,
`CargoScreen` 96, `SettingsScreen` 124, `ComfortControls` 84 and `JournalScreen` 564
lines. `MapSketch` is the one residual above the ~900 guide: it is the shared SVG
drawing primitives, not app state. `theme.css` is 1,482 lines of shared design-system
rules (tokens, base elements and shared controls), with `title.css` 733, `shell.css`
1,330, `map.css` 3,169, `scene.css` 228, `market.css` 258, `roads.css` 624, `journal.css`
649, `cargo.css` 31, `settings.css` 30, `comfort.css` 24, `people.css` 1 and `ground.css`
40 beside their owners. `ground.css` is the single owner of the cross-surface ground — the
chart ground, the limestone reading ground and its reading tokens — and loads last because
those groups override surface sheets. The split carries the original 1,396 selectors and
declaration order; four exact duplicate rule sets already present in the single
stylesheet were removed, leaving 1,392, and no duplicate rule set, no duplicate
declaration across sheets and no multi-owner surface token remains. Cascade fidelity is
measured, not assumed: swapping the pre-split stylesheet back into the running app leaves
the computed style of every element identical on thirteen of fourteen states at 1280 and
768 (map, crossing, journal, scene, roads and two local maps). The fourteenth is the scene
rail: the surface review found the scene's stage covering the last 22px of its sidebar at
1280, and `.game-scene .sidebar` now takes `--rail-w`, so the stage starts where the rail
ends. The structural tests and audits now
read the owning module or the full UI source/CSS set rather than only `App.tsx` and
`theme.css`. Verified: `pnpm check` 47/47, 2,921 tests
in 173 files, `pnpm build` 246.61 kB gzip JS (CSS 107.36 kB / 22.07 kB gzip), `pnpm
perf:budget` 244,990 B, `pnpm
format:check` clean, and `pnpm ui:capture` 3 runs × 2 widths with zero console errors,
zero warnings and no overflow. The split is committed on `act-one-redesign`.

**Completed 2026-12-08 — Act I round-2 remediation:** the validity pass's top ten are closed: order-safe
Emar and Tiro answers; the unavailable-control and booking-path fixes; inland `passage` actions; a
branch-specific cargo and water road rewrite; market `provision` (2s Food, 1s Water, 12-day cap) with
bought grain held as cargo and opened only when Food runs short, with a spoken transition; a generic curtain recap; explicit drop cap and centred scene layout; dynamic
local-map keys, three quarter cores, wrapped labels and a subordinate ring; priced rest (+2 health
day, `ceil(days/2)` Food and Water); vehicle-specific travel verbs; owner-correct route services; one
close control; no repeated band quote; no Codex pacer; and the act-close line on the band and map.
Adjacent N53, N56, N57, N6, N16 and N18 are also closed. A follow-up closeout then
fixed N10, N12, N15, N42 and N48 and retired N17, N50 and N51; the report's open list is
empty. The record is in `docs/playtests/act1-r2-remediation-reaudit-2026-12-08.md`.
Verification: `pnpm check` 47/47;
**2,917 tests in 173 files**; `pnpm build` 246.38 kB gzip; `pnpm perf:budget` 5/5 at 244,583 B;
`pnpm preflight:m9` 19/19 mechanical and 17/17 guardrail; `pnpm ui:capture` 3 runs × 2 widths with
no console errors or overflow; `pnpm playtest:plan-v12` 30/30. That work is committed on
`act-one-redesign`.

**Completed 2026-12-08 — final closeout:** added the accessibility gate (`ui:a11y`), which renders
the shipped title and every measured gameplay screen at 1280/768 and checks language, title, main
landmark, headings, image alt text, control names, unique ids, ARIA/label references and
hidden-focus rules; added `format:check` to the gate runner, CI and preflight and formatted the
maintained tree; ignored `.art-audit/` and `.art-candidates/`; regenerated cards, docs tables and the
schema from their owners; fixed the front-matter and beat-ledger parsers exposed by formatting; and
added the single final reaudit at
`docs/playtests/plan-v12-final-reaudit-2026-12-08.md`. At that closeout: `pnpm check` 47/47,
2,854 tests in 170 files; `ui:a11y` 18 surfaces, 0 problems; `format:check` clean; `pnpm
preflight:m9` 19/19 mechanical and 17/17 guardrail plus the closeout gates; `pnpm build` 244.22 kB
gzip; `pnpm perf:budget` 242,479 B. That paragraph described its own closeout, when the source was
still uncommitted; M9i-T06 has since committed it, and `HEAD` is now the program the gate tests.

**Completed 2026-12-07 — Journal surface extraction:** the Journal, thread index and
thread detail now live in `src/ui/JournalScreen.tsx`; the shared toned-prose and beat
pacer live in `src/ui/reading.tsx`; the complete journal, codex and conversation styles
live in `src/ui/journal.css`. `App.tsx` only imports and mounts the surface. DOM-level
tests drive the real component through every tab, arrow/Home/End focus movement, all
four filters including empty Done, search typing/clearing, thread selection, Show on
map and the empty-thread Entries fallback. `pnpm journal:live` repeats the pointer and
keyboard path at 1280 and 390 through CDP. The checked-in Journal captures were
regenerated from the populated measure entry. The DOM harness adds `@testing-library/react`,
`@testing-library/user-event`, `@testing-library/dom` and `jsdom` as dev-only test
dependencies; no runtime dependency changed.

**Completed 2026-12-08 — art reaudit and v6 replacements (historical; superseded by the Act I
round-2 closeout above):** 21 shipped plates were rebuilt
through the regional prompt builder and installed, closing every clear defect in the
technical art audit: the Ugarit gate; Cyprus and Pylos landings; the water jar; Pylos
palace; Ugarit palace hall and temple; Emar gate and road; the prologue shrine and bronze
store; the gate and war-coast titles; the Ugarit mole; the patrol speaker; Shapshu, Anna
and Klymene; the Cyprus inn common room; the Kadesh camp; and the Nile title. The pass
removed classical colonnades, crenellations, lateen and multi-mast rigs, glass, modern
clothing and furniture, desert ground, bare-breasted fresco figures, metal door furniture,
agave and painted signage. `art:review` is 265/265 and `art:ownership` is 265/265 with the
four repaint and one supplemental fixtures still rejected. The story beat is now a separate
authoring note, never part of the pasted image prompt; a regression test holds it there.
The 21-plate contact sheets and the exact plate ledger are in
`docs/playtests/plan-v12-art-reaudit-2026-12-08.md`; the last retakes removed Pylos's later
square rig, the war-coast and Nile lateens, and Cyprus's black door hinges. At that closeout:
`pnpm check` 47/47, 2,854 tests in 170 files; `pnpm preflight:m9` 19/19 mechanical and 17/17
guardrail; `pnpm build` 244.22 kB gzip; `pnpm perf:budget` 242,479 B. No commit, push or pull
request.

**Completed 2026-12-07 — art ownership audit:** `art:ownership` now derives a hue,
chroma, value, warm/cool, bright-edge and light-direction band for each scene type from
the 265 plates in `public/art`, and runs in `pnpm check`, preflight and CI. It passes
265/265 shipped plates and rejects the four repaint candidates on named measures:
Ugarit's gate on `lightDirection`, Cyprus's landing on `meanV` and `paper`, the
water-jar handoff on `meanS`, `paintedS90` and `paper`, and Pylos's landing on
`paintedS90`. The four candidates and the earlier disembodied-arm fixture are quarantined
under `tools/fixtures/art-ownership/quarantine/`; none was installed, and `public/art`
remains exactly 265 files. The fixture contract records the signature, metal hinges,
teapot lamp, chimney, lateen sail, gull-on-water, misdirected pour and disembodied limb,
with a normalized box and a measured region for each. Bands and classification are in
`content/art-ownership.json` and `content/art-scene-types.json`; the contract is ADR-0077.
Verification: `pnpm check` 45/45, 2,844 tests in 169 files; `pnpm preflight:m9` 19/19
mechanical checks plus 17/17 guardrail checks; `pnpm art:review --check` 265/265;
`pnpm build` 244.06 kB gzip; `pnpm perf:budget` 242,305 B. No commit, push or pull request.

**Completed 2026-12-07 — local map water:** every local quarter now authors its water:
the five ports show a sea, Emar and Kadesh show the Euphrates and Orontes, and the
inland cities show no invented coast. The sketch draws a smooth shoreline over the
street plan rather than the old conditional sea rectangle, and its fields are curved
rather than hard-edged polygons. `map:accuracy` checks seven local waters, a quay whose
footprint must reach water, land footprints that may not enter water, water no mark
uses, and shorelines/fields that may not regress to hard corners. All ten quarters were
inspected at 1280 and 768; the 20 captures are `docs/playtests/plan-v12/local-*.png`,
regenerated by `pnpm local:capture`.

**Completed 2026-12-07 — caravan access:** own pace is now the first land option even
when a scheduled carrier is present. A destination authored `size: "large"` keeps its
resident caravan; a `small` settlement shows one only when a `passing` merchant service
is actually available. Size is authored, never inherited from `kind`: a port may be
small. Its `origin` must name the end where the merchant is, and a booking is refunded if
the merchant leaves before the sailing. Ships are deliberately not gated this way: every
harbor with an authored boat still offers it. `road:audit` asserts against the engine's
`serviceOffered` predicate, and engine/UI fixtures cover a small port, a present and
absent passing merchant, a city, refusal, both refund paths and a small-harbor ship. The
decision is recorded in [ADR-0076](DECISIONS/ADR-0076-caravans-need-a-town-or-a-passing-merchant.md).

M9d–M9h are complete: twelve archetypes, thirty-six variants, nine route decks and the
`road:audit` guardrail; unknown travel and its fog; and Act I around stakes with
`story:audit`. Their milestone files record the evidence. M9i closed on 2026-12-08, and M10 is the
active milestone, at M10-T01.

The Act I audit then reopened the commitments that had only metadata: every Act I
contract now has an authored completion, every open promise a settlement or a break,
every cast member two wants, and every arc scene art owned by its speaker's home. The
Emar arrival has its own storylet again; Shipti's brother has a harbor scene that
settles the Cyprus promise, and a checked-in scenario now creates the promise, crosses
back to Ugarit and settles it in the gate suite; Ada, Amnit and Sibtu can be paid in the
morning; and the stock “It costs you N shekels” outcomes are gone.

The playtest closeout then closed the five findings the experience audit left open.
First arrival at Mycenae presents `dlg.act1.curtain` at the gate, with a people-first
and a road-first ending, each setting its flag and writing its journal entry. A newly
learned road emits `RouteLearned` and the store shows it as a status line. A missed or
cancelled booking now says which passage went, on what date, and what happened to the
fare instead of clearing the card silently. The Emar refusal is offered at the court's
opening node, and the no-op “Step back and let the yard decide.” branch is removed.
`m9-act1-curtain`, `m9-act1-curtain-road`, `m9-arc-emar-count-refused`,
`act1-closeout.test.ts`, `effects.test.ts` and `gameStore.test.ts` hold them.

## The direction

## One owner per surface

The palette now has one owner per surface. The cockpit and rail are warm charcoal
(`--surface-cockpit`), the chart and its frame are their own limestone/ink grounds, long
readings (scene, ledger, crossing and dialog) are muted limestone with dark ink, the local
map has its own stone frame and label ink, art plates, portraits and both thumbnail
frames share one stone frame (`--surface-art-frame`), and the title owns a solid
warm-charcoal band (`--surface-title`). Each surface token has exactly one
`background` rule; there is no second palette era, no later override block and no wash
laid over a surface to compensate for it. Terracotta, olive, lapis and gold remain
accents, not grounds.

The title no longer uses a scrim. Its band is opaque and confined to the text side at
1280; at 768 the band leaves a visible strip of the artwork on the right. The art plate,
portrait, thumbnail and backdrop carry no `filter`, `backdrop-filter`, blend mode or
translucent colour layer, so the picture is seen as painted.

The collapse cut `src/ui/theme.css` from 8,757 lines to 7,724 (1,033 fewer, 11.8%) and
removed the superseded parchment, pine/verdigris and middle-ground palette blocks rather
than stacking another override. `ui:check` now fails a surface token with zero or two
owners, a literal non-token background or pseudo-element overlay on a named surface, the
chart frame also painting the local map, a `filter`/`backdrop-filter`, a blend mode, a
reinstated title pseudo-scrim, or a reintroduced `.backdrop-wash`/`.backdrop-grain`. The Ugarit market, Hattusa, Mycenae, the
Kadesh camp and the title road remain the mixed-ground v4 takes recorded by ADR-0075.

The chart is the world surface, not a page about it. It fills the window at two
depths: World Map and Here, whose tab carries the place underfoot. A mark is the only
place control; hover and focus feed a short reading in the margin, and choosing a mark
with an open road opens a modal reading over the chart. The world zooms in place; the
coast depth is retired.
Caravan, People, Journal and Settings are dedicated screens, not sheets. A scene is the
other full-stage interlude. The Port page, Place page, duplicate place list and rail
sheets are retired. The interface contract is `design/08-interface.md`; ADR-0073 and
ADR-0074 record it.

Travel is generated. Distance, mode pace and ground derive days and legs. Each leg
draws one or two scenes from authored archetypes. A patrol appears only near a
coast, approach or river, and only with pressure or contraband. A scripted ambush
comes from an open thread. The fixed waypoint checkpoint is retired.

Unknown travel marks a fogged point. If the path meets uncrossable water or ground,
the map cancels and asks for another point. Fog is learned, saved and cleared by
sight or conversation. Every arrival is an authored landfall.

## What has landed

- **Chart world.** `screenFor` and `screenAfter` return the map; `visitPlace` keeps
  the chart and sets the chosen place; a scene returns to the chart with its place still
  chosen. Caravan, People, Journal and Settings are dedicated screens, not sheets over
  the chart. The depth switch is World Map and the place's own name; the rail's place
  name returns to that local chart, and the world has zoom controls. Hover and focus
  float a reading with the place's picture; the chart itself never reflows. The chart is
  painted in lapis, saffron and terracotta rather than left as a tinted sheet. Fog covers
  the whole world until ground is learned.
- **One projection.** `src/engine/geo` holds the projection, the Natural Earth
  geometry and the named ground; views, the kernel, the UI and the tools import it
  through the sealed module. `map:check` fails a second region geometry.
- **Accurate geography.** Eight authored terrain patches (plain, hill, mountain,
  forest, marsh) over Natural Earth 1:50m land, borders, rivers, lakes and major
  roads. `terrainKind` and `waterKind` name the ground under a point, and
  `plannedDays` prices it: road faster, river and pass slower.
- **Distance scale and fog.** `deriveMapScale` prints leagues and days from the same
  distances and paces the journey uses. `deriveFogGrid` reads saved knowledge; a
  fogged region withholds its name and routes, and a learned crossing clears both
  coasts.
- **Reading over the chart.** A chosen place opens a modal reading with its road,
  learned prices, threads, people and the map actions. There is no appended card, no
  Clear/Back pair and no second list of places. Market and Roads are sheets in the same
  modal layer.
- **Marks are controls.** A quarter building or a world place is chosen on the sketch;
  hover and focus write a short readout at the chart edge. `visitPlace` still opens the
  quarter reading through the store seam, so checks need no pointer. The market
  (`Market`) is opened from the building's own reading; it is not a top-level screen.
- **Viewport fit.** The chart, rail, readout and reading fit 1280 × 720 through
  3840 × 2160; 360 px is the smallest supported width. The page does not scroll; rail
  sheets scroll internally. `ui:check` budgets the map at 1.02 viewport heights. The
  Roads passage sheet is measured as its panel's fit ratio at all five widths, including
  its own-pace and scheduled sections; it reads 1/1, so the two-section list neither
  clips nor scrolls inside the panel. `pnpm roads:capture` writes
  `docs/playtests/plan-v12/roads-passage-1280.png` and
  `docs/playtests/plan-v12/roads-passage-768.png`.
- **Console evidence.** `pnpm ui:capture` now records console calls, page exceptions,
  failed/error responses and page overflow for the opening, map and Journal at both
  widths in `docs/playtests/plan-v12/ui-diagnostics.json`. The capture now fails closed
  on any console error or warning, page exception, failed request or page overflow. The
  final six-session pass has only Vite and React DevTools development messages, 0
  exceptions, 0 failed requests and 0 overflow. The one first-pass `/favicon.ico` 404 is
  fixed by `public/favicon.svg`.
- **Nothing learned is unreachable.** Codex is a Journal tab; language tiers, faction
  standing, conditions, obligations, promises, contracts, knacks, deeds, reputation and
  moving arcs live in People; save, load and abandon live in Settings. The `status`,
  `codex`, `factions`, `languages`, `save` and `market` screen ids are gone from
  `GAME_SCREENS` and from the render branches, and `guardrail-audit` fails a declared id
  with no caller.
- **A fresh save onboards itself.** The dead `passageKey.place` guard is removed, so the
  first-step hints render after the arrival scene. Mark-a-point controls are offered only
  on the World scale, where marking works. The measure page seeds the real opening
  (`STARTING_PLACES`, no known route) for screen heights, and a separate reading seed is
  used only to read the chosen place's reading for a port the opening has not learned.
- **Fogged travel is not a discount.** `explore` now quotes through `quoteTravel`
  (unknown route, same cost rules), pays the fare, every open toll and the mode's
  exertion, and writes knowledge only after the crossing is paid for. `explore:audit`
  asserts money, toll and health parity against the heard crossing.
- **Weather with a light hand.** Seasons author a weighted, region-aware pool; the day
  rail shows the chosen sky. Rain, heat, gales and rare fires move market prices and road
  risk a little, and a coastal storm shuts sea crossings for the day with the harbor
  named in the reason. Snow stays on the Anatolian plateau and earthquakes remain a
  handful of days in a rare year, not a daily event. Cities and their authored people,
  places and histories do not change; weather is derived from seed, day and region and is
  never saved.
- **Generated travel.** `planRoad` plans and `planLegs` splits derived days; twelve archetypes with three
  variants each fill nine route decks of three to five archetypes. Each leg draws one
  or two scenes, with no fixed waypoint event, no checkpoint gate and no draw
  priority. Patrols need coast, approach or river ground plus tin, copper or palace
  suspicion; ambushes, enforcers and faction boats need an open thread. The twenty-
  three old travel scripts are gone. A crossing starts known and survives a version-25
  save; the fogged-point flow draws the same deck.
- **Unknown travel.** `explore { x, y, mode }` marks a fogged point and resolves it to
  the nearest authored landfall within 9 units, reusing that crossing's deck and
  days. A line over uncrossable water or land is refused with a plain reason, leaves
  the journey untouched and asks for a new point; nothing reroutes.
- **Act I around stakes.** The opening, Ugarit, Cyprus and Emar are authored around
  people with work and something to lose: four Ugarit arcs and four errands, the Cypriot
  copper share and two errands, the Emar short count, the feast measure and the temple
  promise. Place and people codex entries are gated on a taught fact; every journal
  entry is written; three rumors travel the road; each Act I place has eight ambient
  observations and its own events. The three Act I errands that had no scene now have
  offers and handovers, the seven repeated night lines are place-specific, and the seven
  expansion first meetings — Byblos, Hattusa, Kadesh, Knossos, Mycenae, Pylos and Rhodes
  — are distinct scenes, each opening on its own room, object and stake. `story:audit`
  fails filler, duplicate beats, unreachable nodes and journals, ungated codex,
  unoffered or uncompletable Act I contracts, promises with no settlement or break,
  fewer than two wants, arc art owned by another destination, stock cost lines, and
  budget overruns; `prose:lint` fails a duplicated opening.
- **Audits.** `map:accuracy` (10 places, 7 local waters, 8 terrain patches, 388 fog
  cells),
  `explore:audit` (21 commands), `road:audit` (12 archetypes, 36 variants, 9 route
  decks) and `story:audit` (3 places, 8 arcs, 11 contracts, 103 dialogues) run in
  `pnpm check`, `preflight:m9` and CI. All four read 0 problems. `effects.test.ts`
  round-trips conversation-learned fog through a save, and `road:audit` round-trips a
  generated crossing. The [Plan v12 verification](playtests/plan-v12-verification.md)
  records the 30-run matrix, the Shipti harbor fixture, three real app runs at each of
  1280 and 768 (six screenshots), their console and network triage, and the seven-surface
  UI measurement.

## Audit status and remaining limits (2026-12-08)

Re-verified at `dca0549` on 2026-12-10: `pnpm check` 49/49 (3,114 tests in 194 files;
coverage 78.17 / 79.37 / 93.58 / 79.81); `pnpm perf:budget` 5/5 at 245,712 B against the
400,000 B ceiling (build JS 247.40 kB gzip, CSS 22.22 kB gzip); `pnpm format:check` clean;
`pnpm ui:a11y` 0 problems on the then-current 30-surface single-region harness (447 controls, 1,217
text pairs, 2,625 forced-state pairs, 449 focus indicators, 361 Tab stops; retired 2026-12-09, base
`e87f8bd`); `pnpm playtest:review` 0 errors
and 0 warnings on the full set and on the helper, curious and trader personas; `ui:check`
0 problems at 360, 768, 1280, 1920 and 3840. The crash panel (real `ErrorBoundary` around
a throwing screen) and the content-failure panel (real `App` with an injected failed fetch)
are rendered surfaces in `ui:a11y`, and both paths are covered by executed tests.

Four items are short of a full 10/10. Each is named with the reason it cannot be closed
on this tree:

1. **The production-only `if (import.meta.env.PROD)` call to `fetchPacks()` is not itself
   executed by tests.** `fetchPacks()` and the panel it feeds are tested, but the one-line
   call site only runs in a production build; no test runs that build-time branch.
2. **`ui:a11y` reads the two failure panels at 1280 and 768, while the layout gate covers
   all five widths.** Colour, heading order and focus do not vary with width, so the
   accessibility sweep uses the two widths it uses for every surface; width overflow is
   the layout gate's job, and it covers 360/768/1280/1920/3840.
3. **Seven reviewed re-ask repeats are accepted rather than rewritten.** The seven are
   listed in `content/playtest-reviewed-repeats.json` with a reason each: a terminal
   answer is asked again from a second hub in the same conversation (Amnit's copper,
   Sibtu's cloth, Ada's tin, Belet's oil, Hannu's errand, Kinyras's price, Tiro's work).
   Gating them at the source broke checked-in scenarios that ask twice on purpose, so the
   review reports a listed repeat as an accepted observation and fails when an entry
   becomes stale.
4. **The full scenario review reports 6 informational notes.** They are long opening
   scenes, below-band regard moves, one declared repeat entry and water costs already
   clamped at zero; none names a defect, and none is a warning.

## Open work

- **Escort work** — designed, waiting on a shape (`docs/design/escort-work.md`). The slice
  has one escort (Sibtu, Ugarit to Cyprus) and no repeatables. Three shapes are costed: a
  repeatable job (cheap, and the grind Spec §21 forbids), a family of authored escorts (the
  recommendation), or generated escorts (a new mechanic with its own milestone). Nothing is
  built and no canon is written.
- **The act break** — designed, not built (`docs/design/act-break.md`, ADR-0102). Every
  act will close on a read-only passage in the prologue's form: what the traveller did, what
  they carry, what changed in the skip, and the land, ruler and quarrel the next act turns
  to. Act I → Act II is M9 work and waits for M10's dossiers; M15, M16, M16b and M17 each
  owe the act break that follows them. The Act I closing card moves into the act break, not
  beside it. No code, content or save field exists yet. "Act break" is the new name: the
  Act I curtain is the main thread's closing scene and keeps its name.
- **M10** — Egypt. M9i is closed; its strictness, access, save-hop, capture and
  tracked-source items landed.
- **Art review** — the map and the six real UI sessions (three runs at each width) have
  been inspected; the six reopened plates (Amnit, Šaggar-abu, Ada, the Ugarit harbor,
  Bēlessunu and the Cypriot copper board) were re-reviewed against their current prose
  and their records now name what the shipped pictures show. The Amnit record had described an unused tablet JPEG
  rather than `amnit-portrait.jpg`; that error is corrected. The palette pass then
  repainted the Ugarit market, Hattusa, Mycenae, the Kadesh camp and the title road and
  updated their records; the other 254 records were not individually re-inspected. The remaining
  desert-dominant and historically loose plates are still M18 review work, not a claim
  that all 265 are clean.

## Blocked on the user

- **The shape of escort work.** Which towns, whether a failed escort can hurt the person,
  and whether a repeatable job is acceptable at all (`docs/design/escort-work.md`
  §"Open questions"). The answer decides whether the work is one flag or three authored
  escorts.
- **Carchemish night plate (M9l-T05, box 1).** Parked: the city still shows `art.emar.night`,
  and the six recorded attempts leave it open for a hand-painted plate or an art-direction call.
  No generator run closes it, and no Emar plate is relabelled.
- **Art sign-off** for the eight Carchemish plates and the two portraits.
- **Local-water art and an audio owner** for Carchemish (`docs/ASSETS.md`).
- **The copy read** — CONTENT §4 budgets, the codex unlock order and the ruler/toll rules.
- **A human play session** of Act I, which no gate replaces.

## Blockers

No delivery blocker. The branch is ready for a human Act I playtest: `pnpm check` is
55/55 on this tree, `pnpm playtest:build` writes 36 checkpoints to `public/playtests`, and
`playtest:review` reports **0 errors and 0 warnings**; its six notes are accepted
observations (long scenes, quiet regard moves, a declared repeat, clamped water costs and
expected refusals), none of them a defect. The two causes of the old review
warnings are fixed: the Act I curtain no longer offers an epilogue power that could only
be skipped (ADR-0083), and a road conflict now holds the crossing and stepping back
resumes it, so no road event is swallowed and no journey is left without a control
(ADR-0082).

The remaining risk is plain: **no human has playtested Act I yet.** The road-fight
pause/resume flow is covered by engine tests and the `m9-act1-road` scenario, not by a
manual browser pass, so the first human sitting should look at a road fight, its
"Step back" and the crossing that follows. M9i is closed; the open work above is M10
content and the named art review, not unfinished delivery. The four audit limits are
recorded in their own section and are exceptions with reasons, not blockers.
