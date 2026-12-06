# Status

**Updated:** 2026-12-05 · **Phase:** M9b, the road and the threads; the M9-T08 human session is paused
**Health:** `pnpm check` 33/33 gates · test gate green, 0 failures · the five dialogue-shape rules are mutation-tested · `art:ledger --check` 265 plates / 265 reviewed / 0 legacy / 0 problems, `--strict` 0 · `art:review` 0 problems · `content:lint` 528 entities, 0 errors / 0 warnings · `model:check` 0 / 0 · `ui:check` 0 problems, the map card read live for two selected places · `prose:lint` 0 errors, no comparison in any authored string · `docs:check` 0 problems · `canon:check` 0 problems · `schema:check` in sync · `preflight:m9` 17/17
**Closed milestones:** M0, M1, M2, M3, M4, M4b, M4c, M5, M6, M8c
**Accepted evidence gaps:** M4 — four unticked evaluation items (three persona sessions, the fresh-reader session, price/duration tuning and the cut decision). Gate A passed under ADR-0017; the fresh-reader condition was met in M4b. Recorded and accepted, not open work.
**Active milestone:** M9b — The road and the threads
**Active milestone file:** docs/milestones/M9b-road-and-quests.md
**Active task:** M9b-T04 (town board; M9b-T03 remains open) — the M9-T08b art plate review finished this session

## The pivot

The design owner moved the game toward a Caravaneer/Space Trader/Frontier-shaped loop
without turn-based combat: the journey is as important as the town, encounters are authored
and repeatable, and the player resolves them through means they have built. The decision is
[ADR-0046](DECISIONS/ADR-0046-the-road-is-an-event-chain.md); the working grammar is
[road-and-quests](design/road-and-quests.md). M9b is the new Gate C revision. M9-T08 is
paused, not failed: its session script is rewritten after M9b-T07.

**The depth guardrail.** [ADR-0047](DECISIONS/ADR-0047-depth-lives-in-the-world.md)
records the pivot in design terms: depth is authored world, story, characters, culture and a
changing world, not mechanical complexity. [ADR-0049](DECISIONS/ADR-0049-questlines-are-capped-threads.md)
records the questline shape: a capped port board, scene-local branches and one next line.
[The pivot brief](design/the-pivot.md) names what stays simple, the gap register and the
long-term tripwires. No mechanic enters as “more depth” without a new pillar decision; the
existing loop — trade, relationships and travel — is the scope, not a prototype for a
simulation.

**What the player gets.** A route is two to four authored legs. Each leg has a place, a
duration, a small deck and an event. Encounters are archetypes — marauders, a patrol,
abandoned cargo, a person who needs help, a damaged caravan, a stranded animal — with two or
three location variants and location-specific art. Talk, pay, stand, run, craft or know are the
routes; force is an authored cost, never a combat screen. One **Health** bar and
**Food**/**Water** counted in days carry survival; supplies are spent at leg boundaries and
starvation/thirst are named conditions, not ticking meters. Road skills (Foraging,
Wayfinding, Watch, Parley) and existing knacks visibly change the risk and the cost.
Contracts, arcs, promises and obligations feed a derived **Thread** ledger: what next, for
whom, where to return, what changed. City day/night encounters use the same grammar.

## What is reused and what changes

| Reuse | Change |
| --- | --- |
| Route segments, waypoints, services, gates | A route becomes a leg plan; the one-scene crossing is retired |
| Storylets, conditions, effects, scopes, cooldowns | Leg decks use the same event shape; no second encounter entity |
| Situations (ADR-0040/0041/0044) | Road encounters use the same routes, exit and preparation rules |
| Stage, market, dialogue, journal, contracts, obligations | Kept; the Thread view reads them rather than replacing them |
| Phases, regional events, rumours, factions | Select and alter road decks and city encounters |
| ArtPlate and the art ledger | Road variants use existing plate rules; new plates need verdicts |
| Reserve, grain, provisions | Evolve into Health plus Food/Water day-counts; no per-step meter |

**Removed.** The flag-gated Ugarit–Emar caravan prototype was a layout experiment only,
never the M9b implementation. Its slice, local model, tests and styles are gone; the
campaign screens are the only UI surface.

## Art plate ledger — complete 2026-12-05

Every one of the 265 ART entries now carries a verdict: 68 `pass`, 197 `residual` with
named doubts, 0 legacy. The design owner authorised the agent visual review
([ADR-0050](DECISIONS/ADR-0050-an-agent-may-review-a-plate.md)); `docs/ASSETS.md` §2.12.1
records what changed and what did not.

- The 245 pre-contract plates were opened at full size, one at a time, against their beat
  prose. The 79 standalone plates (title, goods, world gallery, prologue) were compared with
  their authored `alt` under the key `plate:<id>`; a changed alt now fails like changed prose.
- The backlog is empty: `backlog: []`, `backlogCap: 0`, and `backlogSeal` is the hash of the
  empty set. `pnpm art:ledger --check` and `--strict` are 0 problems.
- The gate's limits are unchanged: the prose hash must match, a plate used outside its
  `reviewedAgainst` fails, a residual must name its doubt, and a residual is never a pass. A
  human look remains the only promotion.
- Residuals that need a decision, not only a note: `art.cyprus.inn-interior` (a glass-shaded
  hanging lamp, stemmed glass goblets), `art.ugarit.archive` (a buttoned collared shirt, town
  shoes, a long-spouted metal lamp, a white mug), `art.world.hattusa` (a classical peripteral
  temple on the ridge), `art.cyprus.good-copper` (the ingots read as hollow tubes),
  `art.hattusa.huzziya` and `art.knossos.ariadne` (an artist's signature and date lettered
  into the picture), `art.kadesh.shapshu` (lateen rigging and a stern rudder), and seven
  plates that read as smooth 3D renders rather than watercolour plates.

## Where the project is

- **The slice plays.** Ugarit, Cyprus and Emar, the island crossing, the inland caravan road
  and the return leg; the Sibtu cloth thread; Ada's tin; five room-written Ugarit stories;
  markets, passage booking, hospitality, local law, four knacks, six contracts and seven
  arc situations.
- **Truth and knowledge stay apart** (ADR-0004). Player-facing views read `knowledge`;
  character memory is coarse and may be wrong.
- **State is partitioned** (ADR-0005), save v18. Derived values are never stored. The Thread
  ledger is derived from contracts, promises and arcs, and reads in a Journal tab with a
  capped town board at the current port.
- **Characters are authored data** with appearance briefs, presence, itineraries,
  recognition, obligations and arcs. Naming and portrait-brief gates run in `pnpm check`.
- **Time, events and rumor** are authored data: five seasons, observances, weather, seeded
  storylets, scheduled passages and dated phases.
- **Languages and interpretation** are a model: three languages with scripts, XP thresholds
  and a symmetric intelligibility matrix.
- **The handoff and quality ratchet are machine-checked.** `STATUS.md` carries the active
  milestone and task; `docs:check` resolves them; warnings pass only when reasoned in
  `content/quality-baseline.json`.

## M9-T08b guardrails — complete

The five Phase 0 guardrails pass and each has a planted-violation test:

- **Plate review contract.** Every ART entry is reviewed with `depicts`, `excludes`,
  `reviewedAgainst` (passage key plus prose hash, or `plate:<id>` plus alt hash), a verdict
  and residuals, or was declared as its own `{plate, backlogReason}` legacy entry. The sorted
  legacy set was sealed by `backlogSeal`, so a new plate could not inherit legacy status by
  count, prefix, wildcard, date or substitution. `pnpm art:ledger --check` fails a new
  unreviewed plate, a changed seal, a missing per-plate reason, changed prose or an unlisted
  consuming passage; `--strict` names any plate without a verdict and is now 0.
  `pnpm art:sheet <passage>` prints prose and plates together.
- **One picture component.** `ArtPlate` owns frame and size. `ui:check` scans every UI file
  and rejects a direct reading `<img>`, an inline picture size, a size class on `ArtPlate` and
  any new or changed picture-height rule.
- **Dialogue shape gates.** `model:check` rejects an unconditioned repeat node, an ungated
  named-character or fact choice, a place-less scene event (unless `anywhere` with a reason),
  a probe node with neither hub return nor `ending`, an effect choice without `outcome`, and
  an unreferenced object.
- **New-content definition of done.** `destination-matrix` and `content-lint` require a
  dossier, hero, intro plates, two placed cast, a road waypoint event, lon/lat, night art and
  text, and provenance for a destination; scene, portrait and place for a character; a
  scenario and baseline for a dialogue.
- **Measured budgets.** `content/ui-budgets.json` holds ceilings only. Every `ui:check` and
  `preflight:m9` run starts the real Vite app, renders all fifteen screens in headless
  Chrome/Edge at 1280 and 768, and compares those live `scrollHeight / innerHeight` values
  with the ceilings in the same run. A missing browser, missing live measurement or unparsed
  screen fails; no stored height from an earlier date is trusted.

Latest live measurements (viewport heights at 1280 / 768, viewport height 900):

| screen | 1280 | 768 |
| --- | ---: | ---: |
| destination | 1 | 1.17444 |
| market | 1.38111 | 2.04778 |
| cargo | 1 | 1 |
| map | 1.06556 | 1.14667 |
| routes | 1 | 1 |
| journey | 1 | 1 |
| characters | 1 | 1 |
| status | 2.02444 | 2.16444 |
| factions | 1 | 1 |
| languages | 1 | 1 |
| journal | 1 | 1 |
| codex | 1.03111 | 1.24111 |
| settings | 1 | 1 |
| place | 1.40111 | 1.51778 |
| scene | 1.00444 | 1.00444 |

## The map is the hub — 2026-12-05

The Map screen is one map at three depths — World · Region · This place — with a card under
the sketch for the one place chosen. A mark is the control; the card reads its road and days,
the prices the traveller has actually seen (`deriveTradeHint`), the threads that answer there,
and the two things a map can do: choose a passage, walk the quarter. The current region's
shape on the world sketch zooms; a building on the quarter sketch opens a card with its people,
each with Speak. A port never traded in shows no price: the card says prices are learned by
standing in the market (ADR-0004). A port never entered may still be priced by a
telling: a broker or a returning driver can say what it pays, with the day and the
teller's worth, and hovering a mark repeats only what was seen or told (ADR-0051). The
Roads screen keeps booking, because a fare, a departure and a cargo limit need the room.

## Travel minimap — looked at in the running app

The Journey screen draws the crossing over the shared Natural Earth coast, borders and rivers.
The route line follows the authored waypoint geography and the day marker advances from the
departure to the destination; passed stops fade, the next stop is gold, the destination keeps
its ring, and a progress bar plus day/remaining caption reports the same day count. Reverse
crossings reverse the authored path and stop order. The running app was looked at at departure,
day 3 and arrival, at both 1280 and 768; the first pass exposed oversized marker radii, a
1.07-aspect map and a black destination ring, and those were fixed before the final pass.
Screenshots are in `screenshots/journey/`.

## Questlines — a capped board, one next line

`deriveTownBoard` (`src/engine/views/threads.ts`) reads the same Thread ledger, keeps only open
or waiting threads that return to the current port, shows five and reports the rest as hidden.
The Journal shows **At this port** above a folded **All threads** ledger, so more authored
questlines live in more ports rather than in one longer list. The branch rule is written in
`docs/design/road-and-quests.md` §6: branching happens in a scene, each route names its cost
and consequence, every branch converges, and no branch creates a second thread.
`src/content/thread-ledger.test.ts` plants the board cap and proves a closed thread stays in the
ledger but leaves the board.

## Open work

- **M9b-T01–T07** — grammar, legs/archetypes, health/food/water (road work, carrier
  provisioning and the thinner water count landed), Thread ledger (the derived Journal tab and
  the capped board landed; road strip, gate and proof remain), conversation hubs, world-state
  and city encounters, then the Ugarit–Emar vertical slice and browser preflight.
- **M9-T06b human acceptance** — the completeness checklist is met; the design owner has not
  signed it.
- **M9-T07 independent reader** — ten cited verdicts are recorded, but the author's reading
  still needs one independent accept-or-refute.
- **M9-T08 Gate C** — paused; rewritten around one complete road run after M9b-T07.
- **Art debt** — none in the ledger. Promotions from `residual` to `pass` need a human look;
  197 residuals name their own doubt.
- **Content debt** — 11 legacy scene contracts remain recorded in
  `docs/design/stories/coverage.json`.
- **Loans and temple depositories** — parked outside Gate C; needs an approved plan and an ADR
  before any ledger shape exists.

## Deferred and parked

| Item | Reason | Target |
| --- | --- | --- |
| M7-T11 loans and temple depositories | Proposal only; needs an approved plan and an ADR before any ledger shape exists | M9b follow-up |
| M8-T01 generated TypeScript types | Zod inference is the single source; hand-exported types are accurate for the slice | M9b regional expansion |
| M8-T01 lazy loading | One eager pack load is within budget; lazy loading adds a second load path | M9b if a second shipped pack lands |
| M8-T02 region/phase/tag facets | Search and folder filter cover discovery | M9b studio pass |
| M8-T03 faction/culture graphs and SVG/JSON export | Definitions, references and the state inspector cover review | M9b studio pass |
| M8-T04 eligibility explanation and forced scene preview | Needs a DSL trace model | M9b |
| M8-T06 descendant birth windows and derived-value detector | Family/content validation catches current data | M9b continuity hardening |
| M8-T10 hard-coded UI string detection | The UI is not localised yet | M18 localisation |
| M8-T11 historical golden archive | Saves from M0–M6 were never archived | None — unrecoverable |
| M8-T12 one-click 1185 BCE demo | Needs Act I scene resolution | M9 Act I |

This file is the shared memory between sessions. Rewrite it at the end of a work session; do
not append. History belongs in `WORKLOG.md`.
