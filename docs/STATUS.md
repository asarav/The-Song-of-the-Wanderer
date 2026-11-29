# Status

**Updated:** 2026-11-29 · **Phase:** M7 in progress — T01–T06 and T07a complete; the aims/means/situations design pass is in; T13 is next
**Health:** `pnpm check` green (21 gates) · 1,831 tests in 106 files · `content:lint` 0 errors / 0 warnings · `narrative:check` 0 problems · `model:check` 0/0 · `prose:lint` 0/0 · `pnpm build` succeeds
**Closed milestones:** M0, M1, M2, M3, M4, M4b, M4c, M5, M6
**Accepted evidence gaps:** M4 — four unticked evaluation items (three persona sessions, the fresh-reader session, price/duration tuning and the cut decision). Gate A passed under ADR-0017; the fresh-reader condition was met in M4b. Recorded and accepted, not open work.
**Active task:** none — design pass complete; M7-T13 (situations in the slice arcs) is next

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c, M5, M6 and M7-T01–T06 are closed; M7-T07a is the first half of T07.** Eras, phases, seasons, observances
  and astronomy are authored data; facts are declared, asserted and cited; characters have
  definitions, itineraries, obligations, reactions, memory and authored arcs; families
  carry generations and inheritance across a hundred-year jump; two regions have their own
  cultures, powers, cults and works, and the road teaches four knacks.
- **Aims and situations are design truth now.** ADR-0039–0041 and two draft notes
  (`design/aims-and-means.md`, `design/ways-through.md`) define chosen aims, implicit means
  and authored situations inside arcs. No engine, save or content changed; T13 is the first
  implementation.
- **Languages are a model now.** Three languages with families, scripts, per-language XP
  thresholds and a symmetric intelligibility matrix; comprehension of a related language is
  derived at read time and never written into study (ADR-0034). Two recurring characters
  interpret for a fee and an authored omission; living among speakers teaches only to a
  cap, so tutors, documents, ritual and work remain the way past it.
- **Save format is v15.** The v14 → v15 migration adds the empty passage booking. The
  v13 → v14 step added the empty contract ledger; v12 → v13 added the empty
  language-exposure allowance; v11 → v12 added cultural knowledge and the knack ledger,
  both empty. Earlier migrations add the pass ledger, the institutional obligation ledger,
  character slate and slice flag scoping; personal promises have kept their shape
  throughout. Pre-release, a save shape that only lived in a branch is replaced rather
  than migrated (ADR-0032).
- **The reader is canon.** `docs/design/07-player.md` defines the modern adult the prose
  writes for, the seven legibility rules and the reader test. Every approved story now
  carries `## Reader` and `## Review`; `story:check` requires both.
- **The interface speaks one dialect.** `src/ui/labels.ts` renders place and deed kinds;
  `src/ui/copy.test.ts` fails on a British spelling in visible copy or a note that explains
  the drawing instead of the world.

## What is playable

- Two destinations (Ugarit and Cyprus), one crossing, the **Sibtu's cloth** thread with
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
- Save v15, autosave/manual save, text size, reduced motion, color-name preference.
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

- **State** is partitioned (ADR-0005). v15 adds `narrative.booking`; v14 added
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
- **Five contracts bind the slice** (T06c): grain for the palace, tin for Ada, Sibtu
  escorted to Cyprus, Hannu's letter for Shipti, and a buyer for Kinyras's copper. Grain
  and tin are playable from existing conversations; the merchant/palace tension has one
  scheduled storylet. `docs/design/contracts.md` is the canon note.
- **Crossings can keep a timetable** (T07a, ADR-0038): a route may author `services` —
  an owner, a mode, a hold, a fare and a cadence (`every` days, `offset`). The next
  departure is derived from the day, never stored or simulated. `book` pays the fare once;
  the place is good for its departure day only, a missed sailing keeps the silver, an
  authored cancellation returns it, and an authored delay moves the arrival. No route in
  the slice has a service yet, so play is unchanged until T07b authors one.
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
- **Gates** — 21: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  bench:check, factory:check, prose:lint, price:check, content:guard, invariant:check,
  docs:check, audio:check, skills:check.

## Open work

- **M7-T13 — situations in the slice arcs** — next: checkpoint, palace gate and salt
  caravan; one deferrable, one time-critical, one Providence event; tests and clarity.
- **M7-T12 — aims, means and scale** — staged proposal only: first stake, first retainer,
  aims, then scale. No commitment dashboard, power score or passive income.
- **M7-T07b** — authored services in the slice and the Travel-screen booking, waiting and
  boarding flow. Follows T13; the engine model (T07a) is in place.
- **M7b — the protagonist's own account** — the §5.7 stance (embrace, reject, investigate,
  undecided): one authored record, no meter, no answer. Planned after M7-T10; milestone
  file and ADR-0033 are in the tree.
- **M8b — situations and confrontations** — planned after M8: authoring pattern, beat
  confrontations, coverage and one slice prototype. Stub in `milestones/M8b-situations.md`.
- **Counsel coverage is a gate now** — a later region adding a gate or a promise without
  someone to ask about it fails `model:check`; write the advice with the thread.
- **M7-T07–T10** — transport, hospitality and law, the slice port with `ObjectDef`, and
  balance remain.
- **M7-T11 — loans and temple depositories** — proposal only, parked after T10 and the
  T09 object model. See `docs/design/loans-and-temple-depositories.md`; no engine or
  content work is approved.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
