# Status

**Updated:** 2026-11-28 · **Phase:** M6 in progress — T01, T02 and T04 done; T05 partly done
**Health:** `pnpm check` green (21 gates, including the new `narrative:check`) · 1,467 tests in 78 files · `content:lint` 0 problems · `narrative:check` 0 problems · `prose:lint` 0 errors / 0 warnings
**Active task:** M6-T06 (lineages and generations)

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c and M5 are closed.** Eras, phases, seasons, observances and astronomy are
  authored data; the day context is derived; facts are declared, asserted and cited; save
  v8 landed with the fact ledger and propagation.
- **M6 is underway.** Character definitions now carry position, allegiance, fame,
  worldview, an itinerary, arcs and reaction rules. The runtime keeps a coarse memory.
  Itineraries decide presence; obligations break on their due day; arcs validate their
  endings and advance through a director. **Not yet done: T03's band surface and betrayal
  path, T05's reaction rules and knowledge delivery, and T06–T10.**
- **Save format is v9.** The v8 → v9 migration gives every known character an empty fame,
  allegiance and memory slate and scopes slice dialogue flags onto the character.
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

## The machine

- **State** is partitioned (ADR-0005). v9 adds `characterStates[id].fame/position/
  allegiances/memory` (ADR-0007 amendment). Derived values are still never stored.
- **Truth and knowledge stay apart** (ADR-0004). Character memory is coarse and may be
  wrong; `world.facts` remains the truth ledger.
- **Characters are authored data** (`characters/`), validated by `pnpm narrative:check`:
  home, culture, languages, ties, itinerary references, reaction triggers, tier budget.
- **Itineraries** (`narrative/itinerary.ts`) answer `whereIs`, `isAt` and `whoIsAt`;
  overlapping entries are rejected; a runtime location still wins over the table.
- **Arcs** (`arcs/`) are validated for reachable resolution *and* failure, resolved `next`
  targets, and no beat continuing after an ending (ADR-0024). The director advances one
  beat per owner per day, queues a present beat instead of interrupting, resolves an absent
  one through its effects, and marks a dead-end arc `stranded`.
- **Obligations** break the day after their due day (`narrative/promises.ts`), never on a
  mood; no dimension drifts on its own.
- **Gates** — 21: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  bench:check, factory:check, prose:lint, price:check, content:guard, invariant:check,
  docs:check, audio:check, skills:check.

## Open work

- **M6-T03** — surface `REGARD_BANDS` on People and place cards; the betrayal path.
- **M6-T05** — evaluate `ReactionRule` on events, news, arrival and departure; route
  off-screen knowledge.
- **M6-T06–T10** — lineages, recognition, storylets, character memory, the recurrence
  auditor and the slice arc port. The recorded `evt.ugarit.yada-archive` lint warning waits
  for T08.
- **M7** — factions, culture and economy depth, including the mobile groups and
  transport-derived capacity that left M5.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
