# Act I, played in the browser: multi-session findings

**Session type: agent session (not human evidence).** Nothing here ticks a human playtest box.
**Played:** 2026-12-06, 18:42–20:02 (machine clock, local time, CST). Two passes: §1–§8 on
one tree, §9–§12 on a later one — the tree changed between them, and the second pass records
its own hash.
**Build:** branch `act-one-redesign` · HEAD `a22f689` ("Baseline before the Act I redesign") · working tree dirty
(`git diff` blob `f851bdec8665ceec1b19850348ba9d69b1f2c04a`; 648 changed paths against HEAD).
The second pass (§9) ran against `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`, 656 paths.
**Runs on:** the repo's own Vite dev server, `http://127.0.0.1:5173` (already running; PID 25512), Chrome at 1280×800 CSS px, device pixel ratio 1.25
**Content:** `pack.slice` · seeds `run01` (Wanderer), `run02` (Gentle), `run03` (Gentle)

> **Read this before acting on any finding.** The working tree was being edited _while the
> session ran_. Vite hot-reloaded `src/ui/App.tsx` and `src/ui/theme.css` during play (one
> 500 "Failed to reload theme.css … syntax errors", then several successful HMR updates), and
> the Journal's palette and the local chart's palette visibly changed mid-session. Findings
> that depend on pixels were re-checked after the change and are labelled where that matters.
> A finding is against the tree state named above, not against a release.

---

## 1. What was actually played

The request was ten full Act I playthroughs. **Three sessions were played (R1 by hand,
R2 and R3 in the same visible UI with the choices steered in bulk); none of the three
reached the end of Act I, because the Emar temple dialogue will not advance (B17).** Each
Act I run cost roughly 40–60 minutes of real interaction, and the inland leg alone is 13
in-game days of scenes. What is below is what those sessions actually produced. Where a
claim needs a run count, the count is stated.

| Run    | Difficulty          | Persona           | Reached                                                                                            | Time        | Notes                                                                                                                                     |
| ------ | ------------------- | ----------------- | -------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **R1** | Wanderer (40s, 8/8) | curious traveller | day 36, Ugarit → Cyprus → back to Ugarit → one night on the inland road                            | 18:42–19:09 | Played by hand through the opening, gate, both crossings, Cyprus, Amnit's arc, the elders' caravan and the first day of the inland road   |
| **R2** | Gentle (60s, 8/8)   | trader            | day 1, opening scene → gate → market                                                               | 19:10–19:20 | Opening played by hand; used to re-check the Journal leak and the 768 px layout on a fresh save                                           |
| **R3** | Gentle (60s, 8/8)   | helper            | day 16, **Emar** — arrived on the inland road, entered the temple, stalled in Bēlessunu's dialogue | 19:20–19:34 | First run to reach Emar. Learned the inland road from Amnit on day 1, booked the elders' caravan, travelled 13 days. Ended blocked in B17 |

All three runs used the real UI: title screen, **Begin a journey**, the twelve-page prologue,
**Step ashore**, the new-journey form, scene choices, the chart at both depths, readings,
the market table, the Roads sheet, the crossing sheet, dialogue, the Journal, Caravan, People
and **Pass a day / Rest three days**. Nothing was driven through the scenario runner, the
simulator or a save file.

### What Act I is like when it works

The world is specific and the people have work. The gate tax of three shekels, Hannu counting
it twice, Amnit's beam scale, the boy with the tally board, Tiro mending a rope that does not
need mending, the harbour board scene where Amnit lies for the traveller and the promise that
opens from it — those are the best minutes in the session and they are the reason to keep
playing. The Amnit scene is the whole design in one place: a person with something to lose,
a cost, a consequence that is written down and comes back.

---

## 2. Bugs

> **Every entry below has been triaged against the code — see [§8](#8-triage-which-of-these-hold-up).**
> Two of them (B15, B16) turn out not to be bugs, two are overstated (B7, B9), one is
> withdrawn (B20), one is unverified (B18), and B2 and B3 share a single cause.

Severity: **blocking** (stops progress), **major** (loses a session's meaning or misinforms a
decision), **minor** (visible, works around), **cosmetic**.

### B1 — Journal thread titles and statuses are invisible on the ledger (major)

> **Not reproduced in §9** on the later tree: the ledger's titles rendered legibly on a clean
> load. Keep as "check on a clean load", not a confirmed bug.

- **Found:** 19:00 (R1), reproduced 19:13 (R2, fresh save)
- **Where:** Journal → **Threads** → _At this port_ and _All threads_
- **Steps:** Begin a journey → finish the opening → Journal → Threads.
- **Expected / actual:** the thread title, `· open`, and the right-hand "The choice before the room" should be readable. They render cream `rgb(237,228,210)` (later `rgb(226,219,201)`) on a cream panel: about 1.05:1. Only the metadata line ("Kinyras · return to The Cypriot harbor · …") is legible.
- **Evidence:** screenshot of the Journal, 18:59; computed colour read from the `<strong>` that holds the title.
- **Notes:** survived the mid-session palette change; at 768 px the ledger went dark and the titles became readable, so this is specific to the light ledger state, not to the thread list generally. Looks like an "ink on dark" token inherited inside a light panel.

### B2 — The Journal's thread ledger leaks the whole act before the player meets anyone (major)

- **Found:** 19:00 (R1, day 10), reproduced 19:13 (R2, day 1, before any conversation)
- **Where:** Journal → Threads → **All threads (8)**
- **Steps:** fresh save → Journal → Threads → open _All threads_. No one has been spoken to.
- **Expected / actual:** player-facing views read _knowledge_ (AGENTS.md non-negotiable 4). Actual list, on a day-1 save: **The cedar debt** (Abiram, Byblos), **The cloth in the workshop** (Sibtu), **The ford oath** (Teshub-milku, Kadesh), **The gate errand** (Hannu), **The name in the hymn** (Belet), **The seal on the share** (Kinyras), **The short count** (Bēlessunu, Emar), **The winter ledger** (Amnit). Three cities and four people the traveller has never heard of are named, and each thread's next step is shown.
- **Evidence:** the same eight lines on both saves, including two names not present in People.
- **Notes:** the same leak appears on the world chart's reading for a place not yet visited ("Work waiting here — The short count / The two tablets / Bēlessunu") when Emar is clicked from Ugarit.

### B3 — Every thread is stamped "Moved on … day 1" (minor)

- **Found:** 19:00 (R1)
- **Where:** Journal → Threads, every entry; also the world reading for a port.
- **Expected / actual:** a per-thread time. Actual: all eight read "Moved on Year 1230 BCE · month 1 · day 1", including threads created on day 17, which makes the field useless as a cue.

### B4 — Verbatim duplicated sentences inside one beat (major)

- **Found:** 19:04 and 19:05 (R1)
- **Where:** R1, crossing scenes and Amnit's tally scene
- **Steps and text:**
  1. Cyprus → Ugarit crossing, "a boy goes over the side" → _Take the steering oar and bring her round_: "The man who went over sits wrapped in a sail, and the crew step around him. The master counts the crew and does not write the number down. **The man who went over sits wrapped in a sail, and nobody speaks of the morning.**"
  2. Ugarit market, Amnit → _Put your name on the tally and promise the measure_: "The board goes back under the scale. **The board goes back under the scale, and the next load is already waiting.**"
- **Expected / actual:** one sentence each. Actual: the first sentence of the outcome is repeated with a different tail, so the paragraph reads as a rendering fault.
- **Notes:** `story:audit` checks long beats duplicated _between entities_; these are inside one outcome.

### B5 — The same crossing beat closes scene after scene (major)

- **Found:** 19:02–19:07 (R1)
- **Where:** both sea crossings
- **Steps:** take the Ugarit → Cyprus boat, then the return boat.
- **Actual:** "The quiet does not last, and does not need to. The crew wake, the boat is put in order… **The master gives you the place by the steering oar, where the light is behind you**" with the option **Take the place and keep it.** appeared three times, on two different crossings and after two different scenes. "The wreck falls behind and the crossing takes up its ordinary work. Nobody in the crew says what they think of what you did, which is how they say it." appeared twice, word for word, after two unrelated scenes; on the second it refers to "the wreck" although the scene had offered only a floating oar.
- **Expected:** a variant per archetype, or a gate that retires a beat once used in the run.

### B6 — A four-day sea road is quoted as 3 days, and a five-day crossing says 13 (major)

- **Found:** 18:52 and 19:07 (R1)
- **Where:** Roads sheet → crossing sheet → the rail's date
- **Steps:** at Ugarit, Roads → _The Cypriot harbor_ reads "3 days · from 1 shekel". Sail. The rail goes day 2 → day 4 (2 days). Return: Sail day 11, arrive day 16 (5 days). The **Emar** mark on the world chart reads "13 days"; the caravan left day 24 and the road had reached month 2, day 8 (about 13–15) when the session ended.
- **Expected / actual:** one number the player can plan with. The Roads list and the world chart give days; the crossing sheet the player books from gives only fare, cargo and departure day, and the two places that do give days disagree with the clock.

### B7 — Food and Water day-counts never come back except by luck (major)

- **Found:** 19:05–19:08 (R1)
- **Where:** rail (HEALTH / FOOD / WATER), market, inn, work on the quay, Rest three days
- **Steps and result:**
  - Sail Ugarit → Cyprus on a berth: FOOD 5 → 3, WATER 5 → 1. (`src/engine/world/survival.ts` says a berth on someone else's boat "is provisioned by its master … the traveller's own day-counts are not spent". The boat spent them.)
  - **Rest three days** at 0/0: health 4/8 → 8/8, "The first clean water goes down easily, and you breathe out" — FOOD and WATER stayed 0 and the rail kept **THIRSTY** in the same frame.
  - **Work a day on the quay** at 0/0: "+3 shekels", "A bowl of something plain, and the world steadies" — FOOD and WATER stayed 0, **HUNGRY** stayed.
  - **Buy grain at the market** (4 shekels): Grain ×1 in the hold, FOOD still 0, **HUNGRY** still shown. Nothing anywhere says that carried grain is eaten (it is, at departure, up to the mode's `provisions`).
  - **Share the passenger's water** in a crossing scene: WATER stayed 0.
  - The only real refill seen in the whole session: a road event at a spring, which set FOOD 3 / WATER 3.
- **Expected / actual:** a trader can buy food and water, or a condition that clears stops being displayed. Actual: counters that only fall, condition chips that contradict the narration that just cleared them, and the one refill in the act hidden inside a random road encounter.

### B8 — Health 0/8 does not stop anything (major)

- **Found:** 19:08 (R1)
- **Where:** boarding the elders' caravan at Ugarit with health 2/8 (exertion 3)
- **Steps:** arrive at 2/8 → board → the rail reads **HEALTH 0/8** for the next two in-game days, through four scenes and the arrival at Emar's approach.
- **Expected / actual:** either the booking is refused with a reason (as the inn's room and the passages' fares are), or 0 health has a consequence — a fall, a rescue, a lost day. Actual: 0/8 is displayed, HUNGRY and THIRSTY stack forever, and play continues normally. Death, failure and rescue are not reachable from the UI.

### B9 — A contract is offered whose deadline has already passed (major)

- **Found:** 19:02 (R1)
- **Where:** Ugarit market → Amnit → _Ask about the winter lot_
- **Steps:** on day 17, Amnit says "The tally closes on the fifth day. If the measure is not on my scale by then, the share is mine"; accepting writes "One measure back before the fifth day". The same terms are also written on day 21.
- **Expected / actual:** a deadline relative to acceptance, or an offer that says the tally has closed.

### B10 — "1 DAYS" (cosmetic, but it is permanent)

- **Found:** 18:54, 19:05, 19:08 (R1)
- **Where:** rail, whenever water or food is 1.
- **Actual:** "FOOD 2 DAYS · WATER 1 DAYS".

### B11 — The gale line names the wrong harbour (minor)

- **Found:** 18:55 and 19:07 (R1)
- **Where:** crossing sheet, under every scheduled passage
- **Actual:** standing at Ugarit, sailing to Cyprus: "No boat will put out from **The Cypriot harbor** today." Standing at Cyprus, sailing back: "…from **Ugarit** today." The closed port is the destination, not the one the player is standing in.

### B12 — "Go down to the harbor" is a dead button (major)

- **Found:** 18:52 (R1)
- **Where:** Roads sheet, empty state, at the harbour reading: "ROADS YOU KNOW — You know of no crossings yet… [Go down to the harbor]"
- **Steps:** at the harbour, open _Choose a road on the map_ with no route known, press the only action.
- **Expected / actual:** it should close the sheet (the player is already at the harbour). Actual: nothing happens; the only ways out are Escape or a click on the wash, neither of which is offered.
- **Notes:** reproduced with both a scripted click and a real pointer click at the button's own centre; `elementFromPoint` returns the button, so the click lands and the handler does nothing.

### B13 — The local chart is not a place control on the world depth (minor)

- **Found:** 18:56 (R1)
- **Where:** world chart, mark "Ugarit" while standing at Cyprus
- **Actual:** the Ugarit mark is announced as "Ugarit, known but no open road from here" and cannot be used, although the harbour card books exactly that crossing. The world chart is the travel surface; a player who reads the mark as the way to sail is told there is no road.

### B14 — The rail's onboarding hint repeats "First step" (minor)

- **Found:** 18:50–18:57 (R1)
- **Actual:** "First step. Choose a building to read it…", then "First step. Ask the harbor master about a crossing…", then "First step. Choose a crossing from the harbor card…", then back to "First step. The quarter is your base…" after a scene. Four different instructions, all labelled the first step, and one that regresses after the crossing has been booked.

### B15 — The Hannu night scene replays verbatim (minor)

- **Found:** 19:06 (R1)
- **Where:** Pass a day, night at Ugarit (mole scene)
- **Actual:** identical text, options and "+3 Ugaritic" on day 2 and again on day 22 of the same run. M4b added a repeatable-scene rule for exactly this.

### B17 — The Emar temple dialogue will not advance; Act I cannot be finished (blocking)

> **Downgraded in §9 (dev artefact):** a reload plus _Continue a saved journey_ clears it and
> the exit option works. The act is finishable; what prevents its resolution is B21, below.

- **Found:** 19:33 (R3), re-tried 19:34
- **Where:** Emar → The temple → Speak (Bēlessunu), node "She sets the reed down and turns the tablet…"
- **Steps:** reach Emar (see R3), open The temple, **Speak** with Bēlessunu, choose _Ask her about the count._, then the node with two options.
- **Expected / actual:** one option should carry the short count to the elders' court — the act's stated climax (`arc.emar.temple-count`, `promise.emar.count`). Actual: _What happens if the count is never entered?_ is `disabled` with the note "You cannot follow where this would lead.", and the only enabled option, _Nothing. I only came to stand here._, does nothing. A pointer click at the button's own centre (y=758, inside 736–780) and a dispatched click both leave the screen unchanged; no console error is raised.
- **Evidence:** two pointer clicks, one dispatched click, one keyboard Enter on the focused button, `disabled` read from the DOM, console log clean (only Vite HMR lines). The enabled button takes focus (`document.activeElement` is the button) and still does nothing.
- **Notes:** this is the one finding that should be reproduced on a clean build before anything else is done, because it is the difference between "Act I is slow" and "Act I cannot end".

### B18 — Arrival at Emar plays no landfall scene (major)

> **Withdrawn in §9:** the save carries `emar.seen.arrival: true`; the arrival scene fired and
> my bulk Continue loop consumed it.

- **Found:** 19:31 (R3)
- **Where:** the inland road → Emar
- **Expected / actual:** Cyprus lands with Shipti's arrival scene, and the Act I dossier names an Emar arrival storylet (`emar-arrival`). Actual: the road's last leg dropped straight onto the chart at "Emar", day 16, with the return-crossing sheet already open and no scene. The first Emar content the player meets is the map.

### B19 — The harbour-board accusation fires before anything has happened (major)

- **Found:** 19:23 (R3, day 3, fresh save)
- **Where:** Pass a day at Ugarit
- **Actual:** "A mark was moved after the tally… The porter says it was you. I do not know that it was you. The board does not care what I know." — three shekels, a witness, or a written refusal, on day 3 of a run in which the traveller has spoken to Hannu once at the gate and to nobody else. In R1 the same event fired on day 23 and correctly read as a consequence of Amnit's scale scene; here it reads as the game accusing a stranger at random. The same day-1-to-3 window also re-ran Amnit's scale scene, which in R1 looked like the arc's opening beat.

### B20 — The drop cap eats the word's space (cosmetic)

- **Found:** 19:32 (R3)
- **Where:** Emar → The temple reading
- **Actual:** the reading renders "Asmall mudbrick temple with a stepped altar…". The market reading did not do this ("Mats, jars…" was correct), so it is per-string, not a global rule; something is trimming the space after the capped letter for this entry.

### B16 — Regard changes are announced without a cause (minor)

- **Found:** 19:05 (R1)
- **Where:** status line under a scene
- **Actual:** "Amnit is neutral toward you again." appears as the harbour-board scene opens, before the player has answered; earlier "Amnit is warmer with you" came from a scene the player could read. The reset reads as punishment with no attributable act.

---

## 3. Friction (not bugs, but they cost time or confidence)

1. **Twelve prologue pages before the first choice** (18:43–18:45). "BEFORE YOU / The world you step into" runs Egypt, Nubia, Hatti, Mycenae, Babylonia, Elam, Shang, the Indus and Ugarit, with a Continue per page and no skip. M4's finding was "too long before the first choice"; it is longer now. The progress dots do show how far in you are, which helps, but there is no "begin" from the title straight into the scene.
2. **New-journey screen scrolls at 1280×800** (18:45). `scrollHeight` 966 against an 800 viewport; **Step ashore** and the text-size row sit below the fold on the screen where the player commits. The interface contract says gameplay fits 1280×720 without page scroll.
3. **Unselected road options read as disabled** (18:45). GENTLE and PERILOUS are `rgba(255,255,255,0.42)` plates with 74%-opacity cream text; only the selected WANDERER is dark. Cream on 42% white is ~1.4:1, and the two unselected cards look unavailable rather than unpicked.
4. **The aim question is skippable by walking** (18:49 vs 19:10). In R1, standing still at the mole offered _name what I am here for_ and wrote a Journal aim. In R2, choosing "Go up the hill to the gate" went straight to Hannu and no aim was ever named. A player who walks to the gate first can finish the opening with no stated aim — and `aim` gates options later (Tiro's "change what I am after" is hidden without it).
5. **A price quoted without the days** (18:51). Tiro: "Eight if we hug the shore… fourteen if we go straight across." Neither the dialogue nor the passage rows say how many days each costs; only the Roads list does, and that list is one screen back.
6. **Booking is three levels deep** (18:56). World chart → reading → "Walk this place" → local chart → harbour mark → reading → "Choose a road on the map". The chart that is supposed to be the cockpit cannot book a crossing from the mark that represents it.
7. **"Closed" on the world chart is not explained** (18:56). Two "closed" chips sit beside the region labels with no legend entry; they read as errors. The gale reason exists only inside the crossing sheet.
8. **The world chart at day 1 is a dark hatch with no readable geography** (18:56). Fog covers "the whole world until ground is learned" by design, but the result is a near-black field of diagonal lines with three labels on top of each other ("you are here", "The Cypriot harbor", "port", "Ugarit"). It reads as a failed render, not as unexplored country.
9. **A six-option choice for an ambient shrine** (19:01). The shrine at the Cypriot harbour offers six options, two of which are protagonist-nature statements ("I am not an offering, and neither is the barley", "I do not know what I am") and four of which are stage business. The player cannot tell which choice matters.
10. **Disabled actions are explained in prose but look live** (18:55, 19:08). "Book a place" is `disabled` during a gale and looks identical to an enabled one; the reason is a paragraph above. Good pattern, wrong affordance.
11. **Two different close controls** (18:51). The market sheet closes with **Close** in the top right; the reading behind it closes with **×**. Neither is labelled the same as the other.
12. **Portrait thumbnails are noise** (18:57). In "Who is here", Amnit's face is a 36 px square next to her name; at 1280 the picture shows nothing at that size, and the design's own rule is that pictures take their column's width.
13. **"Take from the stall" / "Take the grain from the quay"** (18:57). Two "Other work" actions with no statement of risk, price or consequence — a lawful player has no way to know these are crimes until the board writes it down.
14. **A crossing can run to six scenes for a two-day sail** (18:54–19:09). The outbound crossing produced four scenes in two days and the return produced five in five days, with the same closer between them. It reads as a chain of interruptions rather than a journey.
15. **The first conversation with Kinyras offers nothing to do** (18:59). The broker quotes nine or ten the ingot and ends the scene; no errand, no question about what he wants, no way to ask for work. The first meeting with the island's arc character leaves the player with a price and no next step.

---

## 4. Visual notes

- **The title screen is the strongest single image** (18:42, 1280×800): the camel-and-mule road, the low sun, the serif title. It promises a written world and the picture keeps the promise.
- **The scene reader is well set** (18:47): the art column and a measured prose column, the drop cap in the reading, the Continue bar and bead progress. The prose column, though, is a narrow strip with a large empty field to its right at 1280; the stage looks half-filled.
- **The local chart is charming and legible at Ugarit** (18:49): numbered marks, named buildings, a compass, a key, "Every named shape is a place." It reads as a drawn quarter, not a UI diagram. The mid-session palette change turned the same chart into dark green ground with cream labels (19:00) — still legible, but the labels lost contrast and the chart stopped looking like paper.
- **World chart:** the fog hatch is too strong (see friction 8). The learned area reads as a small cream island; the rest is a dark field with crossing labels.
- **Readings (place pages):** the modal layer, the 68ch column with a drop cap, the picture and "Today at …" work well. The modal carries a large empty lower half at 1280; the people rows are small.
- **Market table:** clear columns and honest per-unit prices, but rows are ~112 px tall with 40 px goods art, so six of ten goods are visible and the vertical space is doing nothing. The "Gain / Loss" column — the reason a trader is here — is an em dash on every row you have not sold yet.
- **Journal:** the light ledger with the ghost titles (B1). At 768 the ledger turns dark and reads well.
- **768 px layout:** the rail becomes a **234 px top strip holding the five nav items as five full-width 32 px rows** (`nav` 746×166 at y=59). That is a quarter of the viewport spent on navigation before any content, and it is not the horizontal strip the interface contract describes.
- **Typography:** Palatino/Georgia/Trebuchet are doing what the contract says. Uppercase is used for `HERE`, `THE MARKET`, place names and the date — more uppercase than "short metadata", but consistent.

---

## 5. What the three player types would say

**Trader.** "I can compare two ports, the gain column tells me the truth about what I paid, and the copper route is real — I bought wool at eight and the island asked eleven. But I cannot buy a day of food or water, the crossing I am booking does not tell me how long it takes, and the only way to earn when I am short is to work the quay at a health a day. The market page told me 'you can count the silver, but not yet judge whether the price is fair', which is a strange thing to tell a trader at the one screen built for judging prices."

**Curious traveller.** "The world is worth the reading. Hannu counting three shekels twice, Tiro's rope, the harbour board, the oar with a name cut into it, the well queue and the woman with the empty jar — I want more of those. What stops me is the shelf between me and them: twelve pages of gazetteer before I move, a chart I cannot book from, and a crossing that repeats its own closing line until I stop reading it."

**Helper.** "Amnit's scale is the best thing in the build: I held the beam honestly, she paid me three shekels 'for the hour, not for the silence', and then the board accused me of moving the mark and she stood up and said it was hers. That is a promise I will keep. But regard moved to 'neutral toward you again' with no act of mine behind it, and the two threads the game says I own ('the cloth in the workshop', 'the gate errand') belong to people I have never met."

---

## 6. What could not be tested

- **A completed Act I.** No run reached the end. R3 reached Emar (day 16) and stalled at B17 in the temple dialogue; R1 ended on the inland road at month 2, day 8 with health 0/8; R2 was an opening-only pass used to re-check the Journal leak.
- **Save, load and abandon**, exporting a save, and replaying a save identically.
- **Sound** (the session ran with sound off, as the dev default).
- **The remaining seven requested playthroughs**, for the reason in §1.
- **Anything after the CSS hot-reload** in a pixel sense — the palette changed twice mid-session; B1 and F3 were re-checked after the last change, the rest of the visual notes were taken before it.

---

## 7. If only three things are fixed

1. **B17** — reproduce the Emar temple dialogue on a clean build. Everything else in this report is about the journey; this one is about the destination, and if it is real no player can finish Act I.
2. **B1 + B2** — the Journal is the page that tells a player what they are doing, and right now its thread titles are invisible and its full ledger names eight strangers and three cities the traveller has not heard of. One colour token and one knowledge gate.
3. **B7 + B8** — food, water and health are the only numbers on the rail. They fall and do not come back, the narration that "eases" hunger contradicts the chips, and 0/8 health changes nothing. Either give the player a way to spend silver on supplies and make 0 health bite, or stop showing the two counters.

---

## 8. Triage: which of these hold up

Every entry above was taken back to the code that produces it (the content JSON, the engine
view or reducer, or the UI rule and its CSS) on the recorded tree, and re-checked live where
the running app allowed it. The app would not let me re-open the Journal at the end — the
stuck Emar dialogue holds the whole screen (B17) — so anything that needed a fresh live
measurement is marked as such rather than quietly restated.

| #       | Verdict                                                                    | What the code says                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B1**  | **Valid**                                                                  | `.map-card-threads li strong` sets size and weight but **no colour**, so the thread title inherits `--ink` (`#e4dccb`, cream). Its own siblings set `color: var(--ink-muted)` and `var(--bronze)`. The title is the only line in the row left cream, which is exactly what disappeared on screen. One-line fix: give the title an explicit ink.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **B2**  | **Valid — and it is not the ledger's fault**                               | `newGame.ts:44` calls `openArcs()`, which opens **every arc in the pack** at its first beat with `visibility: 'offscreen'`, `lastAdvanced: state.calendar.day`. `deriveThreads` then lists any arc with a runtime and applies **no knowledge filter**. So eight threads on day 1 is the intended "the world moves without you" machinery leaking into a player-facing view, not eight quests that were really started. Fix in the view (filter to `visibility === 'player-present'`, or gate on a known fact), not in the director.                                                                                                                                                                                                                                                                                                                                   |
| **B3**  | **Valid, but not a separate bug**                                          | `lastChange: Moved on ${formatDisplayDate(runtime.lastAdvanced)}`, and `openArcs` stamps day 1 on all of them. Same root cause as B2; fixing B2 removes it. Do not track it separately.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **B4**  | **Valid**                                                                  | `road-sea-help-man-overboard.json:43` literally repeats the sentence inside one string: "The man who went over sits wrapped in a sail … The man who went over sits wrapped in a sail, and nobody speaks of the morning." Authored duplication, not a renderer fault.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **B5**  | **Valid**                                                                  | `road-quiet.json:117` closes a beat twice — "gives you a place that is neither the bow nor the stern" then "The master gives you the place by the steering oar" — and line 135 reuses the second sentence as the _outcome_ line. So one scene says it twice and the next scene says it again.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **B6**  | **Part valid; the mechanism is different from what I wrote**               | `routes.ts:214` sets the route's `days` to the **minimum over all modes**, while the sheet pairs that number with the **cheapest fare** (also a minimum, over modes _and_ services). Two minimums from different modes are printed as one quote, so "3 days from 1 shekel" can describe a passage that takes 5 days at 8. The passage rows themselves still never show their own day count. Fix: per-passage days, and "from" on the summary.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **B7**  | **Valid as a gap, wrong as stated**                                        | Food and water spending is authored: the sea modes carry `provisions: 1`, and `journey.ts:131`/`:221` spend it at each leg boundary. So "the counters are broken" is wrong. What is missing is the way back: the design doc's §4 **Buy** ("pay a caravan, a well-keeper or a village") exists nowhere in port content — the only food/water grants in the pack are `road-water.json` (+3 food) and the loss in `road-people.json`. A settled port has no provisioning action, which is what left a trader at Food 2 / Water 0 with 48 shekels.                                                                                                                                                                                                                                                                                                                        |
| **B8**  | **Valid, narrower than reported**                                          | `routes.ts:274` does gate departure: `if (state.player.health < exertionOf(mode))`. It is a strict `<`, so health **equal** to the fare departs and lands at 0 — which is what both runs did (2 → 0, 6 → 4→…). After departure nothing reads health again: the journey's only supply effects are food and water. So the finding is "0 health is a state with no consequence", not "the gate is missing".                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **B9**  | **Mostly invalid — this is copy, not a mechanic**                          | `contracts.ts:61`: `dueDay = ctx.state.calendar.day + terms.deadlineDays`, i.e. counted from **acceptance**, exactly as it should be. Amnit's "the tally closes on the fifth day" is authored dialogue that reads as an absolute date. Keep as a content fix (say "five days from when you take it up"), and drop the claim that the deadline had passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **B10** | **Valid**                                                                  | `App.tsx:668-670` hardcodes "days" after both counts; the app already has the plural helper everywhere else (`${days === 1 ? 'day' : 'days'}`). Cosmetic, permanent, one line.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **B11** | **Valid, wording only**                                                    | `routes.ts:109` builds the reason as "No boat will put out from `${storm.place}`", and `storm.place` is where the storm sits — which for a passage is the far end. The block is coherent; the sentence claims boats are not leaving a harbour that is not yours. "No boat will put in at X" is the honest wording.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **B12** | **Valid**                                                                  | The empty-Roads button calls `visitPlace(harbour.id)` (`App.tsx:3485-3497`) — but the Roads sheet is only reachable from the harbour reading, so the id is already the open place and the call is a no-op. A button that cannot do anything, in the one state where the player is most lost.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **B13** | **Valid, minor**                                                           | `App.tsx:2692-2696`: a mark is choosable only when `route.drawn` **and** `route.open`. The inland road is not drawn on the sea chart, so the world view labels Emar "known but no open road from here" and refuses the click — while the harbour card is happily booking the caravan down that same road. The label is the bug: undrawn is not the same as closed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **B14** | **Valid, cosmetic**                                                        | Every hint is rendered as `<strong>First step.</strong>` (`App.tsx:1509`) gated only on "no travelled deed yet", so the wording survives dozens of steps. The hints are genuinely contextual; only the label lies. Rename to "Next" or drop it after the first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **B15** | **Not a bug — authored recurrence**                                        | `ugarit-night-watch.json` carries `cooldownDays: 5`. Firing on day 2 and again on day 22 is the ambient system working. Downgrade to the concern below: it replays **word for word**, which no cooldown fixes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **B16** | **Not a bug — documented policy**                                          | `regardConfirmation` (gameStore.ts:266-283) announces only band crossings, and its own comment records that below-band moves staying internal is an accepted observation from an earlier review. The only defect is the hardcoded "again" for a first arrival at neutral. Wording nit, not a gap.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **B17** | **Valid, blocking, and now reproducible by inspection as well as by hand** | Content: `emar-belessunu-temple.json` `counsel-count` is gated on `promiseOpen: "promise.emar.count"`; `counsel-leave-count` has `next: null`, which `dialogue.ts:356-364` turns into `endScene()`. So the enabled option _should_ close the scene. It does not: three input paths (two pointer clicks, one dispatched click, one Enter on the focused button) leave the node on screen, the status line stays "Bēlessunu is waiting for an answer. Answer to use the other screens.", and the navigation is locked behind it. Since the reducer's path ends the scene, the fault is above it — a re-queued pending beat or a stale scene id — and needs a code-side reproduction, not more clicking. The refusal line under the first option is the view's static `unavailableNote` fallback, so the screen reads as if the game rejected a click it never received. |
| **B18** | **Unverified — probably not a bug**                                        | `evt.emar.arrival` exists and is shaped correctly: `once`, `priority: 100`, condition `not flag emar.seen.arrival`, place `act.emar.gate`, scene `dlg.emar.dagan-belu.gate`. My run reached the chart with no scene, but that run was advanced in bulk with a Continue-clicking loop, which would have walked straight through a one-page arrival scene and left no trace in the final screenshot. Strike the claim until someone reaches Emar by hand.                                                                                                                                                                                                                                                                                                                                                                                                               |
| **B19** | **Valid**                                                                  | `evt.ugarit.day-law` gates on a single condition: `hasJournalEntry: "journal.slice.opening"` — any journal entry at all. On a fresh save that is day 3, which is why the board accused a traveller who had spoken to nobody. `once` plus `cooldownDays: 30` then spends the accusation forever. The gate should be the tally scene (or a flag from Amnit's scale), not "has written anything down".                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **B20** | **Downgraded to a potential non-issue**                                    | The content string is correct — `emar.json:92` reads "A small mudbrick temple with a stepped altar …" — and there is no drop-cap rule anywhere in `src/ui` (`dropcap`, `DropCap`, `firstLetter`: no matches). With no code that could join the words, "Asmall" most likely came from reading a letterbox-scaled screenshot at the wrong zoom. Withdraw unless someone sees it on screen again.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

### The friction list, same treatment

| #                                    | Verdict                                                                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Prologue length                    | **Valid** — content and UI both real; a product decision, not a bug.                                                                                          |
| 2 New-journey scroll                 | **Valid** — measured `scrollHeight` 966 at an 800 px viewport, against the interface contract's 1280×720.                                                     |
| 3 Unselected cards look disabled     | **Valid** — the 42% white plate and 74% cream text are in the stylesheet, and the contrast is what it looks like.                                             |
| 4 Aim can be skipped                 | **Valid observation, mechanism unchecked** — the aim is written by an option at the mole and nothing forces it; I did not trace the gating options it closes. |
| 5 Price without days                 | **Valid** — dialogue quotes fares only, and the passage rows show fare and terms but not the mode's `days`.                                                   |
| 6 Booking three levels deep          | **Valid** — structural: the mark opens a reading, the reading opens the chart, the chart opens the harbour.                                                   |
| 7 "Closed" chips unexplained         | **Valid, minor** — the chip has no legend; the reason lives one sheet deeper.                                                                                 |
| 8 World fog reads as a failed render | **Valid** — and it is the `map-local-wash`/hatch styling, not the fog data. A legibility fix, not a logic fix.                                                |
| 9 Six-option ambient shrine          | **Valid** — content count, and two of the six are protagonist statements that read as choices with consequences.                                              |
| 10 Disabled actions look live        | **Valid** — same pattern as B17's refusal note: `available: false` is styled as an ordinary row.                                                              |
| 11 Two close controls                | **Valid, cosmetic.**                                                                                                                                          |
| 12 36 px portraits                   | **Valid, cosmetic** — and against the design's own picture rule.                                                                                              |
| 13 Theft actions unflagged           | **Valid** — content; the player is told the risk afterwards, by the board.                                                                                    |
| 14 Six scenes for a two-day sail     | **Valid** — density is authored; the closer is B5.                                                                                                            |
| 15 Kinyras offers nothing            | **Valid** — the meeting ends on a price; no errand is offered.                                                                                                |

### What this changes

- **Two entries should come off the bug list:** B15 (a cooldown I did not know about) and B16 (a documented policy). B20 becomes a "look again" rather than a finding.
- **One entry is overstated:** B9 — the deadline is computed from acceptance, so this is dialogue copy, not a broken contract.
- **One entry is wrong about its own cause:** B7 — supplies are spent by design; the missing thing is a way to buy them in a port.
- **Two entries share one cause:** B2 and B3 are `openArcs` plus an unfiltered ledger, and fixing the view fixes both.
- **One entry is narrowed:** B8 — the gate exists, but health 0 has no consequence and the check is strict.
- **Amended by the second pass (§9):** B17 is a dev artefact, B18 is withdrawn, B1 is not
  reproduced, and B21/B22 are the two findings that actually stop the act's resolution.

The three that still deserve code time, in order: **B17** (nobody can finish the act), **B2/B3** (the Journal tells a day-1 player about eight people they have never met), **B19** (the board accuses a stranger on day 3).
---

## 9. Branch pass, second visit (2026-12-06, 19:34–20:02)

### Baseline

- **Build:** same branch and HEAD (`act-one-redesign`, `a22f689`), but the working tree is
  **not** the one §1–§8 were written against: `git diff` now hashes
  `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386` with 656 changed paths (was `f851bdec…`, 648).
  429 files under `src/` are dirty. Findings below are against this tree.
- **Dev server:** `http://127.0.0.1:5173` answered 200; same Chrome, 1280×800.
- **Checkpoints:** `public/playtests/index.json` lists all 13, and the 13 save files are
  present. `public/playtest.html` does **not** exist, so the documented checkpoint page was
  not available; each checkpoint was loaded by fetching its JSON into the normal save slot
  and pressing _Continue a saved journey_. That is client-side only — nothing in the repo was
  written. The v17 checkpoint saves migrate to the current v24 shape without error.
- **Sessions this pass:** S1, the Emar run carried on from the stuck scene (day 16–18);
  S2, the `sibtu-paid` checkpoint (day 91–93). Both in the real UI.

### S1 — Emar, the temple count (19:34–19:53)

Carried on from the scene that had been unresponsive. Reloading the page and pressing
_Continue a saved journey_ restored it, and the exit option worked: `pending` went to `null`,
the "moment closes" card showed the authored outcome, and the chart returned. From there:

1. Temple → _Speak_ → _Ask what the temple is counting_ → _Offer to carry the temple's
   number to the elders_. Flags `emar.temple-count-carried`, promise `promise.emar.count`
   open (openedDay 15), journal entry _The temple's count_ written.
2. Elders' court → _Pass a day_ → the arc's resolve scene opened: `dlg.emar.temple-count`
   at the court, two tablets, eight measures.
3. _Set the temple's count where the elders can read it_ → _Say the temple's count aloud,
   measure by measure_ → `emar.count-told`.
4. _Pass a day_ → the arc jumped from `resolve` to **`settled` with
   `visibility: "offscreen"`**, `lastAdvanced` 16. `dlg.emar.temple-count.settled` never
   appeared.
5. Consequence, read from the save and the Journal at day 17: `promise.emar.count` is still
   `status: "open"`, and the Journal shows _All threads (9)_ — the open promise plus _The
   short count_ marked **open** with "The count entered" beside it.

**This is the act's climax completing without a scene and without closing its promise.**

### S2 — Sibtu, the household man (19:54–20:00)

`sibtu-paid` checkpoint (Ugarit, day 91, `promise.sibtu.cloth` settled, arc at `resolve`).

1. _Pass a day_ → `dlg.ugarit.sibtu.arc` opened: the household's man at the workshop door,
   two neighbours, a rope.
2. _Ask what happens if the neighbours count the weave_ → _Offer to bring the neighbours in
   and count it_ → the five-option `choice` node (count it / buy the bolt for 5 shekels /
   refuse at the cost of 2 health / let him take the cloth / leave).
3. _Bring the neighbours in_ → `sibtu.settled`, and the closing beat played **inside the
   same dialogue** ("The neighbours count the weave at the door… She thanks the loom").
4. _Pass a day_ → the arc again went to **`settled` with `visibility: "offscreen"`**;
   `dlg.ugarit.sibtu.settled` never appeared, and a night-watch event took the screen
   instead.

Same defect as S1, second arc, different content. That makes it systemic, not an Emar
accident.

### S3 — Sibtu, the refusal (20:00–20:04)

`sibtu-kept` checkpoint (Ugarit, day 91, `promise.sibtu.cloth` **broken**, 122 silver).

1. _Pass a day_ → the same workshop-door scene → _Bring the neighbors in_ → the five-option
   choice → _Let the household man take the cloth._
2. The refusal's closing beat plays **inside** the arc dialogue ("The cloth goes out the door
   with the household's man… 'We will weave another,' Sibtu says. She does not say when.").
   `sibtu.refused` set; the promise stays broken.
3. _Pass a day_ → the arc went to **`refused` with `visibility: "offscreen"`**;
   `dlg.ugarit.sibtu.refused` never presented, and a night-watch event took the screen.

Third arc, third silent ending — Emar settled, Sibtu settled, Sibtu refused. `B21` is the
single most reproducible defect in the build: three for three, on two different days and two
different save lines.

### What the 13 checkpoints actually hold (static inventory)

Read from `public/playtests/*.json` without playing them. This is what a session _could_
start from, not evidence that a branch works.

| Checkpoint         | Day | Where                              | Purse | Notable state                                           |
| ------------------ | --- | ---------------------------------- | ----- | ------------------------------------------------------- |
| `ugarit-arrival`   | 90  | Ugarit                             | 117   | opening answered, all Ugarit places open                |
| `ugarit-market`    | 90  | Ugarit                             | 109   | two grain bought                                        |
| `sibtu-offer`      | 90  | Ugarit                             | 117   | Sibtu's first conversation pending                      |
| `sibtu-paid`       | 91  | Ugarit                             | 117   | `sibtu.cloth` **settled**                               |
| `sibtu-kept`       | 91  | Ugarit                             | 122   | `sibtu.cloth` **broken**                                |
| `sibtu-news`       | 95  | **at sea** (`route.ugarit-cyprus`) | 94    | repaid news on the way back                             |
| `palace-errand`    | 91  | Ugarit                             | 117   | `hannu.errand`                                          |
| `crossing-journey` | 90  | Ugarit                             | 98    | `amnit.met`, `amnit.harbour`; **no `arcStates` at all** |
| `cyprus-arrival`   | 95  | Cyprus                             | 85    | **no `arcStates` at all**                               |
| `cyprus-market`    | 99  | Cyprus                             | 100   | copper yard open                                        |
| `cyprus-counter`   | 102 | Cyprus                             | 136   | haggled deal; `kinyras.met`; **no contract record**     |
| `cyprus-letter`    | 102 | Cyprus                             | 124   | `shipti.brother` open                                   |
| `palace-seal`      | 99  | Cyprus                             | 100   | `palace.seal-shown` — the Kinyras arc's gate            |

Three things fall out of that table:

1. **Not one checkpoint carries a contract record.** All 13 have an empty
   `narrative.contracts`. The entire contract family — 11 contracts × 3 fates — has **zero**
   checkpoint support; every one needs a hand run from an issuer.
2. **Two checkpoints predate the arc system**: `crossing-journey` and `cyprus-arrival` save no
   `arcStates`, so they cannot be used to test arc beats at all. Their v17 shape migrates to
   v24, but the arcs are simply absent.
3. The other eight save all eight arcs at `terms`/`resolve` — the B2 leak is visible in the
   save data itself, not just the Journal.

### New findings

### B21 — An arc's second beat is consumed without its scene, so arc endings never play (blocking for the act's story)

- **Found:** 19:47 (Emar), reproduced 19:59 (Sibtu) and 20:03 (Sibtu refused)
- **Where:** every arc, after its `resolve` scene ends
- **Steps:** any arc whose resolve scene sets its flag (Emar: tell the count; Sibtu: settle
  the cloth), then let the scene finish.
- **Expected / actual:** the authored closing beat (`dlg.*.settled` / `dlg.*.refused`) should
  be presented on the next day, as the resolve beat was. Actual: `runDirector` moves the arc
  to the next beat and marks it `offscreen` in the same pass, so the beat is applied without
  its scene. `promise.emar.count` therefore never settles, and the act's resolution text
  never reaches the player.
- **Cause:** `src/engine/narrative/director.ts:181-200` (`runDirector`). When a presented
  scene ends, it does `runtime.current = following.id` and `runtime.visibility = 'offscreen'`
  and adds the arc to `transitioned`, then skips that arc for the rest of the pass. The next
  `advanceBeat` call therefore runs with `present: false` and only fires the beat's own
  `effects` — and the Emar/Sibtu closing beats carry their work in the scene's choice
  effects, not in the beat, so nothing settles.
- **Evidence:** `arcStates['arc.emar.temple-count']` = `{current: 'settled', visibility:
'offscreen', lastAdvanced: 16}` with `promises[0].status === 'open'`; same shape for
  `arc.ugarit.sibtu-house` at `lastAdvanced: 92`.
- **Scope:** 8 arcs × 2 second-beats = 16 authored scenes that cannot play while this stands.

### B22 — An arc's thread never closes (major, same family)

- **Found:** 19:52
- **Where:** Journal → Threads, after an arc reaches `settled`
- **Actual:** _The short count_ is listed **open** with the next line "The count entered",
  and its `state` is hardcoded `runtime.stranded ? 'lost' : 'open'`
  (`src/engine/views/threads.ts:145`). A resolved arc and a stalled arc read the same.
- **Expected:** a thread whose arc has reached a `resolutionStates`/`failureStates` beat reads
  closed (or resolved), and stops asking the player to return to Emar for it.

### Corrections to §2/§8 (same tree)

- **B17 — not reproducible after a reload; not a shipping block.** The exit option
  _Nothing. I only came to stand here._ did nothing through three input paths on the live
  page, but after `reload` + _Continue a saved journey_ the same option cleared `pending` and
  the authored outcome card appeared. The scene had gone inert in a tab that had taken many
  Vite HMR updates (the console shows the `App.tsx`/`theme.css` churn throughout). Record it
  as a **dev-session artefact** — "a long-lived HMR tab can leave a scene unresponsive; a
  reload fixes it" — and keep the observation, not the blocking severity. Act I is
  finishable; what stops the _resolution_ is B21, not this.
- **B18 — withdrawn, as suspected.** The save carries `emar.seen.arrival: true` and the
  arrival scene's flag, so `evt.emar.arrival` did fire in R3; my bulk Continue loop consumed
  it. No landfall bug.
- **B1 — not reproduced on the Journal ledger this pass.** The ledger rows render their
  titles legibly ("Carry the temple's count to the elders before the feast", "The short
  count") on the current theme. Either the mid-session `theme.css` HMR fixed it or the
  earlier contrast sample was taken against a different panel. Keep it as "check on a clean
  load", not a confirmed bug.

## 10. The unreachable ledger

Branches **not** crossed, with the class and what would make them reachable. Nothing here is
claimed from its existence in content.

| Branch                                                                                                                                                                                       | Class                                                        | Why it was not crossed                                                                                                                                                                                                                                                                                                                                                                                | What would reach it                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ~~`arc.emar.temple-count/settled` scene, `promise.emar.count/settled`~~                                                                                                                      | **crossed at HEAD — removed from this ledger**               | **E5, `barley-and-rain-58` on `9ae81a7`**: _Let Bēlessunu give the count in her own voice._ day 16 → arc `settled` `offscreen` on the pass to 17 → `dlg.emar.temple-count.settled` on the pass to **day 18** → promise **`settled`, `closedDay: 18`**, journal _Eight measures_ (`2026-12-07-hand-emar-E5.md`). Blocked on `a22f689` by B21, as this row recorded                                     | —                                                                                                                                                                                                         |
| ~~`promise.emar.wool-credit` settled~~, ~~`contract.emar.feast-measure` complete~~                                                                                                           | **crossed at HEAD — removed from this ledger**               | E5, same save, same day: wool credit opened and settled day 18 (`55 → 51`, no journal entry); feast-measure accepted and completed day 18 (`48 → 55`, journal _A measure for the feast_ settled)                                                                                                                                                                                                      | —                                                                                                                                                                                                         |
| `contract.emar.feast-measure` **fail** and **abandon**                                                                                                                                       | cost                                                         | Fail needs a second Emar arrival accepting the errand and idling past `dueDay` (3 days); on the E5 save Šaggar-abu's `again-credit` node displaced the errand, so it could not be re-taken. No abandon action surfaced at market or temple                                                                                                                                                            | one more 45-minute inland run, or a checkpoint at Emar with the contract open                                                                                                                             |
| **B19 — crime/honor earning and witness fate** (`crime.ugarit.market-steal`, `honor.steal.market`, `honor.gate.gate-watch`, `honor.help.stranger`, `honor.murder.road`, `honor.rob.caravan`) | **unverified** — not crossed, not cleared                    | The market sheet offers Buy/Sell only (no theft action), and the harbour-board accusation is gated on `hasJournalEntry: "journal.slice.opening"` at `src/content/packs/slice/events/ugarit-day-law.json:16` — any journal entry at all, which is why it fires on day 2–3 of a fresh save before a crime exists. No run has produced a witness state, so the witness branch has no evidence either way | a crime that the sheet can actually commit (market steal action or a road theft prompt with a witness), or a content change that opens the action at `src/content/packs/slice/events/ugarit-day-law.json` |
| **B25 — blank render on `:5173`**                                                                                                                                                            | **unverified** — not a game defect on the evidence available | The observation was a dev server: empty `#root`, no console error, while a fresh server on `:5175` rendered. Both E4 and E5 ran on fresh servers (`:5177`) with no blank frame; the entry point has no line that can be pointed at without a reproduction                                                                                                                                             | reproduce on a named port with the same save and a console capture, or retire the entry as a dev-server artefact                                                                                          |
| `arc.ugarit.sibtu-house/settled` scene                                                                                                                                                       | blocked[code]                                                | same — re-confirmed in the Phase 2 pass                                                                                                                                                                                                                                                                                                                                                               | same fix, then `sibtu-paid` + 2 days                                                                                                                                                                      |
| ~~`arc.emar.temple-count/refused`~~                                                                                                                                                          | **crossed — removed from this ledger**                       | **E4, `shekel-and-dust-47` (compliant fresh seed, `9ae81a7`)**: arc on screen day 16, _Say nothing and let the palace copy stand._ → `emar.count-silent`; E2 crossed the same branch on `phase3-emar-21` on `a22f689` (§14)                                                                                                                                                                           | —                                                                                                                                                                                                         |
| ~~`dlg.emar.temple-count.refused` scene, and `promise.emar.count` after a refusal~~                                                                                                          | **crossed at HEAD — removed from this ledger**               | **E4, `shekel-and-dust-47` on `9ae81a7`**: refusal day 16, scene on screen on the pass to day 18, promise `broken` at `closedDay: 18` (`2026-12-07-hand-emar-E4.md`). E3 saw the same at days 24 → 26 on an excluded `phase3-*` seed. On `a22f689` this row was a `blocked[code]` seventh B21 reproduction                                                                                            | —                                                                                                                                                                                                         |
| ~~`arc.ugarit.sibtu-house/refused`~~                                                                                                                                                         | **crossed — removed from this ledger**                       | played from `sibtu-kept` (see §13)                                                                                                                                                                                                                                                                                                                                                                    | —                                                                                                                                                                                                         |
| `arc.amnit.ledger/*` (4 beats)                                                                                                                                                               | cost                                                         | needs the tally carried back to Cyprus                                                                                                                                                                                                                                                                                                                                                                | R1's path to day 23 again, or a checkpoint that holds `amnit.ledger-collected`                                                                                                                            |
| ~~`arc.cyprus.kinyras-share/*`~~                                                                                                                                                             | **resolve + settled crossed — removed from this ledger**     | played from `palace-seal` (see §13); the _refused_ half and the second-beat scene are the two rows below                                                                                                                                                                                                                                                                                              | —                                                                                                                                                                                                         |
| `arc.cyprus.kinyras-share/refused`                                                                                                                                                           | cost                                                         | one run, one branch: the settle was taken                                                                                                                                                                                                                                                                                                                                                             | reload `palace-seal`, pass a day, choose _Let the clerk open the seal_                                                                                                                                    |
| `dlg.cyprus.kinyras.settled` scene                                                                                                                                                           | blocked[code]                                                | B21; sixth reproduction, day 101 `offscreen`                                                                                                                                                                                                                                                                                                                                                          | `director.ts:181-200`                                                                                                                                                                                     |
| ~~`arc.ugarit.hannu-gate/*`~~                                                                                                                                                                | **all three cuts crossed — removed from this ledger**        | both sides played from `palace-errand` (see §13)                                                                                                                                                                                                                                                                                                                                                      | —                                                                                                                                                                                                         |
| `dlg.ugarit.hannu.settled` / `.refused` scenes                                                                                                                                               | blocked[code]                                                | B21, fourth and fifth reproductions                                                                                                                                                                                                                                                                                                                                                                   | `director.ts:181-200`                                                                                                                                                                                     |
| `dlg.cyprus.copper-offer/thirty-six-or-i` (the haggle)                                                                                                                                       | **crossed — removed from this ledger**                       | both states played from `cyprus-market`: refused with "He does not respect you enough to hear a counter-offer." at respect 0, accepted after _Does it matter?_ → node `hard`, 100 → 136 silver, `deed.copper-agreed`                                                                                                                                                                                  | —                                                                                                                                                                                                         |
| `promise.shipti.brother/delivered`                                                                                                                                                           | cost                                                         | the letter crossed to Ugarit (day 107) and the harbor storylet `evt.ugarit.shipti-brother` did not present before the session ended; the promise is still `open`                                                                                                                                                                                                                                      | one more day at the Ugarit harbor, past the arrival chain that B24 delays                                                                                                                                 |
| `dlg.ugarit.sibtu.ask/offer` decision                                                                                                                                                        | cost                                                         | `sibtu-offer`'s greeting defers it — "Ask me tomorrow"                                                                                                                                                                                                                                                                                                                                                | load `sibtu-offer`, pass one day, answer the offer                                                                                                                                                        |
| ~~the four checkpoints never played (`crossing-journey`, `sibtu-news`, `cyprus-letter`, the `ugarit-market` trade)~~                                                                         | **all four now played — removed from this ledger**           | market purchase 109 → 105 (grain 2 → 3); Amnit's scale shaded (`journal.slice.weighing-shaded`); `sibtu-news` after a B23 dead end; the letter carried to Ugarit                                                                                                                                                                                                                                      | —                                                                                                                                                                                                         |
| `evt.cyprus.arrival-news` "not delivered"                                                                                                                                                    | **no path (content)**                                        | the storylet has effects only — no scene, no choice, no refusal; arriving delivers it                                                                                                                                                                                                                                                                                                                 | nothing short of new content                                                                                                                                                                              |
| `arc.ugarit.belet-votive/*`                                                                                                                                                                  | cost                                                         | no checkpoint holds `belet.oil`/`belet.hymn`                                                                                                                                                                                                                                                                                                                                                          | temple-side scene at Ugarit on a fresh run                                                                                                                                                                |
| `arc.byblos.cedar-debt/*`, `arc.kadesh.oath/*`                                                                                                                                               | cost                                                         | 3 crossings out (Cyprus → Byblos → Kadesh), no checkpoint                                                                                                                                                                                                                                                                                                                                             | 2–3 hand runs, ~1 h each                                                                                                                                                                                  |
| 9 contracts (all but `grain-palace`)                                                                                                                                                         | cost                                                         | no checkpoint, no run reached the issuer with the purse                                                                                                                                                                                                                                                                                                                                               | per-contract sessions; `grain-palace` is closest (`palace-errand`)                                                                                                                                        |
| 7 routes beyond Cyprus/Emar                                                                                                                                                                  | cost                                                         | 1–7 crossings out                                                                                                                                                                                                                                                                                                                                                                                     | one long run per ring, or checkpoints that do not exist                                                                                                                                                   |
| 8 honors/crimes, 5 conflicts, 6 wild places                                                                                                                                                  | cost                                                         | none encountered; wilds need off-road travel, crimes need a chosen theft                                                                                                                                                                                                                                                                                                                              | deliberate crime/wild sessions; both are one-hour runs from a save                                                                                                                                        |
| collapse + 2 epilogue powers                                                                                                                                                                 | cost                                                         | requires the act to end, which B21 prevents                                                                                                                                                                                                                                                                                                                                                           | B21 fixed, then a full act                                                                                                                                                                                |
| difficulty `perilous`                                                                                                                                                                        | cost                                                         | not played; needs a fresh start                                                                                                                                                                                                                                                                                                                                                                       | one run, first decision is enough to test the purse/hazard text                                                                                                                                           |
| 12 `hiddenWhenUnavailable` gates                                                                                                                                                             | cost                                                         | each needs the state that reveals it                                                                                                                                                                                                                                                                                                                                                                  | the session that owns each dialogue                                                                                                                                                                       |
| aim paths (F4)                                                                                                                                                                               | cost                                                         | not tested this pass                                                                                                                                                                                                                                                                                                                                                                                  | two fresh starts: name the aim at the mole, versus walk to the gate first                                                                                                                                 |

**Two branches cannot be crossed in any build, by content, and should not be counted against
coverage:** `conflict.halys` (a Hattusa crossing with no route in the Act I network) and the
`arc.byblos.cedar-debt` resolve gate's `act1.seen.kadesh` requirement, which is a two-region
detour for one beat.

## 11. Triage of this pass

| Finding | Verdict                                                                                | Basis                                                                                                                                                                                                                                                                                                                                                                                     |
| ------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B21** | **Valid — downgraded to a deferred closing scene at HEAD (was blocking on `a22f689`)** | **E4 (`shekel-and-dust-47`, HEAD `9ae81a7`, compliant fresh seed)**: refusal day 16, `refused` `offscreen` with no scene on the pass to 17, the scene on screen on the pass to 18, promise `broken` at `closedDay: 18`. `director.ts:171-198` transitions the beat and excludes the arc from the same pass. Still costs two day-passes, and an act still ends unseen if the player leaves |
| **B22** | **Valid, major**                                                                       | `threads.ts:145` has no closed state for arcs; the Journal shows it                                                                                                                                                                                                                                                                                                                       |
| **B17** | **Downgraded — dev artefact**                                                          | reload clears it; three input paths failed pre-reload, one worked after                                                                                                                                                                                                                                                                                                                   |
| **B18** | **Withdrawn**                                                                          | `emar.seen.arrival` is set in the save                                                                                                                                                                                                                                                                                                                                                    |
| **B1**  | **Unverified**                                                                         | ledger titles legible on this tree; needs a clean-load check                                                                                                                                                                                                                                                                                                                              |

The three worth code time now: **B21** (the act cannot resolve), **B22** (the Journal cannot
say so), then the earlier **B2/B3** (day-1 thread leak), which this pass re-confirmed at
`All threads (9)` with unvisited regions listed.

## 12. What this pass did not do

- **Superseded by §13.** At the time §12 was written, 11 of 13 checkpoints had not been
  played. The Phase 2 pass that followed played 7 of them (3 on both sides of a contrast
  pair), left 2 partial, and read the remaining 4 without playing them — each has a session
  report that states its own status.
- Did not build `public/playtest.html`, add checkpoints, or touch `tools/**` — outside a
  playtester's write scope, as the plan said.
- Did not re-measure the 768 px layout or the visual notes on this tree; §4 stands against the
  older tree.
- The Emar state used in S1 is preserved in this browser as
  `localStorage['playtest.backup.emar-settled.v1']` (day 17, arc settled, promise open), so
  the B21 evidence can be reloaded without replaying the road. Restore it into
  `song-of-the-wanderer.autosave.v1` to inspect.

## 13. Phase 2 — checkpoint sessions, folded back

Thirteen session reports, one per checkpoint, all in this folder. Each states its seed, its
checkpoint ID and `Session type: agent session (not human evidence)`. The branch map's §7
carries the same table; the two are meant to be read against each other.

| Checkpoint         | Played?                | Branches crossed (map IDs)                                                                                 | Report                                   |
| ------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `ugarit-arrival`   | **played, both sides** | `route.ugarit-cyprus/mode.coastal`, `/mode.open`, `service.*` (2 of 4), `evt.road.quiet/calm-day`          | `2026-12-06-trader-ugarit-arrival.md`    |
| `ugarit-market`    | partial                | none (trade sheet opened, purchase not completed)                                                          | `2026-12-06-trader-ugarit-market.md`     |
| `sibtu-offer`      | partial                | `dlg.ugarit.sibtu.ask` greet → need                                                                        | `2026-12-06-helper-sibtu-offer.md`       |
| `sibtu-paid`       | **played**             | `arc.ugarit.sibtu-house/resolve`, `/settled`                                                               | `2026-12-06-helper-sibtu-paid.md`        |
| `sibtu-kept`       | **played**             | `arc.ugarit.sibtu-house/resolve`, `/refused`                                                               | `2026-12-06-helper-sibtu-kept.md`        |
| `sibtu-news`       | **not played**         | —                                                                                                          | `2026-12-06-curious-sibtu-news.md`       |
| `palace-errand`    | **played, both sides** | `arc.ugarit.hannu-gate/resolve`, `/settled`, `/refused`                                                    | `2026-12-06-helper-palace-errand.md`     |
| `crossing-journey` | **not played**         | —                                                                                                          | `2026-12-06-curious-crossing-journey.md` |
| `cyprus-arrival`   | **played**             | `dlg.cyprus.arrival` door → room                                                                           | `2026-12-06-curious-cyprus-arrival.md`   |
| `cyprus-market`    | **played**             | `evt.cyprus.copper-offer`, `dlg.cyprus.copper-offer/offer` → _Agreed._, `dlg.cyprus.kinyras.meeting/again` | `2026-12-06-trader-cyprus-market.md`     |
| `cyprus-counter`   | loaded                 | after-deal node only                                                                                       | `2026-12-06-trader-cyprus-counter.md`    |
| `cyprus-letter`    | **not played**         | —                                                                                                          | `2026-12-06-curious-cyprus-letter.md`    |
| `palace-seal`      | **played**             | `arc.cyprus.kinyras-share/resolve`, `/settled`                                                             | `2026-12-06-helper-palace-seal.md`       |

### The four named contrast pairs

| Pair                                      | Status                    | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sibtu paid vs kept                        | **both played**           | `sibtu-paid` → `sibtu.settled`; `sibtu-kept` → `sibtu.refused`. Both scenes presented, both conclusions swallowed (B21).                                                                                                                                                                                                                                                                                                                                               |
| Errand answered vs refused                | **both played**           | `palace-errand` R1 → `hannu.settled`; R2 → `hannu.refused`. A third option, _Say this is not your affair._, sets no flag — a defer.                                                                                                                                                                                                                                                                                                                                    |
| Self passage vs carrier                   | **both played, measured** | coastal: food −1, water −2, health −2, 5 days; carrier: food 0, water 0, health −3, 3 days. The carrier mode is correct; what is missing is in-port provisioning.                                                                                                                                                                                                                                                                                                      |
| Kinyras counter-offer accepted vs refused | **both played**           | Refused state: the haggle line shown with "He does not respect you enough to hear a counter-offer." (respect 0). Accepted state: _Does it matter?_ in the first meeting sets respect +1 (no item needed), the next day's offer shows both lines live, and _Thirty-six, or I carry it to the yard myself._ reaches node `hard` — "Thirty-six. You argue well." — **100 → 136 silver**, grain 0, `deed.copper-agreed`. That is exactly `cyprus-counter`'s shipped state. |

### New findings from this pass, through §8

| Finding                                                                                                                                                                                                                                                                                          | Verdict                                                                                                                                                          | File & line                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The copper offer's haggle is a hidden two-state choice: refused with an honest note at respect 0, live at respect 1 — and nothing tells you _Does it matter?_ is what buys the right to argue                                                                                                    | **valid, minor — discoverability, not a gate defect** (this pass corrected the earlier "unplayable" verdict: it is playable, I had not found the respect source) | `src/content/packs/slice/dialogues/cyprus-kinyras-meeting.json:96` + `cyprus-copper-offer.json` `thirty-six-or-i` conditions                                                 |
| **B23** — a pending dialogue whose id no longer exists **soft-locks** the run: header "A scene is waiting. Answer to use the other screens.", panel "Nothing is waiting.", no control to advance. Reproduced on `sibtu-news` (pending `dlg.travel.squall`, deleted in the `road-weather` rename) | **valid, major**                                                                                                                                                 | the scene surface's empty state and the pending-resolution path (`src/ui/` scene panel + `src/engine/views/`); the id: `src/content/packs/slice/dialogues/road-weather.json` |
| **B24** — returning to Ugarit at day 107 replays `dlg.slice.opening` (persona introduction, the aim line, "Nobody on this mole does [know you]") before the gate scene                                                                                                                           | **valid**                                                                                                                                                        | `src/content/packs/slice/events/ugarit-arrival.json` (`scene: dlg.slice.opening`, no return guard) + `slice-opening.json`                                                    |
| Four passage cards all carry the accessible name "Book a place" (fares 8 / 14 / 1, one departing in 6 days)                                                                                                                                                                                      | **valid, minor**                                                                                                                                                 | passage sheet in `src/ui/`                                                                                                                                                   |
| `sibtu-offer` opens one day before the offer it exists for ("Ask me tomorrow")                                                                                                                                                                                                                   | **valid — checkpoint design, not game code**                                                                                                                     | checkpoint file `public/playtests/sibtu-offer.json` + `dlg.ugarit.sibtu.ask` `need` node; out of scope to edit (`tools/**` forbidden here)                                   |
| Kinyras's first meeting ends on a bare price with only _Leave him to the count._; the trade questions live in a node reached by speaking to him a second time                                                                                                                                    | **valid, overstated as a bug** — it is a design choice that reads as a dead end                                                                                  | `src/content/packs/slice/dialogues/cyprus-kinyras-meeting.json` `price` → `close`; `again` carries the four trade topics. F15 stands as friction, not as a defect            |
| _Share the passenger's water_ changes no water                                                                                                                                                                                                                                                   | **valid, small**                                                                                                                                                 | `src/content/packs/slice/dialogues/road-quiet.json` (calm-day `share` effects) — text promises a transfer the effects never make                                             |
| `B21` now has **six** reproductions                                                                                                                                                                                                                                                              | **valid, blocking**                                                                                                                                              | `src/engine/narrative/director.ts:181-200`; Emar, Sibtu ×2, Hannu ×2, Kinyras                                                                                                |
| `cyprus-counter`'s deal exists as flags and a journal line, never as a contract                                                                                                                                                                                                                  | **valid, structural**                                                                                                                                            | all 13 saves have empty `narrative.contracts`; `contract.cyprus.copper-buyer` is never instantiated by the offer path                                                        |

### What the second Phase-2 pass closed

| Hole from the first pass     | How it closed                                                                                                                                                                                                                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ugarit-market` purchase     | Bought 1 grain: 109 → 105, grain 2 → 3. The row is fully labelled; my earlier "unnamed rows" was a `td`/`tr` mistake.                                                                                                                                                                                       |
| `sibtu-offer` deferred a day | Passed the day; offer presented; _I will take it to the market_ → `promise.sibtu.cloth` open, `good.sibtu-cloth` ×1, `carries.sibtu-cloth`, `sibtu.cloth-taken`.                                                                                                                                            |
| `crossing-journey`           | Day pass → Amnit's scale; thumb on the pan → `deed.ugarit.market-weighing/bargained`, `journal.slice.weighing-shaded`, +5 shekels.                                                                                                                                                                          |
| `sibtu-news`                 | Dead end first (**B23**: the save's pending id was deleted), then re-pointed to `dlg.road.weather` in the browser save, played through squall, landing and the inn; `journal.slice.sibtu-news` fired as a storylet. The pair has **no refused side** — effects-only content.                                |
| `cyprus-letter`              | Inn carried-letter node, passage booked (124 → 116), crossed 102 → 107 with a rescue, a squall and a pump (health 6 → 4, water 5 → 0), arrival **replayed the opening (B24)**; the brother's harbor storylet did not present, so `promise.shipti.brother` is still **open** and delivery is classed `cost`. |
| Kinyras counter-offer        | Both sides played from `cyprus-market` — see the pair table above. `cyprus-counter` remains a receipt: no grain, no live offer, so its own decision cannot be re-run.                                                                                                                                       |

**Still open after this pass:** the letter's delivery and its timeout (one more day at the Ugarit
harbor, blocked behind the arrival chain), the `cyprus-counter` receipt, and every arc/contract
that needs Emar, Byblos or Kadesh — all recorded in §10 and in the map's §8.

## 14. Phase 3 — fresh-seed hand runs

Five runs, fresh seeds, no checkpoint restore and no reuse of `run01`–`run03`: **G1** gentle
`phase3-emar-11`, **P1** perilous `phase3-perilous-11`, **E1/B1/K1** the travel attempts out of
G1, **C1** the crime/honor attempt, and **E2** gentle `phase3-emar-21` — the run that found how
road knowledge is granted and carried Emar's arc into its refusal. One report each under
`docs/playtests/agent/`.

### What was crossed

| Node                                                              | Mark                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Aim path — the first aim, and the **second aim** the scene offers | flags `aim.letters`, `aim.crossing`; journal `journal.slice.aim-letters`, `journal.slice.aim-crossing`; the aim entry then reads "That is already the direction you chose."                                                                                                                                                    |
| Difficulty `perilous` (never played before this pass)             | 24 shekels, health **6/8**, "A cold wind works through the streets"; first decision **identical** to gentle                                                                                                                                                                                                                    |
| Difficulty `gentle`                                               | 60 shekels, health 8/8                                                                                                                                                                                                                                                                                                         |
| Ugarit gate — _say nothing about the cargo_                       | free entry; the guard: "a man who will not give a name gives me a problem, not a crime"                                                                                                                                                                                                                                        |
| Amnit's scale (from the `crossing-journey` session)               | dishonest branch: `deed.ugarit.market-weighing/bargained`, `journal.slice.weighing-shaded`, +5 shekels, honor unmoved at 50                                                                                                                                                                                                    |
| **The harbor crossing granted (E2)**                              | Tiro, _What will it cost?_ → _I will think on it._ → `knowledge.knownRoutes: [route.ugarit-cyprus]`, flag `met.tiro`; then _What about the road inland?_ → _Then I will ask about it when the caravan is full._ → **`route.ugarit-emar`**                                                                                      |
| **Emar booked and reached (E2)**                                  | elders' caravan 9 shekels (`booking {service.emar.caravan, mode.caravan, departureDay 2}`), boarded day 2, **arrived day 15**; boarding food 5→4 / water 5→3 / health 8→6; road marks `guarded.spilled-grain`, `told.road-family-water`, `testified.parcel-sealed`, `paid.toll.gate`; also `law.fine-paid` at the market board |
| **`arc.emar.temple-count` entered and a branch crossed (E2)**     | `promise.emar.count` open day 15 (`emar.temple-count-carried`, `journal.emar.count-carried`); arc `player-present` day 16; _Say nothing and let the palace copy stand._ → **`emar.count-silent`**                                                                                                                              |

### What could not be entered, and the exact reason the UI gave

**Every travel branch in a fresh run is gated on road knowledge — and E2 found the way through.**
The chart's Roads panel reads:

> **"You know of no crossings yet. A master at the harbor keeps the passage lists, and travelers
> will tell you where they came from."** (`src/ui/App.tsx:3481`)

The missing piece was **`unlockRoute`** — `src/engine/dsl/effects.ts:1037-1042` pushes the route
into `knowledge.knownRoutes` — and in the Ugarit pack only `dlg.ugarit.tiro.passage` carries it:
`price` → _I will think on it._ grants `route.ugarit-cyprus`; `again` → _What about the road
inland?_ → _Then I will ask about it when the caravan is full._ grants **`route.ugarit-emar`**.
E2 opened the harbor page from the harbor **mark** (the sheet's _Go down to the harbor_ button is
real — `src/ui/App.tsx:3491-3498` — my earlier synthetic click on it was ignored, so that entry
is withdrawn) and booked the crossing. What remains out of reach is distance, not a gate:

| Branch                                                                          | Class                                      | Reason (UI)                                                                                | Would need                                            |
| ------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| ~~`route.ugarit-emar` booking, `arc.emar.temple-count/resolve` and `/refused`~~ | **crossed (E2) — removed from this table** | booked 9 shekels, boarded day 2, Emar day 15, arc branch `emar.count-silent`               | —                                                     |
| `route.cyprus-byblos`, `abiram.met`, `contract.byblos.cedar-road`               | cost                                       | the Cyprus leg is now proven bookable; Byblos resolve also needs `act1.seen.kadesh`        | Ugarit → Cyprus (8s, 5 d) → Byblos (7s, 3 d), one run |
| `route.byblos-kadesh`, `arc.kadesh.oath/*`, `contract.kadesh.grain-ford`        | cost                                       | three legs out                                                                             | two crossings plus the inland road                    |
| `crime.ugarit.market-steal`, `honor.steal.market`                               | cost                                       | the market sheet offers **Buy / Sell only** — no theft action was ever shown               | the crime's own scene                                 |
| honor refusal at the scale                                                      | cost (offered, not taken)                  | "Say you will not call another person's weight." was on screen; the other branch was taken | one reload of that scene                              |

### Triage of the new findings (§8 treatment)

| Finding                                                                                                                                                                                                                                                    | Verdict                                                                                                                                                      | File & line                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **B26 — a new journey silently resumes the old one.** Typed seed `phase3-emar-11`, chose gentle, pressed _Step ashore_; the state came back as `scenario-001`, wanderer, day 93, 98 silver. Two keys persist and clearing only the autosave is not enough. | **valid** — the form's promise ("The same seed and the same choices tell the same story") is broken unless both keys are cleared                             | `src/store/gameStore.ts:47-48` (`SAVE_KEY`, `AUTOSAVE_KEY`), `:165` (`hasSavedJourney`), `:392` (`start`); `src/ui/App.tsx:331`, `:706`                |
| **B25 — blank page.** The dev server on `:5173` rendered an empty `#root` (no text, no controls, no console error) with and without a save; a fresh dev server on `:5175` rendered the title immediately.                                                  | **unverified — dev-server artefact, not a game bug** (second look: reproduces only on the stale process)                                                     | dev server state, not repo code                                                                                                                        |
| Harbor panel's _Go down to the harbor_ does not navigate                                                                                                                                                                                                   | **not a bug — driver error (withdrawn in E2)**                                                                                                               | the handler is `visitPlace(harbour.id)` at `src/ui/App.tsx:3491-3498`; the harbor page opens from the harbor mark and lists _Speak_ for Hannu and Tiro |
| Caravan arrives at Emar with **water 0** (header "THIRSTY"), food 2                                                                                                                                                                                        | **valid, small — tuning, not a state error**                                                                                                                 | `src/content/packs/slice/routes/ugarit-emar.json` (`mode.caravan.provisions: 2`, `supplies.water: 2` × 3 legs against a 5-water start)                 |
| Perilous promises "the odds the road asks of you" but gates no opening choice                                                                                                                                                                              | **not a bug** — resources change (24 vs 60 shekels, 6/8 vs 8/8 health), the choice set does not, and the form's wording is about purse, health and road risk | `src/ui/App.tsx:691-760` (form copy)                                                                                                                   |

### Where this leaves Phase 3

Aim paths: **done**. Difficulty comparison: **done**. **Emar: entered on a fresh seed and both
branches crossed** — `phase3-emar-21` (`emar.count-silent`, arc `refused` at day 17) and **E4,
`shekel-and-dust-47` on `9ae81a7` (`emar.count-silent` day 16, closing scene day 18, promise
`broken`)** — the harbour crossing is granted from Tiro, the caravan is bookable, and the arc
presents without any carry-over save. The _settle_ twin still needs its own run. Byblos and Kadesh: **cost** — two and three legs out, with the first leg now
proven. Crime and honor refusal: **attempted, nothing earned** — B19 remains unverified. The
remaining travel blocker is distance and purse, not content and not a broken control.

**The one thing the arc could not finish** was B21: on `a22f689` the refusal's closing scene never played
and the temple's promise was left `open` — the seventh reproduction, and the first on a seed that never
touched a save file. **E4 re-ran the branch at HEAD `9ae81a7` on the compliant fresh seed
`shekel-and-dust-47` and the scene did play, two day-passes late**, closing the promise as `broken` at
`closedDay: 18` (`2026-12-07-hand-emar-E4.md`). What remains is the deferral, not the loss.

### D1 — a content note, not a bug

Recorded in full in the branch map's §10. Short form: `route.ugarit-cyprus` is granted by
_"I will think on it."_ (`ugarit-tiro-passage.json`, `price`) — the decline is the choice that
opens travel — and `route.ugarit-emar` is on the `again` node, reachable only by leaving and
Speaking a second time (`entries` on `met.tiro`). No route grant is ever acknowledged in the UI
(`grep knownRoutes src/ui` → only the harbour hint at `App.tsx:1496`), and the arrival events
unlock the onward legs just as silently (`cyprus-arrival.json`, `byblos-arrival.json`,
`kadesh-arrival.json`).

This is a **content and copy problem, deliberately not filed as a bug**: the state is right, the
grants fire, the scenes render. It cost this pass a whole phase because the failure is silent —
the player reads the empty Roads panel as an empty build. The fix is three content edits and one
UI echo, no engine work, and is out of scope for a documentation-only playtest pass.
