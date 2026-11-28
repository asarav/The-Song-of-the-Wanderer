# Status

**Updated:** 2026-11-28 · **Phase:** M6 in progress — T01–T05 done; T06–T10 open
**Health:** `pnpm check` green (21 gates) · 1,481 tests in 79 files · `content:lint` 0 errors / 1 recorded warning · `narrative:check` 0 problems · `prose:lint` 0/0 · `pnpm build` succeeds
**Active task:** M6-T06 (lineages and generations)

This file is the shared memory between sessions. Rewrite it at the end of a work
session; do not append. History belongs in `WORKLOG.md`.

## Where the project is

- **M4b, M4c and M5 are closed.** Eras, phases, seasons, observances and astronomy are
  authored data; the day context is derived; facts are declared, asserted and cited; save
  v8 landed with the fact ledger and propagation.
- **M6 is halfway.** Characters, itineraries, obligations, arcs, reactions and the director
  are in. Lineages, recognition, storylets, the recurrence auditor and the slice arc port
  are not.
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
- The Status screen shows each promise and each moving arc as a **band** (hostile…close),
  never a raw score; the People screen and both faction lists read the same way. Shipti's
  brother promise now names a due day; missing it makes her refuse you and trust falls
  three points.

## The machine

- **State** is partitioned (ADR-0005). v9 adds `characterStates[id].fame/position/
  allegiances/memory` (ADR-0007 amendment). Derived values are still never stored.
- **Truth and knowledge stay apart** (ADR-0004). Character memory is coarse and may be
  wrong; `world.facts` remains the truth ledger.
- **Characters are authored data** (`characters/`), validated by `pnpm narrative:check`:
  home, culture, languages, ties, itinerary references, reaction triggers, remembered facts,
  tier budget.
- **Itineraries** (`narrative/itinerary.ts`) answer `whereIs`, `isAt` and `whoIsAt`;
  overlapping entries are rejected; a runtime location still wins over the table.
- **Arcs** (`arcs/`) validate both a reachable resolution and a failure. The director
  advances one beat per owner per day, queues rather than interrupts, resolves an absent
  beat through its effects, writes the beat's `memory` into the owner, asks the owner's
  `reactionRules`, and marks a dead-end arc `stranded` (ADR-0024 and its amendment).
- **Reactions** (`narrative/reactions.ts`) fire on a beat's moment, an applied event, or a
  broken promise; the response comes from a closed vocabulary, and a rule naming no known
  trigger is a validation error rather than a silent no-op.
- **Obligations** break the day after their due day (`narrative/promises.ts`). A broken
  promise fires the creditor's authored `promise-broken` answer; with no answer authored,
  the band does not move.
- **Gates** — 21: typecheck, lint, test, content:lint, timeline:validate, narrative:check,
  model:check, ambient:check, canon:check, story:check, card:check, clarity:audit,
  bench:check, factory:check, prose:lint, price:check, content:guard, invariant:check,
  docs:check, audio:check, skills:check.

## Open work

- **M6-T06–T10** — lineages, recognition and local names, storylet pools
  (arrival/market/harbor/road/temple/evening), character memory written by dialogue and
  rumor, the recurrence auditor and the Amnit slice arc. The recorded
  `evt.ugarit.yada-archive` warning has no pool, follow-up or schedule to name it; that is
  storylet work, so it closes with T08.
- **T05 test breadth** — belief-, allegiance- and fame-varied reaction cases await the
  authored content T07/T10 brings; the milestone file says so.
- **T06** — `FamilyDef`, generations and inheritance.
- **M7** — factions, culture and economy depth, including the mobile groups and
  transport-derived capacity that left M5.
- **Art debt** — 78 legacy borrowings in 10 city dialogue files; unchanged.
- **Content debt** — 11 legacy scene contracts remain recorded in `coverage.json`.
