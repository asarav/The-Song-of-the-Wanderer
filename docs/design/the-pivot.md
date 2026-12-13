---
status: draft
---

# The pivot — depth in the world, not in the mechanics

**Status:** Working brief for M10–M19 · updated 2026-12-06
**Decision:** [ADR-0047](../DECISIONS/ADR-0047-depth-lives-in-the-world.md)
**Related:** [Direction](../DIRECTION.md) · [Aims and means](aims-and-means.md) §8 and §12 · [Road and quests](road-and-quests.md) · [M9f](../milestones/M9f-generated-travel.md) · [M9g](../milestones/M9g-act-one-stakes.md) · [Production waves](../milestones/M9-M19-production-waves.md)

This is a design note, not canon. It records how the project handles the pivot, the
gaps it already knows about, and the long-term concerns that need a named owner or a
later decision. It does not add a game system.

**Current note (2026-12-06):** the v12 map-cockpit redesign (ADR-0067 to ADR-0071)
retired the Port page, the Place page, the fixed checkpoint gate and route
requirements. Travel is generated from twelve archetypes and thirty-six variants across
nine route decks. At the note's date M9d–M9h were closed, M9i foundation hardening was the
active edge and M10 Egypt was blocked until it exited; M9i has since closed and M10 is active. The principles below
still hold; the process facts in the gap register have been updated to the current
build.

## 1. The pivot in one sentence

The difference between this game and its references is not the depth of its rules. It
is the depth of its world, story, characters, culture and changing world; the mechanics
stay simple, straightforward and legible.

The pivot is therefore a change of emphasis, not a reset:

- less mechanical depth, more authored world depth;
- fewer systems, more consequences;
- fewer meters, more named people and places;
- no maze of dialogue and actions, no dead-end scene, no hidden next move.

## 2. Why this needs a written brief

“Depth” is the easiest word in a design conversation to use without saying what it
means. It can justify a new economy, a second health track, a price model, a route
solver or a dialogue tree. Each one looks small on its own. Together they turn a
readable journey into the simulation the plan excludes.

The second playtest and the reference games exposed the ambiguity. The approved plan
already says the road is an event chain and survival is authored stakes. This brief
turns that direction into a practical test for future work.

## 3. What the pivot changes

| Area         | Change                                                                            |
| ------------ | --------------------------------------------------------------------------------- |
| Depth        | The world, story, cast, culture and changing world carry it; mechanics do not     |
| Mechanics    | Stay thin; a new mechanic needs a pillar decision and an ADR                      |
| Content      | Authored, budgeted and reviewed; no generated filler or radiant objectives        |
| Conversation | A hub with topics and a plain exit; never a chain that hides the way forward      |
| Situations   | Two or three routes, one non-violent route, an authored outcome and a return      |
| Map          | The world surface; two depths with world zoom; a mark opens a reading, not a page |
| Road         | Generated from authored archetypes, with a witness; no fixed checkpoint           |
| Unknown      | A fogged point and an authored landfall; no bearing, distance or reroute          |
| Survival     | One Health bar, Food and Water in days at leg boundaries; no per-step meter       |
| Quests       | A derived Thread map over contracts, arcs, promises and obligations               |
| Review       | Depth is judged by what the player remembers and can name, not by system count    |

## 4. What the pivot does not change

- The historical frame: the Eastern Mediterranean in 1230 BCE, with real scripts,
  institutions, obligations and trade.
- The core loop: trade, relationships and travel. Trade is still the ordinary way to
  prepare and move; it is not removed.
- The map as the base: one projection, authored terrain and water, a distance scale,
  aligned marks and a fog grid. The old Port page and Place page are retired; a mark
  opens a reading over the chart, and a scene is the only full stage.
- The one purse, one Health bar, Food and Water day-counts, the small road-skill set,
  storylets and situations, and the derived Thread map.
- The no-combat stance: no combat screen, attack roll, initiative, tactical grid or
  combat HP pool.
- The deterministic engine, versioned saves, migrations, golden saves and the command
  and event flow.
- One region per milestone, the full-chronology rule and the per-region content
  budgets.
- The human art review. The pivot does not make pictures reviewable by a test.

## 5. What “depth” means here

Depth is what the player can find in the world, not what the rules can calculate.

1. **World.** A real trade coast with weather, roads, harbors and a changing political
   situation. A place should have a reason to exist beyond a market row.
2. **Story.** Authored arcs, situations, promises and obligations. The player chooses
   what a run is for; the game does not hand out a power score.
3. **Characters.** Recurring people with their own work, memory, obligations and limits.
   They are not quest dispensers and they do not wait in one place forever.
4. **Culture.** Language, script, etiquette, dress, institutions and customs. Two
   destinations should not feel interchangeable after the names are swapped.
5. **A changing world.** Phase, faction standing, rumor, war, drought, famine and
   displacement change which roads, prices, people and encounters are available. The
   change is authored through existing state, not a new simulator.

## 6. What “simple mechanics” means here

Simple does not mean featureless. It means the player can state the cost before making
the choice and can see what happened afterwards.

- One purse; no second coin, bank, interest clock or exchange-rate simulation.
- One Health bar; Food and Water counted in days and spent at leg boundaries.
- A small road-skill set and existing knacks; no skill tree and no grind.
- Storylets, situations and route legs; no second encounter entity.
- A conversation hub with three to five topics and a plain exit.
- Every situation has two or three routes, at least one non-violent route, an outcome
  and a way back.
- Every choice with an effect has an authored outcome line; failure changes the
  situation, it does not open a game-over screen.
- The Thread map reads existing records; it is not a saved quest object, objective
  list or marker.

## 7. The test for a proposed addition

A mechanic, scene, route or system is not admitted because it sounds deeper. It must
pass these questions:

1. **Pillar.** Which existing pillar does it serve, in one sentence?
2. **Decision.** What does the player decide, and what does it cost before they choose?
3. **Now.** Which active milestone task needs it now, and what is cut to pay for it?
4. **Legibility.** Can the player explain the rule in two sentences and see its state
   on one screen?
5. **No second system.** Does it add a second economy, combat system, quest log,
   crafting tree, survival meter or parallel encounter list? If yes, stop.
6. **No maze.** Does it make a conversation a chain of probes or a scene a dead end?
   If yes, stop.
7. **Authored.** Is every outcome authored, budgeted and reviewable, or is it generated
   filler?
8. **Reversible.** Does it need new save state? If yes, it needs a migration, a golden
   save and a written reason; a content patch may not break old saves.

A proposal that fails any question is deferred, not smuggled in as “more depth”.

## 8. What to borrow from the reference games

| Reference             | Borrow                                          | Do not borrow                                      |
| --------------------- | ----------------------------------------------- | -------------------------------------------------- |
| The Big Al Game       | A world that exists before the player arrives   | The open-world sandbox and its breadth of systems  |
| Merchant of the Skies | Cozy pacing and very little micromanagement     | A content treadmill or a second economy            |
| Caravaneer            | Legible routes, cargo and risk                  | Tactical combat or a route solver as the main loop |
| Frontier              | Visible prices, capacity and a next opportunity | A spreadsheet as the game                          |
| Space Trader          | A readable loop inside a setting                | Price optimization as the pillar                   |
| Starcom: Nexus        | Legibility and pacing                           | A wholesale systems copy                           |

The shared pleasure is a simple loop inside a world that carries the weight. The
project borrows the clarity, not the spreadsheet.

## 9. Gap register

These are the gaps this pivot already knows about. None is silently closed by the ADR.

| #   | Gap                                        | Why it matters                                           | Current position                                                                                                     | Mitigation or tripwire                                                                                          |
| --- | ------------------------------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | No numeric depth test                      | “Deep” can still be claimed without evidence             | Working questions in §7; human review                                                                                | A proposal must name a decision, a cost and a consequence; playtest recall, not system count                    |
| 2   | No separate story/cast budget              | A region can pass word counts and still feel thin        | Existing per-region word and cast ceilings in the production waves                                                   | Before a region starts, name three authored choices and two recurring people it must land                       |
| 3   | Road mechanical creep                      | The leg deck and skills can become a board game          | M9f generated travel is closed; M9h is closed and M10 is the current limit                                           | Cut a leg, deck or skill before adding one; no second travel system                                             |
| 4   | One region per milestone is slow           | Breadth can look like depth while the world stays narrow | M9 is closed; M9i closed 2026-12-08; M10 is active; M11–M14 are planned after it                                     | Keep the full-chronology rule; do not start a second region to compensate                                       |
| 5   | Art review debt                            | A growing plate set blocks a green gate                  | 265 catalogued plates; the human look remains a named gap, not a test result                                         | No build depends on art; one human review at a time; never invent a verdict                                     |
| 6   | Localisation and prose volume              | 15,000–25,000 words per region is a large, ongoing cost  | Extraction exists from M2; locale is regenerated                                                                     | No hard-coded player text; budget prose as content, not as a mechanics by-product                               |
| 7   | Cast continuity across a long run          | Recurring people can become interchangeable or vanish    | Recurring cast and arcs exist; the 200-year run is simulated                                                         | Every recurring character needs a scene, a portrait and a place; long-run continuity checks                     |
| 8   | World depth versus breadth                 | More destinations can feel shallower, not deeper         | Culture profiles are per destination, not per civilization                                                           | Swap test: if two destinations read the same after the names change, one is not finished                        |
| 9   | No player-facing statement of what is deep | The pivot can live only in design docs                   | This brief and ADR-0047 are internal                                                                                 | A short in-game or store-facing statement must name people, places and consequences, not systems                |
| 10  | Human Gate C is retired                    | No human has judged the revised act yet                  | M9-T08 was retired with M9b; Plan v12's automated evidence is not a human pass; M9d–M9h are closed and M9i is active | One complete human road run would be new evidence; do not claim a pass                                          |
| 11  | Save and state compatibility               | A new depth system would add state and break old saves   | Save v25; migrations and golden saves exist                                                                          | No new save field without a migration, a golden save and an ADR                                                 |
| 12  | “Simple” can become shallow                | The pivot can remove the wrong things                    | No agreed measure beyond comprehension                                                                               | Playtests must ask for a named choice, a recalled person and a changed place; comprehension alone is not enough |
| 13  | UI and performance budgets                 | Every new meter or panel spends screen space             | Map cockpit, place card, scene and dedicated ledgers measured at 1280/768                                            | `ui:check` and `preflight:m9` before a new panel; no direct picture sizing                                      |
| 14  | Mechanical novelty is capped               | Some players want optimization and will not find it      | Accepted loss in ADR-0047                                                                                            | Say so plainly; a new pillar needs a new ADR, not a quiet feature                                               |

## 10. Long-term concerns and tripwires

This is the development horizon through M19, not the game’s 200-year chronology.

| Concern                       | Early signal                                                             | Long-term risk                                               | Tripwire                                                                           |
| ----------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Content debt                  | A region passes its word budget before its cast and choices are finished | Quality falls while the map grows                            | Written cut before overflow; one region per milestone                              |
| Mechanical creep              | “It is only one more meter” appears twice in a milestone                 | The game becomes the simulation the plan excludes            | Every mechanic needs a pillar decision and an ADR; answer the four scope questions |
| The road becomes a treadmill  | Two encounters repeat without a location variant or a witness            | The journey stops carrying story                             | Authored archetypes, state, cooldowns and a witness; no radiant quests             |
| The road becomes a board game | Players optimize a deck instead of choosing a route                      | Travel becomes the whole game                                | M9f/M9g playtest; cut a leg or deck before adding one                              |
| “Simple” reads as shallow     | Players can explain the rules but cannot name a choice or a person       | The pivot loses the depth it promised                        | Three named choices and two recurring people per region; playtest recall           |
| Cast continuity breaks        | A recurring person appears without a scene, portrait or place            | The 200-year world feels like a set of interchangeable stops | Cast contract in `destination-matrix`; long-run continuity tests                   |
| Art and audio bottleneck      | A new plate or track blocks a build                                      | Content waits on assets                                      | Placeholders and asset IDs; no build depends on art; human review backlog          |
| Localisation retrofit         | New player text appears inside code or an untracked string               | Translation becomes a rewrite                                | Extract from M2; `content:locale`; no hard-coded text                              |
| Scope slip                    | M11 work starts before M10 is closed                                     | No act is ever finished                                      | Active milestone discipline; one region, one loop, one human session               |
| Save compatibility            | A content patch changes state without a migration                        | Old runs break and trust falls                               | Versioned saves, migrations and golden saves; no field without a reason            |
| Player onboarding             | A new player cannot say what to do next after the first screen           | The simple loop is legible to the designer, not the player   | First-twenty-minutes and copy checks; a plain next step on every screen            |
| Team context loss             | A decision exists only in a conversation                                 | The next agent re-litigates the pivot                        | ADR-0047, this brief, `STATUS.md`, `PLAN.md` and the worklog                       |

## 11. Milestone implications

| Milestone | Implication                                                                                                                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M9f/M9h   | M9f generated travel and M9h unknown map are closed, and M9i has since closed; the active edge is M10-T01. No new road system, meter or second encounter entity; the route deck is the limit. The pivot brief governs any addition. |
| M10–M14   | One region per milestone, full chronology, authored destinations and cast. Depth is the world and the story, not a new region-wide system.                                                                                          |
| M15–M17   | The changing world and the long run carry the depth: collapse, loss, migration, memory, rebuilt roads and endings composed from the run. No new simulator and no power score.                                                       |
| M18–M19   | Presentation, accessibility and localisation serve the authored world. They do not add a mechanic to make the game feel deeper.                                                                                                     |

## 12. What is checked, and what is human

**Automated or reviewable in the repository:**

- `model:check` — a repeat node needs a condition, a named choice needs a gate, a
  scene needs a place, a probe needs a hub or an ending, an effect choice needs an
  outcome.
- `content:lint` and `destination-matrix` — definition of done for a destination, a
  character and a dialogue node.
- `ui:check` and `preflight:m9` — screen budgets and the one picture component.
- `docs:check` — links, required files and generated docs.
- `art:ledger` — the plate record and the human backlog boundary, not a verdict.
- The test suite — the engine, content and scenario contracts.

**Human-only:**

- Whether a picture looks right; the 265 catalogued plates remain a human look, with no legacy list left to clear.
- Whether a scene is interesting, whether a person is memorable and whether the world
  feels deep.
- The M9-T08 Gate C session, when it is rescheduled after M9g.
- A judgment that a proposed mechanic is genuinely necessary rather than “more depth”.

No test in this repository can prove that the world is deep. It can only prove that
the content is present, reachable, shaped and within budget.

## 13. Open decisions for the design owner

1. Is the generated route deck already the mechanical limit, or does it need a cut
   before another encounter variant is authored?
2. Is the per-region word and cast ceiling enough to carry the story, or does the
   pivot need a separate story/cast budget?
3. Does trade optimization remain permanently excluded, or can it become a new pillar
   with its own ADR?
4. Is “one region per milestone” the right pace for M10–M14, or does the pivot need a
   smaller region with more depth?
5. What is the minimum evidence from a playtest that the world is deeper, not merely
   larger?
6. Should the game state its depth promise to the player, and where — title, journal,
   store page or first scene?
7. What is cut first if a region cannot meet its content budget: a destination, a
   cast member, an event pool or a mechanical variant?
8. When is the paused M9-T08 Gate C session rescheduled, and what must one complete
   road run prove before it is?

## 14. What would trigger a new decision

- A proposal that the game should compete on mechanical optimization.
- A mechanic that cannot be explained in two sentences or shown on one screen.
- A region that cannot meet its content budget even after a written cut.
- A playtest where players can explain the rules but cannot name a choice, a person or
  a consequence.
- A demand for an open-world sandbox, a second economy, a combat system or a saved
  quest log.
- A road system that needs a second encounter entity or a per-step survival meter.

Each of these is a new pillar decision, not an extension of this brief. Until that
decision exists, the answer is the existing loop, a smaller scope and better authored
content.
