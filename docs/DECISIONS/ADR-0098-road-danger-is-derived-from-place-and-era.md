# ADR-0098 — Road danger is derived from place and era

**Status:** accepted · 2026-12-13
**Context:** [design/road-danger](../design/road-danger.md), `src/engine/world/danger.ts`,
`src/engine/narrative/journey.ts`, `src/engine/content/schema.ts`

## Decision

How many hostile encounters a crossing carries, and which sort, is **derived** from the road,
the region, the ground, the pressures on the port of departure and the era. It is not authored
per route and it is not stored.

- A region declares `danger: { law, wild }`, 0–1 each, with its own provenance.
- A route keeps its authored `risk`; the deck keeps its authored weights.
- Each deck entry may name a `kind` (`violence`, `authority`, `wildlife`, `hardship`, `people`,
  `quiet`); where it does not, the event's archetype decides.
- `roadDanger(state, route, index)` returns a band, the three readings and the factors that
  moved them. `dangerWeight(kind, danger)` prices violence by hostility, wildlife by wild, and
  authority by law; every other kind keeps its authored weight.
- A `lawless` road carries one more beat per leg than its length alone would give.

## Why

The request was that hostile encounters depend on how dangerous a road is, that the types
differ (law enforcement in some places, wildlife in others), and that the era changes it — the
collapse being worse. Authoring that per route would mean thirteen hand-tuned tables that drift
apart and cannot answer "what changed after the collapse?".

Deriving it gives one place to read the claim, one place to test it, and one place to change it
when the next act is authored. It also keeps the engine's rule that nothing derived is stored:
the danger is a function of the save, not a field in it.

## Consequences

- The same road reads differently in the palace century and after the collapse, and the
  difference is measured: the inland road's expected violence share rises and its authority
  share falls, and a twelve-day crossing carries more beats.
- A new route needs no danger authoring: it inherits its region and its own `risk`. A new
  region must declare `danger`, which `src/content/road-danger.test.ts` enforces.
- The numbers are authored for play and marked **plausible**, not documented: the garrisons,
  tolls and patrols are in the archives, the animal ranges are read from iconography and later
  hunt records.
- Wildlife is priced by country, not by law, so a well-policed forest still has boar in it.
  That is deliberate: a patrol does not remove an animal.
