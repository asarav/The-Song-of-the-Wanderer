# The Song of the Wanderer

A long-form, narrative-led adventure set across the interconnected worlds of the Late
Bronze Age. You are a merchant. You travel, trade, learn languages, build relationships,
and watch the old networks fracture around you — while the world never quite explains
who you are.

Target platform: PC / Steam. Genre: narrative historical travel RPG with light trading
and relationship systems. No 3D, no open-world combat, no live AI-generated story.

## Status

**Plan v12 is implemented through M9d–M9h.** The playable slice is a map cockpit with
generated travel, an authored Act I across Ugarit, Cyprus and Emar, and a fogged-world
unknown-travel path. **M9i — Foundation hardening** is the active milestone; M10 — Egypt
and the Nile — is blocked until M9i exits. The remaining work is delivery and structural
hygiene, not missing content.

The chart is the base. It fills the window at two depths, keeps a chosen place in a
reading over the chart, and hands the screen to a scene only for a full-stage interlude.
Caravan, People, Journal and Settings are dedicated ledgers. There is no Port page and no
Place page.

Travel is generated from twelve authored road archetypes and thirty-six variants across
nine route decks. Distance, mode pace and ground derive days and legs; one or two scenes
are drawn per leg. Patrols need coast, approach or river ground plus pressure or
contraband; ambushes, enforcers and faction boats need an open thread. The old fixed
waypoint checkpoint and route requirements are gone. Unknown travel marks a fogged point,
cancels rather than rerouting across uncrossable water or ground, and arrives at an
authored landfall.

Act I is authored around people, stakes and the Bronze Age rather than generated filler.
The current health figures, open limits and exact evidence are in
[`docs/STATUS.md`](docs/STATUS.md). `pnpm check` passes **49/49 gates**, with **3,021
tests in 181 files**, a **per-module coverage floor for all 127 engine modules, with a registry gate that fails if any engine file has no floor**, a **247.40 kB gzip** initial JS bundle, a **245,712 B**
`perf:budget` measurement, `ui:a11y` clean on 30 rendered surfaces, `format:check` clean, and the
map, road, story, explore, art ownership, capture-index and guardrail audits at zero problems.

**Audit at `ac4d9f7`, documented in `d3ffec6` (2026-12-08).** `pnpm check` **49/49**; **3,003 tests in 181
files**; `perf:budget` **5/5** at **245,712 B** (build: JS 247.40 kB gzip, CSS 22.22 kB
gzip); `format:check` clean; `ui:a11y` **0 problems on 30 surfaces** (447 controls,
1,217 text pairs, 2,625 forced-state pairs, 449 focus indicators, 361 Tab stops);
`playtest:review` **0 errors and 0 warnings** on the full set and on the helper,
curious and trader personas; `ui:check` 0 problems at **360, 768, 1280, 1920 and
3840**. The crash panel and the content-failure panel are rendered in `ui:a11y` through
the real `ErrorBoundary` and the real `App`, and both are covered by executed tests.

The inner loop `pnpm check:dev` (fast gates plus the suite without coverage) takes about 31 s;
the full gate takes about two minutes. The a11y walk runs one browser per width (about 34 s for
30 surfaces), and the coverage remap runs 32 jobs at once. Under the 50–60% load another app
held during the last audit, the full gate measured 130.1 s on the old configuration and 133.5 s
on the new one, so the a11y win shows in its own gate, not in the full-gate wall time there. Four items remain short of a full 10/10, each named with the
reason it is not closed:

- **The production-only `if (import.meta.env.PROD)` line is not itself executed by
  tests.** It calls the exported `fetchPacks()`, and both that function and the panel it
  feeds are driven in the suite, but the one-line call site runs only in a production
  build.
- **`ui:a11y` reads the failure panels at 1280 and 768 only.** The layout gate covers
  all five widths. Colour and focus do not change with width, so the panels are read at
  the two widths where every other surface is read.
- **Seven reviewed re-ask repeats are accepted.** They are recorded with a reason each in
  `content/playtest-reviewed-repeats.json`. Gating them at the source broke the checked-in
  scenarios, which ask twice on purpose, so the review accepts a listed repeat and fails
  when an entry goes stale.
- **The full scenario review reports 5 informational notes.** They are long opening
  scenes and two expected refusals, not defects, and they are not warnings.

The music and ambience are exploratory and period-informed: ten 140–180 second layered
beds and two 150–168 second melodic cues. They are not a reconstruction of a surviving
Bronze Age melody. `pnpm audio:check` rejects a looping bed under 90 seconds.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # typecheck + lint + tests + current audits
```

Requires Node 22+ and pnpm 10+.

## What is in the repository

| Path                | Purpose                                                    |
| ------------------- | ---------------------------------------------------------- |
| `AGENTS.md`         | Non-negotiables, session protocol and definition of done   |
| `docs/DIRECTION.md` | The approved map-cockpit, generated-travel direction       |
| `docs/STATUS.md`    | Live phase, active task, health and blockers               |
| `docs/PLAN.md`      | Roadmap M0–M19 and the milestone board                     |
| `docs/milestones/`  | Task lists and acceptance criteria, including M9d–M9i, M10 |
| `docs/DECISIONS/`   | ADRs, including 0067–0071 for Plan v12                     |
| `docs/design/`      | Distilled world truth and current design                   |
| `src/engine/`       | Pure deterministic simulation, no UI                       |
| `src/content/`      | Authored JSON content packs                                |
| `src/ui/`           | Map cockpit, dedicated ledgers and scenes                  |
| `src/store/`        | Zustand adapters that dispatch into the engine             |
| `tools/`            | Content checks, audits, simulation and playtest harnesses  |

## Read next

Start with [`AGENTS.md`](AGENTS.md), then the [documentation index](docs/README.md),
[`docs/DIRECTION.md`](docs/DIRECTION.md) and [`docs/STATUS.md`](docs/STATUS.md). The
complete design specification is
[`The Song of the Wanderer Spec.md`](The%20Song%20of%20the%20Wanderer%20Spec.md).

## License

TBD.
