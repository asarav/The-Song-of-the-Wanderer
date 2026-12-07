# ADR-0055 — Honor is one axis, shown as a band

**Status:** accepted · 2026-12-05
**Related:** [Honor](../design/honor.md) · [Faction standing](../DATA_MODEL.md) §6 · [Points of no return](ADR-0054-points-of-no-return.md)

## Context

The world already records how each faction regards the traveller (`reputation` bands).
It had no record of how the traveller regards themself. The owner asked for an
honor/karma axis, kept simple and streamlined, that changes what people offer and
which quest lines are open, and where being caught matters.

## Decision

1. **One number**, `player.honor`, 0–100, starting at 50. It is shown as a band of
   words ("a man people trust", "a name a gate remembers"), never as a bar of points.
2. **Deeds change it.** Helping on the road raises it; stealing, robbing or murdering
   lowers it. There is no second scoreboard and no per-faction honor.
3. **Faction standing stays as it is.** Being caught lowers the faction's standing and
   the honor band, and the record names a witness or an authority.
4. **Honor changes how people meet you and which quests are open**, through authored
   conditions (`honorAtLeast`, `honorBand`). It is never a universal gate: every honor
   gate carries an authored way around (restitution, a worked-off debt, a companion who
   takes the blame, leaving town).
5. **Crime uses the same grammar** in towns, cities and wild places: steal, rob or
   murder, with a witness, a guard and a faction response.

## Consequences

- Save v19 adds `player.honor`; v18 migrates to the neutral starting band.
- The DSL gains one effect atom (`honor`) and one condition atom (`honorAtLeast`).
- `pnpm content:lint` requires every honor condition to be satisfiable: an authored
  way around is listed in the condition's source.
- `pnpm story:check` scenario: helping raises the band, a caught theft lowers it and
  the faction's standing, and every honor gate has an escape.

## Alternatives rejected

- A per-faction honor matrix: the owner asked for one axis and no second scoreboard.
- A visible number: it would invite optimization of a moral record.
- No escape from honor gates: it would gate the main story behind a stat.
