---
name: SotW Quality and Tooling
description: Run, interpret, and extend the validation and QA tooling for The Song of the Wanderer — content lint, map/road/explore audits, long-run simulation, personas, prose/locale checks, and the content studio. Use during development, before handoff, or when a check fails.
---

# Quality and tooling

The tool catalog and rules live in `docs/TOOLING.md`. This skill is the operating
procedure for the current map-cockpit / generated-travel build.

## The loop

After a small edit:

```bash
pnpm check:fast      # typecheck, lint, content:lint, continuity, locale
pnpm test:changed    # vitest run --changed HEAD
pnpm affected --run  # changed files → the checks they own
```

Before handoff:

```bash
pnpm check
```

That is the full gate (currently 44 checks), including `map:accuracy`, `road:audit`,
`explore:audit`, `guardrail-audit`, `audio:check` and the live 1280/768 UI measurement. A
task is not done until the full gate is green. `pnpm check -- --sequential` is the
diagnostic mode.

`tools/simulate.ts` caches the validated content index and parsed scenarios in one-shot
runs. Watch mode skips the cache, so content edits are reloaded.

## Gates that own the current direction

| Gate              | Owns                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `map:accuracy`    | One projection, place marks, terrain and water, distance scale, fog grid                                               |
| `road:audit`      | Archetype/variant breadth, route decks, 1–2 draws per leg, patrol and thread-gated scripted placement, save round-trip |
| `explore:audit`   | Fogged-point travel, cancellation and authored landfall                                                                |
| `guardrail-audit` | Every gate belongs to the current direction; retired page gates stay retired                                           |
| `ui:check`        | One picture component, map cockpit and reading, live 1280/768 budgets                                                  |

Do not add a gate for the retired Port/Place pages, a required waypoint event or a fixed
checkpoint. If a check still promises one, it is stale and must be fixed with the code it
guards.

## What to run for a change

- **Content:** `pnpm content:lint`, `pnpm model:check`, `pnpm prose:lint`,
  `pnpm price:check`, `pnpm content:guard` and `pnpm invariant:check`. Then
  `pnpm test:changed`.
- **Engine/state/save:** `pnpm typecheck`, `pnpm test:changed`, then the full test suite
  before handoff. A save-format change also needs a migration, a round-trip test and a
  golden save.
- **Map, travel or UI:** `pnpm ui:check`, `pnpm map:check`, `pnpm map:accuracy` and
  `pnpm road:audit` as applicable. Look at the live measurement; do not hand-record a
  height.
- **World, character or economy rules:** a short `pnpm simulate:long` plus the relevant
  scenario. `pnpm content:continuity` and `pnpm content:coverage` remain available for
  deep investigations, not as the every-task loop.

## Interpreting failures

| Report             | First question                         | Then                                           |
| ------------------ | -------------------------------------- | ---------------------------------------------- |
| Schema error       | Which entity and field?                | Fix the data, not the schema                   |
| Reference error    | Who points at what?                    | Add the target or remove the reference         |
| Provenance error   | What claim is being made?              | Add a source or downgrade confidence           |
| Timeline error     | Which phase is missing or overlapping? | Fix the phase table                            |
| Continuity error   | Is the fact wrong, or the scene?       | Fix the earlier of the two                     |
| Coverage warning   | Is this intentionally unreachable?     | Baseline it with an owner, or wire it          |
| Road audit         | Which deck, leg, ground or condition?  | Fix the content placement, not the draw        |
| Map/explore audit  | Which mark, patch or path?             | Fix the authored geography or the route rule   |
| Long-run invariant | Which day and entity?                  | Reproduce with the seed; add a regression test |
| Persona stall      | Where did progress stop?               | Check access requirements and UI explanation   |
| Prose lint         | Is the rule wrong or the line?         | Fix the line; change the rule only by ADR      |
| Perf budget        | Which operation regressed?             | Profile before optimizing; record the number   |

Do not silence a failure by deleting the check. If a rule is wrong, change it in the shared
validator, add a test, and note it in `WORKLOG.md`.

## Studio workflow

1. `pnpm studio`
2. Jump to the failing day.
3. Inspect world truth and player knowledge side by side.
4. Open the offending destination or character.
5. Use "why is this eligible?" to find the failing atom.
6. Fix content, re-run the scenario, then the tier that caught it.

Use the studio instead of adding temporary `console.log` calls to the engine.

## Adding a check

- Put the rule in the shared validator, not in a one-off script.
- Support `--json` and a non-zero exit code.
- Add a deliberately broken fixture test.
- Document the command in `docs/TOOLING.md`.
- Wire it into `pnpm check` only if it protects the current direction; update the gate
  count and `guardrail-audit` in the same change.
- If the rule encodes a design decision, link the spec section or ADR.

## Red flags

- A check disabled “temporarily” with no owner.
- A gate that still promises the Port/Place pages, a required checkpoint or a fixed
  waypoint event.
- A baseline file that grows every milestone.
- Coverage claimed from reading code rather than running the tool.
- A long-run failure “fixed” by changing a seed.
- A save edited to avoid a migration.
- A local entity copied a shared profile instead of referencing it.
- A prose rule changed to allow an anachronism because a line was good.
- An asset promoted without review for style drift or caricature.

## Reporting

Every gate report states:

- command run and commit, or the dirty-tree state when nothing is committed,
- seeds/durations,
- pass/fail counts,
- top five issues with IDs,
- what changed since the last run.

Keep it short. Link artifacts; do not paste logs.
