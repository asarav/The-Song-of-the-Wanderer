# M9c — Stakes and consequence

**Status: closed 2026-12-07 — folded into Plan v12.** Honor, conflict, wild places,
the power budget and the collapse reset are present and gated inside `pnpm check`. The
separate act-spine/curtain task did not survive as its own entity; the collapse and power
data are authored but no Act I scene emits them, and that is recorded as an open design
item in the 2026-12-07 verdict's §9. The old Status-screen wording in T01/T11 is
historical: the map cockpit and its dedicated ledgers replaced that page. M9d–M9h are
complete and M10 is next.

**Wave 2c (historical) · follows M9b · Depends on:** the M9b road and threads, the
contract/promise/arc ledger and the scene grammar
**Decisions:** [ADR-0053](../DECISIONS/ADR-0053-an-act-ends-and-the-next-begins.md),
[ADR-0054](../DECISIONS/ADR-0054-points-of-no-return.md),
[ADR-0055](../DECISIONS/ADR-0055-honor-is-one-axis.md),
[ADR-0056](../DECISIONS/ADR-0056-the-collapse-is-a-reset.md),
[ADR-0057](../DECISIONS/ADR-0057-conflict-is-an-authored-scene.md),
[ADR-0058](../DECISIONS/ADR-0058-wild-places.md),
[ADR-0059](../DECISIONS/ADR-0059-one-epilogue-power.md),
[ADR-0060](../DECISIONS/ADR-0060-ai-authors-static-content.md)

**Goal:** the journey has teeth. A thread can fail, a crime can be seen, a road can
be closed for good, a place can be lost, and the world can reset around the traveller.
The rules stay legible; the stakes come from deadlines, witness, loss and a visible
price.

## What this milestone adds

1. **Honor.** One axis, 0–100, shown as a band, moved by deeds and by being caught;
   faction standing unchanged; escapable gates.
2. **Points of no return.** An authored point on a thread, after which an open thread
   fails; it is not only a price.
3. **The collapse reset.** Routes close, crew scatter, factions re-form, relationships
   and quest lines must be rebuilt; stats carry; every pre-collapse thread declares
   its fate.
4. **Authored conflict.** A choose-your-own-adventure encounter with derived stats,
   condition, distance, morale and seeded chances.
5. **Wild places.** Forest, canyon, mountain, cave, tomb and ruin: hunt, mine, harvest
   or forage; the yield feeds or sells; a cave may give a thread.
6. **One epilogue power.** One authored use, once, at a visible cost.
7. **AI authoring.** Static drafts with provenance, a reviewer and the same gates.
8. **The act spine.** Each act ends and its ending sets the next act's opening.

## Tasks and acceptance

| Task                                   | Acceptance                                                                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| M9c-T01 Honor state, band and view     | Save v19 adds `player.honor`; band derivation unit-tested; the Status screen shows the band, not a number                                            |
| M9c-T02 Honor moves on deeds and crime | Scenario: helping raises the band; a caught theft lowers honor and faction standing                                                                  |
| M9c-T03 Honor gates are escapable      | `pnpm story:check` fails a gate with no authored way around; every gate lists one                                                                    |
| M9c-T04 Points of no return            | A missed authored point fails the thread; a settled one does not; failure names its way back                                                         |
| M9c-T05 The collapse reset             | Every open thread declares kept/lost/changed; a pre-collapse save round-trips into Act III                                                           |
| M9c-T06 Authored conflict              | Bribe/talk/flee/fight offered; a fight hides bribe and talk; a failed flee forces the fight; distance refuses a ranged move; seeded replay identical |
| M9c-T07 Wild places                    | `pnpm wild:check` green: produce, days, exit and route; harvest feeds or sells; a tomb yields a thread                                               |
| M9c-T08 One epilogue power             | `pnpm power:budget` catches a use before the epilogue and a second use; the use has a visible cost                                                   |
| M9c-T09 AI authoring provenance        | `pnpm content:coverage` reports 100% provenance and a named reviewer; no runtime generation                                                          |
| M9c-T10 Acts in data                   | Each act carries an ending and flags; Act I→Act II scenario plays; time skip recorded                                                                |
| M9c-T11 The UI answers one question    | No place, road or market reachable from two surfaces; `pnpm ui:check` max 8 screens at 1280/768                                                      |

## Non-goals

- No combat screen, grid, initiative, attack rolls or combat HP pool.
- No second currency, per-faction honor, second inventory or reputation score.
- No per-step survival meters.
- No runtime or radiant generation.
- No power before the epilogue and no power as combat.
