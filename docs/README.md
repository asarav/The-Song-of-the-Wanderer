# Documentation index

Read in this order. Everything here is written for an agent or developer who has just
opened the repository.

| File | Purpose | Read when |
|---|---|---|
| `AGENTS.md` (root) | Non-negotiables, session protocol, definition of done | Always, first |
| `STATUS.md` | Live state: phase, active task, next tasks, blockers | Always, second |
| `PLAN.md` | Roadmap M0–M19, waves, gates, risks | Starting or re-planning |
| `ARCHITECTURE.md` | Layers, command/event flow, state model, saves, modules | Touching `src/engine` or `src/store` |
| `DATA_MODEL.md` | Canonical entity shapes: player, places, routes, time, characters, arcs, factions, culture, knowledge | Designing or extending any entity, save field, or content type |
| `ASSETS.md` | Asset IDs, manifests, exploratory art/audio workflow, review and promotion | Adding or reviewing any visual or audio asset |
| `WORLD_MODEL.md` | Eras, phases, world/local events, propagation, truth vs knowledge | Timeline, events, rumors, destination states |
| `NARRATIVE_SYSTEMS.md` | Characters, arcs, lineages, recurrence, storylets, journal | Any character, arc, or scene |
| `SCALING.md` | Modules, content packs, save partitioning, performance, testing tiers | Adding a system, pack, or dependency |
| `TOOLING.md` | Linters, studio, coverage, continuity, simulation, generators | Building or using a tool |
| `CONTENT.md` | Authoring rules, ID scheme, provenance, event/dialogue formats | Authoring anything in `src/content` |
| `HISTORY.md` | Confidence taxonomy, sourcing, dossier workflow, review gates | Any historical claim |
| `WORKLOG.md` | Append-only record of completed sessions | Reconstructing why something changed |
| `DECISIONS/` | ADRs for decisions that should not be relitigated | Before a structural change |
| `design/` | Distilled world truth: timeline, regions, protagonist, acts, demography, slice arc/tutorial audit | Writing scenes or characters |
| `milestones/` | Task lists, acceptance criteria, demo scripts | Every working session |
| `templates/` | Destination dossier, region timeline, character, arc, event, route | Creating new content |

**ADR location:** `DECISIONS/` is the canonical ADR directory. There is no `docs/adr/`
tree; ADR-0039, ADR-0040 and ADR-0041, like every other ADR, live under `DECISIONS/`, and
the links in this index and in `design/` point there.

## Authority order

1. `The Song of the Wanderer Spec.md` — design intent.
2. `DECISIONS/ADR-*.md` — how we chose to satisfy the spec.
3. `design/*` — the current, agent-readable distillation.
4. `PLAN.md` / `milestones/*` — what we are doing next.
5. `STATUS.md` — what is true right now.

If two conflict, the higher entry wins and the lower one is corrected in the same commit.

## Task-based reading

| Task | Read |
|---|---|
| Engine kernel, DSL, saves | `ARCHITECTURE.md` §2–6, `DATA_MODEL.md` §1–4, §14, ADR-0003, ADR-0005 |
| Timeline, phases, events, rumors | `WORLD_MODEL.md`, `DATA_MODEL.md` §7, §13, ADR-0004, `design/00-timeline.md` |
| Character, arc, lineage, storylet | `NARRATIVE_SYSTEMS.md`, `DATA_MODEL.md` §8–9, `templates/character.md`, `templates/arc.md`, `design/slice-arc-audit.md` |
| Aims, situations, quest/set-piece grammar | [Aims and means](design/aims-and-means.md), [Ways through](design/ways-through.md), [ADR-0039](DECISIONS/ADR-0039-aims-are-chosen-means-stay-implicit.md), [ADR-0040](DECISIONS/ADR-0040-situations-are-decision-points-within-arcs.md), [ADR-0041](DECISIONS/ADR-0041-a-situation-is-a-door-not-a-wall.md) |
| Depth, scope and the pivot | [The pivot](design/the-pivot.md), [ADR-0047](DECISIONS/ADR-0047-depth-lives-in-the-world.md), [Aims and means](design/aims-and-means.md) §12 |
| Questline shape | [ADR-0049](DECISIONS/ADR-0049-questlines-are-capped-threads.md), [Road and quests](design/road-and-quests.md) §6 |
| Plate review and its backlog | [ADR-0050](DECISIONS/ADR-0050-an-agent-may-review-a-plate.md), [Assets](ASSETS.md) §2.12.1 |
| A price learned before it is hovered | [ADR-0051](DECISIONS/ADR-0051-a-price-is-learned-before-it-is-hovered.md), [Road and quests](design/road-and-quests.md) §10 |
| Prose is plain | [ADR-0052](DECISIONS/ADR-0052-prose-is-plain.md), [Content](CONTENT.md) §4 |
| Returns after a first meeting | [ADR-0048](DECISIONS/ADR-0048-returns-are-portrait-epilogues.md), [M9 new harbors](design/stories/m9-new-harbors.md) |
| Reader rules and house voice | [The player](design/07-player.md), [Ways through](design/ways-through.md), [Copy review](design/copy-review.md) |
| Ages, crowds, settlement population | `design/04-demography.md` |
| The wider world and its landscapes | `design/05-the-world-in-1230.md` |
| New region or destination | `design/01-regions.md`, `HISTORY.md`, `DATA_MODEL.md` §5–6, `templates/destination-dossier.md`, `templates/region-timeline.md` |
| Faction, culture, language, economy | `DATA_MODEL.md` §5–6, §10–12, `SCALING.md` §3 |
| Tooling or QA | `TOOLING.md` |
| Ending or act structure | `design/03-acts.md`, `design/02-protagonist.md` |

## The 30-second orientation

We are building a data-driven narrative RPG in React + TypeScript. The engine is pure and
deterministic; content is JSON packs; player-facing text reads knowledge, never world
truth. The first deliverable is a playable Ugarit → Cyprus slice (M0–M4). Then M5–M8 build
the scale layer: world timeline and propagation, character arcs and lineages, society and
economy, and the tooling that keeps thousands of entities coherent. M9–M14 fill the world
region by region; M15–M19 break it, rebuild it, end it, and ship it.
