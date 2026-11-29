# Status

**Updated:** 2026-11-29 · **Phase:** M7 in progress — M7-T01 complete; M7-T02 is next
**Health:** `pnpm check` green (21 gates) · 1,577 tests in 90 files · `content:lint` 0 errors / 0 warnings · `narrative:check` 0 problems · `prose:lint` 0/0 · `pnpm build` succeeds
**Closed milestones:** M0, M1, M2, M3, M4, M4b, M4c, M5, M6
**Accepted evidence gaps:** M4 — four unticked evaluation items (three persona sessions, the fresh-reader session, price/duration tuning and the cut decision). Gate A passed under ADR-0017; the fresh-reader condition was met in M4b. Recorded and accepted, not open work.
**Active task:** none — M7-T01 complete; M7-T02 is next

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c, M5 and M6 are closed.** Eras, phases, seasons, observances and astronomy are
  authored data; facts are declared, asserted and cited; characters have definitions,
  itineraries, obligations, reactions, memory and authored arcs; families carry generations
  and inheritance across a hundred-year jump.
- **Save format is v10.** The v9 → v10 migration adds the institutional obligation ledger
  and leaves personal promises untouched. Earlier migrations still give every known
  character empty fame, allegiance and memory and scope slice dialogue flags onto the
  character.
- **The reader is canon.** `docs/design/07-player.md` defines the modern adult the prose
  writes for, the seven legibility rules and the reader test. Every approved story now
  carries `## Reader` and `## Review`; `story:check` requires both, and the room's brief,
  skill and clarity rubric enforce the test.
- **The visible surface was reviewed in a browser** (2026-11-28): Status, People, Place
  (including the corrected harbor tag), a temple storylet scene, and a 390 px layout.
  The new places and scenes were reviewed again on 2026-11-29 at desktop and 390 px.
- **The interface speaks one dialect.** `src/ui/labels.ts` renders place and deed kinds;
  `src/ui/copy.test.ts` fails on a British spelling in visible copy or a note that explains
  the drawing instead of the world.

## What is playable

- Two destinations (Ugarit and Cyprus), one crossing, the **Sibtu's cloth** thread with
  paid and kept endings, and Ada's tin through the blade.
- **Five room-written stories** — Yada's empty shelf, Belet's short hymn, Ada's votive
  shelf, Amnit's weighing, and Shipti's net — in two new Ugarit places (the archive and
  the high city) with six scenes and nine journals. They add no new character, faction,
  route, good, action or promise.
- The loop: arrive, visit places, speak to people, buy and sell, learn a route, arrange
  passage, resolve crossing scenes, rest and work.
- Living time: five seasons, three observances, one reported sign, deterministic weather,
  and prices and road risk that move with the season.
- Save v10, autosave/manual save, text size, reduced motion, color-name preference.
- The Status screen shows each promise and each moving arc as a **band** (hostile…close),
  never a raw score. Promises can break; Shipti's brother promise names a due day.
- **Amnit's arc** runs from the first Ugarit meeting to a delayed spring beat on Cyprus and
  ends two ways: `settled` if the witness promise is still open, `bad-credit` if it is not.
- A hundred-year jump activates Kinyras II, who inherits the name, the trade, a seal and
  the family's story about the traveller — applied once, and believed rather than known.

## The machine

- **State** is partitioned (ADR-0005). v10 adds `narrative.obligations` for institutional
  debts; v9 added `characterStates[id].fame/position/allegiances/memory` (ADR-0007
  amendment). Derived values are still never stored.
- **Truth and knowledge stay apart** (ADR-0004). Character memory is coarse and may be
  wrong; `world.facts` remains the truth ledger.
- **Characters are authored data** (`characters/`), validated by `pnpm narrative:check`:
  home, culture, languages, ties, itinerary references, reaction triggers, remembered facts,
  recognition bases, family membership, tier budget.
- **Itineraries** (`narrative/itinerary.ts`) answer `whereIs`, `isAt` and `whoIsAt`;
  overlapping entries are rejected; a runtime location wins over the table; a character
  before `born` is nowhere.
- **Arcs** (`arcs/`) validate a reachable resolution and a failure. The director advances
  one beat per owner per day, queues rather than interrupts, resolves an absent beat through
  its effects, and returns visibility to `offscreen` once a presented scene ends
  (ADR-0024).
- **Families** (`families/`, `narrative/families.ts`): authored generations only.
  `advanceGenerations` runs at new game and on every time advance and applies each
  inheritance rule once.
- **Recognition** (`narrative/recognition.ts`, ADR-0025): every rule names a mundane basis;
  `claims-divine` requires an authored ambiguity note; local names live per region.
- **Factions are institutions** (`society/`, ADR-0026): authored goals, resources,
  hierarchy, members, territory, symbols, rituals, parent/currents, relationships and
  conflicts are validated. Institutional obligations live in their own ledger; a conflict
  is a report and never starts a war. The five player-facing faction dimensions are
  unchanged.
- **Storylets** (`narrative/storylets.ts`): events with `kind: "storylet"`, a pool
  (arrival/market/harbor/road/temple/evening) and tags. The director skips cooldowns,
  avoids the last two tones, and never repeats a storylet when a fresh one is eligible.
- **Auditor** (`narrative/audit.ts`): no teleport, no dead speaker, no impossible age, no
  unborn presence; soft reports for overuse, orphaned introductions and stranded arcs.
- **Gates** — 21: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  bench:check, factory:check, prose:lint, price:check, content:guard, invariant:check,
  docs:check, audio:check, skills:check.

## Open work

- **M7-T02** — the next task: political consequences, access gates, route permissions and
  the first use of institutional obligations for permission and checkpoints.
- **M7-T03–T10** — culture, languages, goods/economy, contracts, transport, hospitality,
  the slice port and balance remain unstarted.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
