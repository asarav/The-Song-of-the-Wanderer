# AGENTS.md

This repository builds **The Song of the Wanderer**, a narrative historical travel RPG
set in the Late Bronze Age. It is a text-and-illustration game: no 3D, no open-world
combat, no live AI-generated story content.

Read this file, then `docs/STATUS.md`, then the active milestone in `docs/milestones/`.
Read `docs/DIRECTION.md` before touching the map, travel or screens: the map is the
cockpit, travel is generated, and the Port/Place pages and fixed checkpoint are retired.
Do not read the whole specification. It is 2,000 lines; grep the section you need.

---

## Non-negotiables

1. **The spec is the constitution.** `The Song of the Wanderer Spec.md` defines intent.
   If code, docs, and spec disagree, the spec wins. Resolve the conflict and record an
   ADR in `docs/DECISIONS/`.
2. **Content is data; logic is code.** Destinations, characters, events, dialogue, goods,
   and routes are authored JSON validated by Zod. Behavior comes from the closed
   condition/effect DSL. Never put bespoke logic inside a content file.
3. **The engine is pure and deterministic.** `src/engine/**` must not import React,
   Zustand, the DOM, `Date.now()`, or `Math.random()`. It exposes
   `reduce(state, command) → { state, events }`. All randomness comes from seeded,
   serializable streams. Every save must replay identically.
4. **Truth is not knowledge.** Player-facing views (journal, map, index, codex, dialogue)
   read `knowledge`, never world truth. Rumors may be wrong. Characters may believe
   false things. (ADR-0004.)
5. **Store deltas, derive the rest.** Untouched regions derive from the timeline. Never
   persist a derived value. Content lives in packs. (ADR-0005.)
6. **The slice comes before the world.** Build only what the active milestone needs.
   Spec §21 is a hard gate: a new mechanic must name the pillar it serves, or it is cut.
7. **Historical claims carry provenance.** Anything historically significant is tagged
   `documented | strongly-supported | plausible | fictional | unresolved` with sources.
   The linter enforces this from M1 onward.
8. **Docs and code ship together.** A task is done only when its milestone checkboxes,
   `docs/STATUS.md`, and `docs/WORKLOG.md` are updated and `pnpm check` passes.
9. **Never invent canon silently.** Names, dates, place details, and character facts
   belong in `docs/design/` before they appear in content.
10. **Model entities explicitly.** Every thing the game knows has a definition, optional
    runtime state, a derived view, and a knowledge projection where the player can learn
    it. Shared data is referenced, not copied. The canonical entity shapes are in
    `docs/DATA_MODEL.md`; do not invent an ad hoc shape in a feature branch.
11. **Skills and agents are cross-harness.** Canonical skills live in `.agents/skills/`
    and canonical agents in `.agents/agents/`. Any skill or agent added for one harness
    must be mirrored to the other harness directories with `pnpm skills:sync`, and
    `pnpm skills:check` must pass. Do not create a harness-only skill or agent.

---

## Current state

- **Active milestone:** M10 — Egypt and the Nile, beginning at M10-T01 (geography).
  M9i is closed: T01–T06 landed, including the commit that made `HEAD` the program the gate
  tests. M9d–M9h are also closed.
- **Direction:** map cockpit at two depths; generated travel from twelve archetypes and
  thirty-six variants across nine route decks; no Port page, Place page, required
  checkpoint, route requirement or fixed waypoint event; patrol and scripted trouble
  follow their authored placement rules.
- **Health:** `pnpm check` currently passes 49/49 gates, including `ui:a11y`,
  `format:check`, `capture:check`, `map:accuracy`, `road:audit`, `explore:audit`, `art:ownership`,
  `guardrail-audit` and `perf:budget` (2,961 tests in 175 files; the coverage floor is enforced
  by `test:coverage` inside the gate, engine 77.2% statements; initial JS 246.70 kB gzip,
  `perf:budget` 245,075 B against the unchanged 400,000 B ceiling; the authored packs are one
  fetched `content-index.json` asset). UI layouts are measured at 1280 and 768; the accessibility
  gate renders 26 surfaces at both widths, including the modal place card, the market sheet and the
  world chart with its fog mark mode, and
  reads text contrast at rest and with `:hover`, `:active` and `:focus-visible` forced, each
  control's focus indicator at 3:1 (outline, border, shadow or SVG stroke), and the Tab order of
  every surface. One control definition covers HTML and SVG, so the map's `<g role="button">`
  buildings and its `fill`-painted labels are measured rather than skipped.

---

## Session protocol

**Start**

1. Read the top of `docs/STATUS.md` (phase, active task, health, blockers).
2. Open the active milestone file, currently `docs/milestones/M9i-foundation-hardening.md`.
3. Read only the docs that task touches:
   - engine / state / saves → `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md` §1–4, §14
   - time/events/rumors → `docs/WORLD_MODEL.md`, `docs/DATA_MODEL.md` §7, §13
   - characters/arcs → `docs/NARRATIVE_SYSTEMS.md`, `docs/DATA_MODEL.md` §8–9
   - culture/factions/economy → `docs/DATA_MODEL.md` §5, §6, §10–12
   - systems/packs/saves → `docs/SCALING.md`
   - tools/QA → `docs/TOOLING.md`
   - content → `docs/CONTENT.md`; history → `docs/HISTORY.md`
   - assets/visuals → `docs/ASSETS.md`
   - **skills** → load the matching one from `.agents/skills/` before editing: `docs/TOOLING.md`
     §1.2 maps each area to its trigger, and the skill carries the rules and pitfalls that area
     has already paid for. `pnpm task:brief` prints where this list is.
4. Claim exactly one task by writing it into `STATUS.md` under _Active task_.

**Work**

- One task per session unless the task is trivial and adjacent.
- Keep engine changes test-first. Keep content changes lint-clean.
- **Inner loop.** After a small edit run `pnpm check:fast` (typecheck, lint, content
  lint, continuity, locale) and `pnpm test:changed` (`vitest run --changed HEAD`).
  `pnpm affected --run` maps the dirty tree to the checks it needs. These shorten the
  loop; they do not replace the full gate.
- **Full loop.** Before handing off, run `pnpm check`. It runs all 49 gates, including
  the 1280/768 UI measurement. `pnpm check -- --sequential` is the diagnostic mode.
- Commit only when the user or the task authorizes it; otherwise leave the tree for
  review.

**Finish**

1. Run `pnpm check`; the fast tier alone is not a handoff.
2. Tick the acceptance criteria in the milestone file.
3. Rewrite `STATUS.md` (not append): completed, active, next 3, blockers, health.
4. Append one entry to `docs/WORKLOG.md`.
5. If a decision was made that a future agent could reasonably reverse, write an ADR.

**Handoff**

A new agent needs one instruction: _"Read `AGENTS.md` and continue from
`docs/STATUS.md`."_ Everything else is on disk. Never rely on conversation memory.

---

## Layout

```
docs/                 plan, status, architecture, data model, assets, world/narrative/tooling rules
.agents/              canonical cross-harness skills and agents
.claude/, .cline/, .freebuff/, ... mirrored harness skill/agent directories (synced)
docs/design/          distilled design decisions (read these instead of the spec)
docs/milestones/      one file per milestone with task IDs and acceptance criteria
docs/templates/       dossier, region timeline, character, arc, event, route templates
src/engine/           pure deterministic simulation (no UI)
src/content/          authored JSON packs
src/ui/               React screens: map cockpit and reading, scene and dedicated ledgers
src/store/            Zustand adapters that dispatch commands into the engine
src/studio/           dev inspector (from M8)
tools/                linters, simulators, generators, save tools
```

---

## Commands

```
pnpm dev            # run the app
pnpm check          # all 49 gates: typecheck, lint, tests, coverage floor, content and current audits
pnpm check:fast     # small-edit tier: typecheck, lint, content:lint, continuity, locale
pnpm test:changed   # vitest, only tests affected by the edited files
pnpm affected --run # changed files → the checks that own them
pnpm test           # full vitest suite
pnpm test:coverage  # v8 coverage over src/engine; also a gate, with thresholds enforced
pnpm deps:audit     # pnpm audit; on demand, needs the network (not part of the gate)
pnpm content:lint   # validate authored content
pnpm model:check   # wants, scene contracts, choice ids, callbacks, ties, terminal flags
pnpm prose:lint    # POV, anachronism, beat length, voice ceilings, probe-only nodes
pnpm price:check   # every named price matches a money effect, or is allowlisted
pnpm content:guard # mechanics fingerprint; use --update --reason when mechanics change
pnpm honor:audit            # honor deeds, gates and their authored escapes
pnpm collapse:audit         # the authored reset: roads, losses, fates, replay
pnpm power:budget          # one authored epilogue act, once, at a visible cost
pnpm crime:audit           # crime, witnesses, honor, standing, guard response and run-end
pnpm wild:check             # wild places: shapes, refs, determinism, pinned tables
pnpm factory -- new ambient ambient.levant.day.market  # dry run; add --write
pnpm factory -- variants ambient-example --count 4 --seed harbor
pnpm factory -- audit       # variation coverage and missing families
pnpm factory:check          # recipes, determinism, duplicate ids, shipped TODO
pnpm ambient:check          # day/night/travel coverage and selection
pnpm canon:check            # canon declares its status and is listed in the register
pnpm story:new story.<id>   # scaffold a story; plan before drafting
pnpm story:check            # outline, scenes, characters, endings, coverage
pnpm card:new <dialogue>    # scaffold a conversation card
pnpm card:sync              # render cards from docs/design/cards/cards.json
pnpm card:check             # cards against node ids and the effects answers carry
pnpm clarity:audit          # the seven clarity rules, warning-first
pnpm room:brief <id>        # budgeted brief for a story or a scene
pnpm bench:snapshot | diff | check  # the current approved pages
pnpm playtest:review -- --persona helper  # deterministic pre-pass for a playtest

# Current direction audits
pnpm map:accuracy    # projection, place marks, terrain, water, fog grid
pnpm road:audit      # generated decks, draw bounds, patrol and scripted placement
pnpm explore:audit   # fogged-point travel, cancellation and authored landfall
pnpm guardrail-audit # every gate belongs to the current direction
pnpm ui:check        # live 1280/768 layout budgets and map cards
```

`pnpm check -- --sequential` runs the same gates one at a time when diagnosing a failure.
`pnpm check:fast` and `pnpm test:changed` are the development loop; `pnpm check` is the
handoff gate.

Session start: `pnpm task:brief`. Look something up with `pnpm ask`, `pnpm entity`,
`pnpm flag` or `pnpm impact` instead of re-reading the tree. Rewrite one graph with
`pnpm content:workbench <id>` and read it with `pnpm manuscript`.

Simulation and inspection: `pnpm simulate`, `pnpm save:inspect`, `pnpm save:migrate`,
`pnpm studio`, `pnpm content:coverage`, `pnpm content:continuity`,
`pnpm simulate:long`, `pnpm simulate:personas`, `pnpm new:*`.
Full catalog: `docs/TOOLING.md`.

---

## Definition of done

- [ ] Acceptance criteria in the milestone file are met.
- [ ] `pnpm check` is green (not only `check:fast`); new checks are part of the gate.
- [ ] New engine behavior has a unit or scenario test.
- [ ] New historical content has provenance and, where needed, a dossier entry.
- [ ] New data has a definition, state/view/knowledge plan, and coverage entry.
- [ ] Player-facing views read knowledge, not truth.
- [ ] New content is in a pack with a manifest and references validated.
- [ ] `STATUS.md` and `WORKLOG.md` are updated.
- [ ] No new dependency without a one-line justification in `STATUS.md` or an ADR.

---

## Context hygiene

- Prefer `grep` over reading: `grep -n "### 9.5" "The Song of the Wanderer Spec.md"`.
- The spec's section numbers are stable. Cite them in code comments and docs.
- Keep `STATUS.md` short. It is a cache, not a history. History goes in `WORKLOG.md`.
- Do not restate the plan in conversation; link to `docs/PLAN.md` and milestone files.
- When a task needs more than ~1,500 lines of reading, split the task.
- Use the studio to inspect state and graphs instead of tracing code by hand.
- Start at `docs/DIRECTION.md` for the current product; historical milestone files and
  ADRs remain history, not current instructions.

## Escalation

Stop and ask the user when a change would: alter the protagonist's mystery rules,
commit to a historical claim that lacks a source, add a new gameplay pillar, change the
save format without a migration, or invalidate a region's authored chronology.
