# Status

**Updated:** 2026-12-01 · **Phase:** M9 Act I road opening is playable; M8b human sign-off is deferred to the consolidated Act I session
**Health:** `pnpm check` green (28 gates) · 2,219 tests in 128 files · `coverage:choices` 202 scenarios, 75 unvisited nodes, 162 untried answers · `coverage:reach` 162/162 chain-reachable, 1 structural exclusion documented · `content:lint` 0 errors / 0 warnings · `narrative:check` 0 problems · `model:check` 0/0 · `prose:lint` 0/0 · `copy:check` 0 errors / 0 unaccepted warnings · `continuity` 0/0 · `coverage` 0 errors / 0 unaccepted warnings (7 baseline entries) · `schema:check` in sync (235 KiB, one shared `$defs` table) · `locale:check` 1,641 keys 0 problems · `perf:budget` 5/5 · `golden:saves` 19 scenarios 0 problems · `check:nightly` green · `pnpm build` succeeds
**Closed milestones:** M0, M1, M2, M3, M4, M4b, M4c, M5, M6, M8c
**Accepted evidence gaps:** M4 — four unticked evaluation items (three persona sessions, the fresh-reader session, price/duration tuning and the cut decision). Gate A passed under ADR-0017; the fresh-reader condition was met in M4b. Recorded and accepted, not open work.
**Active milestone:** M9 — Act I: The Connected World
**Active milestone file:** docs/milestones/M9-act-i.md
**Active task:** M9-T03; destination activities and full pack texture. M9-T01's dossiers/phase tables and M9-T02's road spine are complete; the road replay now asserts single arrival presentation, effects-before-advance ordering and one arc beat per day. Independent historical review remains T07. M8b-T06 human sign-off stays deferred to the consolidated Act I session

**M9 road evidence:** the four travel-chain invariants are asserted in the existing
verification harness (replay plus `narrative:check`). `scenario.m9.act1-road` proves one
arrival-scene presentation across two Cyprus
arrivals, arrival effects before the director advances, no arc beat twice in one day, and
full-chain arrival unlocks; `scenario.m9.act1-road-gate` proves the Kadesh refusal;
`scenario.slice.amnit-collection`, `scenario.slice.amnit-silver` and
`scenario.slice.amnit-witness` prove settlement still holds. A
`narrative:check` guard refuses an event whose scene is owned by an arc beat. This is
agent evidence only: no human playtest was performed. Separate browser passes covered the
opening and the Cyprus crossing/inn, but not this full road chain; `M8b-T06` stays
unchecked and deferred, and nothing was committed, pushed, merged or opened as a pull
request.

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c, M5, M6, M7 and M7b are closed.** T09 ports the slice onto authored objects,
  T10 adds the balance report, T12d adds a Cyprus ship share and M7b adds the
  protagonist's own account. Eras, phases, seasons, observances and astronomy are authored
  data; facts are declared, asserted and cited; characters have definitions, itineraries,
  obligations, reactions, memory and authored arcs; families carry generations and
  inheritance across a hundred-year jump; two coastal regions have their own cultures,
  powers, cults and works, and the road teaches four knacks.
- **Aims and situations are design truth, and the slice now plays them.** ADR-0039–0041 and
  two notes (`design/aims-and-means.md`, `design/ways-through.md`) define chosen aims,
  implicit means and authored situations inside arcs. T13 added the checkpoint force beat,
  the deferrable palace gate queue, the time-critical salt caravan routes and the one-shot
  temple omen. T12a adds Amnit's winter grain share as a sixth contract on the existing
  ledger, with three ways in and a five-day resolution. T12b adds Ilu-habdu, a named
  harbor guide hired through Tiro's passage conversation, with the wage as an ordinary
  promise (silver now, two shekels later, or a favor) and a patrol edge at the crossing.
  T12c adds the opening aims as ordinary journal entries plus flags, with a one- or two-aim
  choice, a skipped-aim path and a revision at Tiro for one point of his trust. No engine,
  save or UI change.
  The notes now also carry the quest/set-piece grammar, the three house-voice registers,
  the easter-egg rule and the boundary between this trade loop and Frontier-level trading.
- **Scheduled passages are playable (T07b/T07c).** The Cyprus crossing has a merchant house
  sailing, Tiro's open-water packet, a palace letter errand and a merchant-house priority
  berth. The Travel screen books a place, waits, boards or gives it up; missing the day
  loses the fare, a carrier cancellation refunds it, and the merchant sailing waits a day
  for its late grain. A service may author `availableWhen`; the view derives availability,
  `book` refuses it with the authored note, and the screen explains both that and the
  existing one-booking rule. Booking still uses only the existing booking record; no new
  save state.
- **Hospitality and local law are authored (T08).** Sibtu's workshop room and Ada's yard
  offer a paid bed or a host's bed; a host opens an ordinary obligation and the traveller's
  promise, while a refusal costs nothing. The harbour board offers a fine, Amnit as a
  witness, or a refusal that writes itself on Hannu's trust. No lodging system, law meter
  or punishment loop.
- **Objects have one placement and a separate knowledge path (T09).** `ObjectDef` stores
  kind, name, description and an optional holder or place; `world.objects` holds saved
  overrides and `knowledge.objects` holds what the traveller has learned. The letter to
  Shipti is the first object, and the synthetic pack proves the model without touching the
  engine. ADR-0043.
- **The handoff and the quality ratchet are machine-checked (M8c).** `STATUS.md` now
  carries `Active milestone`, `Active milestone file` and `Active task`; `task:brief`,
  `task:finish` and `docs:check` resolve that task against the milestone file and refuse a
  missing or closed one. Coverage and copy warnings pass only when they are in
  `content/quality-baseline.json`, keyed by tool, rule, entity, node and message, with a
  reason and a review date; a new warning fails and a stale entry is reported. Ilu-habdu
  gained his wants and fears, the four factions gained territory, and only reasoned
  exceptions are baselined. `slice-act-one` is the whole-slice regression: fresh opening,
  Ugarit, Cyprus, Emar and the return leg, with three save/load checkpoints and durable
  assertions. `pnpm affected --run`, TypeScript/ESLint caches and a bounded test-worker
  budget cut a warm `pnpm check` from 47.7s sequential (about 24s parallel with timeout
  flakes) to a stable 17.2–17.5s. `schema:check` keeps a Zod-derived JSON Schema document
  in step, and `region:status` reports the sixteen region deliverables read-only.
- **The protagonist has an account of themselves (M7b).** One stance — embraced, rejected,
  investigating or undecided — with the day and the reason. It is shown once on Status and
  never read as evidence about the mystery. Save v17.
- **M8 Gate B passed on the second review.** The studio now has a real save inspector
  (`pnpm studio:serve`): Saved state, Derived state, Truth vs knowledge and Continuity,
  plus a deterministic 1–365 day clock jump. Nine `new:*` generators emit schema-valid,
  fixture-only stubs. CI has fast/full/nightly tiers, with the nightly tier running the
  golden save corpus and uploading a report. The 200-year run still passes 10/10 seeds.
  Coverage’s 10 warnings are accepted slice thinness; T02 facets, T03 graph exports, the
  atom-level condition explanation, hard-coded UI string detection and a historical golden
  archive are explicitly out of scope. Details in `milestones/M8-authoring-qa.md`.
- **The first inland destination is Emar (M9).** A real Euphrates city under the Hittite
  king at Carchemish, with a local king, elders, Akkadian tablets and a mixed Syrian
  culture. The inland road from Ugarit runs through the Orontes and Aleppo corridor, with
  a caravan service and an own-pace mode. No fake Hittite region and no new currency.
- **Languages are a model now.** Three languages with families, scripts, per-language XP
  thresholds and a symmetric intelligibility matrix; comprehension of a related language is
  derived at read time and never written into study (ADR-0034). Two recurring characters
  interpret for a fee and an authored omission; living among speakers teaches only to a
  cap, so tutors, documents, ritual and work remain the way past it.
- **Save format is v17.** v17 adds `identity.selfUnderstanding`; v16 added object placement
  and object knowledge. The v14 → v15 migration adds the empty passage booking. The
  v13 → v14 step added the empty contract ledger; v12 → v13 added the empty
  language-exposure allowance; v11 → v12 added cultural knowledge and the knack ledger,
  both empty. Earlier migrations add the pass ledger, the institutional obligation ledger,
  character slate and slice flag scoping; personal promises have kept their shape
  throughout. Pre-release, a save shape that only lived in a branch is replaced rather
  than migrated (ADR-0032).
- **The reader is canon.** `docs/design/07-player.md` defines the modern adult the prose
  writes for, the seven legibility rules and the reader test. Every approved story now
  carries `## Reader` and `## Review`; `story:check` requires both.
- **Copy has an editorial gate.** `docs/design/copy-review.md` defines the forest pass
  (promise, change, earned length, causality, return, voice) and the tree pass (economy
  test, hard slop, vague filler, thin contracts, terminology). `pnpm copy:review` prints
  the report and contracts; `copy:check` fails hard slop in `pnpm check` while leaving
  literal/deliberate warnings visible.
- **The interface speaks one dialect.** `src/ui/labels.ts` renders place and deed kinds;
  `src/ui/copy.test.ts` fails on a British spelling in visible copy or a note that explains
  the drawing instead of the world.

## What is playable

- Three destinations (Ugarit, Cyprus and Emar), a crossing and an inland caravan road, the **Sibtu's cloth** thread with
  paid and kept endings, and Ada's tin through the blade.
- **Five room-written stories** in two Ugarit places (the archive and the high city).
- The loop: arrive, visit places, speak to people, buy and sell, learn a route, arrange
  passage, resolve crossing scenes, rest and work.
- **Political access:** the palace gate asks for a letter or a standing; the market closes
  to a traveller the palace is watching; the crossing has a harbour toll and a palace
  checkpoint that a sealed letter opens; the Cyprus inn keeps its rooms for people the
  merchant houses can name; a local reputation band follows Ugarit's own opinion.
- **One authored conflicting-loyalty event** fires when both houses think well of the
  traveller, raising suspicion on both and settling nothing.
- Living time: five seasons, three observances, one reported sign, deterministic weather.
- Save v17, autosave/manual save, text size, reduced motion, color-name preference.
- **Languages and understanding:** the Languages screen shows family, script, the studied
  tier, the distance to the next and any comprehension borrowed from a related tongue.
  Fluent Akkadian reads basic Ugaritic; Cypriot has no shortcut and no readable document.
  Yada (gate) and Kinyras (copper yard) will translate for two and three shekels, each
  softening what the other party actually said.
- **Culture, powers and works:** five reachable powers, two religions, two cults and four
  works; the codex has `religion` and `work` shelves. A speaker shows a **guest line** only
  when the traveller is actually received (their regard, or `knack.customs`, which carries
  the forms); a stranger is not handed a caption about strangers. Knowing something is
  lore only.
- **Standing counsel** — every gate and promise in the slice has someone who will say
  where the hinge is, in their own voice. Each answer node declares the thread it resolves
  (`resolves`), and coverage is computed from those nodes, so a thread counts only where the
  graph answers it; the option is repeatable, costs nothing, and advice can move neither
  money, goods, flags nor promises (ADR-0031). Prose relevance is still review's job.
- **Goods and money have a model.** Categories, directional substitutes (bronze scrap is
  taken as copper at a share), fragile cargo lost first, and perishables declaring
  `keepsDays` without a spoil clock. Destinations reference a currency definition; the
  market prints one line from it and every price stays in the one silver ledger.
- **Regional economies are authored bands, not a simulation.** Two profiles declare what
  each shore produces and consumes and the band every base price must sit in; market rows
  can close on a region or faction phase. The price pipeline is labelled and ordered, and
  `pnpm economy:audit` keeps the best same-day margin (1.67/day, copper) under its ceiling.
- **Four knacks** — fare, haggling, customs, reference — earned in four authored beats and
  shown as a "What the road has taught you" band. The haggling step climbs one form for
  every bargain the traveller strikes; a counter records the bargain as a `bargained` deed
  and the engine counts deeds, so content names the counters and the ladder stops at the
  top tier and no further. The crossing's token-fare harbour errand shows the fare edge
  flooring at nothing.
- The Status screen shows each promise and each moving arc as a **band**, never a raw score.
- **Amnit's arc** runs from the first Ugarit meeting to a delayed spring beat on Cyprus.
- A hundred-year jump activates Kinyras II, who inherits the name, the trade, a seal and the
  family's story about the traveller — applied once, and believed rather than known.

## The machine

- **State** is partitioned (ADR-0005). v17 adds `identity.selfUnderstanding`; v16 added
  `world.objects` and `knowledge.objects`; v15 adds `narrative.booking`; v14 added
  `narrative.contracts`; v13 added `player.languageExposure` (the spent exposure
  allowance only; study XP is `player.languages`); v12 adds
  `knowledge.cultures/powers/works` and `player.knacks`; v11 added `narrative.passes`; v10
  added `narrative.obligations`; v9 added
  `characterStates[id].fame/position/allegiances/memory`. Derived values — including
  related-language comprehension — are still never stored.
- **Truth and knowledge stay apart** (ADR-0004). Character memory is coarse and may be
  wrong; `world.facts` remains the truth ledger.
- **Characters are authored data** (`characters/`), validated by `pnpm narrative:check`.
- **Itineraries** answer `whereIs`, `isAt` and `whoIsAt`; a runtime location wins.
- **Arcs** validate a reachable resolution and a failure; the director advances one beat per
  owner per day and queues rather than interrupts (ADR-0024).
- **Families** carry authored generations only; inheritance applies once.
- **Recognition** (ADR-0025) names a mundane basis for every rule.
- **Factions are institutions** (ADR-0026): goals, resources, hierarchy, members, territory,
  symbols, rituals, parent/currents, relationships and conflicts are validated. Conflicts
  are reports and never start a war. The five player-facing dimensions are unchanged.
- **Passes and gates** (ADR-0027): `narrative.passes` records a right with an issuer, a
  grant day and a revocation. Places and routes carry authored `gates` — one condition, one
  refusal sentence, an optional action and an optional toll fee. A shut gate filters the
  action it closes; a toll is charged once with the fare; nothing resolves by itself.
- **Contracts have a ledger** (ADR-0037): a player-facing record beside promises and
  obligations, with a snapshotted due day, reward and penalty. Acceptance, completion and
  abandonment are effects; `contractStatus` gates scenes; expiry runs with the other
  ledgers. Turn-ins are authored, never watched market sales. Save v14 added the empty list.
- **Contract terms are signed, not current** (T06b): the first matching authored term is
  snapshotted at acceptance, so reputation or language cannot rewrite a deal. The Status
  screen lists active contracts before closed ones and marks an active one overdue once
  its due day has passed; a penalty is shown only when the destination's speech is at
  least conversational, and otherwise says the clause cannot be read.
- **Six contracts bind the slice** (T06c, T12a): grain for the palace, tin for Ada, Sibtu
  escorted to Cyprus, Hannu's letter for Shipti, and a buyer for Kinyras's copper. Grain
  and tin are playable from existing conversations; the merchant/palace tension has one
  scheduled storylet. `docs/design/contracts.md` is the canon note.
  **T12a adds a sixth:** Amnit's winter grain share, a five-day stake with silver, name and
  reading routes, a turn-in at her scale and a recorded late failure. No new ledger.
- **Crossings can keep a timetable** (T07a, ADR-0038): a route may author `services` —
  an owner, a mode, a hold, a fare and a cadence (`every` days, `offset`). The next
  departure is derived from the day, never stored or simulated. `book` pays the fare once;
  the place is good for its departure day only, a missed sailing keeps the silver, an
  authored cancellation returns it, and an authored delay moves the arrival. T07b now
  authors three services on the crossing — the merchant sailing, Tiro's packet and the
  palace errand — with booking, waiting, boarding, refunds and a voluntary give-up.
- **A stall actually closes** (T05 follow-up): Ugarit's incense seller shuts once the
  palace's suspicion reaches 1, while the market gate still holds until 2. The authored
  condition is covered against the real slice, not only synthetic test content.
- **Powers are local** (ADR-0028): each belongs to one religion, a cult keeps a subset, and
  a duplicate power id is a registry error. Works carry real variants; knowledge remembers
  which one was heard. Names are checked against their culture's stock, with reasoned
  exceptions only.
- **Knacks are authored edges** (ADR-0029): a closed enum, granted only by authored beats,
  each touching one existing system; no levels, no stacking, no meter.
- **Storylets** have a pool and tags; the director skips cooldowns and avoids repeats.
- **Auditor** (`narrative/audit.ts`): no teleport, no dead speaker, no impossible age.
- **Gates** — 28: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  copy:check, bench:check, factory:check, prose:lint, price:check, content:guard,
  invariant:check, docs:check, continuity, coverage, locale:check, perf:budget,
  simulate:long, audio:check, skills:check, schema:check.

## Deferred and parked

These are intentionally not done; each names why and where it belongs. An unchecked box in
the milestone matches this table.

| Item                                                       | Reason                                                                                                                     | Target                            |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| M7-T11 loans and temple depositories                       | Proposal only; moved to the M9 follow-up, outside Gate C. Needs an approved plan and an ADR before any ledger shape exists | M9 follow-up                      |
| M8-T01 generated TypeScript types                          | Zod inference is the single source; hand-exported types are still accurate for the slice                                   | M9 regional expansion             |
| M8-T01 lazy loading                                        | One eager pack load is 249ms against a 3s budget; lazy loading would add a second loading path                             | M9 if a second shipped pack lands |
| M8-T02 region/phase/tag facets                             | Search and folder filter cover discovery; the extra facets need index metadata the studio does not carry yet               | M9 studio pass                    |
| M8-T03 faction/culture graphs and SVG/JSON export          | Definitions, references and the state inspector cover review; the two remaining views are presentation work                | M9 studio pass                    |
| M8-T04 eligibility explanation and forced scene preview    | Needs a DSL trace model; `pnpm scene:preview` already forces language, regard and phase                                    | M8b                               |
| M8-T05 situation coverage                                  | The situation model is M8b's deliverable, not M8's                                                                         | M8b                               |
| M8-T06 descendant birth windows and derived-value detector | Family/content validation already catches current data; a general detector needs save-shape metadata                       | M9 continuity hardening           |
| M8-T10 hard-coded UI string detection                      | The UI is not localised yet; content locale extraction is complete                                                         | M18 localisation                  |
| M8-T11 historical golden archive                           | Saves from M0–M6 were never archived and cannot be recovered; the 17-scenario current corpus is the baseline               | None — unrecoverable              |
| M8-T12 one-click 1185 BCE demo                             | The inspector advances deterministically and the phase timeline is visible; a 45-year preset needs Act I scene resolution  | M9 Act I                          |

## Open work

- **M8 — authoring and QA** — Gate B passed; explicit exclusions are listed in the milestone.
  Content build, studio and state
  inspector, graph sketches, coverage, continuity v2, deterministic long-run, personas,
  locale, perf budgets, fixture generators and CI tiers are in. See
  `milestones/M8-authoring-qa.md`.
- **QA v2 commands** — `pnpm continuity`, `pnpm simulate:long`, `pnpm simulate:personas`,
  `pnpm locale:extract` / `locale:check`, `pnpm perf:budget`, `pnpm studio:serve`,
  `pnpm new:*`, `pnpm golden:saves`. `pnpm check:fast` is the 5-gate tier;
  `pnpm check:full` is all 28; `pnpm check:nightly` adds the golden corpus, 10-seed run and
  personas. Budgets are `content/perf-budgets.json`; the locale catalog is
  `content/locale/en.json` (1,641 keys).
- **M8b — situations and confrontations** — the situation block (ADR-0044), coverage,
  `pnpm why:is`, the Cyprus collection confrontation and its tests are in; every route and
  both deferral outcomes now play in scenarios, and `coverage:choices` reports no untried
  answer there. Only the human playtest sign-off in `M8b-T06` remains open; see
  `milestones/M8b-situations.md`.
- **M9 — Act I** — `docs/milestones/M9-act-i.md` records the nine-destination slate, a
  dossier and phase table for every destination, and the playable road spine from Ugarit
  through Cyprus, Byblos, Kadesh, Hattusa, Rhodes, Knossos and Pylos to Mycenae. The road
  uses existing routes, services, gates and arrival events; the intended and gate-blocked
  replays pass. Per-destination activities, full cast/arcs, factions and storylet pools are
  still M9-T03–T07. The loans/temple-depository proposal remains parked and is not open M9
  work.
- **Counsel coverage is a gate now** — a later region adding a gate or a promise without
  someone to ask about it fails `model:check`; write the advice with the thread.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
