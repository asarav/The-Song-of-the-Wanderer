# Status

**Updated:** 2026-12-12 · **Phase:** M10, Egypt (M9i closed)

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
near-duplicate pairs across 293 plates; the ledger reads 200 pass, 93 residual, 163 named notes. Five older plates with a named later-period defect (the prologue gate, the Mycenae citadel, Ugarit's temple terrace, the Knossos workshop and the Rhodes ropewalk) were repainted and read at full size, and twenty-three of the audited plates were rebuilt by recomposition. No shipped plate now carries a visible defect; only the three named limitations stand (Rhodes yard, Rhodes harbour and the Mycenae smithy), in `docs/ASSETS.md` §1.2.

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

**Health:** `pnpm check` is 49/49 gates green in about three minutes: 3,235 tests in 200 files, a **per-module**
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
`story:audit`. Their milestone files record the evidence. M9i is the active task in
`docs/milestones/M9i-foundation-hardening.md`; M10 remains blocked until M9i exits.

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

## Blockers

No delivery blocker. The branch is ready for a human Act I playtest: `pnpm check` is
49/49 on this tree, `pnpm playtest:build` writes 36 checkpoints to `public/playtests`, and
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
