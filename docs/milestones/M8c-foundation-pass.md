# M8c — Foundation pass

**Wave 1.5 · In progress · follows M8 and precedes M8b · Depends on:** M8
**Architecture:** `docs/TOOLING.md`, `docs/STATUS.md`

**Goal:** remove four kinds of friction before M8b adds more authored content: agents
starting from the wrong task, quality debt becoming invisible, no whole-slice integration
test, and a slow or flaky feedback loop. Then add two content-scale tools before M9.

This is a tooling and content-hygiene milestone. It adds no gameplay, region, character,
economy system, save-format change, UI redesign or localization work.

## Tasks

### M8c-T01 — The active-task handoff

- [x] Add `Active milestone`, `Active milestone file` and `Active task` to `STATUS.md`
      with a real task ID.
- [x] Resolve the active milestone file and print that task's heading and unchecked
      acceptance criteria from `task:brief`.
- [x] Make `task:finish` name the resolved milestone file and refuse when the task is
      missing or already closed.
- [x] Add `--json` output and tests for parsing, missing files, missing tasks and closed
      tasks.
- [x] Validate the handoff in `docs:check`, so a nonexistent active task cannot pass.

### M8c-T02 — The quality baseline

- [x] Add a checked-in baseline keyed by tool, rule/area, entity, node and message, with a
      reason and review date for each accepted exception.
- [x] Make `coverage` and `copy:check` fail on findings absent from the baseline, and
      report stale entries separately.
- [x] Add `--update --reason <text>` so baselining is an explicit review action.
- [x] Triage current findings: author Ilu-habdu's wants and fears, give each faction its
      territory, and baseline only reasoned exceptions (the off-screen Kinyras II, silver
      and the palace seal having no market row).
- [x] Keep `--strict` and the art-debt cap; add no broad ignore switch.

### M8c-T03 — The whole-slice scenario

- [x] Author `slice-act-one` from a fresh game through the opening, Ugarit, Cyprus, Emar
      and the return leg, using stable choice IDs.
- [x] Assert durable facts: location, day, money, learned routes, contract and objective
      state, and language knowledge.
- [x] Save and reload at three checkpoints and assert replay-identical state and save
      identity.
- [x] Add it to the normal test path and the golden-save corpus.
- [x] Document it as the canonical whole-slice regression example.

### M8c-T04 — The feedback loop

- [x] Remove the gates `task:finish` duplicated from `check`.
- [x] Add TypeScript and ESLint caches under `.cache/`.
- [x] Add `affected --run`.
- [x] Fix test-gate contention under parallel `check` rather than only raising a timeout.
- [x] Record before and after timings, and repeat the default `pnpm check` to show it is
      stable.

### M8c-T05 — Schema export

- [x] Derive a JSON Schema document from the Zod content and state schemas.
- [x] Check the checked-in document in CI, so schema drift is a failure.
- [x] Document the command in `TOOLING.md`.

### M8c-T06 — Region readiness

- [x] Add a read-only `region:status` report over the sixteen common region
      deliverables.
- [x] Report what is present and what is missing per region; invent no canon and write
      nothing.
- [x] Document the command and its limits in `TOOLING.md`.

## Exit criteria

- `pnpm task:brief` shows the real active task from `STATUS.md`.
- A new quality finding fails; an accepted one does not; a stale one is reported.
- `slice-act-one` passes with three save/load checkpoints and a byte-identical save.
- A default `pnpm check` is faster than 47.7s, stays green across repeated runs, and
  `task:finish` no longer re-runs the gates `check` already covers.
- Schema export and `region:status` are checked and documented.
