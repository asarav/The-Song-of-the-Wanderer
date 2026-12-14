# M14b — Scale and performance gate

**Outcome:** the five-region world loads and saves within the documented budgets,
and the app proves it before the collapse wave adds another state layer.
**Depends on:** M10–M14. **Feeds:** M15, M18, M19.

The slice ships one `content-index.json` asset and a 246 kB gzip entry bundle.
That is healthy for one region; it is not evidence for forty to sixty
destinations, 120–200 routes, four hundred characters and a three-century
timeline. Deferring this measurement to M19 would discover the problem after the
world is written.

## Tasks

- [ ] Measure the authored five-region world: content load, initial bundle,
      largest save, save round trip, 200-year simulation and memory.
- [ ] Lazy-load region packs or split the content index, whichever the measured
      trigger requires; keep the full-game initial bundle under 2 MB.
- [ ] Run the 200-year × 10-seed long simulation across the full world.
- [ ] Verify deterministic replay and the save migration corpus at full volume.
- [ ] Update `SCALING.md` with the measured numbers and the chosen structure.
- [ ] Record any structure decision as an ADR; do not split packages for
      aesthetics.

## Acceptance

- [ ] Every budget in `SCALING.md` §7 passes on the full authored volume.
- [ ] No derived value enters the save; the largest save stays under 8 MB.
- [ ] A five-region run reaches Act II without a load or save stall.
- [ ] `pnpm check` includes the scale measurement.
