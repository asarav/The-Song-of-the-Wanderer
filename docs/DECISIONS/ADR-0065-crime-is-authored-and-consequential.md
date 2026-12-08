# ADR-0065 — Crime is authored, and being caught is consequential

**Status:** accepted · 2026-12-06
**Related:** [Honor](ADR-0055-honor-is-one-axis.md) · [Conflict](ADR-0057-conflict-is-an-authored-scene.md) · [Crime](../design/crime.md) · [Honor](../design/honor.md)

## Context

Honor already moved on authored deeds, and a caught deed lowered faction standing
and left a witness (ADR-0062). But there was no authored _act_ to perform: a scene
could not offer stealing, robbing or murdering, so the honor movement, the witness
and the guard response existed only in the abstract, and nothing proved that a
witnessed act diverges from an unwitnessed one.

## Decision

- **Content as data.** `src/content/packs/slice/crimes/` holds one entity per act:
  kind (`steal`, `rob`, `murder`), the faction whose standing falls and whose
  guards answer, where it is offered (destinations and/or wild kinds), an authored
  requirement (`when`), an authored witness condition (`witnessed`), what it yields
  (`payoff`), and the authored guard response (`response.encounter`, an existing
  `conflicts/` entity, plus an optional `response.rival`). Every entity carries
  provenance; nothing is generated at runtime.
- **The act is the act.** `commitCrime` moves the one honor axis by the deed table
  (`stole`, `robbed`, `murdered`) whether or not anyone sees it.
- **A witness is an authored condition**, evaluated by the existing condition
  engine — never a die. When it holds, the faction's standing falls one band (the
  same reputation record, no second scoreboard), the existing
  `narrative.witness` record is written, the authored guard conflict is opened with
  `openConflict` (the player has to face it), a rival's standing rises one band
  toward `honoured`, and `crime.rival-favour:<rival>` is set. An unwitnessed act
  leaves no standing consequence, no witness and no conflict.
- **No bypass of the ladder.** Crime never adds a new meter and never pays health:
  it spends honor and standing, exactly the ladder's own steps. On Perilous, 0
  health ends the run through the derived `runOver`; the reducer refuses further
  commands. A crime that opens a fatal fight therefore ends the run like any fight.
- **No gate becomes a wall.** Crime changes honor and standing, never the gate
  list; after the worst authored act every honor gate still has an authored escape
  open (restitution, debt, blame, leave-town).

## Guardrails

`pnpm crime:audit` is a counted gate in `pnpm check`. It asserts provenance,
known factions/destinations/wilds/goods, parseable `when` and `witnessed`, the
guard response as an existing conflict, a rival that is not the faction, the
witnessed/unwitnessed divergence in honor, standing, witness, conflict and rival,
that an unwitnessed act leaves no standing consequence, same-seed replay, that
every honor gate keeps an open escape after a murder, and that a fatal fight on
Perilous ends the run and stops the reducer. It pins the `crime-tables` block in
`docs/design/crime.md`; a drift fails it.

## Consequences

- New crimes are authored JSON; no engine branch is needed per act.
- The guard response is a normal authored conflict scene, so it is subject to
  `combat:audit` like any other; no special combat path exists for crime.
