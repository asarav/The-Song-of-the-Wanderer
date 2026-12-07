# Status

**Updated:** 2026-12-07 · **Phase:** M10, Egypt and the Nile

**Health:** `pnpm check` is 44/44 gates green: 2,789 tests in 165 files, `ui:check` 0
problems on seven current surfaces at 1280 and 768, and `map:accuracy`,
`explore:audit`, `road:audit`, `story:audit`, `prose:lint` and `guardrail-audit` all at
0 findings. All 219 checked-in scenario fixtures pass, including the Act I curtain's
two endings and the direct Emar refusal, as well as unknown land, unknown sea, a
cancellation, a re-marked journey and Shipti's harbor promise settlement; the suite
proves every fixture in `src/engine/scenarios` is run. The six real-app sessions at
1280 and 768 have their console, page-error and failed-request output triaged clean,
with no page overflow. A fresh `pnpm build` emits the authored packs as one
`content-index.json` asset; the initial JS bundle measures 240.66 kB gzip against the
unchanged 400,000 B `perf:budget` ceiling, and `perf:budget` measures 238,886 B. The map
measures 1.0 viewport heights at both widths against its tightened 1.02 ceiling; the
build does not inline the pack JSON files into the entry, and the app waits for the
index at startup before it renders.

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
**Active task:** M10-T01 (next; the Act I audit and playtest closeout are complete).
M9d–M9h are complete: twelve archetypes, thirty-six variants, nine route decks and the
`road:audit` guardrail; unknown travel and its fog; and Act I around stakes with
`story:audit`. Their milestone files record the evidence. M10 is the next task, opened
in `docs/milestones/M10-egypt.md`.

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
depths: The world and Here, whose tab carries the place underfoot. A mark is the only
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
  the chart. The depth switch is The world and the place's own name; the rail's place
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
  sheets scroll internally. `ui:check` budgets the map at 1.02 viewport heights.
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
- **Generated travel.** `planLegs` splits derived days; twelve archetypes with three
  variants each fill nine route decks of three to five archetypes. Each leg draws one
  or two scenes, with no fixed waypoint event, no checkpoint gate and no draw
  priority. Patrols need coast, approach or river ground plus tin, copper or palace
  suspicion; ambushes, enforcers and faction boats need an open thread. The twenty-
  three old travel scripts are gone. A crossing starts known and survives a version-24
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
- **Audits.** `map:accuracy` (10 places, 8 terrain patches, 388 fog cells),
  `explore:audit` (21 commands), `road:audit` (12 archetypes, 36 variants, 9 route
  decks) and `story:audit` (3 places, 8 arcs, 11 contracts, 103 dialogues) run in
  `pnpm check`, `preflight:m9` and CI. All four read 0 problems. `effects.test.ts`
  round-trips conversation-learned fog through a save, and `road:audit` round-trips a
  generated crossing. The [Plan v12 verification](playtests/plan-v12-verification.md)
  records the 30-run matrix, the Shipti harbor fixture, three real app runs at each of
  1280 and 768 (six screenshots), their console and network triage, and the seven-surface
  UI measurement.

## Open work

- **M10** — Egypt, after M9d–M9h.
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

No hard blocker. M10 is the next milestone, not a failing gate, and the art plates remain
a named human review. The reaudit evidence and its code fixes are committed on
`act-one-redesign`; the latest implementation commit is `408efc3de8da0d3daf0fc4b02d7b0bc8d5564c3b`, and the closeout record and evidence are at tag `plan-v12-closeout`.
