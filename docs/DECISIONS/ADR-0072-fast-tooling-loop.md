# ADR-0072 — Tooling caches content and measures the cockpit in one page

**Status:** accepted · 2026-12-06
**Related:** [Tooling](../TOOLING.md) · [ADR-0067](ADR-0067-map-is-the-cockpit.md)

## Context

Two costs dominated the development loop after the v12 pivot:

- Every scenario test rebuilt the whole content index, so the suite paid for the same
  validation hundreds of times. The suite took 41.8s and the full gate 61.5s.
- `ui:check` reloaded the measurement page for each of the then-fifteen screens at two widths,
  and again for every chart reading. That was 32 page loads for one layout verdict.

Neither cost protected correctness. Both made the feedback loop slower than the work.

## Decision

- `tools/simulate.ts` memoizes the validated content index and each parsed scenario for
  one-shot runs. `VITEST_MODE=WATCH` bypasses the cache so a content edit is reloaded.
- The measured screen list lives once in `src/ui/measureScreens.ts`; the browser entry,
  the measurement runner and `ui:check` import it.
- `src/measure.tsx` exposes a store-driven `window.__measureScreen(screen, place?)`. A
  measurement resets the state, waits for fonts and two paints, then signals ready.
- `ui:measure` loads the page once, measures every screen and width through that seam,
  and reads every chart reading from the same page.
- The full gate kept its then-43 checks and its parallel runner. `test:changed` is the
  edit-time convenience for tests; it does not replace the full suite before handoff.

## Consequences

- A check that mutates the content index or a scenario can poison later tests in the same
  worker. Content is treated as immutable; tests that need a variant build their own.
- Watch mode is intentionally slower per run and remains the mode that sees edits.
- New measured screens must be added to the shared list and to `content/ui-budgets.json`;
  `ui:check` fails otherwise.
- Removing a screen also removes its budget row; the retired destination, place, roads
  and journey rows are gone, and night was already outside the measured list.

## 2026-12-07 amendment

Plan v12 reduced the measured surfaces from the historical fifteen to seven: the map
cockpit, a crossing, the four dedicated ledgers and a scene. The full gate is now 44
checks. The caching and one-page measurement decisions above stand; the old counts and
the fifteen-screen context are historical.
