# Playtest records

Evidence for M4. Two kinds of session live here, and they are not interchangeable.

## Current Plan v12 and M9 evidence

- `plan-v12/` — six automated app captures (opening, map and Journal at 1280 and 768)
  and the console/network/page-overflow diagnostics from the same pass.
- `plan-v12-matrix/` — the 30-run headless playthrough matrix (`report.md` and
  `runs.json`).
- `plan-v12-reaudit-2026-12-07.md` — the end-of-mission reaudit with the exact gate
  counts, commit hashes and the closed playtest items.
- `palette-one-owner-{1280,768}-{title,map,journal,crossing}-final.png` — the final
  one-owner surface captures.
- `archive/pre-plan-v12/` — historical page-game screenshots retained after the Plan v12
  direction retired those screens. They are explicitly not current evidence.

`plan-v12-verification.md` is the written verification report for the plan. The gate and
playtest numbers in that report are the 2026-12-06 session record; later palette work
raised the test and surface counts, so use the current `STATUS.md` and a fresh
`pnpm check` for HEAD health.

## Act I branch sweep — `docs/playtests/agent/2026-12-09-act1-branch-sweep/`

The 2026-12-09 pass covered Act I only: three fresh openings (gentle twice, perilous once), a route
learned, booked and sailed both ways between Ugarit and Cyprus with a failed booking, one buy–carry–sell
cycle, the Emar feast-measure contract end to end, both endings of the temple count, and both curtain
endings from checkpoints. An early claim that no crossing could be booked was withdrawn as a harness
artifact; the real residue is that the Roads empty state does not point at the person who knows the
route. The pass also records where a full branch sweep cannot yet go: the six wild places and two epilogue
powers have content added during the sitting but were never entered in play, and the five honor deeds
and their gate have a caller (Ahat-milku's closing node) that was played through `reduce`, not the
browser. Most crimes, conflicts, routes and trade contracts were not played.
All of these are named as not covered in `01-branch-inventory.md`, not claimed. `13-length-and-content.md` holds the
measured minutes (one loop is 14 min 25 s), the 66,875-word Act I budget and the per-destination
storylet counts behind the one-hour question.

## Browser pass — `docs/playtests/agent/2026-12-13-browser-pass/`

The 2026-12-13 pass played four sessions at HEAD `8e31260` on a 265-path dirty tree: a cold
start on a fresh seed through the sea crossing to Cyprus, the new Mycenae main thread from the
`mycena-door` checkpoint to the curtain, the new Carchemish destination and its river road to
Emar, and a partial old-branch run on the Argolid road. It found two major defects that change
a decision — the Act I inciting scene staging on a sea crossing because `evt.act1.dying-man` is
`place: anywhere`, and every mode row's "Set out" being refused on a route that offers services
— plus the borrowed-life jobs giving no answer and the main thread not appearing in the
Journal. A second sitting finished the Argolid road to the curtain, played both bandit-fight
outcomes from the Kadesh checkpoint, and opened seven more checkpoints: the Cyprus arrival
side, the Carchemish register arc, the Emar count, both curtain endings and the honour gate. It also
records what it still could not reach — the Argolid conflict (it does not draw on that road),
the other destinations, the crimes and contracts, and a visual pass at any width — and marks
the unopened checkpoint families as unvisited with reasons in `00-index.md`. The pass added
three data-only checkpoints: `mycena-door`, `carchemish-arrival` and `carchemish-register`.

## Act I whole-act pass — `docs/playtests/agent/2026-12-13-act1-whole-act/`

The 2026-12-13 whole-act pass played Act I at HEAD `715c32a` on a 507-path dirty tree, as the
plan's five people: a curious traveller through the opening, the Emar count and the kept curtain; a
trader through two markets and Yada's alphabet; a helper through Sibtu, the night watch, the Cyprus
inn and the borrowed life; a newcomer's first hour and the letter that stopped mid-line; and a
time-poor player's booking and next-evening resume. One supplementary walk, labelled as such and not
counted as a persona, covered Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and Carchemish. Every
leg was entered at least once; Emar and both curtain endings were played. The pass routes 34 findings
in `07-issues.md`, each to one owner — the clarity record, an M9o task, or the new milestone
`docs/milestones/M9q-act-one-playtest-repairs.md`, where the repairs are written once.
`06-act-as-a-whole.md` is the cross-persona reading, `09-image-log.md` the plates each player met
against the art ledger, and `08-validity.md` the jumps, a later unbroken run that stopped at Byblos,
the harness defects (including a `playtest:build` step-count failure) and what the pass cannot say.
No content was changed.

## Human sessions — `docs/playtests/human/`

These are the sessions M4-T01 asks for: three recorded playthroughs (trader, curious
traveller, helper), at least one by a reader who has not seen the design docs. A human
session is recorded as video or detailed notes and named
`YYYY-MM-DD-<persona>.md`. Only these can tick M4-T01. The milestone forbids ticking it
from simulation or from an agent.

## Agent sessions — `docs/playtests/agent/`

Sessions run by the repository's playtester agent (`.agents/agents/sotw-playtester`,
mirrored into every harness). They are useful for finding reproducible bugs, catching
copy and UI friction, and forming hypotheses for M4-T03. They are **not** human evidence:
no `M4-T01`/`M4-T02`/`M4-T05` checkbox may be ticked on the strength of one, and a report
must say `Session type: agent session (not human evidence)` in its header.

The 2026-12-07 Act I experience verdict, coverage audit and Emar runs E3–E5 are kept
in that folder as agent evidence. The verdict and audit sessions ran on the earlier
`a22f689` tree; their recheck sections record what was rechecked after Plan v12. B22 was
still present and is fixed in the reaudit; B21 is a two-day-pass closing-scene deferral,
not a lost scene, and both halves were observed by E4 and E5. The act curtain, route
acknowledgement, silent booking lapse, Emar refusal path and the no-op “Step back” answer
are closed at the closeout tree with fixtures; see the reaudit.

## Before handoff — mandatory cold browser pass

A green unit suite, a green scenario run or a green `ui:check` does **not** prove that Ugarit
or Act I is tested. Before a handoff, run the real app cold from the title on a fresh seed
to the Act I curtain, and review the screens at 360, 768 and 1280 widths. Save the
screenshots and the screen-by-screen note under `docs/playtests/agent/YYYY-MM-DD-<name>/`,
with the seed, commit and widths checked. State any screen or width that was not viewed.

The automated browser gates support this pass but do not replace it:

- `pnpm ui:tour` renders every authored dialogue node/beat and every choice at 360×640,
  390×844, 768×640 and 1280×800, and fails on art/text overlap, clipped or unreachable
  text and controls, unbounded plates, page or inner horizontal overflow at rest or
  hover/focus, and unreadable contrast.
- `pnpm ui:flow` runs in the real browser: the title **Settings** panel and **Back to the
  title**, the post-gate first-step choices opening Amnit/Yada/Sibtu, a local conversation
  returning to its place card with its outcome line and no result card, **Open quarter**
  landing on the quarter/city card, and the cold Act I run (`scenario.slice.cold-act-one`)
  from the default Wanderer start out of Ugarit to the Mycenae curtain.

Both gates run in the full `pnpm check` (they are handoff measurements and stay out of the
stage tier). A handoff still needs the viewed screenshots: a passing browser gate is
machine evidence, not a visual read.

## Starting a session

The slice is played in the browser build, not through the scenario runner.

```bash
pnpm install          # once
pnpm dev              # Vite, serving http://127.0.0.1:5173
```

Open that origin, press **Begin**, keep or set a seed, press **Step ashore**. Nothing else
runs: content is bundled from `src/content/packs`, state is in memory, and saves use
`localStorage`. Record the seed and `git rev-parse --short HEAD` in the report.

## Jumping to a checkpoint

Do not replay the opening to reach a known branch. Build the checkpoint saves, then open
the playtest page on the dev server:

```bash
pnpm playtest:build
# open http://127.0.0.1:5173/playtest.html
```

The page lists every checkpoint, its location, day, purse and any open scene. **Load
checkpoint** writes that save into the browser's normal save slot and opens the game at
that moment. Loading replaces the current save and clears the autosave, so export any run
you want to keep before jumping. The generated saves live in `public/playtests/` and are
ignored; rebuild after changing a scenario or its content.

`pnpm playtest:build -- --list` prints the checkpoint IDs without writing files. The
source of truth is `tools/playtest/checkpoints.json`; each entry names a scenario and how
many authored steps to replay. Checkpoints are generated from real scenario prefixes, so
they stay honest about state, RNG and save shape. Never hand-edit a checkpoint save.

Before a session, a read-only smoke check of the same content (not a substitute for
playing):

```bash
pnpm simulate -- slice-day-save
pnpm check
pnpm playtest:review -- --persona helper
```

`playtest:review` replays the checked-in scenarios for the chosen persona and reports
deterministic candidates by the eight feedback dimensions: clarity, confusion, character
interactions, mechanics, friction, emotional tone, enjoyment proxies and inconsistencies.
It names source files and separates open findings from accepted observations (below-band
regard moves, clamped rest at full stamina, declared repeat entries and open promises),
so only gaps that still need judgment reach the session. It is a pre-pass, not a session: a
finding is confirmed only by reproducing it in the browser.
Use `--scenario <id>` for one scenario, `--json` for an agent-readable record, `--out` for
a saved Markdown review, and `--strict` to make error-level candidates fail the command.

If `pnpm dev` is not already running, start it in the background and wait for HTTP 200 on
the origin before playing. A playtest of a dev server that will not start is a build
report, not a session.

## Writing a report

- One file per session: `YYYY-MM-DD-<persona>.md`.
- Use the template the agent ships with
  (`.agents/agents/sotw-playtester/references/report-template.md`).
- Bugs need a reproduction, a severity, and expected vs actual.
- Ideas need the pillar they serve and the evidence from the session.
- Verdicts on the seven §22.1 questions are per session and may say "not enough
  evidence".

## What a report is not

- Not a design document. Ideas stay sketches; anything that adds a mechanic goes through
  the scope gate in `AGENTS.md` and the milestone's non-goals.
- Not a fix log. Reports never change `src/**`; a bug found in a session is filed and
  fixed by a task with its own tests and `pnpm check`.
