# Final check — 2026-12-16 pre-human audit follow-up

- **Command:** `pnpm check`
- **Result:** **55/55 gates, exit 0**, 501.4 s wall (465.6 s of work at concurrency 4; 269.1 s at reference speed, inside the 340 s budget).
- **Tree:** local `main` at `3b51920` plus the audit follow-up changes.

```text

> song-of-the-wanderer@0.0.0 check C:\Users\User\Documents\Github\The-Song-of-the-Wanderer
> node tools/check.mjs

check - full tier, 55 gates, concurrency 4, test workers 10
  ok  ui:a11y (199.9s)
  ok  perf:budget (1.8s)
  ok  art:ownership (68.6s)
  ok  ui:tour (192.5s)
  ok  format:check (197.8s)
  ok  narrative:check (3.8s)
  ok  ui:check (135.2s)
  ok  coverage:choices (3.8s)
  ok  lint (7.1s)
  ok  ui:flow (16.5s)
  ok  power:budget (2.5s)
  ok  ambient:check (7.3s)
  ok  locale:check (12.5s)
  ok  combat:audit (7.4s)
  ok  road:audit (2.2s)
  ok  model:check (2.2s)
  ok  typecheck (20.1s)
  ok  wild:check (2.4s)
  ok  map:check (2.5s)
  ok  map:accuracy (2.7s)
  ok  coverage (3.1s)
  ok  prose:lint (3.2s)
  ok  docs:check (3.0s)
  ok  continuity (3.2s)
  ok  simulate:long (3.5s)
  ok  art:ledger --check (3.1s)
  ok  collapse:audit (2.8s)
  ok  crime:audit (3.0s)
  ok  timeline:validate (2.8s)
  ok  copy:check (2.8s)
  ok  price:check (2.7s)
  ok  content:guard (2.5s)
  ok  invariant:check (2.4s)
  ok  content:lint (2.3s)
  ok  honor:audit (2.5s)
  ok  explore:audit (2.5s)
  ok  factory:check (2.1s)
  ok  schema:check (1.5s)
  ok  canon:check (1.3s)
  ok  story:audit (1.4s)
  ok  story:check (1.0s)
  ok  card:check (1.0s)
  ok  clarity:audit (1.0s)
  ok  bench:check (1.0s)
  ok  prose:ledger (1.3s)
  ok  prose:hindsight (1.2s)
  ok  prose:beats (1.2s)
  ok  coverage:registry (1.4s)
  ok  history:claims (1.7s)
  ok  guardrail-audit (1.5s)
  ok  feedback:check (1.5s)
  ok  skills:check (1.4s)
  ok  capture:check (1.6s)
  ok  audio:check (1.1s)
  ok  test:coverage (299.0s)
check - 55/55 gates passed in 501.4s
check - slowest: test:coverage 299.0s, ui:a11y 199.9s, format:check 197.8s, ui:tour 192.5s, ui:check 135.2s
check - machine: 74.2 ms to start Node, 14 ms of CPU, 10.1 ms of reads; samples 66.9/79.0/98.3 ms against a reference of 74.8 ms (1.73x slower than the reference host)
check - tier "full": 501.4s wall, 465.6s of work at concurrency 4 (201.7s solo), 269.1s at reference speed — inside its 340s budget
```
