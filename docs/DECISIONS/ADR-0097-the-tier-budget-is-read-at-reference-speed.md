# ADR-0097 — The tier budget is read at reference speed

**Status:** accepted · 2026-12-13
**Context:** [TOOLING §14](../TOOLING.md), `tools/check.mjs`, `tools/machine-speed.mjs`,
`tools/check-timings.json`, `content/check-budgets.json`

## Decision

A tier's budget is compared with **the work the tier contains, divided by how much the run was
inflated against this host's fastest readings**, not with the raw wall clock:

- `work` is the sum of the gate durations at the concurrency the tier runs at: the solo gates
  (`ui:a11y`, `perf:budget`) counted one at a time, the rest divided by `concurrency`.
- `factor` is `sum(gate seconds this run) / sum(recorded seconds)`, floored at 1 and capped at 3.
  `tools/check-timings.json` holds the fastest each gate has been read on this host:
  `pnpm check -- --record` keeps the smaller of the table and the run, so a slower run never
  overwrites a faster record.
- The budget is compared with `work / factor`, printed as **at reference speed**. The wall
  clock, the work and the factor are printed beside it, and the probe in
  `tools/machine-speed.mjs` (a Node start, 25 SHA-256 passes over 1 MiB, 150 file reads, sampled
  three times per run) is printed as supporting evidence.
- The exit code does not depend on the budget, as before: an over-budget tier is reported, not
  failed.

## Why

The same 53 gates on the same commit (`8e31260`) were measured five times on this host in one
day: **332.7 s, 352.5 s, 403.9 s, 446.7 s and 478.0 s**. No gate changed between them. Every
gate inflated together — `ui:a11y` 195 → 260 s, `test:coverage` 136 → 215 s, `format:check`
32 → 111 s, `ui:check` 18 → 77 s — which is the signature of a busy host, not of slower code.
A budget line that reads the wall clock answers "what was this machine doing?" rather than "how
much work is the tier?".

Alternatives that were measured and rejected:

- **A standalone speed probe as the factor.** It read 1.06× while `ui:a11y` ran 1.33× slower
  than its own best (258.7 s against 195.4 s) and the tier came in 13.5 s over. The probe
  measures a Node start, CPU and reads; the sweep's cost is Chromium and Vite, which the probe
  does not touch.
- **Four region lanes inside the sweep** (the obvious way to shrink it): 293 s against 260 s on
  this host, and activations moved from 70 to 73 with one "does nothing" finding. This matches
  the lane experiment already recorded in TOOLING §14.3. Reverted; the serial walk stays.

## Consequences

- The line stops swinging with the machine. Two consecutive runs after the change: **391.4 s
  wall / 347.7 s work / 1.07× / 324.9 s at reference speed**, and **376.4 s wall / 321.4 s work
  / 1.09× / 294.9 s** — both inside 340 s, both exit 0 with 53/53. The raw wall clock was over
  on the same host earlier the same day.
- A regression still shows: it raises `work` without raising the factor, so the figure moves.
- The records tighten as faster runs happen. A checkout with no `--record` run keeps the
  committed table, which is the same host's best, so the first run is judged fairly.
- The factor is an aggregate, not a median: half the gates match their record on any run, and a
  median would sit at 1 while the sweep ran a third slow.
