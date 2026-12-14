# Documentation index

Read in this order. Everything here is written for an agent or developer who has
just opened the repository.

| File                        | Purpose                                                       | Read when                                         |
| --------------------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| `AGENTS.md` (root)          | Non-negotiables, session protocol, definition of done         | Always, first                                     |
| [DIRECTION](DIRECTION.md)   | The approved map-cockpit direction                            | Always, second                                    |
| `STATUS.md`                 | Live state: phase, active task, next tasks, blockers          | Always, third                                     |
| `PLAN.md`                   | Roadmap M0–M19, waves, gates, risks                           | Starting or re-planning                           |
| [GUARDRAILS](GUARDRAILS.md) | Current gates, retired gates and the audits that replace them | Adding or changing a check                        |
| `ARCHITECTURE.md`           | Layers, command/event flow, state model, saves, modules       | Touching `src/engine` or `src/store`              |
| `DATA_MODEL.md`             | Canonical entity shapes                                       | Designing or extending any entity                 |
| `ASSETS.md`                 | Asset IDs, manifests, review and promotion                    | Adding or reviewing an asset                      |
| `WORLD_MODEL.md`            | Eras, phases, events, propagation, truth vs knowledge         | Timeline, rumors, destination states              |
| `NARRATIVE_SYSTEMS.md`      | Characters, arcs, storylets, journal                          | Any character, arc or scene                       |
| `SCALING.md`                | Modules, packs, saves, performance, testing tiers             | Adding a system, pack or dependency               |
| `TOOLING.md`                | Linters, studio, coverage, continuity, simulation             | Building or using a tool                          |
| `CONTENT.md`                | Authoring rules, IDs, provenance, event/dialogue formats      | Authoring anything in `src/content`               |
| `HISTORY.md`                | Confidence taxonomy, sourcing, dossiers                       | Any historical claim                              |
| `WORKLOG.md`                | Append-only record of completed sessions                      | Reconstructing why something changed              |
| `DECISIONS/`                | ADRs that should not be relitigated                           | Before a structural change                        |
| `design/`                   | Distilled world truth and working design                      | Writing scenes or characters                      |
| `milestones/`               | Task lists, acceptance criteria, demos                        | Every working session                             |
| `audits/`                   | Dated repository audits: documentation, code state, practice  | Before a closeout, or when a claim needs checking |

## The direction in one page

The chart is the world, not a page about it. It fills the window at two depths:
**World Map** and **Here**, whose tab carries the place underfoot. A mark is the only
place control; hover or focus gives a short reading in the margin, and choosing a mark
with an open road opens a reading over the chart. The map zooms instead of opening a
coast depth.
The rail's **Caravan · People · Journal · Settings** are dedicated screens, not sheets
over the chart. A scene is the only other full-stage interlude during play, and an act
closes on an act break
([ADR-0102](DECISIONS/ADR-0102-an-act-break-hands-over-to-the-next-act.md)). There is no
Port page, no Place page and no second list of places beside the map. The viewport contract is
[design/08-interface](design/08-interface.md).

Travel is generated. A route's distance, mode pace and ground derive its days and
legs. Each leg draws one or two scenes from twelve to sixteen authored archetypes,
each with three to five variants. Patrols appear only near a coast, an approach or a
river, and only with pressure or contraband; a scripted ambush comes from a thread.
The fixed waypoint checkpoint is retired.

The world map is accurate enough to travel by: one projection, authored terrain and
water, place marks aligned to their geography, one distance scale and fog that is
saved knowledge. Unknown travel marks a fogged point. A lake or sea cancels without a
boat; a boat crosses water and never land; a river is slower on foot.

Act I is rebuilt around stakes, emotional impact, Bronze Age exposure and hints of the
unknown. Prose is plain: name the thing and what a person did. No simile, metaphor,
comparison or generated filler.

## Task-based reading

| Task                                  | Read                                                                                                                                                                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chart, readings and dedicated ledgers | [DIRECTION](DIRECTION.md), [ADR-0073](DECISIONS/ADR-0073-the-chart-is-the-world.md), [ADR-0074](DECISIONS/ADR-0074-ledgers-are-screens-and-the-world-zooms.md), [interface](design/08-interface.md), `src/ui/App.tsx` Map, `src/ui/Dialog.tsx`, `src/ui/theme.css` |
| Map accuracy, terrain and fog         | [M9d](milestones/M9d-map-accuracy.md), [ADR-0070](DECISIONS/ADR-0070-terrain-and-water-rule-the-map.md), `src/engine/views/map.ts`, `src/engine/geo/index.ts`                                                                                                      |
| Distance, pace and legs               | [M9e](milestones/M9e-distance-and-pace.md), [ADR-0069](DECISIONS/ADR-0069-distance-and-pace-make-days.md), [ADR-0076](DECISIONS/ADR-0076-caravans-need-a-town-or-a-passing-merchant.md), `src/engine/world/survival.ts`, `src/engine/economy/transport.ts`         |
| Generated travel and patrol           | [M9f](milestones/M9f-generated-travel.md), [ADR-0068](DECISIONS/ADR-0068-travel-is-generated-from-archetypes.md), `src/engine/narrative/journey.ts`                                                                                                                |
| Unknown map and landfall              | [M9h](milestones/M9h-unknown-map-and-landfall.md), [ADR-0071](DECISIONS/ADR-0071-unknown-travel-is-a-fogged-point.md)                                                                                                                                              |
| Act I stakes and prose                | [M9g](milestones/M9g-act-one-stakes.md), [ADR-0052](DECISIONS/ADR-0052-prose-is-plain.md), `CONTENT.md` §4                                                                                                                                                         |
| Art ownership and palette bounds      | [ASSETS](ASSETS.md) §2.12.2, [ADR-0077](DECISIONS/ADR-0077-art-ownership-bands.md), `content/art-scene-types.json`, `content/art-ownership.json`                                                                                                                   |
| Egypt and the Nile                    | [M10](milestones/M10-egypt.md), `design/01-regions.md`                                                                                                                                                                                                             |
| Engine, DSL and saves                 | `ARCHITECTURE.md` §2–6, `DATA_MODEL.md` §1–4, §14, ADR-0003, ADR-0005                                                                                                                                                                                              |
| Character, arc and scene              | `NARRATIVE_SYSTEMS.md`, `DATA_MODEL.md` §8–9                                                                                                                                                                                                                       |
| Historical claim                      | `HISTORY.md`, `design/05-the-world-in-1230.md`                                                                                                                                                                                                                     |
| Tooling and guardrails                | [GUARDRAILS](GUARDRAILS.md), `TOOLING.md`                                                                                                                                                                                                                          |

## Authority order

1. `The Song of the Wanderer Spec.md` — design intent.
2. `DECISIONS/ADR-*.md` — how we chose to satisfy the spec.
3. `design/*` — the current, agent-readable distillation.
4. `PLAN.md` / `milestones/*` — what we are doing next.
5. `STATUS.md` — what is true right now.

If two conflict, the higher entry wins and the lower one is corrected in the same
change.

## The 30-second orientation

We are building a data-driven narrative travel RPG in React + TypeScript. The engine is
pure and deterministic; content is JSON packs; player-facing views read knowledge, never
world truth. The chart is the world surface. Travel is generated from authored archetypes.
The world map is accurate enough to travel by. Act I is authored around people, stakes and
the Bronze Age, not around a second game system. The old port/place page flow and its
guardrails are retired.
