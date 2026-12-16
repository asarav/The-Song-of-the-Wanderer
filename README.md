# The Song of the Wanderer

A long-form, narrative-led adventure set across the interconnected worlds of the Late
Bronze Age. You are a merchant. You travel, trade, learn languages, build relationships,
and watch the old networks fracture around you — while the world never quite explains
who you are.

Target platform: PC / Steam. Genre: narrative historical travel RPG with light trading
and relationship systems. No 3D, no open-world combat, no live AI-generated story.

## Screenshots

Taken from the cold browser run on 2026-12-16 at 1280 × 800, from the title screen to the
Act I curtain.

| Title screen                                      | Ugarit market                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| ![Title screen](screenshots/act-one/01-title.png) | ![Ugarit market place card](screenshots/act-one/02-ugarit-market.png) |

| Amnit conversation                                                             | Act I curtain                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| ![Amnit conversation in Ugarit](screenshots/act-one/03-amnit-conversation.png) | ![Act I curtain at Mycenae](screenshots/act-one/04-act-one-curtain.png) |

## Status

**Act I ships fifteen destinations and the whole act can be played now (2026-12-15).**
The playable slice is a map cockpit with generated travel, an authored Act I across fifteen
destinations, and a fogged-world unknown-travel path. M9d–M9i are closed; **M10 — Egypt
and the Nile** is the active milestone at M10-T01 (geography). M9l's remaining boxes and
the other open items (the city-plate repaint blocked by the image generator, Carchemish's
borrowed night plate, and human art, audio and playtest sign-off) are listed in
[`docs/STATUS.md`](docs/STATUS.md).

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
The gate result, test count, coverage floors, bundle size, accessibility totals and audit
evidence live in one place: [`docs/STATUS.md`](docs/STATUS.md). This page does not repeat
them, so a number can only be wrong in one file.

The inner loop `pnpm check:dev` (fast gates plus the suite without coverage) is the short
loop. The full `pnpm check` ran **55/55 gates in 374.6 s** on 2026-12-16 (exit 0; 316.6 s
at reference speed, inside the 340 s budget). Current
counts, coverage floors, bundle size,
accessibility totals and audit notes live only in [`docs/STATUS.md`](docs/STATUS.md).

The music and ambience are exploratory and period-informed: 30 ambient beds, eight named
music cues and four one-shot effects. They are not a reconstruction of a surviving Bronze
Age melody. `pnpm audio:check` checks the 42 assets and rejects a looping bed under 90
seconds.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # typecheck + lint + tests + current audits
```

Requires Node 22+ and pnpm 10+.

## What is in the repository

| Path                | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `AGENTS.md`         | Non-negotiables, session protocol and definition of done  |
| `docs/DIRECTION.md` | The approved map-cockpit, generated-travel direction      |
| `docs/STATUS.md`    | Live phase, active task, health and blockers              |
| `docs/PLAN.md`      | Roadmap M0–M19 and the milestone board                    |
| `docs/milestones/`  | Task lists and acceptance criteria, including M9d–M10     |
| `docs/DECISIONS/`   | ADRs, including 0067–0071 for Plan v12                    |
| `docs/design/`      | Distilled world truth and current design                  |
| `src/engine/`       | Pure deterministic simulation, no UI                      |
| `src/content/`      | Authored JSON content packs                               |
| `src/ui/`           | Map cockpit, dedicated ledgers and scenes                 |
| `src/store/`        | Zustand adapters that dispatch into the engine            |
| `tools/`            | Content checks, audits, simulation and playtest harnesses |

## Read next

Start with [`AGENTS.md`](AGENTS.md), then the [documentation index](docs/README.md),
[`docs/DIRECTION.md`](docs/DIRECTION.md) and [`docs/STATUS.md`](docs/STATUS.md). The
complete design specification is
[`The Song of the Wanderer Spec.md`](The%20Song%20of%20the%20Wanderer%20Spec.md).

## License

TBD.
