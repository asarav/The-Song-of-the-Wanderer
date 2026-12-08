# Save-hop evidence

**Status:** current · 2026-12-08
**Owns:** M9i-T05 · **Gate:** `pnpm test` (`src/engine/save/contract.test.ts`)

Every version below is either carried to the current format (v25) by an authored fixture, or
carries a recorded reason no authored fixture exists for it. The table is not prose: three tests
assert it, so a fixture added for a "gap" version fails the stale-reason check, a version with
neither fixture nor reason fails the coverage check, and a reason that does not name its own hop
fails as well.

## Hops with an authored fixture

| Version | Fixture                                    | Chain result                              |
| ------- | ------------------------------------------ | ----------------------------------------- |
| 0       | `__fixtures__/v0-pre-release.json`         | loads, migrates, `meta.saveVersion` is 25 |
| 1       | `__fixtures__/round-trip-v1.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 3       | `__fixtures__/round-trip-v3.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 4       | `__fixtures__/round-trip-v4.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 5       | `__fixtures__/round-trip-v5.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 6       | `__fixtures__/round-trip-v6.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 7       | `__fixtures__/round-trip-v7.json`          | loads, migrates, `meta.saveVersion` is 25 |
| 25      | `__fixtures__/round-trip-v7-migrated.json` | loads as the current format, no migration |

`round-trip-v7-migrated.json` is the v7 fixture written back out after its chain; it proves a
migrated save re-loads at the current version without a second migration.

`v0-migrated-state.json` is a bare state blob rather than an envelope — it has `meta.saveVersion`
25 but no top-level `saveVersion` — so it is not a hop. It is excluded by name in
`BARE_STATE_FIXTURES` and a test asserts that it is present and still envelope-less, so a change
to how fixtures are enumerated fails loudly instead of silently folding it in.

## Hops with no authored fixture

Versions **2** and **8–24** have no fixture. Each carries the same cause, written per hop so the
reason names the version it excuses (`v8 → v9: no authored fixture, because no save from v8 exists
to author one from…`): the fixture set was captured at v0–v7 while the format was pre-release, so
those versions never carried a player save.

This is deliberately **one shared cause, not per-version history**. Nothing in this repository
records when each version shipped, so a version-specific story would be asserted rather than
known. Recording the shared cause and making each entry name its own hop is the honest version: it
cannot drift onto the wrong version, and it does not claim evidence the tree cannot show. The hops
are still exercised two ways: `it.each(Object.values(MIGRATIONS))` runs every hop directly and
asserts its output version, and every full-chain run above passes through them on the way to v25.

## Reproduce

```
pnpm test -- src/engine/save/contract.test.ts
```

The run reports the fixture count, the chain result per fixture and the coverage table. At the time
of writing: **33 tests in that file pass**, of which three are the hop-evidence tests above.
