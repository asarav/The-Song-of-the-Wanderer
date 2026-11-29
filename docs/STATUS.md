# Status

**Updated:** 2026-11-29 · **Phase:** M7 in progress — M7-T02a and T02b complete; M7-T03 is next
**Health:** `pnpm check` green (21 gates) · 1,612 tests in 92 files · `content:lint` 0 errors / 0 warnings · `narrative:check` 0 problems · `model:check` 0/0 · `prose:lint` 0/0 · `pnpm build` succeeds
**Closed milestones:** M0, M1, M2, M3, M4, M4b, M4c, M5, M6
**Accepted evidence gaps:** M4 — four unticked evaluation items (three persona sessions, the fresh-reader session, price/duration tuning and the cut decision). Gate A passed under ADR-0017; the fresh-reader condition was met in M4b. Recorded and accepted, not open work.
**Active task:** none — M7-T02 complete; M7-T03 is next

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c, M5, M6 and M7-T01/T02 are closed.** Eras, phases, seasons, observances and
  astronomy are authored data; facts are declared, asserted and cited; characters have
  definitions, itineraries, obligations, reactions, memory and authored arcs; families
  carry generations and inheritance across a hundred-year jump.
- **Save format is v11.** The v10 → v11 migration adds the pass ledger. Earlier migrations
  add the institutional obligation ledger, character slate and slice flag scoping; personal
  promises have kept their shape throughout.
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
- Save v11, autosave/manual save, text size, reduced motion, color-name preference.
- The Status screen shows each promise and each moving arc as a **band**, never a raw score.
- **Amnit's arc** runs from the first Ugarit meeting to a delayed spring beat on Cyprus.
- A hundred-year jump activates Kinyras II, who inherits the name, the trade, a seal and the
  family's story about the traveller — applied once, and believed rather than known.

## The machine

- **State** is partitioned (ADR-0005). v11 adds `narrative.passes`; v10 added
  `narrative.obligations`; v9 added `characterStates[id].fame/position/allegiances/memory`.
  Derived values are still never stored.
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
- **Storylets** have a pool and tags; the director skips cooldowns and avoids repeats.
- **Auditor** (`narrative/audit.ts`): no teleport, no dead speaker, no impossible age.
- **Gates** — 21: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  bench:check, factory:check, prose:lint, price:check, content:guard, invariant:check,
  docs:check, audio:check, skills:check.

## Open work

- **M7-T03** — the next task: `CultureDef`, religion and cult, cultural works, local
  variants, and the name-convention validator.
- **M7-T04–T10** — languages and interpreters, goods and regional economies, contracts,
  transport, hospitality and law, the slice port with `ObjectDef`, and balance remain.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
