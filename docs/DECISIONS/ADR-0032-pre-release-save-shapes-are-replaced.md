# ADR-0032 — A pre-release save shape is replaced, not migrated

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T03c (review follow-up)

> **Historical note.** This ADR records a decision made when the save format was v12. The
> current save version is **v15**. The statement below that the format stayed where it was
> describes that moment, not the current build; later milestones added the v12 → v13,
> v13 → v14 and v14 → v15 migrations.

## Context

The bargain ladder moved from four authored `bargain.beat.*` flags to `bargained` deeds
(ADR-0030). A first pass added a v12 → v13 migration so a development save kept its tier,
plus a fixture and a compatibility table naming the old flags. That was correct if players
held v12 saves. None do: the game has not been published, and the only save files in the
repository are fixtures this project writes for its own tests.

Keeping the shim has a real cost. It leaves the old flag names in the engine, so the closed
list the change removed survives in a second place, and it asks every future reader to
distinguish "a flag the game records" from "a flag only a migration remembers".

## Decision

1. **While unreleased, a state shape that only ever existed in a milestone branch is
   replaced.** The format stays where it is, any save file the repository keeps is rewritten
   to the current shape, and no runtime compatibility code survives for it.
2. **This instance followed the rule at the time.** The save format then stayed where it
   was. The short-lived v12 → v13 migration, its fixture and the legacy flag table were removed, and
   no source path names `bargain.beat`. The repo-wide guard in `content-coherence.test.ts`
   fails if the name reappears in engine, UI or tooling. A development save that still
   carried the flags loaded at v12; it simply had no bargained deeds, because the deeds are
   now the record.
3. **Once the game is published, the rule stops.** From the first public build onward every
   format change gets a migration and a fixture, as ADR-0003 and the existing chain already
   require. The migrations that predate publication stay as regression tests, not as
   obligations to any player.

## Alternatives considered

- **Keep the v13 shim.** Rejected: it preserves the closed flag list in the engine for save
  data no player has.
- **Delete the whole migration chain now.** Rejected: the chain still proves the current
  shape and keeps the old fixtures honest; removing it is unrelated to this decision.

## Consequences

- One save format until publication, no compatibility table, and no flag name in any runtime
  path.
- `SCALING.md` §6 states the policy next to the format rules.
- A future agent that changes a save shape before publication rewrites the fixtures and the
  format, and writes a migration only after the first release.
