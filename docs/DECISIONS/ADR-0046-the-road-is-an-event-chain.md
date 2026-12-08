# ADR-0046 — The road is an event chain, not a tactical game

**Status:** Accepted · **Date:** 2026-12-04 · **Milestone:** M9b-T01

## Context

The first playable slice treats a journey as a transaction: choose a route, pay a fare,
watch the crossing resolve, arrive. That is legible, but it makes the road a gap between
two towns. The design direction has changed. The journey should carry as much story as the
destination: a caravan leaving Ugarit should meet marauders, a patrol, a stranded driver,
bad water or a rumour of war before it reaches Emar.

The reference games (Caravaneer, Space Trader, Frontier, and the encounter grammar of
character-led RPGs) share a shape: a small number of visible resources, a route with
risk, and encounters resolved by the build and relationships the player has. They do not
share a requirement for turn-based tactical combat. The project's existing combat stance
already forbids a combat screen, HP and a stat block. The missing piece is not combat. It
is **authored encounters with meaningful resolution routes**.

The current model already has most of the machinery:

- route `segments`, `waypoints`, `encounters` and `encountersPerJourney`;
- storylets with conditions, scopes and cooldowns;
- situations with three routes and an exit (ADR-0040, ADR-0041, ADR-0044);
- reserve, language tiers, knacks, relationships, standing, gear and silver;
- provisions and the grain/water costs of a passage (the grain-provision line is
  historical; ADR-0080 now makes grain last-resort cargo);
- contracts, promises, obligations, arcs, journal entries and knowledge.

What is missing is a settled grammar that joins them into a journey, and a clear player-
facing account of what is still open. Without that, more route events become a random
encounter treadmill and more contracts become another list to lose track of.

## Decision

1. **A journey is a sequence of authored legs.** A route may declare two to four legs;
   each leg has a place, a duration, a condition set and an encounter deck. A leg can
   force an authored waypoint scene or draw from its deck. The player chooses the road and
   the pace; the road supplies the events.
2. **Encounters resolve through existing means, not a combat system.** Every event offers
   two or three plausible routes drawn from the project's existing families: silver,
   speech, knowledge, craft, force or providence. `Force` means standing your ground,
   threatening, running or taking a beating; it is an authored cost (health, cargo, gear,
   a retinue, a feud, an affliction), never a turn-based fight. There is no attack roll,
   initiative, tactical grid or character control. Health is a consequence track, not a
   combat HP pool.
3. **Every resolution has a visible cost and an authored outcome.** Fight, flee, talk,
   bribe and trick all state what they ask and what happened. Failure is a change of
   situation, not a game-over screen: injury, delay, lost cargo, a debt, a closed road or a
   return to the last place.
4. **Survival is visible, but resolved at leg boundaries.** The journey shows one
   **Health** bar and two supply counts: **Food** and **Water**, each measured in days.
   Supplies are spent when a leg begins, not ticked hour by hour. At zero, starvation or
   thirst becomes an authored condition with a stated health cost and a visible penalty on
   the next leg. Hunting, gathering, fishing, buying from a caravan or accepting a
   stranger's fire are scenes with a time cost, a risk and a result. There is no
   per-step hunger drain, temperature sim or separate inventory for every waterskin.
5. **Threads are a derived view, not a new quest object.** A Thread ledger reads contracts,
   arc beats, promises, obligations, situations and journal traces. Each thread shows one
   line of “what next”, who gave it, where to return, and what changed. The view is derived
   from existing state (ADR-0005); no parallel quest record, objective list, marker or
   reward track is saved.
6. **Conversations are topic hubs.** A recurring character opens with a short state-aware
   greeting, then offers a small set of topics and a plain exit. Every topic returns to the
   hub; a repeat greeting is gated on having met the person. This is the Caravaneer/
   Fallout conversation shape, expressed with the existing dialogue graph and conditions.
7. **Stakes scale through road skills and knacks, visibly.** A small set of authored road
   skills (for example Foraging, Watch, Parley and Wayfinding) and existing knacks change
   the cost or severity of a route: a forager reads a water sign, a watch keeps a night
   theft from becoming a loss, a speaker turns a patrol's demand into a question. The
   player sees the risk band and what their skill changes; there is no hidden scaling and
   no combat stat block. Training is an authored scene, not a grind.
8. **Repeatable encounters are authored archetypes with location variants.** Marauders, a
   patrol, abandoned cargo, a person who needs help and a damaged caravan can recur. Each
   archetype has two or three authored variants selected by place, phase, road and story
   state; the words, art and costs change with the location. They are not generated live,
   and repetition is controlled by cooldowns, flags and the leg's deck.
9. **City encounters use the same grammar.** A day or night event can open in a
   destination when a story beat, phase or place condition selects it. It has the same
   routes, costs and witness; only the staging place and art change.
10. **The world changes the road.** Phase, faction standing, rumours, war, drought, famine
    and displacement alter which legs, events and prices are available. The change is
    authored through existing phases, conditions and storylet scopes, not a new simulation.
11. **Reuse before replacement.** Route segments, waypoints, storylets, situations, the DSL,
    contracts, obligations, provisions, the journal and phases are the implementation. M9b
    changes their composition and presentation first; it does not add a second travel,
    quest or survival system.

## Consequences

- `route.encountersPerJourney` and the current one-scene crossing become a leg plan. The
  schema needs a leg-level event reference or an equivalent authored waypoint; the
  implementation must choose one and gate it.
- The road screen stops being a booking list and becomes a leg plan: where you are, what
  the next leg asks, what you carry, and what is waiting. The market and arrival screens
  remain, but the road is no longer only a fare.
- A new `Thread` view is required in the UI and the studio. It reads existing records and
  must not add a save field.
- Conversation content needs topic hubs and a return path; the repeat-node gate and the
  Kinyras first-visit bug are part of the same work.
- The old consolidated Gate C session is paused. The road grammar, thread view and a
  vertical slice must exist before a human is asked to judge the act.
- More events are not automatically better. Each leg needs a small authored deck with at
  least one non-violent route; repeated random events without state are a failure.

## Alternatives considered

- **Turn-based combat like Caravaneer.** Rejected: it contradicts the project's no-combat
  stance, adds a second progression system, and would make the journey a tactics game
  rather than an authored travelogue.
- **Keep the crossing as a cutscene and put all encounters in towns.** Rejected: the road
  is where the player's preparation, cargo and relationships are tested; towns already
  carry their own social load.
- **A full survival simulation with per-step hunger and thirst meters.** Rejected: it
  turns every leg into bookkeeping. The middle ground is one health bar, food and water
  measured in days, and authored resupply scenes at leg boundaries.
- **A saved quest log with objectives and markers.** Rejected: it duplicates contracts,
  arcs and obligations and drifts from them. A derived Thread ledger gives the clarity
  without a second source of truth.
- **A new `Encounter` entity beside storylets.** Rejected unless the leg model proves it
  cannot use the existing event/storylet shape. A second encounter list would repeat the
  mistake ADR-0044 rejected for situations.
