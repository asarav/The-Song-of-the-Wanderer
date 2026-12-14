# ADR-0063 — The collapse applies an authored reset

Status: accepted (Act I rev 6, decision 10).

## Context

ADR-0056 made the collapse a reset, but the engine only tracked promises and
contracts: roads never closed or opened, nothing was lost, factions never re-formed,
relationships never scattered, and a content gap could leave a thread with no declared
fate. The reset was a flag, not a world change.

## Decision

The collapse is one authored content entity (`src/content/packs/slice/collapses/`),
validated by `CollapseEntitySchema` with fiction-only provenance. It names the region,
the old roads that close and the new roads that open, what is lost (silver, goods), the
characters whose relationships scatter, the factions that re-form (standing returns to
`unknown`), and the fate of **every** authored pre-collapse thread — kept, lost or
changed.

`collapseCame(ctx, region, entry)` keeps the existing promise/contract handling, then
applies the authored entry to the state: it records `closed`, `opened`, `scattered`,
`reformed`, `lostSilver` and `lostGoods` on the collapse record, drops the silver and
goods, zeroes a scattered relationship, resets a reformed faction's standing, and
applies each thread's fate (kept leaves it open, lost fails it, changed sets
`collapse.changed:<thread>`). Body/Wits/Presence, health and honor are carried
untouched. The moment happens once: a second trigger is skipped and reported.

## Guardrails

- `pnpm collapse:audit` is a gate in `pnpm check`. It asserts provenance, all
  references (region, roads, characters, factions, goods), that every authored contract
  has a declared fate, that stats carry, that silver/goods/relationships are lost as
  authored, that at least one thread is kept, one lost and one changed, that closed and
  opened roads differ, that the event is emitted once, that the same seed replays
  identically, and that the pinned `collapse-tables` block in
  `docs/design/collapse.md` matches the authored entries.
- The gate is non-vacuous: perturbing one authored collapse value or threshold fails it.

## Consequences

Save v23 carries the collapse observables; `migrateV22ToV23` adds them empty to an
older save's collapse record and never loses anything twice. New collapse content is
authored JSON; no engine branch is needed per event.
