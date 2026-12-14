# UI/UX review: what the game looks like, early and late

A design pass on Act I, not a branch pass. I opened every screen a player meets from the title to
both curtain endings in a real browser at **1280×800**, with **Largest** text selected where the
screen is a reading screen, then repeated the layout-critical screens at **1024×768** and
**768×900**. Late places were entered by resuming authored checkpoints; nothing was hand-edited,
nothing was fixed.

**Verdict: all ten Act I destinations are now covered**, from the title to both curtain endings, plus
an evening screen at three of them. **No defect in this review is proven blocking.** The three claims that looked blocking in
the first draft were re-tested by trying to use the controls, not by measuring boxes, and all three
are withdrawn or downgraded. The evidence is in `## The three claims, settled` below.

What remains is a long list of real, visible defects — one unreadable screen size, a broken drop
cap, three different line lengths for the same prose, and art plates letterboxed in flat grey — but
none of them stops a player.

## How each claim was tested

- Real browser: `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, headless Chrome,
  **1280×800**, CDP with trusted input (`Input.dispatchMouseEvent`, `Input.dispatchKeyEvent`), so a
  "click" is the same event a mouse sends, and a "Tab" is the same key a keyboard sends.
- Geometry from `getBoundingClientRect` and `getComputedStyle`; hit-testing from
  `document.elementFromPoint`, which answers "what would receive a click here".
- State read from the running save (`localStorage` key `song-of-the-wanderer.save.v1`) after each
  action, so "it worked" means the world changed, not that the pixels changed.

## The three claims, settled

### 1. Largest text losing the last choice — **withdrawn**. The list scrolls.

Measured on Amnit's first scene at 1280×800 with Largest text:

| Fact                                      | Value                                                                                           |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `.choices` box height                     | 303px (`max-height: 38vh`)                                                                      |
| `.choices` content height                 | 413px                                                                                           |
| Last choice, at first paint               | top 758, bottom **813** (window is 800)                                                         |
| One wheel notch over the list             | `scrollTop` 0 → **110**; the row moves to 648–**703**, fully inside the window                  |
| Six Tabs from the body                    | focus reaches the last choice and the list scrolls it into view                                 |
| Real mouse click at (600, 675) after that | the scene advanced: **6 choices → 4**, new prose ("She turns the scale so the beam faces you…") |

The list is `overflow-y: auto`, and a real Chrome shows its scrollbar. My first reading came from a
headless capture run with `--hide-scrollbars`, which removed the scrollbar and made the 38vh edge
look like a hard cut. The screenshots still show the cut — that is the honest artefact:
`captures/ui-scene-largest-1280x800.png`, and the same list after one notch in
`captures/ui-scene-largest-scrolled-1280x800.png`.

Two smaller facts worth keeping:

- A click on the overhanging _invisible_ part of the row (y=775) does nothing, and that is correct:
  `elementFromPoint(600,775)` returns the scene section, not the button. A row that is not painted
  is not clickable.
- Nothing tells a player the list scrolls: no fade, no "more" mark, just a hard edge through a
  choice. At 1280×720 with Largest the last row ends at 788 before scrolling. So the _affordance_
  is weak even though the _control_ works.

### 2. The 768-wide cockpit — **confirmed as a defect, downgraded from blocking to unreadable**.

At 768×900 the sidebar becomes a 125px header and its children keep their horizontal order inside
it:

| Element                         | Left    | Width | Ends at                     |
| ------------------------------- | ------- | ----- | --------------------------- |
| Date (`.where`)                 | 14      | 621   | 635                         |
| Place (`.place`)                | **336** | 59    | 395                         |
| Purse (`.purse`)                | **409** | 60    | 469                         |
| Weather label (`.weather-kind`) | **483** | 57    | 540                         |
| Vitals (`.vitals`)              | **497** | 277   | **774** (past the 768 edge) |

So the date, the place name, the purse, the weather and the health lines are printed on top of one
another, and "SOUND ON" covers the tail of the vitals. That is a real defect, and the information is
lost: at 768 a player cannot read the purse or the health.

But the controls work. Every nav item hit-tests to itself (`Map`, `Cargo`, `People`, `Journal`,
`Settings` all return `hitOk: true`), and a trusted click on **Cargo** changed the screen to CARGO.
The map below is whole; only the header is broken. Capture: `captures/ui-map-768x900.png`.

### 3. The clipped Settings panel — **withdrawn**. The panel scrolls and the action is reachable.

The panel's content is taller than 800px, so the first paint ends mid-table (`DAY` sliced at 775).
One wheel notch scrolls the panel and brings the footer to **682–723**, inside the window:
`Save here`, `Load`, `Abandon this journey`. `focus()` on Abandon succeeds and shows a focus ring.
Capture: `captures/ui-settings-abandon-1280x800.png`.

The polish item that remains: at first paint the panel looks truncated and gives no sign that it
scrolls.

## Coverage: every Act I destination, and both endings

| #   | Place    | Screen                                                  | Verdict                                                                                                                                                    | Capture                                                                                                                                                                            |
| --- | -------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Ugarit   | map, place sheet, market, cargo, people, journal, scene | the best screen in the game; scene prose too wide (110 chars); drop cap broken                                                                             | `ui-map-ugarit-1280x800.png`, `ui-market-1280x800.png`, `ui-place-sheet-1280x800.png`, `ui-scene-1280x800.png`                                                                     |
| 2   | Byblos   | map, place sheet, market                                | map and market good; **drop cap broken here too** ("O il, grain…"); bottom third of the sheet empty                                                        | `ui-byblos-map-1280x800.png`, `ui-byblos-place-sheet-1280x800.png`, `ui-byblos-market-1280x800.png`                                                                                |
| 3   | Cyprus   | map                                                     | same family as Ugarit, no new defect                                                                                                                       | `ui-cyprus-map-1280x800.png`                                                                                                                                                       |
| 4   | Emar     | temple scene with choices, at Largest                   | **the weakest late screen**: prose 936px at 20px (≈90 chars), art plate letterboxed in flat grey, speaker name 10px against 20px body                      | `ui-emar-temple-scene-1280x800.png`, `ui-emar-scene-choices-1280x800.png`                                                                                                          |
| 5   | Kadesh   | crossing scene, at Largest                              | two columns, prose ≈48 chars — the best measure in the game; speaker name sits 500px from the speech                                                       | `ui-kadesh-scene-1280x800.png`                                                                                                                                                     |
| 6   | Hattusa  | map, Roads sheet                                        | the Roads sheet is the densest, clearest information design in the game; column heads are ~9px                                                             | `ui-hattusa-map-1280x800.png`, `ui-roads-kadesh-hattusa-1280x800.png`                                                                                                              |
| 7   | Rhodes   | map, place sheet, market, scene with choices, evening   | **same as Emar, not better**: one-column scene at 926px (≈93 chars), plate letterboxed in grey, cream choice rows, name 12px against 20px prose            | `ui-rhodes-map-1280x800.png`, `ui-rhodes-place-sheet-1280x800.png`, `ui-rhodes-market-1280x800.png`, `ui-rhodes-scene-choices-1280x800.png`, `ui-rhodes-evening-1280x800.png`      |
| 8   | Knossos  | map, place sheet, market, scene with choices, evening   | **same defect, same numbers**: scene 926px (≈93 chars), grey letterboxed plate, cream rows; the map is the best of the late four                           | `ui-knossos-map-1280x800.png`, `ui-knossos-place-sheet-1280x800.png`, `ui-knossos-market-1280x800.png`, `ui-knossos-scene-choices-1280x800.png`, `ui-knossos-evening-1280x800.png` |
| 9   | Pylos    | map, place sheet, market, scene with choices, evening   | **same defect**: scene 926px (≈93 chars), grey plate, cream rows; the market's "Draw water · free" and "Fill a waterskin · 1s" are a good pair of controls | `ui-pylos-map-1280x800.png`, `ui-pylos-place-sheet-1280x800.png`, `ui-pylos-market-1280x800.png`, `ui-pylos-scene-choices-1280x800.png`, `ui-pylos-evening-1280x800.png`           |
| 10  | Mycenae  | curtain scene, both endings                             | two columns, good measure, but 60% of the screen is empty and there is one button                                                                          | `ui-curtain-kept-1280x800.png`, `ui-curtain-road-1280x800.png`                                                                                                                     |
| —   | The road | deck: gate, cart, ford, trouble                         | the best-looking late screen after the Roads sheet; a lion encounter offers Flee/Fight                                                                     | `ui-road-depart-1280x800.png`, `ui-road-ford-1280x800.png`, `ui-road-lion-1280x800.png`                                                                                            |
| —   | Settings | panel at Largest                                        | scrolls; footer reachable; looks truncated at first paint                                                                                                  | `ui-settings-1280x800.png`, `ui-settings-abandon-1280x800.png`                                                                                                                     |

## Early against late: the five named defects

| Defect                                      | Early (Ugarit / Amnit)                                         | Late (Byblos, Emar, Kadesh, Hattusa, Mycenae)                                                                                                                                                                                                                                                                   | Verdict                                                                                                                           |
| ------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 110-character lines                         | **980px at 16px ≈ 110 chars** (`ui-scene-1280x800.png`)        | curtain/Kadesh scenes: **≈400px, ≈48 chars** (`ui-curtain-kept-1280x800.png`); **Emar, Pylos, Rhodes and Knossos: 926–936px at 20px ≈ 93 chars** (`ui-emar-scene-choices-1280x800.png`, `ui-pylos-scene-choices-1280x800.png`, `ui-rhodes-scene-choices-1280x800.png`, `ui-knossos-scene-choices-1280x800.png`) | **Mixed.** Fixed in the two-column scene, still bad in every one-column scene. Two measures for one game.                         |
| Broken drop cap                             | "M ats, jars…" (`ui-place-sheet-1280x800.png`)                 | "O il, grain, cedar…" at Byblos (`ui-byblos-place-sheet-1280x800.png`)                                                                                                                                                                                                                                          | **Same defect, every place sheet.** The letter is enlarged but not floated.                                                       |
| Non-scrolling sheets                        | Settings cut at 800 (`ui-settings-1280x800.png`)               | Roads sheet taller than the window, same look; **both scroll**                                                                                                                                                                                                                                                  | **Not a defect.** Withdrawn; polish only.                                                                                         |
| Cream-on-cream choices                      | choices read as form fields (`ui-scene-1280x800.png`)          | identical rows at Emar (`ui-emar-scene-choices-1280x800.png`)                                                                                                                                                                                                                                                   | **Same defect, unchanged.** One component, one problem.                                                                           |
| Hierarchy (purse vs weather, Speak vs body) | purse 14.4px muted, weather near-white 11.5px; "Speak" 11–12px | identical sidebar everywhere; "Speak"/"Trade at the market" still the smallest item on the sheet (`ui-byblos-place-sheet-1280x800.png`); at Kadesh the speaker name is 10px against 20px prose                                                                                                                  | **Same defect, worse late**, where the name is the only thing identifying who speaks.                                             |
| Dimmed chrome while a scene waits           | 55%-opacity place, 70% nav (`ui-scene-1280x800.png`)           | same, on every late scene                                                                                                                                                                                                                                                                                       | **Same defect.** Legible (5.35:1) but reads as a rendering fault, and the reason is 11.5px rust type at the bottom of the column. |

## Other findings, still open

**U4. The late scene letterboxes art in flat grey.** In the Emar scene the plate is 350px wide
inside a 936px frame, and the rest of the frame is a solid grey field on both sides. Nothing else in
the game has a grey surface. The same frame appears at Pylos (a 190px portrait in a 926px frame),
Rhodes and Knossos: four late scenes, one grey letterbox. `ui-emar-scene-choices-1280x800.png`,
`ui-pylos-scene-choices-1280x800.png`, `ui-rhodes-scene-choices-1280x800.png`,
`ui-knossos-scene-choices-1280x800.png`.

**U5. Two-column scenes leave the screen empty.** At Mycenae the art is 500×355 and the prose ends
around y=280 of 800; the rest is bare parchment, with one "Continue" button at the bottom left and
two 6px beat dots. The emptiness is not calm, it is unfinished. `ui-curtain-kept-1280x800.png`.

**U6. The travel flow explains itself only through a toast.** On the Roads sheet every row carries a
rust **Set out** primary; pressing one without a place aboard does nothing visible except a toast:
_"Take a place aboard before you travel."_ The actual flow is **Book a place → Join the caravan**,
and the sheet never says so. It cost me two failed attempts and it will cost a player more.
`ui-roads-kadesh-hattusa-1280x800.png`.

**U7. Roads-sheet column heads are ~9px** (`WAY · DEPARTS · DAYS · FARE · HOLD · CONDITION · GO`)
while the values are 12–14px. The sheet is excellent; the heads are the one part you have to squint
at.

**U8. Half of most sheets is empty.** Cargo, People and the place sheets put their content in the
left two-thirds and leave the bottom third blank, while the "Next step" card floats in the
bottom-right corner, far from what it describes. People is the extreme: one row in a 1100×560 panel.

**U9. Much of the chrome is set below 10px** — 9.28px (date, HERE, map labels), 9.92px (tabs,
marker numbers), 11.2px (nav) — and the "Text size" setting does not touch it.

**U10. Quotation marks are mixed.** Straight quotes in scenes ("You have the look…") and curly ones
on the sheets.

**U11. Colour relationships.** Measured contrast is fine: dimmed place link **5.35:1**, nav
**7.86:1**, vitals **4.65:1**. The problem is not legibility but that the warm near-black cockpit
(`#1b1814` in Ugarit, `src/ui/theme.css`) meets a full-daylight tan map and a cream sheet, so each
screen change is a flash between two worlds.

**U12. The world map looks unfinished.** `ui-world-map-1280x800.png`: translucent rectangles with
visible seams across land and sea, a yellow translucent square over Ugarit, a compass rose at the
paper's own value.

**U13. Actions are dressed as tabs**, and four kinds of control share one pill row (place tabs, day
actions, zoom). `ui-map-ugarit-1280x800.png`.

**U14. Two Text size controls, 100px apart**, one in the sidebar and one in the panel
(`ui-settings-1280x800.png`), and the sound control is a custom dot in one place and a native
checkbox in the other.

**U15. The map is named three times** — numbered chips, labels and the sidebar list — and where a
label meets a chip they overlap.

## What works, and should not be touched

- The **map screen**: sidebar, sketch, numbered places, legend, one guidance card. Still the
  clearest idea in the game.
- The **Roads sheet**: seven columns, two ways to go, chips that say Ready or Short, a toast that
  explains a refusal. It is the best information design here.
- The **road deck**: gate, cart, ford ("Costs 1 health"), wet clothes, and a lion at dusk with Flee
  and Fight. The travel half of the game looks like a game, not a ledger.
- The **destination sheet** ("PORT / UGARIT", one paragraph at a good measure) and the
  **person row** (portrait, name, role, "Interpreter: Akkadian ↔ Ugaritic · 2 shekels").
- The **"Next step" cards** and **price on the control** ("Buy a day of food · 2s", "The room · 3
  shekels · 1 day").
- **"Skip to the story"** as the first focusable control.

## If you fix five things

1. **U2 (768)**: give the cockpit a real narrow layout; at 768 the purse and health are unreadable
   today.
2. **Drop cap**: float it or drop it; it breaks the first word of every place sheet.
3. **One measure for prose**: the curtain scenes have the right one (≈48 chars). The four
   one-column late scenes (Emar, Pylos, Rhodes, Knossos) sit at ≈93 and the early scene at ≈110.
4. **The travel flow (U6)**: say "book a place, then join" on the Roads sheet instead of leaving it
   to a toast.
5. **Scene hierarchy**: the speaker's name at 10px against 20px body, and "Speak" smaller than the
   sheet's own prose, are the two places the interface whispers where it should speak.

## How each late place was reached

| Place                  | Route into it                                                                     | Notes                                                             |
| ---------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Byblos                 | checkpoint `abiram-settled`                                                       | resumed authored state                                            |
| Emar                   | checkpoint `emar-feast-measure`, then the temple                                  | resumed authored state                                            |
| Kadesh                 | checkpoint `honor-gate`                                                           | resumed authored state                                            |
| Hattusa                | checkpoint `hattusa-arrival`                                                      | resumed authored state                                            |
| Mycenae, both curtains | checkpoints `curtain-kept`, `curtain-road`                                        | resumed authored state                                            |
| **Pylos**              | checkpoint `road-conflict` — "Road — the Argolid pass", step 77 of `m9-act1-road` | it was already at Pylos, so this is the played run standing there |
| **Rhodes**             | **new data-only checkpoint `rhodes-arrival`**, step 64 of `m9-act1-road`          | travel first, then this                                           |
| **Knossos**            | **new data-only checkpoint `knossos-arrival`**, step 70 of `m9-act1-road`         | travel first, then this                                           |

Why travel was not the route for Rhodes and Knossos. From `road-conflict` (a played run that stands
at Pylos, day 159) the world map offers Knossos and Mycenae, and marks Rhodes **“known but no open
road from here”** (`ui-pylos-world-map-1280x800.png`). The Knossos mark would not open its sheet: a
trusted mouse click at the mark's painted centre, a click on its child circle, and focus plus Enter
on the `g` (its own keyboard path) all left the sheet closed. I then ran the road the other way —
step 64 of `m9-act1-road` stands in Rhodes and step 70 in Knossos — and added those two entries to
`tools/playtest/checkpoints.json`, rebuilt with `pnpm playtest:build`, and loaded them. No save was
hand-edited; the two entries use the same scenario, seed and commands as a real run. This is the
data-only fallback the brief allows, taken after repeated attempts to drive it by hand.

## The evening pool

The `evening` storylet pool exists per destination (`evt.act1.<place>.evening`, `pool: "evening"`),
and its line is the kind of thing the pool is for: Pylos's is _“The bay goes dark before the land
does. A drum from the palace carries across the water and stops.”_ What a player actually sees when a
day ends at these places is the **end-of-day card**: the new date, one line of judgement (“The worst
of it has eased.”), and the affliction changes (“Dry throat …”, “Empty belly …”). The storylet's own
sentence never appears on screen — the card shows status, not the evening's prose. That is the same
at every late place I opened.

| Place   | Screen                       | Verdict                                                                                                           | Capture                           |
| ------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Pylos   | end-of-day card over the map | same defect: the card covers the HERE chip and the map's top edge; the pool's line is absent                      | `ui-pylos-evening-1280x800.png`   |
| Knossos | end-of-day card over the map | same again; two afflictions stacked, clean reading                                                                | `ui-knossos-evening-1280x800.png` |
| Rhodes  | map after a day passes       | the lightest of the three: no card content beyond the date and weather, so the screen reads as a map, not a night | `ui-rhodes-evening-1280x800.png`  |

## Open items

- **The travel-flow defect (U6) stands.** Every Roads row shows a rust **Set out** while the real
  order is **Book a place → Join the caravan**, and the sheet never says so; the only explanation is
  the toast “Take a place aboard before you travel.”
- **The evening pool has no prose surface.** Every late place's `evening` storylet line exists in
  content and none of it reached the screen; the end-of-day card shows status only. Three captures
  are on record, so the next pass can compare against the intended line.
- **Cyprus was seen as a map only.** Its market and evening pool were not opened this pass.
- **Pylos and Knossos keep the day-0 arrival rather than a lived-in one.** Both new checkpoints are
  the first day at the place, so a later day (a settled promise, a closed contract) is still unseen.
- **Hover, focus and pressed states** beyond the Settings focus ring were not reviewed.
- **The two new checkpoints are data, not code.** `rhodes-arrival` and `knossos-arrival` were added
  to `tools/playtest/checkpoints.json` and rebuilt with `pnpm playtest:build`; the generated saves
  in `public/playtests/` are ignored by git. If the owner prefers the old 39-entry list, drop the
  two entries and the report's Rhodes and Knossos rows go back to unseen.
