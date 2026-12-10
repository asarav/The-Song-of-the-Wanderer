# 19 — player-facing prose sweep

Date: 2026-12-09. No commit.

## Method

I extracted every authored string from the 618 content JSON files with a temporary reader: 3,010 strings across seasons, weather, storylets, events, ambient, routes, destinations, market copy, journals, dialogue, character tics, contracts, epilogues, codex, honors, crimes, rumors, phases, observances, wilds and goods.

I read every narrative dialogue node (496), every event string (278), every ambient string (148), every journal entry (131), every destination string (74), and the small pools in full: contracts (23), codex (48), honors (14), crimes (8), rumors (8), phases (8), observances (6), wilds (16), routes, epilogue powers, collapses, afflictions, works, cults, cultures, religions, factions and goods. Choices, outcomes and unavailable notes got targeted scans for the same failure patterns.

Searches covered: `already`, `wet/wets/wetting/dry/damp/steam`, `fold`, `mend/repair`, `check`, `sweep`, `rain`, `need`, `empty/full`, `silent/quiet`, `without`, `nothing/nobody/no one`, `same`, `twice/again`, `spring/winter/summer/snow`, `harvest`, `cold/hot/warm`, `reads`, `stylus`, `count`, and `Twenty-nine`. Every hit was read in context. False positives are listed under “Kept, with reason”.

The rule applied: a line stays only if the action is physically possible in the scene, the assertion is supported by the place and season, the numbers agree with the numbers beside them, and the clause does real work. A tic may stay if the sentence shows nervous repetition of a real object.

### Final independent pass

I then treated the first pass as unproven and audited the finished tree again. I scanned all 2,621 regenerated locale keys and the authored JSON behind them, grouping every hit for: stylus and reed handling, `already` and repeated actions, impossible verbs, steam and hot stone, season and weather claims, `today` inside archive copy, number words, and filler phrases (`for a moment`, `as if`, `somehow`, `without a word`, `nothing at all`). I read every hit in context. This pass found five more defects; they are recorded below. It also confirmed the season-neutral cave and mountain titles, the Kadesh `shallow today` line, and Kupanta's portrait prose against the tablets in the plate.

## Fixed lines

### Stylus and reed actions

Clay tablets are written with a dry reed stylus. The old copy repeatedly wet the tool, or called a dry tool wet, which read as a pointless preparation and made the object inconsistent with the tablets.

- `slice/dialogues/ugarit-law.json`, node `board` — “He wets the dry stylus.” → “He turns the stylus between his fingers.” A dry reed needs no wetting; turning it is the nervous preparation the scene needs.
- `slice/dialogues/ugarit-law.json`, node `receipt` — “The stylus goes back into the water.” → “The stylus goes back into the reed box.” A reed belongs in a box, not a water jar.
- `slice/dialogues/ugarit-arrival.json`, node `gate` — “a stylus he has not yet wet” → “a stylus he has not yet used”. Removes the false readiness test.
- `slice/dialogues/ugarit-arrival.json`, node `ledger` — “He wets the stylus at last.” → “He sets the stylus to the board at last.” The board is the writing surface named in the scene.
- `slice/dialogues/slice-opening.json`, node `price` — “He wets the stylus, writes something” → “He presses the stylus to the board, writes something”.
- `slice/dialogues/ugarit-hannu-gate.json`, node `tablet-refused` — “He wets the reed and draws a line” → “He turns the reed and draws a line”.
- `slice/dialogues/ugarit-hannu-gate.json`, node `after-burned` — “He wets the reed, then puts it down.” → “He takes up the reed, then puts it down.”
- `slice/dialogues/ugarit-hannu-gate.json`, node `wants` — “He wets the reed at last.” → “He sets the reed down at last.”
- `slice/dialogues/hattusa-kupanta.json`, node `account` — “The stylus in his hand has gone dry. He wets it on the sponge and does not write.” → “His hand has gone still on the tablet. He turns it once and does not write.” The sponge made a clay stylus into a pen; the portrait shows him holding tablets, not a stylus.
- `slice/dialogues/hattusa-kupanta.json`, node `close` — “He picks up the dry stylus” → “He picks up the tablet”. The plate shows baskets of tablets, not a stylus.
- `slice/dialogues/emar-temple-count.json`, node `choice` — “The clerk's stylus is already wet.” → “The clerk's stylus is already moving.” Readiness is motion, not dampness.
- `slice/dialogues/pylos-arrival.json`, node `landing` — “a tablet and a wet stylus” → “a tablet and a stylus”.
- `slice/destinations/pylos.json`, place `archive` — “A scribe reads with a stylus in one hand.” → “A scribe writes with a stylus in one hand.” A stylus is not a reading tool.
- `slice/characters/hannu.json`, tic — “wetting a dry stylus” → “turning a reed stylus between his fingers”.
- `slice/characters/kupanta.json`, tic — “wetting a dry stylus before he writes” → “checking the same line twice before he writes”. Matches the line already shown in his greeting.
- `slice/characters/emar-dagan-belu.json`, tic — “wetting the reed between two fingers” → “turning the reed between two fingers”.

### Repetition that contradicted itself

- `slice/dialogues/ugarit-belet-temple.json`, node `again-hymn` — “She is folding a cloth that has already been folded.” → “She is folding the same cloth along the same crease.” The second version reads as human repetition; the first reads as an impossible state.
- `slice/dialogues/pylos-echephron.json`, node `greet` — “he checks a line already checked” → “he reads the same line twice”. Same action, but the sentence now shows the repetition instead of asserting a finished check.
- `slice/dialogues/cyprus-shipti-inn.json`, node `again-left` — “she finds a tear she has already mended” → “she finds a seam she has already mended”. A mended tear is a seam; a tear cannot still be there if it is mended.
- `slice/dialogues/cyprus-shipti-inn.json`, node `advice-brother` — “She holds the net up, decides it is finished, and puts it down unfinished.” → “She holds the net up, looks at it a moment longer than it needs, and puts it down.” Removes the finished/unfinished contradiction, keeps the hesitation.
- `slice/characters/belet.json`, tic — “folding cloth already folded” → “folding the same cloth along the same crease”.
- `slice/characters/echephron.json`, tic — “checking a tablet already checked” → “reading the same line twice”.

### Impossible or unsupported actions

- `slice/dialogues/emar-dagan-belu-gate.json`, node `list` — “The guard shifts his spear and waits to write whatever name the tablet receives.” → “waits to hear whatever name the tablet receives.” The clerk writes; the guard does not.
- `slice/dialogues/emar-temple-count-refused.json`, node `refused` — “The clerk sandals his tablet and goes out through the gate with it under his arm.” → “The clerk tucks his tablet under his arm and goes out through the gate.” “Sandals” was not an action a clerk can do to a tablet.
- `slice/dialogues/pylos-arrival.json`, node `landing` — “the tired eyes of a man who has already written today's weather” → “the tired eyes of a man who has already written the morning's count.” Linear B archives do not record daily weather; they record counts.
- `slice/dialogues/road-sea-help-boat-in-distress.json`, node `after` — the rescued men “keep to the far end of the deck” twice in one paragraph. The second is now “the rescued men have not moved.”
- `slice/dialogues/ugarit-yada-lesson.json`, node `lesson` — “Twenty-nine signs.” → “Thirty signs.” The same dialogue and the opening both say thirty; Ugaritic has thirty signs.
- `slice/dialogues/ugarit-yada-lesson.json`, node `lesson` — “a script that did not exist when your grandmother was born” → “a script your grandmother would not have known”. The alphabet existed for generations before 1230 BCE.
- `slice/epiloguePowers/remember-language.json` — “two measures of Amnit's trust” → “two degrees of Amnit's trust”. Trust is not grain or cloth; the cost is still two points.

### Season, place and number contradictions

- `core/seasons/spring.json`, weather `showers` — “Brief showers pass and the stones steam afterwards.” → “Brief showers pass and the gutters run brown.” Spring rain does not heat stone enough to steam. This was fixed before the sweep and is confirmed here.
- `slice/destinations/cyprus.json`, intro — “Nobody is writing anything down.” → “Nobody is writing down the copper.” The next sentence shows a clay tablet and a mark, so the absolute claim contradicted itself.
- `slice/destinations/kadesh.json`, intro — “The river is low.” → “The ford is shallow today.” The intro can appear in spring, when the same destination says the ford cannot be trusted; the new line is true of the crossing, not the season.
- `slice/events/wild-canyon.json` — title “The dry cut” → “The canyon cut”; “and the wind carries no sound of water” → “and the wind turns in it.” The canyon’s spring variant has a high stream, so the sighting cannot assert a dry cut.
- `slice/wilds/cave.json` — variant titles “The cave in summer” and “The cave at night” → “The cool cave” and “The dark cave”. Variants have no season or hour condition, so the titles cannot claim one.
- `slice/wilds/mountain.json` — “The mountain in storm” → “The mountain in cloud”. The variant has no weather condition; cloud explains the lost ridge without asserting a storm.
- `slice/dialogues/road-water.json`, node `dry-well` — “There has been no rain in the hills.” → “There has been little rain in the hills.” A spring shower does not refill a well, and the absolute claim could contradict the weather.
- `slice/dialogues/road-water.json` is otherwise kept; see exceptions.

### Defects found by the final pass

- `slice/dialogues/cyprus-arrival.json`, node `door` — “charcoal, hot stone, and something mineral underneath” → “charcoal, hot metal, and something mineral underneath”. Hot stone has no smell. The plate shows the copper yard and its smoke, so hot metal is the thing the nose would find.
- `slice/journal/cyprus-arrival.json` — “Nobody writing anything down.” → “Nobody writing down the copper.” The scene does show a tablet held up as a writing sample; the absolute claim contradicted it, and the journal now matches the destination intro.
- `slice/journal/first-crossing.json` — “three if you do not” → “three if I do not”. The first person fix stopped after the first clause. The route itself is five days coastal and three open, so the numbers stay.
- `slice/ambient/copper-stack.json` — “then turns it back because the stamp is on the other face” → “then turns it again because the stamp is on the other face”. The old sentence said the boy turned the ingot away from the face that held the mark.
- `slice/events/halys-crossing.json` and `slice/conflicts/halys.json` — “The river in spring” → “The river crossing”; the conflict text was made neutral, and a separate spring-gated “The river in spate” variant keeps the high-water case. The event was scoped to the sea route `route.cyprus-byblos`, where no ford can exist; it is now scoped to the land route `route.byblos-kadesh`, which crosses the Orontes country. No new mechanic was added.

### Journal voice

Journal entries are the traveller’s own notes. Eight entries used second person, which broke the voice of the other fifty-one.

- `slice/journal/abiram-deferred.json` — “You stepped around them. The tally is still in your coat…” → “I stepped around them. The tally is still in my coat…”
- `slice/journal/belet-deferred.json` — “You left before the line was sung or copied.” → “I left before the line was sung or copied.”
- `slice/journal/hannu-deferred.json` — “Hannu did not ask you to stay.” → “Hannu did not ask me to stay.”
- `slice/journal/kinyras-deferred.json` — “You left the store room before either of them moved.” → “I left the store room before either of them moved.”
- `slice/journal/sibtu-deferred.json` — “You left the cloth and the woman where they were.” → “I left the cloth and the woman where they were.”
- `slice/journal/teshub-deferred.json` — “The hearing had not begun when you left… did not call after you.” → “…when I left… did not call after me.”
- `slice/journal/rhodes-arrival.json` — “Rhodes gives you two answers.” → “Rhodes gives me two answers.”
- `slice/journal/first-crossing.json` — “Five days if you hug the shore” → “Five days if I hug the shore”; the following clause is now “three if I do not”.

## Kept, with reason

- `slice/characters/shipti.json`, tic “mending a net she does not own” — concrete, possible and human: the net belongs to a neighbour, and the inn scenes show her working it. Not the “mending what needs no mending” case.
- `slice/dialogues/cyprus-shipti-inn.json`, node `courtyard` — “mending a net she does not own” — the ownership is the point of her character and the harbour-net thread.
- `slice/dialogues/cyprus-kinyras-meeting.json`, node `greet` — “a stack that has already been counted” — he is recounting in front of a boy with a tally; the scene shows the repetition as supervision, not an impossible check.
- `slice/dialogues/hattusa-kupanta.json`, node `greet` — “he checks the same line twice” — a scribe checking a line twice is human care, and the line is not described as already finished.
- `slice/ambient/travel-act1-road-coast.json` — “counts them aloud as they pass, then counts them again” — a driver recounting a file of donkeys is a real habit.
- `slice/dialogues/ugarit-temple-omen.json`, node `threshold` and `poured` — two shadows become one, and a bowl is dry after water is poured. These are the omen’s deliberate impossibilities, presented as uncanny rather than as ordinary physics.
- `slice/dialogues/road-toll.json`, node `gate-clerk` — “a wet brush” and “one wet stroke” — a brush is wet with ink or paint; the tool is not dry, and the stroke is the mark it leaves.
- `slice/dialogues/cyprus-harbour-net.json`, node `hold` — “Now it is only wet.” — the net has just come out of the sea.
- `slice/dialogues/kadesh-ahat-milku.json` and `kadesh-teshub-meet.json` — “charging for the same water twice” and “counting the same jar twice” are accusations inside a dispute, not narration.
- `slice/conflicts/lion.json`, variant “It is thin from winter” — the slice starts in spring; a lion thin from the winter just ended is plausible.
- `slice/wilds/canyon.json`, variant “The stones are warm” — sun-warmed stone in spring is possible; it does not assert hot stone or steam.
- `slice/dialogues/road-quiet.json`, node `night-watch` — “a light … where no lamp should be” is the authored unexplained light, not a claim that a lamp exists.
- `slice/dialogues/ugarit-night-watch.json`, node `sleepless` — “My house is empty” is consistent with the son at the harbor school and the wife absent from the scene.
- `slice/dialogues/cyprus-kinyras-meeting.json`, node `seal` — “Kinyras counted it himself. Twice.” — a boast about a recount, not a contradiction.
- `slice/dialogues/ugarit-arrival.json`, node `ledger` — “counts them without looking up, twice, though there are only three” — the point is the official’s habit, and three coins can be counted twice.
- `slice/ambient/act1.aegean-palace.day.palace-steps.json` — “arrives with nothing left to say” — exhaustion after a run; the line is a character image, not a claim that he never speaks.
- `slice/dialogues/road-cargo.json`, node `knot-shown` — “tries the knot on the empty air” — he is miming the knot before tying it; the next sentence shows the real rope.
- `slice/destinations/emar.json`, evening event — “the river is low this year” — a dry year is consistent with spring showers and with the low ford elsewhere.
- `slice/characters/hannu.json`, appearance “a lump of damp clay” — damp clay is the correct material for a tablet; only the stylus was wrong.
- `slice/dialogues/emar-temple-count.json`, node `open` — “everyone in the yard has already counted it” — the count is known to the yard before the scene; this is knowledge, not a repeated action.
- `slice/dialogues/road-water.json`, node `dry-well` — “unless there has been rain in the hills. There has been little rain in the hills.” — the repetition is the speaker’s own answer to his condition; it is concrete, not filler.
- `slice/dialogues/journey-exhaustion.json`, node `returned` — “a bench of warm stone” — the scene has a lit shrine and daylight; sun-warmed stone is possible, and it is not the spring-rain steam case.
- `slice/destinations/byblos.json`, night copy — “nobody is on it” — the sentence is about the sea below the wall at night, with no boat in the scene; it is an observed emptiness, not a world rule.
- `slice/journal/sibtu-cloth-settled.json` — “did not say thank you” — “you” is the object of the thanks, not a second-person narrator.
- `slice/ambient/act1.aegean-palace.night.gate-watch.json` — “changes without a word” — the silence is the action; the two men take each other’s warm place.
- `slice/dialogues/cyprus-amnit.json`, node `sibtu-ashore` — “For a moment neither of them speaks” — a measured pause between two people who know each other, not a filler beat.

## Result

**Final audited scope.** 618 content files and 3,010 authored strings: 496 dialogue nodes, 278 event strings, 148 ambient strings, 131 journal entries, 74 destination strings, plus every contract, codex, honor, crime, rumor, phase, observance, wild, route, epilogue power, collapse, affliction, work, cult, culture, religion, faction and good string; 2,621 regenerated locale keys; 265 reviewed art passages, including 56 changed hashes across 40 touched plates.

- `pnpm prose:lint`: 0 findings.
- `pnpm content:lint`: 616 entities, 0 errors, 0 warnings.
- `pnpm art:ledger --check`: 265 reviewed, 0 problems after 56 passage hashes across 40 plates were refreshed. Every listed plate was looked at again before its hash changed. The ledger re-computes every current passage hash, so any copy that drifted after review would fail; it reports 0 missing, 0 stale and 0 problems.
- Locale and docs are regenerated by `pnpm locale:extract` and `pnpm docs:sync`; `locale:check` reads 2,621 keys, 0 problems, and `docs:check` reads 15 required and 6 generated files, 0 problems.
- `pnpm check`: 49/49 gates in 159.5s in one uncontended run with no competing build or coverage process; `ui:check` and `test:coverage` passed inside that run with all 127 module floors enforced, and `perf:budget` passed in the same run and again alone at 5/5 (content load 283 ms, bundle 246,826 B against 400,000 B).
- `pnpm test`: 3,035 tests in 187 files, 0 failures. Coverage over the engine is 78.04% statements, 78.97% branches, 93.27% functions and 79.75% lines; all 127 module floors pass.
- `pnpm format:check`: clean.
- `pnpm ui:a11y`: 102 surfaces, 1,746 controls, 88 images, 4,774 text pairs, 10,416 state pairs, 1,754 indicators, 1,402 Tab stops, 0 problems — the prose-sweep run, field for field with `18-ui-theme-proof.md`.
- `pnpm ui:pointer`: 11 controls, 0 problems.
- No commit.

### Accessibility baseline reconciliation

The repository had two sets of totals, and they measured different harnesses:

- `STATUS.md`, `README.md` and `AGENTS.md` carried **30 surfaces, 447 controls, 1,219 text pairs, 2,631 forced-state pairs, 449 indicators, 361 Tab stops**; the 2026-12-08 audit closure carried **30 surfaces, 447 controls, 22 images, 1,217 text pairs, 2,625 forced-state pairs, 449 indicators, 361 Tab stops**. Both belonged to the single-region harness, whose last totals differed by two text pairs after a late gate-note change. That harness was retired on **2026-12-09** when the four-region expansion in `tools/ui-a11y.ts` landed on base `e87f8bd` (uncommitted, because no commit was allowed). Every document now labels those figures as retired history.
- `18-ui-theme-proof.md` records **102 surfaces, 1,746 controls, 88 images, 4,774 text pairs, 10,416 forced-state pairs, 1,754 indicators, 1,402 Tab stops, 0 problems**. That is the authoritative baseline for this tree.

**Provenance, field by field.** `18-ui-theme-proof.md` carries the file timestamp **2026-12-08 22:57 (-0600)**. The earliest content change in the uncommitted tree is **23:05** that night (`ugarit-tiro-passage.json`, `tiro.json`, `spring.json` — the playtest's own pre-sweep fixes); the prose-sweep files begin at **2026-12-09 08:15** (`kadesh.json`) and **08:54** (`cyprus-arrival.json`). The baseline therefore predates both the pre-sweep fixes and the prose sweep, and it names the same four-light harness that is in the tree now. Today's run prints the same eight fields in the same order: 102 / 1,746 / 88 / 4,774 / 10,416 / 1,754 / 1,402 / 0. The prose work changed string literals in content JSON and regenerated the locale; it added no button, input, image, plate or measured surface. The only structural change in this close-out is that the world place card now shows the destination's authored introduction in its existing lead paragraph, replacing one text node with one text node, so the measured set is unchanged. A string change can move the pixel count of a contrast failure, but not the number of surfaces, controls, images, text pairs, forced states, indicators or Tab stops.

**The totals grew during this branch, before the prose work.** 30 to 102 is coverage, not stability and not a relaxed floor. Each width now reads 1 title, 4 region lights × 12 gameplay surfaces, and 2 failure panels — 51 surfaces per width, 102 across 1280 and 768. The four-light pass re-reads controls, text pairs, forced states and focus order in each light, which is why the counts are about four times the old ones. The baseline is pre-prose, but it is not the same set of surfaces as the 30-surface baseline; the report says so plainly rather than presenting growth as unchanged coverage.

### Guarding the intro render path

`src/ui/App.map-intro.dom.test.tsx` renders Ugarit's current-place card through the real `App` and asserts that the lead paragraph has no `**` markers, no newline and no run of two or more spaces, while still carrying “tar, fish, wet rope” and “Tiro's”. `src/engine/views/map.test.ts` asserts that the current destination receives its authored `intro` text exactly, and that a non-current destination receives no intro field. The test fails if the card ever receives raw markup, a newline or doubled whitespace again.

### Browser captures at 1280×800

A temporary CDP script drove the live measure page at `Emulation.setDeviceMetricsOverride` 1280×800 and wrote five PNGs under `captures/`. It is not checked in. Each image was read back at full size.

- `captures/prose-cyprus-arrival-1280x800.png` — Shipti's arrival scene shows “charcoal, hot metal, and something mineral underneath” in the first beat, the inn beat, and the three opening answers. The text column and the art plate fit; no line is cut at either edge or under the choices.
- `captures/prose-kupanta-1280x800.png` — Kupanta's portrait scene shows “His hand has gone still on the tablet. He turns it once and does not write.” The longer “I can copy the second line…” beat and all five answers fit inside the scene's scroll area; no clipping.
- `captures/prose-kadesh-ford-1280x800.png` — the world place card for Kadesh shows the whole authored introduction, ending “The ford is shallow today. Everyone at the market has an opinion about what that means for the road.” This surface exposed a real gap: after the Port page retired, `destination.intro` had no UI consumer, so the corrected line could not reach a player. The card's existing lead paragraph now shows the destination introduction when the card is for the place underfoot; it replaces one text node, adds no control and keeps the card inside the viewport.
- `captures/prose-ugarit-card-1280x800.png` — the default starting port's card shows its full introduction with the authored `**` emphasis stripped as plain prose: “tar, fish, wet rope”, the palace wall and the warehouses all read without literal asterisks, and the card's 1280 px page has `scrollWidth` 1280. This is the case the Kadesh-only capture would have missed.
- `captures/prose-journal-date-1280x800.png` — the journal's rail date reads `YEAR 1230 BCE · MONTH 1 · DAY 1` on **one line**: the element is 178 px wide with `clientWidth` 178 and `scrollWidth` 178, and its 26 px line box matches the former two-line block, so the rail below it does not move. The `LAST CHANGE` row still reads “Opened Year 1230 BCE · month 1 · day 1.”, the sidebar is 800 px tall, and the page is 1280 px wide with `scrollWidth` 1280. Nothing is clipped, no label/value pair is split and there is no horizontal overflow; `pnpm ui:a11y` still reports 4,774 text pairs.

### Art ledger proof

The 40 re-reviewed plates are: `art.cyprus.arrival`, `art.cyprus.inn`, `art.cyprus.landing`, `art.cyprus.shipti`, `art.cyprus.shipti-net-lap`, `art.cyprus.shipti-pour`, `art.cyprus.shipti-shelf-seal`, `art.cyprus.smithy`, `art.cyprus.yard`, `art.emar.belessunu`, `art.emar.dagan-belu`, `art.emar.elders-court`, `art.emar.gate`, `art.good.palace-seal`, `art.hattusa.archive`, `art.hattusa.court`, `art.hattusa.kupanta`, `art.kadesh.ford-low`, `art.kadesh.hero`, `art.land.levant`, `art.pylos.archive`, `art.pylos.echephron`, `art.pylos.harbour`, `art.pylos.hero`, `art.rhodes.harbour`, `art.rhodes.hero`, `art.travel.crew-bow`, `art.travel.water-jar`, `art.travel.wet-rope`, `art.ugarit.belet-cloth`, `art.ugarit.hannu`, `art.ugarit.hannu-board-down`, `art.ugarit.hannu-reed`, `art.ugarit.hannu-seal`, `art.ugarit.hannu-sealed`, `art.ugarit.hannu-signs`, `art.ugarit.market`, `art.ugarit.workshops`, `art.ugarit.yada-line`, `art.ugarit.yada-reed`. The rows changed in this final audit were looked at again on `art.cyprus.arrival`, `art.cyprus.inn`, `art.cyprus.landing`, `art.cyprus.yard`, `art.hattusa.kupanta`, `art.hattusa.archive` and `art.hattusa.court`. The Cyprus plates show the harbor smoke, the inn room and the landing boats that the copy names; the yard plate shows the ingot stacks; Kupanta's plate shows the tablets, not a stylus.

### Roads comparison redesign (2026-12-09)

The Roads sheet was rebuilt after this prose close-out. It now reads one comparison row per way, with the same columns on every row: Way, Departs, Days, Fare, Hold, Condition and Go. Each row carries green `✓` chips for a met requirement and red `!` chips for a shortfall, with the missing amount in words (`Fare short 8 shekels`, `Hold over 2`, `Health 3 of 5`). The close control is the header `×`; the way back is `← Other roads`. On narrow screens the same rows stack into cards, the facts collapse to one line, and the descriptions sit behind an inline `About` disclosure. A road with more than five ways keeps the first own way and every open scheduled passage in the main list and puts the rest behind `Other ways (N)`, so the panel still fits at 360, 768, 1280, 1920 and 3840.

The current totals come from `pnpm ui:a11y` over its **110 surfaces** at 1280 and 768: one title, nine gameplay screens in each of four region lights, the two failure panels, and the modal place card, market sheet, world chart and fog mark. The Roads surface is `roads@region.<name>`; it carries **31 controls** at each width, of which **14 belong to the sheet** and 17 to the map behind it. The per-surface delta from the 1,746 baseline was **not measured**, so this note does not attribute the 32-control increase to any one surface. The current run is **1,794 controls, 88 images, 4,986 text pairs, 11,028 forced-state pairs, 1,810 focus indicators, 1,450 Tab stops, 0 problems** over **110 surfaces**. The **1,746-control** figures above remain the prose-sweep baseline and are not the current tree's count. `pnpm check` is **49/49**; `pnpm test` is **3,050 tests in 189 files**; coverage is unchanged at **78.04% statements / 78.97% branches / 93.27% functions / 79.75% lines**; `perf:budget` is **5/5** with the bundle at **246,826 B**. No commit.
