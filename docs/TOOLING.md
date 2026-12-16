# Tooling and quality utilities

The game is a content project. The difference between a coherent world and an
unmaintainable pile of JSON is the tooling. These are first-class deliverables with
acceptance tests, not side projects.

## 1. Principles

1. **Machine-readable output.** Every check supports `--json` and a stable exit code, so
   CI and agents can consume it.
2. **Same rules everywhere.** The linter, the registry, the studio, and the tests share
   one set of schemas and validators. No second implementation.
3. **Read-only by default.** Tools never edit content. Generators create new files; nothing
   silently rewrites prose.
4. **Fast feedback first.** Tier 1 checks run in seconds; expensive analysis is nightly or
   on demand.
5. **Explain the failure.** Every error names the file, the ID, and the rule broken.

### 1.1 Current loop (M9h, 2026-12-06)

The map cockpit replaced the Port/Place pages; the page-screen budgets and the
fifteen-screen fold are retired. `ui:check` measures nine current surfaces — the map
cockpit, a crossing, the four dedicated ledgers (Journal, People, Caravan, Settings), a
scene and the Roads passage sheet — at 1280 and 768, and reads the place card through the
map's own card seam in the same page load. The Roads sheet is opened in its own-pace plus
scheduled state and measured as its panel's content/visible fit ratio, so a clipped or
internally scrolling two-section list fails. `pnpm roads:capture` writes that state at
both widths under `docs/playtests/plan-v12/`, and `pnpm run-over:capture` writes the run-over
card there too. The chart keeps its size when a hovered mark
opens a reading.
A declared screen with no caller, or a retired screen id in the store or the budgets,
fails `guardrail-audit`.

| Tier      | Command                      | Use                                                                                                                                                                                                                                                                                                        |
| --------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edit      | `pnpm check:fast`            | Typecheck, lint, content lint, continuity, locale and docs in seconds                                                                                                                                                                                                                                      |
| Edit      | `pnpm check:dev`             | `check:fast` plus the whole suite without coverage, 55 s measured; the inner loop for source edits                                                                                                                                                                                                         |
| Measure   | `pnpm test:coverage`         | The suite with v8 coverage over `src/engine/**`, then `coverage:floors --check`; a floor slide fails the run and names the file and metric                                                                                                                                                                 |
| Measure   | `pnpm coverage:floors`       | Regenerate `tools/coverage-thresholds.json` from the last coverage run after adding or changing an engine module                                                                                                                                                                                           |
| Handoff   | `pnpm coverage:registry`     | Fail if any `src/engine/**` file has no floor, a floor names a file the tree no longer has, or an entry lacks its four numbers; runs inside `pnpm check`                                                                                                                                                   |
| Measure   | `pnpm deps:audit`            | `pnpm audit`; on demand, and needs the network, so it is not a gate                                                                                                                                                                                                                                        |
| Edit      | `pnpm test:changed`          | Vitest's changed set (`--changed HEAD`); on this tree it selects all 181 files because the barrels import everything, so it saves only the coverage pass                                                                                                                                                   |
| Edit      | `pnpm affected --run`        | Map the dirty tree to the exact gates; stops on the first failure                                                                                                                                                                                                                                          |
| Handoff   | `pnpm check`                 | All 53 gates, including `map:accuracy`, `road:audit`, `explore:audit`, `capture:check`, `test:coverage` (per-module floors), `guardrail-audit` and the live UI measurement. Measured 298 s on a quiet machine and 326.7 s with another process holding 30% of the CPU; §14 has the numbers and the budgets |
| Diagnosis | `pnpm check -- --sequential` | Same gates one at a time when parallel output is hiding a failure                                                                                                                                                                                                                                          |

`tools/simulate.ts` caches the validated content index and parsed scenarios in one-shot
runs, so a suite that runs many scenarios loads the packs once. Watch mode deliberately
skips that cache so content edits are seen on the next run.

### 1.2 Skills

The skills are the routing layer for this repository: each one carries the rules and the
pitfalls of one area, so an agent loads a page instead of re-deriving them. They are canonical
in `.agents/skills/` and mirrored to every harness directory by `pnpm skills:sync`
(`skills:check` fails if a mirror drifts or a harness-only skill exists). Load the one for the
area you are about to touch **before** editing — the descriptions below are the trigger.

| Skill                 | Load when                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| `sotw-context`        | At the start of any session here, and before ending one — bootstrap, resume, hand off.                   |
| `sotw-milestone`      | Implementing a milestone task or moving the project to the next milestone.                               |
| `sotw-design`         | Changing design docs, the protagonist's rules, region scope, or a decision a future agent could reverse. |
| `sotw-history`        | Before writing anything that names a real place, date, people, event, deity or person.                   |
| `sotw-world`          | Eras, regional phases, events, propagation, rumours, destination states, route changes.                  |
| `sotw-character`      | A person must persist, move, change, reappear, die or be remembered across years.                        |
| `sotw-content`        | Adding, renaming or validating anything under `src/content`.                                             |
| `sotw-narrative-room` | One narrative pass: story, card, brief, draft, critique, revision, acceptance.                           |
| `sotw-ui`             | `src/ui`, `src/store`, screens, player-facing views, accessibility, truth-vs-knowledge.                  |
| `sotw-save`           | `GameState`, persistence, versioning, migrations, golden saves.                                          |
| `sotw-scenario`       | New engine behaviour that needs a scenario, or a regression that needs one.                              |
| `sotw-qa`             | Running or extending the checks, or when one fails and the cause is not obvious.                         |
| `sotw-assets`         | Adding, reviewing, sourcing or wiring any image or sound.                                                |

`pnpm task:brief` prints the skill count and points here, so session start cannot forget them.

## 2. Tool catalog

| Command                                                                                                                                      | Purpose                                                                                                                                                                                                                                                              | Milestone                  | Status                 |
| -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ---------------------- |
| `pnpm content:lint`                                                                                                                          | Schema, IDs, provenance, references, script readings, player-facing copy, fact citations                                                                                                                                                                             | M0 (shallow) → M5 (full)   | **Done**               |
| `pnpm content:build`                                                                                                                         | Validate all packs, write the deterministic index and entity budget                                                                                                                                                                                                  | M1, extended M8            | **Done**               |
| `pnpm typecheck` / `lint` / `test`                                                                                                           | Code health                                                                                                                                                                                                                                                          | M0                         | **Done**               |
| `pnpm simulate -- --scenario <id>`                                                                                                           | Run a headless scenario                                                                                                                                                                                                                                              | M1                         | **Done**               |
| `pnpm playtest:build`                                                                                                                        | Replay checkpoint scenarios into browser-loadable saves (`playtest.html`)                                                                                                                                                                                            | M4                         | **Done**               |
| `pnpm playtest:review`                                                                                                                       | Scenario replay + content heuristics for the eight feedback dimensions, including abrupt handoffs and repeated openings                                                                                                                                              | M4b                        | **Done**               |
| `pnpm save:inspect <file>`                                                                                                                   | Human-readable state dump                                                                                                                                                                                                                                            | M1                         | **Done**               |
| `pnpm save:diff <a> <b>`                                                                                                                     | Diff two saves by entity                                                                                                                                                                                                                                             | M8                         | Planned                |
| `pnpm save:migrate <file> --to <v>`                                                                                                          | Apply migrations to a save                                                                                                                                                                                                                                           | M1, extended               | **Done**               |
| `pnpm timeline:validate`                                                                                                                     | Phase gaps, overlaps, transitions, season tiling, observances, visibility                                                                                                                                                                                            | M5                         | **Done**               |
| `pnpm timeline:view`                                                                                                                         | HTML timeline of phases and events                                                                                                                                                                                                                                   | M8                         | Planned                |
| `pnpm content:graph`                                                                                                                         | Export dialogue, arc, route, and event graphs                                                                                                                                                                                                                        | M8                         | Planned                |
| `pnpm coverage`                                                                                                                              | Structural coverage, thin roads, orphan characters, unreachable pools                                                                                                                                                                                                | M8                         | **Done (v1)**          |
| `pnpm content:continuity` / `pnpm continuity [save]`                                                                                         | Fact contradictions, dates, ages, locations, dead speakers, object uniqueness                                                                                                                                                                                        | M6, hardened M8            | **Done**               |
| `pnpm simulate:long -- --years 200 --seeds 10`                                                                                               | Fast-forward the world, assert invariants; `--json`, `--runs` for determinism                                                                                                                                                                                        | M8                         | **Done**               |
| `pnpm golden:saves`                                                                                                                          | Replay every scenario, write a golden save corpus and round-trip each save                                                                                                                                                                                           | M8                         | **Done**               |
| `pnpm simulate:personas`                                                                                                                     | Auto-play trader, curious, helper; report destinations, scenes, arcs, languages, money                                                                                                                                                                               | M8                         | **Done**               |
| `pnpm balance:audit`                                                                                                                         | Price bands, route cost, contract profit and language exposure against thresholds                                                                                                                                                                                    | M7                         | **Done**               |
| `pnpm new:pack` / `new:region` / `new:destination` / `new:character` / `new:arc` / `new:event` / `new:object` / `new:route` / `new:scenario` | Fixture-only, schema-valid scaffolds with fictional provenance; never added to a manifest                                                                                                                                                                            | M8                         | **Done**               |
| `pnpm model:check`                                                                                                                           | Wants reach scenes, contracts, choice ids, callbacks, ties, promise direction, closing beats, terminal flags                                                                                                                                                         | M4b                        | **Done**               |
| `pnpm prose:lint`                                                                                                                            | First person in narration, anachronisms, British spellings, stale time anchors, beat length, voice ceilings, probe-only nodes                                                                                                                                        | M4b                        | **Done**               |
| `pnpm prose:ledger`                                                                                                                          | Ledger framing in two scopes: authored copy shaped as a debt, a repayment or a purchase, and design pages that plan a story as a market (return on investment, cost-benefit, the economy of favours, leverage). Texture (a toll, a wage, a price at a stall) passes. | M9n                        | **Done**               |
| `pnpm prose:hindsight`                                                                                                                       | A speaker in quoted speech stating what will happen to a place, a kingdom or a way of life                                                                                                                                                                           | M9n                        | **Done**               |
| `pnpm prose:beats`                                                                                                                           | Main-thread beats (`dlg.act<N>.*`) in every act above five sentences; prints how many sit above the aim of three                                                                                                                                                     | M9n                        | **Done**               |
| `pnpm history:claims`                                                                                                                        | A provenance block with an unknown status, or a documented or strongly-supported claim with no source                                                                                                                                                                | M9n                        | **Done**               |
| `pnpm price:check`                                                                                                                           | Every named price matches a money effect, or is allowlisted with a reason                                                                                                                                                                                            | M4b                        | **Done**               |
| `pnpm content:guard`                                                                                                                         | Mechanics fingerprint; prose edits free, mechanics need `--update --reason`                                                                                                                                                                                          | M4b                        | **Done**               |
| `pnpm invariant:check`                                                                                                                       | Gate tax, room, lesson, cloth, toll, rope and route unlock by choice id                                                                                                                                                                                              | M4b                        | **Done**               |
| `pnpm task:brief [--json]`                                                                                                                   | Resolves STATUS.md's active task against its milestone file; prints that task's open acceptance, tree, gates, scenarios                                                                                                                                              | M8c                        | **Done**               |
| `pnpm ask "words"`                                                                                                                           | Full-text over content, scenarios and docs with file:line                                                                                                                                                                                                            | M4b                        | **Done**               |
| `pnpm entity <id>`                                                                                                                           | Definition, source file, wants, ties, scenes, node ids                                                                                                                                                                                                               | M4b                        | **Done**               |
| `pnpm flag <flag>` / `pnpm impact <id>`                                                                                                      | Writers and readers; reverse dependencies by area                                                                                                                                                                                                                    | M4b                        | **Done**               |
| `pnpm content:workbench <id>`                                                                                                                | Mechanics, ids, flags, scenarios, prose and guard in one view                                                                                                                                                                                                        | M4b                        | **Done**               |
| `pnpm storylet:matrix`                                                                                                                       | Destination pools, generated road decks, arc scenarios and the travel/no-mystery paths; exits non-zero on any problem                                                                                                                                                | M9                         | **Done**               |
| `pnpm lore:matrix`                                                                                                                           | Languages, interpreters, intelligibility edges, institutions, economies, contracts and knowledge lessons; exits non-zero on a missed wiring                                                                                                                          | M9                         | **Done**               |
| `pnpm cast:matrix`                                                                                                                           | Cast tiers, appearance and presence, arc ending reachability and situation routes; exits non-zero on any problem                                                                                                                                                     | M9                         | **Done**               |
| `pnpm destination:matrix`                                                                                                                    | Destination × phase activity counts, texture stubs and unknown day/night event refs; exits non-zero on any problem                                                                                                                                                   | M9                         | **Done**               |
| `pnpm scene:preview <id>`                                                                                                                    | Visible text and answers with flags, regard and language forced                                                                                                                                                                                                      | M4b                        | **Done**               |
| `pnpm manuscript [character]`                                                                                                                | Read every scene as a script, no save or browser                                                                                                                                                                                                                     | M4b                        | **Done**               |
| `pnpm coverage:choices`                                                                                                                      | Nodes and answers no checked-in scenario touches; an unaccepted answer or a stale baseline entry fails                                                                                                                                                               | M4b                        | **Done**               |
| `pnpm coverage:reach`                                                                                                                        | Untried answers per scene, raw and chain-resolved across the whole condition conjunction; `--list` prints per-choice verdicts                                                                                                                                        | M8c                        | **Done**               |
| `pnpm stranded:audit`                                                                                                                        | Every destination × health, purse, food, water, hold (empty, each good, heavy, full-capacity, mixed) and (season, phase) day with no legal command that changes money, health, supplies, inventory, place or the clock; the same enumeration is a test               | M9                         | **Done**               |
| `pnpm depth:audit`                                                                                                                           | Condition and effect atoms no slice content uses; read-only report                                                                                                                                                                                                   | M7                         | **Done**               |
| `pnpm why:is <kind>:<id>`                                                                                                                    | Atom-level “why is this available?” for a dialogue, route, event or beat; `--state <save>`, `--json`                                                                                                                                                                 | M8b                        | **Done**               |
| `pnpm economy:audit`                                                                                                                         | Same-day trade margins per weight and route day, against the documented ceiling                                                                                                                                                                                      | M7                         | **Done**               |
| `pnpm affected [--run] [--json]`                                                                                                             | Changed files → exact checks; `--run` executes them and stops at the first failure                                                                                                                                                                                   | M8c                        | **Done**               |
| `pnpm docs:sync` / `docs:check`                                                                                                              | Generated cast, facts, flags, scenes and prices; verified, not remembered                                                                                                                                                                                            | M4b                        | **Done**               |
| `pnpm new:dialogue <id> <speaker>`                                                                                                           | Contract skeleton that fails the model gate until filled                                                                                                                                                                                                             | M4b                        | **Done**               |
| `pnpm art:ledger`                                                                                                                            | Beat plates missing, stale ledger keys, debt total and debt by pool                                                                                                                                                                                                  | M4b                        | **Done**               |
| `pnpm art:ledger --check`                                                                                                                    | Every plate is reviewed or named in the bounded legacy list; verdict, prose hash and passage coverage are checked; `--strict` audits the legacy list                                                                                                                 | M9-T08b                    | **Done**               |
| `pnpm art:sheet <passage>`                                                                                                                   | Prints a passage's prose and its beat plates together, with each plate's verdict, for a review against the prose                                                                                                                                                     | M9-T08b                    | **Done**               |
| `pnpm art:ownership`                                                                                                                         | Per-scene-type hue, chroma, value, warm/cool, bright-edge and light-direction bands from the shipped plates; inventory and quarantined repaint checks                                                                                                                | Art ownership              | **Done**               |
| `pnpm ui:check`                                                                                                                              | One picture component, one map renderer, the one place card, the market as a cockpit sheet, live 1280/768 budgets; no Page/Place/Market page contracts                                                                                                               | M9f/M9g                    | **Done**               |
| `pnpm map:accuracy`                                                                                                                          | One projection, place-mark alignment, terrain and water ground, distance scale and fog grid                                                                                                                                                                          | M9d                        | **Done**               |
| `pnpm road:audit`                                                                                                                            | Archetype and variant breadth, route decks, 1–2 draws per leg, ground, patrol and thread-gated scripted placement, save round-trip                                                                                                                                   | M9f                        | **Done**               |
| `pnpm explore:audit`                                                                                                                         | Fogged-point unknown travel, water/terrain cancellation, learned fog and authored landfall                                                                                                                                                                           | M9h                        | **Done**               |
| `pnpm guardrail-audit`                                                                                                                       | Every gate in `pnpm check` belongs to the current direction; no retired page gate survives                                                                                                                                                                           | M9                         | **Done**               |
| `pnpm task:finish`                                                                                                                           | Refuses a missing/closed active task; runs check, build and docs, then the close-out checklist                                                                                                                                                                       | M8c                        | **Done**               |
| `pnpm coverage [--strict] [--json] [--fail-on none,error,warning]`                                                                           | Baseline-aware coverage; an unaccepted finding fails, a stale entry and a passed review date are reported                                                                                                                                                            | M8c, situations M8b        | **Done**               |
| `pnpm coverage -- --update --reason "…"`                                                                                                     | Rebaseline coverage from the current warnings; the reason is required                                                                                                                                                                                                | M8c                        | **Done**               |
| `pnpm copy:check` / `copy:review`                                                                                                            | `copy:check` is baseline-aware and fails on unaccepted warnings; `copy:review` prints the full report                                                                                                                                                                | M8c                        | **Done**               |
| `pnpm schema:export` / `schema:check`                                                                                                        | Derive `docs/design/schema.json` from Zod; one shared `$defs` table, every schema a `$ref`, drift fails                                                                                                                                                              | M8c                        | **Done**               |
| `pnpm region:status [--json]`                                                                                                                | Read-only readiness over the sixteen common region deliverables; knowledge reads facts, rumors, teaching dialogue and the dossier section                                                                                                                            | M8c                        | **Done**               |
| `pnpm simulate -- slice-act-one`                                                                                                             | The canonical whole-slice regression: opening, Ugarit, Cyprus, Emar and the return leg                                                                                                                                                                               | M8c                        | **Done**               |
| `pnpm factory new, variants, audit, check`                                                                                                   | Scaffold, expand authored recipes, audit coverage, gate placeholders                                                                                                                                                                                                 | M4b                        | **Done**               |
| `pnpm ambient:check`                                                                                                                         | Day/night/travel coverage, deterministic selection, no consecutive repeat                                                                                                                                                                                            | M4b                        | **Done**               |
| `pnpm canon:check`                                                                                                                           | Every design document declares canon or draft; canon is in the register; canon JSON parses and every fact row has an id and a taughtBy list                                                                                                                          | M4c, extended M5           | **Done**               |
| `pnpm story:new` / `story:check`                                                                                                             | Seven-stage story scaffolds; outline, scenes, characters, endings, coverage                                                                                                                                                                                          | M4c                        | **Done**               |
| `pnpm card:new` / `card:sync` / `card:check`                                                                                                 | Conversation cards as data, rendered; node ids and effect kinds verified                                                                                                                                                                                             | M4c                        | **Done**               |
| `pnpm clarity:audit`                                                                                                                         | Pronoun, bare answer, narrator knowledge, time jump; allowlist for deliberate mystery                                                                                                                                                                                | M4c                        | **Done**               |
| `pnpm copy:review` / `copy:check`                                                                                                            | AI-slop errors, vague/generic warnings, thin scene contracts; full report and structure view                                                                                                                                                                         | M7                         | **Done**               |
| `pnpm room:brief`                                                                                                                            | Budgeted brief per story or scene, with an explicit "not included" list                                                                                                                                                                                              | M4c                        | **Done**               |
| `pnpm bench:snapshot` / `diff` / `check`                                                                                                     | Twelve approved pages; a change needs a dated, reasoned re-approval                                                                                                                                                                                                  | M4c                        | **Done**               |
| `pnpm locale:extract` / `locale:check`                                                                                                       | Catalog of every player-facing key; missing, extra and drifted values fail the gate                                                                                                                                                                                  | M8                         | **Done**               |
| `pnpm assets:check`                                                                                                                          | Missing asset IDs, fallback coverage                                                                                                                                                                                                                                 | M8                         | Planned                |
| `pnpm audio:build`                                                                                                                           | Download/cache CC0 beds, generate long-form beds and melodic cues, normalize, write the audio manifest                                                                                                                                                               | M4 exploratory / M18 final | **Done (exploratory)** |
| `pnpm audio:check`                                                                                                                           | Audio IDs, files, declared durations, 90-second loop-bed floor, licenses, source records                                                                                                                                                                             | M4 exploratory             | **Done**               |
| `pnpm perf:budget`                                                                                                                           | Content load, save round trip, save size, 200-year run, bundle gzip                                                                                                                                                                                                  | M8                         | **Done**               |
| `pnpm studio` / `studio:serve`                                                                                                               | Read-only entity browser, graphs, situation routes and a live save/derived/truth/knowledge inspector                                                                                                                                                                 | M8, situations M8b         | **Done**               |

### 2.1 Measured budgets

`content/perf-budgets.json` holds the enforced ceilings. `pnpm perf:budget` measures on
this machine and exits non-zero above any of them; the bundle row is skipped with a note
when `dist/assets` does not exist (run `pnpm build` first).

| Measure             |          Budget | Last measured |
| ------------------- | --------------: | ------------: |
| Content load        |         3,000ms |         249ms |
| 25 save round trips |           250ms |           2ms |
| Largest save        | 2,500,000 bytes |   1,401 bytes |
| 200-year simulation |        30,000ms |          32ms |
| Bundle gzip         |   400,000 bytes | 290,564 bytes |

The save figure is the initial slice save; the long-run checkpoints carry the larger
world. These are measurements, not targets: a machine that misses them should be
investigated before the budget is raised.

`pnpm check` runs `perf:budget` after the parallel phase, alone. The content load reads
0.25–0.35 s on an idle machine and 3.6–5.0 s when the suite's ten workers and three other
gates share it, so a contended reading fails the 3,000 ms ceiling for a reason that is not
content; the gate is measured on its own and every ceiling is unchanged.

The check's worker cap now reaches the suite: `pnpm run test:coverage -- --maxWorkers=N`
appended the flag to the floors tool at the end of the script, so vitest kept every core;
`tools/check.mjs` runs the suite and the floors step itself and passes the cap to `vitest`.

`pnpm build` clears `dist/`. Run `pnpm studio` after a build, then `pnpm studio:serve`;
the server reads the generated page once at startup.

### 2.2 The room review

The narrative room's deterministic editors run in `pnpm check` (`story:check`, `card:check`,
`clarity:audit`, `copy:check`, `prose:lint`, `bench:check`). The editorial half is written down, not
remembered: every approved story carries `## Human want and values`, `## Reader` and
`## Review`, and `pnpm story:check` requires all three. `## Human want and values` names who
wants what, what they will not do to get it, and the value at stake, in the words of
`docs/design/writing-guardrails.md` §6; an empty or missing section fails, and a story planned
as a market is caught by `pnpm prose:ledger`. `## Reader` states what the story assumes and what it
must teach the reader in `docs/design/07-player.md`; `## Review` records the date, the
scenes read, the reader-test verdict, findings, fixes and open items with owners. A
content pass re-reads the existing stories through the room as well as drafting new ones;
the independent critique sees only the brief and the draft, and applies the reader test
before taste.

Every gate's predicate has a deliberately broken fixture in `tools/gates.test.ts`, run by
`pnpm test`. Fixtures live only in that file: they cannot enter a pack, the manuscript or
a generated table, and a gate that stops checking fails the suite by expected message.

`pnpm check` runs the independent gates through `tools/check.mjs` with bounded
parallelism (four by default, or `CHECK_CONCURRENCY`). `--sequential` preserves the old
one-at-a-time order when a failure needs isolation; `--json` reports one record per gate.
The exit status is still non-zero if any gate fails, and failed gate output is printed in
full after the summary.

### 2.3 Guardrails that force a look

The M9-T08b guardrails do not judge prose, pictures or layout by themselves. They make the
human look unavoidable and make a regression fail:

- **Plate review.** Every plate is reviewed in `content/art-reviews.json` with
  `depicts`, `excludes`, `reviewedAgainst` (passage keys and prose hashes, or
  `plate:<id>` and the alt hash for a standalone plate), `verdict` and `residuals`.
  `backlogSeal` hashes the exact sorted legacy set and `backlogCap` bounds it; the legacy
  set is empty and all 265 catalogued plates carry a review record (ADR-0050). A record is
  not a fresh human look: residual art debt stays named in STATUS.
  `pnpm art:ledger --check` fails a new unreviewed plate, a changed seal, a missing
  per-plate or catalog reason, a grown legacy list, a prose or alt hash that changed
  since review, and a plate used by a passage not in `reviewedAgainst`. `--strict` fails
  any legacy entry without a verdict and now holds at zero. `pnpm art:sheet <passage>`
  prints the prose and its beat plates together. The gate cannot say whether a picture is
  right; it records that a look happened against this prose and names the doubts that made
  the verdict a residual.
- **One picture.** `<ArtPlate>` owns the frame and the measure. `ui:check` scans every UI
  file for a direct reading `<img>`, rejects inline width, height or aspect ratio, rejects
  a size class or inline style passed to `ArtPlate`, and holds an exact table of the seven
  permitted picture and thumbnail declarations. A new picture height is a gate failure.
- **Dialogue shape.** `model:check` rejects a repeat node reachable on the first visit, a
  choice naming a person or fact the traveller has no condition to know, a scene event
  with no place, a probe that does not return to its hub or declare `ending`, an
  effect-bearing choice with no `outcome`, and an unreferenced object.
- **New-content definition of done.** `destination-matrix` requires a dossier, hero,
  one plate per intro beat, two placed cast, lon/lat and schematic positions, night art
  and text, and provenance. A road no longer requires a fixed waypoint event; the route
  deck owns its generated variants. A recurring character needs a portrait, a scene and a
  place. `content-lint` requires every dialogue to be reached by a checked-in scenario or
  to carry a dated quality-baseline reason.
- **Measured layout.** `content/ui-budgets.json` holds ceilings only; it stores no
  recorded height. Every `pnpm ui:check` and `pnpm preflight:m9` run starts the real Vite
  app, opens `/measure.html` in headless Chrome or Edge, renders the map cockpit, its place
  card, a scene, the dedicated ledgers and the Roads sheet at 1280 and 768, and uses those
  live measurements in that same run. Every surface except Roads reports
  `scrollHeight / innerHeight`; Roads reports its dialog panel's `scrollHeight / clientHeight`
  (and width ratio), because its overflow is internal to the modal. `pnpm ui:measure`
  prints the numbers alone. `ui:check` fails a live height above its ceiling, a screen with no live
  measurement, an unparsed screen, a missing browser, or an unknown screen. In the same
  run it reads the reading over the chart for a chosen place: the chosen place is a store
  seam (`mapPlace`), set from the measure page's address, so the card is checked without a
  pointer. A card that names a price nobody told the traveller about, or that fails to say
  prices are learned by standing in the place, is a failure. No hand-recorded constant from
  an earlier date is trusted.
- **Local-map evidence.** `pnpm local:capture` opens `measure.html` with a `dest` query
  for each destination and writes that quarter at 1280 and 768 under
  `docs/playtests/plan-v12/local-<place>-<width>.png`. It uses the same Vite and headless
  Chrome path as the UI measurement; the page fixes the store state to one destination
  and hides only the first-run hint, so the chart itself is not covered. The 20 images are
  the visual evidence for the local-map audit, not a second renderer.

Each rule has a broken fixture in `tools/*.test.ts` that asserts the exact failure, so a
gate that stops checking fails the test gate even while production content is clean.

## 3. Content studio

A dev-only web app (or a guarded route in the game) for inspection and debugging. Read-only
at first; editing stays in files so diffs and reviews stay honest.

### 3.1 Entity browser

- Search by ID, type, region, phase, tag.
- Show references in and out (who mentions this character/event/route).
- Jump to source file and line.
- Show provenance and review status.

### 3.2 Graph viewers

- **Dialogue graph** — nodes, choices, conditions, language variants, dead ends.
- **Arc graph** — beats, branches, resolutions, failure states, successor links.
- **Route graph** — the travel map with modes, distance, pace, decks, gates and phase availability; no route requirement list.
- **Timeline** — eras, regional phases, world events, and their propagation arrows.
- **Faction graph** — obligations, conflicts, control.

### 3.3 State inspector

- Load a save or start at any date.
- View world truth and player knowledge side by side.
- Inspect a destination's derived state, market modifiers, available activities, cast.
- Inspect a character's itinerary, status, arc stage, relationships, beliefs.
- Explain why an event is eligible or not: which condition atom failed.
- Jump the calendar and re-evaluate.

### 3.4 Scene preview

- Run a scene without playing the whole game.
- Force language tiers, relationship bands, flags, and phase.
- See which choices appear and why.

### 3.5 Coverage and continuity dashboards

- Heat map of content per destination per phase.
- Orphaned characters, unreachable events, arcs without resolutions.
- Continuity violations with links to the offending entities.
- String coverage and locale gaps.

## 4. Validation pipeline

Layered, cheapest first:

| Layer            | Checks                                                       | Runs          |
| ---------------- | ------------------------------------------------------------ | ------------- |
| 1. Syntax        | JSON parses; no duplicate keys                               | Every change  |
| 2. Schema        | Zod validation; unknown keys rejected                        | Every change  |
| 3. Identity      | ID format, uniqueness, filename match                        | Every change  |
| 4. References    | Every ID resolves; no cross-pack cycles                      | Every change  |
| 5. Provenance    | Confidence vocabulary; sources present for historical claims | Every change  |
| 6. Temporal      | Dates within phases; no impossible ages; follow-ups resolve  | Merge         |
| 7. Continuity    | Facts, locations, statuses, objects, arcs                    | Merge         |
| 8. Coverage      | Reachability, orphans, phase completeness                    | Merge/nightly |
| 9. Playability   | Scenario suite; persona runs                                 | Merge/nightly |
| 10. Presentation | Prose lint, locale, assets, perf                             | Nightly/wave  |

A commit that fails layer 1–5 cannot merge. Layer 6–9 failures block a wave gate, not
necessarily every commit, but are reported continuously.

## 5. Coverage report

For each pack and region:

- destinations with no content in one or more phases,
- destinations missing climate, culture, language, religion, architecture, economy, or
  currency profiles,
- routes without segments or waypoints; waypoints without encounters or knowledge,
- events never eligible in any tested state,
- scenes unreachable from any event, activity, or route,
- dialogue nodes with no inbound path,
- characters never placed by any itinerary,
- characters missing position, allegiance, wants, fears, or reaction rules,
- characters appearing once with no narrative function,
- factions missing interests, territory, obligations, or phase states,
- factions with dangling members, territories, parents or currents; parent/current mismatches
  and cycles; conflicts naming a goal the target faction does not hold; duplicate
  institutional obligation ids,
- gates naming an action their place does not offer, a fee on a non-toll gate, a place action
  closed by a route gate, or a duplicate gate id on one host,
- major arcs with no reachable resolution,
- storylet pools with fewer than N entries,
- observances without a calendar; works without variants or knowledge paths,
- islands in the route graph,
- languages with no learning path,
- goods with no market,
- journal/codex entries never granted,
- historical entities without provenance,
- shared profiles copied into a local entity instead of referenced.

Coverage is not "100% or fail". It is a map of where the world is thin.

## 6. Simulation

### 6.1 Scenario runner

A scenario is a JSON file:

```json
{
  "id": "scenario.slice.crossing",
  "seed": "slice-001",
  "start": { "date": "1230-04-01", "location": "dest.ugarit", "money": 120 },
  "commands": [
    { "type": "buy", "item": "good.grain", "quantity": 4 },
    { "type": "travel", "route": "route.ugarit-cyprus", "mode": "mode.open" },
    { "type": "resolveEncounter", "choice": 0 }
  ],
  "assert": [
    { "path": "player.location", "equals": "dest.cyprus" },
    { "path": "narrative.relationships.char.ugarit.amnit.trust", "equals": 2 }
  ]
}
```

Paths are read against the state with dotted segments. A key may itself contain dots
(`narrative.relationships` is keyed by character id), so the resolver matches the longest
key at each step instead of splitting blindly. Choices are addressed by **stable id** (`chooseChoice {choiceId, dialogue, node}`).
Numeric `chooseDialogue` remains for compatibility, but a scenario that names an answer
must not start testing a different one when prose reorders the list. A missing id is
rejected with the pending node and the available ids.

The runner prints a trace on failure and supports snapshot assertions on state and events.
`pnpm simulate -- slice-crossing` runs `src/engine/scenarios/slice-crossing.json` against
the authored content.

The run fails if any step is rejected unless the scenario declares `expectRejected` with
exactly that count. This keeps a stale command from silently drifting onto a different
pending scene while the scenario still reports green.

### 6.2 Long-run simulation

Fast-forwards the authored timeline with no player:

- advances day by day (or in safe jumps),
- fires scheduled and condition-driven events,
- propagates to regions, markets, routes, factions, characters,
- generates descendants at time jumps,
- checks invariants every N days.

Invariants:

- no character in two places,
- no dead character acting,
- no event before its date or outside its phase,
- no route in use while closed,
- no migration without origin and destination,
- no fact contradicted without an authored revision,
- prices within authored bands,
- every phase reachable and exited,
- no unbounded event loops,
- save/load equality at random checkpoints.

### 6.3 Persona auto-play

Three simple policies exercise content:

- **Trader** — maximizes profit, minimizes risk, ignores mystery.
- **Curious** — explores, talks, learns languages, follows rumors.
- **Helper** — accepts costs to help characters and refugees.

Reports: destinations visited, scenes seen, arcs advanced, languages reached, money curve,
time spent, content seen vs authored. Used for pacing and coverage, not as a substitute
for human play.

### 6.4 Balance

Monte Carlo over seeds:

- market price distributions and arbitrage outliers,
- route duration and risk distributions,
- language tier timing under normal play,
- contract profitability,
- travel frequency and time-to-next-destination.

## 7. Authoring generators

There is one scaffolder: `pnpm factory`. `pnpm new:dialogue` delegates to it.

```
pnpm factory -- new <kind> <id>                     # dry run; add --write to create
pnpm factory -- variants <recipe> --count N --seed S
pnpm factory -- audit [--json]                      # coverage and gaps
pnpm factory -- check                               # the gate
```

Kinds: `ambient`, `event`, `dialogue`, `journal`, `codex`, `character`, `destination`,
`route`, `arc-brief`. An arc brief writes `docs/design/arcs/<id>.md`; there is no runtime
`ArcDef` before M6.

Rules:

- **Authored fragments only.** A recipe in `tools/factory/recipes/*.json` declares the
  kind, output pack, defaults and variant rows. A row may name a culture, an art ID and
  tags; the factory copies the rest. It makes no model calls and invents no canon.
- **Dry run by default.** `--write` refuses to overwrite an existing file. IDs come from
  the recipe id plus the row slug, and the file name is the last segment, so the content
  linter and the factory cannot disagree about a path.
- **Validated before written.** Every generated entity is parsed by the same Zod registry
  as `content:lint`. Variant order is deterministic for a seed.
- **Placeholders fail.** Scaffolds and recipes contain `TODO:` until a person fills them;
  `factory:check` rejects a shipped placeholder, a duplicate id and a non-deterministic
  recipe. `check` also rejects TODO in any content JSON.
- **Coverage is a gate, not a dashboard only.** `ambient:check` fails when a destination
  culture lacks four day or four night observations, a route lacks six travel
  observations, a destination lacks daytime or night events, or selection repeats on
  consecutive days over a 30-day sample.

`pnpm new:*` still covers pack, destination, character, arc, event and region scaffolding
for M8. Those generators never invent canon either; every generated prose field is
`TODO:` and fails the same check.

## 8. Prose and locale tools

### 8.1 Prose lint

- anachronism list (modern technology, bureaucracy, psychology, economics),
- banned register (thee/thou, "okay", "unit", "sir" outside appropriate contexts),
- repeated sentence openings and filler,
- readability and sentence length outliers,
- "as you know" exposition markers,
- mystery violations ("you are a god", definitive claims),
- modern national identities applied to ancient peoples.

### 8.2 Locale

- extract every string with a stable key,
- detect hard-coded JSX strings,
- validate placeholders match across locales,
- detect text expansion overflow in key screens,
- keep a glossary of names and forms of address that must not be translated literally.

## 9. Save tools

- **inspect** — readable dump by slice, with unknown fields highlighted.
- **diff** — entity-level differences, including derived-vs-stored warnings.
- **migrate** — apply the chain to a fixture; supports dry run.
- **fuzz** — random command sequences, save/load every N commands, assert equality.
- **corpus** — golden saves from every milestone, loaded in CI.

## 10. Asset manifest

Content references `art.*` and `audio.*` IDs. The manifest maps IDs to files and fallback
descriptors. Missing assets render a labeled placeholder in dev and a neutral fallback in
production. `assets:check` fails if a shipped scene references an unknown asset without a
fallback.

The exploratory audio manifest is `assets/audio/manifest.json`, with `audio:check` as its
offline gate. `audio:build` is the authoring path and needs ffmpeg and network access; a
playthrough needs neither.

## 11. CI tiers

The measured tiers are in §14. The shape as it stands (2026-12-12):

| Tier | When           | Command              | Contents                                                                                 | Measured                  |
| ---- | -------------- | -------------------- | ---------------------------------------------------------------------------------------- | ------------------------- |
| 0    | Every edit     | `pnpm check:fast`    | typecheck, lint, content lint, continuity, locale, docs                                  | 4–6 s                     |
| 1    | Every edit     | `pnpm check:dev`     | tier 0 plus the whole suite without coverage                                             | 55 s                      |
| 2    | Before handoff | `pnpm check:stage`   | every gate except coverage, the a11y sweep and `ui:check`, plus the suite; not a handoff | 150 s (measured 72 s)     |
| 3    | Before handoff | `pnpm check`         | all 53 gates, including the coverage floors and the live 1280/768 measurement            | 298 s quiet, 327 s loaded |
| 3    | Merge to main  | `pnpm check:merge`   | full gates plus three seeded 200-year runs, then build and playtest pre-passes in CI     | > 5 min                   |
| 4    | Nightly        | `pnpm check:nightly` | full gates, golden corpus, 200y × 10, personas; artifact uploaded                        | < 60 min                  |
| 5    | Wave gate      | manual               | human playtests, historical review, accessibility, full save matrix                      | —                         |

## 12. Tool acceptance criteria

A tool is done when:

- it has a single documented command,
- it supports `--json`,
- it has a non-zero exit code on failure and zero on success,
- its rules are shared with the runtime where applicable,
- it has tests, including a deliberately broken fixture,
- it never mutates content unless it is an explicit generator,
- it is documented in this file and in `AGENTS.md` if used every session.

## 13. Build order

| Milestone | Tools                                                                                     |
| --------- | ----------------------------------------------------------------------------------------- |
| M1        | content:build, simulate, save:inspect, save:migrate, full content:lint                    |
| M5        | timeline:validate, propagation trace, phase inspection in tests                           |
| M6        | content:continuity v1, recurrence auditor, arc validation                                 |
| M7        | faction/culture/economy validators, balance v1                                            |
| M8        | studio, coverage, long-run, personas, graph exports, generators, prose/locale/assets/perf |

Tools not listed for a milestone are not built early. If a check is needed sooner, add it
to an existing tool.

## 14. Check tiers and what they cost (measured 2026-12-12)

The gate is 53 checks. Two of them own the wall time, and the other 51 finish in seconds.
The tiers let an edit skip the two that only a handoff needs. No gate is removed, skipped
or loosened: `pnpm check` still runs all 53, including `test:coverage` with its per-module
floors and the whole accessibility sweep.

### 14.1 The commands

| Tier | Command                                  | Contents                                                                    | Budget |
| ---- | ---------------------------------------- | --------------------------------------------------------------------------- | -----: |
| 0    | `pnpm check:fast`                        | typecheck, lint, content lint, continuity, locale, docs                     |   10 s |
| 1    | `pnpm check:dev`                         | tier 0 plus the whole suite without coverage                                |   70 s |
| 2    | `pnpm check:stage`                       | every gate except `test:coverage`, `ui:a11y` and `ui:check`, plus the suite |  150 s |
| 3    | `pnpm check`                             | all 53 gates                                                                |  340 s |
| 4    | `pnpm check:merge`, `pnpm check:nightly` | tier 3 plus long simulation                                                 |      — |

`check:stage` is not a handoff. The run prints that line itself, and `AGENTS.md` still
requires `pnpm check` before a handoff.

The tier lists live in `tools/check.mjs`; the `stage` exclusions and the path map live in
`tools/check-tiers.json`, so the router and the tier cannot disagree.
`tools/check-tiers.test.ts` fails if the gate list, the tier map, the budgets or the
recorded durations drift apart.

### 14.2 Measured, then and now

| Measure                              | Time                                                     |
| ------------------------------------ | -------------------------------------------------------- |
| `check:fast` (6 gates)               | 4–6 s                                                    |
| `pnpm test` (205 files, 3 283 tests) | 49 s quiet, 56 s beside the other gates                  |
| `pnpm check:stage` (51 gates)        | 72 s                                                     |
| `test:coverage`                      | 195 s quiet, 268 s beside the browser sweep              |
| `ui:a11y` alone                      | **228 s** (126 surfaces, 2 194 controls)                 |
| `ui:a11y` inside the full run        | 271 s (quiet machine), 325 s under outside load          |
| `pnpm check`                         | 298 s quiet, 326.7 s loaded, **275.5 s** on the last run |

The 298 s figure that started this work was taken on a quiet machine. This machine is not
always quiet: on 2026-12-12 another process held about 30% of the CPU and every gate cost
more, `ui:check` 42 s → 105 s and `format:check` 20 s → 100 s. Compare runs taken under
the same load, and expect the a11y gate to be the one that moves.

### 14.3 The a11y sweep is the binding gate

`ui:a11y` walks 126 surfaces at two widths and is 228 s alone. The full run cannot finish
before it, so it is the floor of every full run. Two attempts to cut it were measured and
both were dropped:

- **Two width gates** (`ui:a11y:1280` and `ui:a11y:768`): built, passed, and made the run
  **405 s** — 107 s worse than 298 s. Each gate starts its own Vite server and its own
  browser, and both run beside the suite. Between them the two gates covered exactly the
  same 126 surfaces (63 + 63, 2 194 = 1 127 + 1 067 controls, 88 images, 6 582 text pairs,
  2 330 focus indicators, 1 874 Tab stops, 72 activations), so the split was correct and
  simply not faster. Rejected on the wall time, not on the coverage.
- **Lanes inside one process** (two browsers per width, half the surfaces each): one width
  fell to 110 s, but Tab activations moved from 72 to 75 and one map control was reported
  as doing nothing when activated. The walk no longer measured the same thing, so the
  change was reverted.

What is left is honest: the sweep costs 228 s, and only a handoff pays for it.

### 14.4 Longest first

`tools/check-timings.json` holds one duration per gate, written by `pnpm check -- --record`.
The run starts the longest gate first. On 2026-12-12 the last full run had `ui:a11y` at
273.9 s and finished at 275.5 s; the loaded run before it had `ui:a11y` at 325.0 s and
finished at 326.7 s. The schedule wastes about two seconds instead of about a hundred.

### 14.5 Budgets

`content/check-budgets.json` holds the four budgets above, and every run prints its wall time,
its five slowest gates and the two figures the budget is read from
([ADR-0097](DECISIONS/ADR-0097-the-tier-budget-is-read-at-reference-speed.md)):

- **work** — the gates' durations at the concurrency the tier runs at: the solo gates one at a
  time, the rest divided by `concurrency`.
- **at reference speed** — `work / factor`, where `factor` is the run's own inflation:
  `sum(gate seconds) / sum(recorded seconds)` against `tools/check-timings.json`, the fastest
  each gate has been read here. `pnpm check -- --record` keeps the smaller of the two, so a
  slow run never overwrites a fast record.

The probe in `tools/machine-speed.mjs` is printed beside it as supporting evidence, not as the
factor: it read 1.06× while `ui:a11y` ran 1.33× slower than its own best, because the sweep's
cost is Chromium and Vite and the probe measures a Node start, CPU and reads.

The budget is compared with the second figure. `full` is the 195–260 s a11y sweep plus the solo
`perf:budget`, the rest across four slots and a small margin; `stage` keeps 150 s against a
measured 72 s, so it warns on a bad day rather than on a good one. On 2026-12-13 the same 53
gates on the same commit read 332.7–478.0 s of wall clock on this host, and the last two
consecutive runs read **391.4 s wall / 324.9 s at reference speed** and **376.4 s wall /
294.9 s**, both inside 340 s. A regression still shows, because it raises the work without
raising the factor.

### 14.6 The router

`pnpm affected --tier` prints the smallest tier that covers the change: `docs/` → 0,
`content/` → 2, `src/engine/`, `src/store/` and `src/ui/` → 3, anything unnamed → 3. It
reads the same `tools/check-tiers.json` the `stage` tier is built from, and named paths
answer without touching the worktree: `pnpm affected --tier docs/TOOLING.md`.

### 14.7 The escort gate — `pnpm escort:gate`

One command for the escort work, for the same reason the tiers exist: the full gate takes
five minutes, and signing a job, carrying a person, missing a deadline and finding them again
needs no art sweep, no 200-year run and no browser. `tools/escort-gate.ts` runs five steps
at the same time and prints one line per step, the ones that failed with their own output,
and a single summary line with the wall time.

| Step                    | What it proves                                                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| escort tests (`vitest`) | `src/content/slice-escort-land.test.ts` (Nebet, Teshub-milku, Tiwata), `src/content/slice-escort.test.ts` (Sibtu) and `src/engine/contracts.test.ts` (sign, pay once, repeatable reopen, forfeit, traveller set missing) |
| `content:lint`          | a contract, dialogue, event or item behind an escort that no longer resolves                                                                                                                                             |
| `model:check`           | a choice id, callback, promise or terminal flag the offer and the turn-in disagree on                                                                                                                                    |
| `prose:lint`            | an escort line over its voice ceiling, in the wrong POV, or older than its time anchor                                                                                                                                   |
| `price:check`           | a wage or forfeit named in prose that no money effect pays                                                                                                                                                               |

`--json` prints the same result as one object (`ok`, `mode`, `seconds`, `tests`, `steps`,
`skipped`, `notCovered`), so a hook or a CI job can read it.

**`pnpm escort:gate:fast`** runs the escort tests alone. It skips the four scans and names them
before it starts, because each one reads the whole pack rather than the escort record rules:
`content:lint`, `model:check`, `prose:lint` and `price:check`. Those four still run in
`pnpm check:dev` and in the full gate, so a loop that only touches escort content can lean on the
last green run. The tests set the wall time either way — they compile the engine and the pack —
so the saving is small and the fast path is a loop, never a handoff. Use `--fast` or the script;
both run `tools/escort-gate.ts`.

**Not covered by this gate**, and the run says so before it starts: the full audits
(`stranded`, `collapse`, `economy`, `honor`, `timeline`, `crime`, `wild`, `power`,
`explore`), the UI measurement and the accessibility sweep, the art ledger and plate
ownership, the long simulation, the golden saves and personas, locale extraction and the
choice-coverage baselines. A change to a contract's price, its route, its collapse fate or
its plate still needs `pnpm check` (or the audit that owns that area) before a handoff.

Measured 2026-12-14 on this host, three warm runs of each, wall clock including the `pnpm` start: the
full gate read **3.65 s, 3.69 s and 4.23 s**, and the fast path read **3.33 s, 3.48 s and 3.73 s** —
about 0.3–0.5 s saved, 8–12%. All five steps were green in the full runs and all 39 cases passed in
every run of both. Re-measured from a clean tree at `e226bdb` on 2026-12-15: full **3.65 s**
(5/5, 3.0 s inside the script), fast **3.37 s** (1/1, 2.7 s inside the script), 39 cases each. The tests take 2.9–3.1 s of that, so they set the wall time: they compile the
engine and the pack, which is the floor of any run. The four scans cost 1.4–1.8 s each but run
together in one slot, so dropping them takes the slowest of them off the critical path, not the
tests. A cold first run is slower than a warm one in either mode. Compare with 45–60 s for
`pnpm check:dev` and a few minutes for the full gate.

Re-measured 2026-12-15 at `6b78c25`, one run of each from a clean start: the full gate read
**5/5 in 3.2 s (3.79 s wall including the `pnpm` start)** and the fast path read **1/1 in 2.7 s
(3.40 s wall)**; both ran 39 cases and both passed. The fast path skipped the same four scans
(`content:lint`, `model:check`, `prose:lint`, `price:check`), which still run in `check:dev` and
the full gate.

Re-measured 2026-12-16 from a clean tree at `8affff0`, one run of each: the full gate read
**5/5 in 3.4 s (4.05 s wall including the `pnpm` start)** and the fast path read **1/1 in 3.0 s
(3.79 s wall)**; both ran 39 cases and both passed. The fast path skipped the same four scans
(`content:lint`, `model:check`, `prose:lint`, `price:check`), which still run in `check:dev` and
the full gate.

Re-run 2026-12-16 at `f72cbd7` through the `pnpm` scripts: the full gate read **5/5 in 3.0 s
inside the script** and the fast path read **1/1 in 2.4 s inside the script**; both ran 39 cases
and both exited 0. The fast path again skipped the same four scans and ran only the escort tests.

## Reach analysis — 2026-12-01

`pnpm coverage:reach` resolves each untried answer's whole condition conjunction through the
authored producer graph. `--list` prints one verdict per untried choice.

Measured residue sweep: 191 scenarios / 79 unvisited nodes / 184 untried answers before;
**200 scenarios / 74 unvisited nodes / 165 untried answers** after. Chain resolution reports
**165 reachable / 165 raw**; the seven entries below are gated by authored state rather than
missing producers, and one is a proven dead scene entry, so replay evidence overrides the
graph-only verdict where noted.

### Cluster movement

| Cluster                    | Before | After |
| -------------------------- | -----: | ----: |
| `dlg.ugarit.sibtu.ask`     |      4 |     1 |
| `dlg.ugarit.tiro.passage`  |      6 |     3 |
| `dlg.ugarit.amnit.meeting` |      5 |     3 |
| `dlg.cyprus.shipti.inn`    |      0 |     0 |
| `dlg.travel.checkpoint`    |      7 |     0 |

New replay paths: Sibtu roof via hospitality (`evt.ugarit.night-roof` after night-watch
cooldown), Tiro advice loops, Amnit again/again-harbour measure, all six guide answers plus
`hail/let-ilu-habdu-speak` at the checkpoint, and the five remaining Amnit hidden-answer
notes.

Content fixes:

- Removed dead `dlg.ugarit.amnit.meeting:laughs/i-have-the-measure`; the grain-share contract
  is opened inside the same dialogue and accepting it sets `journal.slice.amnit-met`, so the
  scene entry becomes `again`/`again-harbour` and `laughs` can never see an open contract.
  Guard reason recorded.
- Added player-facing `unavailableNote`s to the remaining hidden answers in Amnit, Sibtu,
  Tiro, Ada, Cyprus-Amnit, Shipti and Yada so the review warning is actionable. Only the
  pre-existing checkpoint `hail`/`guide-answers` candidates remain.

### Exclusions in the five named clusters

`coverage:reach -- --list` currently prints exactly these seven entries, all marked
`reachable`. Each is excluded from replay for the concrete reason below.

| Dialogue                   | Scene               | Choice                     | Mechanism                                                                                                                                                                                                                                                                                                                        |
| -------------------------- | ------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dlg.ugarit.sibtu.ask`     | `bundle-missing`    | `take-the-bundle`          | Structural dead entry: every producer of `carries.sibtu-cloth` (`dlg.ugarit.refugee-ask:thanks/take-the-bundle`, `dlg.ugarit.sibtu.ask:amends/take-the-bundle`) also sets `sibtu.cloth-taken` in the same effect list. `bundle-missing` requires `carries.sibtu-cloth` **and not** `sibtu.cloth-taken`, so `settle` always wins. |
| `dlg.ugarit.tiro.passage`  | `advice`            | `counsel-checkpoint`       | Requires `faction.ugarit.palace.suspicion >= 2`; produced by `dlg.ugarit.letter:letter/burn-it` (+2) or two `dlg.travel.checkpoint:hail/stand-your-ground` passes (+1 each). No other producer exists in the slice.                                                                                                              |
| `dlg.ugarit.tiro.passage`  | `advice-checkpoint` | `counsel-again-checkpoint` | Same palace-suspicion gate as `advice/counsel-checkpoint`; the node is only entered after that choice.                                                                                                                                                                                                                           |
| `dlg.ugarit.tiro.passage`  | `advice-checkpoint` | `counsel-leave-checkpoint` | Same palace-suspicion gate as `advice/counsel-checkpoint`; the node is only entered after that choice.                                                                                                                                                                                                                           |
| `dlg.ugarit.amnit.meeting` | `advice`            | `counsel-board`            | Requires `promise.law.amnit`, opened only by `dlg.ugarit.law:board/call-amnit`; that choice requires Amnit trust ≥ 1 and the `evt.ugarit.day-law` scene (opening journal + Ugarit).                                                                                                                                              |
| `dlg.ugarit.amnit.meeting` | `advice-board`      | `counsel-again-board`      | Same `promise.law.amnit` gate; the node is only entered after `advice/counsel-board`.                                                                                                                                                                                                                                            |
| `dlg.ugarit.amnit.meeting` | `advice-board`      | `counsel-leave-board`      | Same `promise.law.amnit` gate; the node is only entered after `advice/counsel-board`.                                                                                                                                                                                                                                            |

Every other choice in these five clusters is exercised by a registered `slice-*` scenario.

### Top remaining clusters (per choice)

| Dialogue                          | Untried | Choices                                                                                                                                                                                                      |
| --------------------------------- | ------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dlg.cyprus.amnit`                |       9 | advice: counsel-witness, counsel-debt; advice-witness: counsel-again-witness, counsel-leave-witness; advice-debt: counsel-again-debt, counsel-leave-debt; yard/again: what-is-worth-the; again: let-her-work |
| `dlg.ugarit.archive.lamp`         |       8 | step: hold-the-lamp, tell-him-it-will-not, take-it-to-the-steward; writes: let-the-clay-dry; counts/steward: let-him-finish; done: leave-him-the-lamp; close: go-home                                        |
| `dlg.ugarit.market.weighing`      |       7 | scale: call-it-true, shade-the-beam, refuse-to-call; true: take-the-silver; shade: put-the-silver-away; refuse: let-her-finish; done: leave-her-to-the                                                       |
| `dlg.cyprus.ada.smithy`           |       6 | advice: counsel-bench; advice-bench: counsel-again-bench, counsel-leave-bench; again-tin: do-you-need-tin; again-word: ask-what-is-on, leave-her-to-it                                                       |
| `dlg.cyprus.harbour.net`          |       6 | shore: work-the-knot, ask-whose; whose: hold-the-edge, work-the-knot, cut-it-free; knot: shrug                                                                                                               |
| `dlg.ugarit.law`                  |       6 | board: pay-the-fine, call-amnit, refuse-the-board; receipt: leave-receipt; witness: leave-witness; refused: leave-refused                                                                                    |
| `dlg.cyprus.amnit.ledger-settled` |       5 | force-after: take-the-thanks; silver-after: let-the-story-stand; yard: keep-the-scrap, ask-what-she-owes; answer: leave-her-to-it                                                                            |
| `dlg.cyprus.hospitality`          |       5 | bench: pay-for-the-bench, owe-the-yard-a-morning, take-the-inn; paid: leave-paid; guest: leave-guest                                                                                                         |
| `dlg.cyprus.kinyras.meeting`      |       5 | again: show-him-the-seal; after-deal: what-is-copper-worth, show-him-the-seal, leave-him-to-the; share: i-will-think-about-it                                                                                |
| `dlg.cyprus.temple-votive`        |       5 | shrine: watch-the-smoke, let-the-smoke-hear-yes, i-am-not-an-offering, watch-before-i-answer, i-do-not-know-what-i-am                                                                                        |
| `dlg.travel.rescue-caravan`       |       5 | dust: ask-for-a-place, speak-for-the-caravan, walk-on-before; word: walk-with-them; gone: keep-walking                                                                                                       |
| `dlg.ugarit.hannu.gate`           |       5 | again: i-have-two-measures; after-answered: ask-whether-the-errand, i-have-two-measures, only-passing; after-burned: leave-him-to-his                                                                        |
