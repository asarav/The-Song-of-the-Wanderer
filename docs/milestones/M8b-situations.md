# M8b — Situations and confrontations

**Wave 1.5 · Planned · follows M8 and precedes M9 · Depends on:** M7-T13 and M8
**Architecture:** `docs/design/ways-through.md`, ADR-0040, ADR-0041, `docs/TOOLING.md`

**Goal:** make authored situations and their confrontations inspectable and checkable
before regional content depends on them. A situation is a decision point inside an arc,
contract or mission, not a regional system and not a per-scene menu.

This milestone builds the authoring pattern and coverage first. A new content type is not
assumed: dialogue nodes, gates, conditions and effects may be enough. Add an engine type
only if the slice prototype proves the existing atoms cannot express the shape.

## Non-goals

- Regional content, new regions or a situations-per-region quota.
- Systemic stealth, hacking, physics, AI, tactical combat or a stat block.
- A combat screen with HP, initiative, a grid or unit management.
- Passive income, a power score or a commitment dashboard.

## Tasks

### M8b-T01 — The situation pattern

- [ ] Define, in `docs/design/ways-through.md`, the authored shape: arc/contract/mission,
      two or three plausible routes, subsets and combinations, one non-violent route.
- [ ] Require an exit and either a return path or an authored closed outcome; require a
      stated deadline for a time-critical situation (ADR-0041).
- [ ] Require a blocked route to say why and point to at least one preparation path.
- [ ] Prefer existing dialogue, gate, condition and effect atoms; record why any new atom
      is necessary.
- [ ] Test one situation authored entirely with existing content.

### M8b-T02 — Confrontation beats

- [ ] Three to five beats, each with a subset of two to four options; no all-six beat.
- [ ] Deterministic checks over existing means: reserve, capacity, gear, fear/reputation,
      retinue size, language, knack, silver, a pass, a relationship.
- [ ] A scene-local advantage only; it is never saved as a route meter or a second HP bar.
- [ ] Consequences through existing ledgers: affliction, cargo, retainer, obligation, fine,
      feud, closed gate, relationship.
- [ ] Withdrawal is available unless the scene authors a trap; defeat returns and costs,
      it does not end the run.
- [ ] No grid, initiative, HP bar or tactical command layer.

### M8b-T03 — Consequences and state

- [ ] Document which existing ledgers record a situation outcome; add no route meter.
- [ ] A deferred situation leaves its arc beat open; the director does not silently close
      it. A time-critical closure is authored and reported.
- [ ] Any new state needs an ADR and the pre-release save decision (ADR-0032).

### M8b-T04 — Coverage

- [ ] Major arcs without a multi-route situation.
- [ ] Situations with a single route, no non-violent route, or all six families.
- [ ] Force without a consequence; Providence used as a generic option.
- [ ] Situations with no exit, no preparation path and no authored closure.
- [ ] Hidden requirements and unannounced deadlines.
- [ ] JSON and human output; CI exit code configurable by severity.

### M8b-T05 — Slice prototype and docs

- [ ] Author one confrontation in an existing slice arc using the pattern and beats.
- [ ] Include one deferrable situation and one time-critical situation, so both halves of
      ADR-0041 are tested.
- [ ] Add regression tests for the routes, the refusal text, the return path and the
      authored closure.
- [ ] Update `ways-through.md`, `STATUS.md`, `WORKLOG.md` and the relevant ADR with what
      the prototype taught.

## Demo script

Open the situation in the studio. Show its arc, its two or three routes, the means each
reads, the preparation path for a blocked route, and the consequence each outcome writes.
Run a persona that walks away and returns, and one that takes the time-critical route.

## Exit criteria (Gate B extension)

- Situations are inspectable as authored data, not inferred from prose.
- Coverage flags a single-route arc situation, an all-six dump, a missing non-violent route,
  a dead end and an unannounced deadline.
- One confrontation runs as beats with existing means and consequences, with no combat
  screen or stat block.
- A deferred situation can be left and returned to; a time-critical one states its cost.
