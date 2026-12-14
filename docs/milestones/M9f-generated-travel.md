# M9f — Generated travel

**Outcome:** each leg draws one or two scenes from a deck of twelve to sixteen
authored archetypes, each with three to five variants.
**Depends on:** M9e. **Feeds:** M9h, M10.

**Complete.** Every task and acceptance check below is measured by `road:audit` and
the headless playthrough set.

## Tasks

### M9f-T01 — Deck

Name twelve to sixteen authored archetypes; each has three
to five variants for a leg.

- [x] Twelve to sixteen archetypes are named, each with three to five variants.
      Twelve archetypes carry thirty-six variants: weather, quiet, wreckage, sea-help,
      patrol, faction-boat, people, cargo, water, toll, ambush and enforcer, three
      variants each. Every variant names its ground, its scene and (for patrol or
      scripted trouble) its placement.

### M9f-T02 — Draw

One to two variants are drawn per leg, without repeating a
scene on the same crossing.

- [x] `planRoad` plans the crossing once; each leg draws one or two variants and a
      crossing never repeats an event. The draw windows use the same segment-weight
      boundaries as `planLegs`, so a slot belongs to the leg the traveller is on.

### M9f-T03 — Route decks

Two or three routes reuse the archetypes with authored
weights; no route invents a parallel event type.

- [x] All nine routes draw from a deck of three to five archetypes, listing every
      variant with its weight. No route carries a parallel event type or a fixed
      waypoint scene.

### M9f-T04 — Patrol

A patrol is offered only near a coast, an approach or a
river, and only with pressure, contraband or a warrant.

- [x] Patrol variants declare coast, approach or river ground and a condition on
      tin, copper or palace suspicion. The generator refuses a patrol on any other
      ground even if a deck names one.

### M9f-T05 — Scripted trouble

An ambush, an enforcer or a faction boat comes
from an open thread, not from a random patrol roll.

- [x] Ambush, enforcer and faction-boat variants are `scripted` and require an open
      contract or promise. Without the thread they are never eligible.

### M9f-T06 — No fixed stop

The required waypoint checkpoint is removed from
route content and from travel generation.

- [x] No route has a checkpoint gate, route requirement or waypoint event. The
      Cyprus toll is kept and is the only gate paid at the crossing.

### M9f-T07 — Old scripts

The fixed patrol, checkpoint and forced-stop scripts
are deleted or rewritten as archetype variants.

- [x] All twenty-three `evt.travel.*` / `dlg.travel.*` scripts are deleted. No
      loaded event, dialogue, manifest declaration or scenario references them. The
      guide wage arc moves to Ilu-habdu's rail in `dlg.ugarit.ilu-habdu`.

### M9f-T08 — Audit

`road:audit` checks the draw, the variants and the patrol
conditions.

- [x] `road:audit` measures archetype and variant breadth, route deck size, the
      one-to-two draw bounds, ground eligibility, patrol placement, thread-gated
      scripted trouble, the retired scripts, the toll, the known crossing and the
      unknown flow's deck equality. It is wired into `pnpm check`, `preflight:m9` and
      CI beside `map:accuracy`, `explore:audit` and `guardrail-audit`.

## Acceptance

- [x] Ten crossings on one route produce more than one deck order; every leg has a
      scene and no leg repeats a scene.
- [x] A patrol never appears where its authored condition is false.
- [x] A scripted ambush appears only when its thread is open.
- [x] `pnpm road:audit` passes and the old fixed-stop test is gone.

## Evidence (2026-12-07)

- `pnpm road:audit`: 12 archetypes, 36 variants, 9 routes, 0 problems. It drives 24
  seeded crossings per measured route, 24 pressured Cyprus–Byblos crossings and 80
  threaded Emar crossings, then round-trips the crossing through a version-24 save.
- Known crossings: five seeds on Ugarit–Cyprus and five on Ugarit–Emar each produced
  five distinct deck orders; every leg drew one or two scenes and no crossing
  repeated one.
- Unknown crossings: five fogged land points and five fogged sea points all resolved
  to the authored landfall and drew from the same route deck as the known crossing
  (`5/5` and `5/5`).
- Patrol: twenty Cyprus–Byblos crossings carrying copper drew eight patrols, every
  one on a coast or approach leg. No patrol was drawn without the contraband.
- Scripted: five Emar crossings with the witness promise open drew eight scripted
  ambush variants; with no thread open, none were eligible.
- All 219 headless scenarios pass, including the 45-step Act I chain and its three
  save checkpoints.
