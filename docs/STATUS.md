# Status

**Updated:** 2026-11-28 · **Phase:** M6 complete — characters, arcs, lineages and the slice port
**Health:** `pnpm check` green (21 gates) · 1,542 tests in 88 files · `content:lint` 0 errors / 0 warnings · `narrative:check` 0 problems · `prose:lint` 0/0 · `pnpm build` succeeds
**Closed milestones:** M0, M1, M2, M3, M4b, M4c, M5, M6
**Active task:** none — M6 closed; M7 is next

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c, M5 and M6 are closed.** Eras, phases, seasons, observances and astronomy are
  authored data; facts are declared, asserted and cited; characters have definitions,
  itineraries, obligations, reactions, memory and authored arcs; families carry generations
  and inheritance across a hundred-year jump.
- **Save format is v9.** The v8 → v9 migration gives every known character empty fame,
  allegiance and memory, and scopes slice dialogue flags onto the character. Lineage,
  recognition and storylet state reuse existing tables and flags, so no further migration
  was needed.
- **The visible surface was reviewed in a browser** (2026-11-28): Status, People, Place
  (including the corrected harbor tag), a temple storylet scene, and a 390 px layout.
- **The interface speaks one dialect.** `src/ui/labels.ts` renders place and deed kinds;
  `src/ui/copy.test.ts` fails on a British spelling in visible copy or a note that explains
  the drawing instead of the world.

## What is playable

- Two destinations (Ugarit and Cyprus), one crossing, the **Sibtu's cloth** thread with
  paid and kept endings, and Ada's tin through the blade.
- The loop: arrive, visit places, speak to people, buy and sell, learn a route, arrange
  passage, resolve crossing scenes, rest and work.
- Living time: five seasons, three observances, one reported sign, deterministic weather,
  and prices and road risk that move with the season.
- Save v9, autosave/manual save, text size, reduced motion, color-name preference.
- The Status screen shows each promise and each moving arc as a **band** (hostile…close),
  never a raw score. Promises can break; Shipti's brother promise names a due day.
- **Amnit's arc** runs from the first Ugarit meeting to a delayed spring beat on Cyprus and
  ends two ways: `settled` if the witness promise is still open, `bad-credit` if it is not.
- A hundred-year jump activates Kinyras II, who inherits the name, the trade, a seal and
  the family's story about the traveller — applied once, and believed rather than known.

## The machine

- **State** is partitioned (ADR-0005). v9 adds `characterStates[id].fame/position/
  allegiances/memory` (ADR-0007 amendment). Derived values are still never stored.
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

- **M4 evaluation is open** — three priority sessions, one unread-design-docs session, price
  and duration tuning, and a cut decision remain unticked in `M4-slice-evaluation.md`.
  They need a human playtester; no agent can close them.
- **M7** — factions, culture and economy depth, including the mobile groups and
  transport-derived capacity that left M5.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
