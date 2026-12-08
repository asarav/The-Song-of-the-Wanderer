# M9h — Unknown map and landfall

**Outcome:** the traveller can go where the map is fogged, by marking a point, and
arrive at an authored landfall.
**Depends on:** M9d–M9g. **Feeds:** M10.

**State:** finished. `pnpm explore:audit` passes inside `pnpm check`, and four headless
scenarios cover unknown land, unknown sea, a cancellation and a re-marked journey.

## Tasks

### M9h-T01 — Mark a point

Unknown travel starts from a fogged point, never a bearing or a stated distance.

- [x] `explore { x, y, mode }` carries a map point. The schema is strict: `bearing`,
      `distance` and `heading` are rejected, and `explore:audit` asserts the rejection.

### M9h-T02 — Cancel

If the path meets uncrossable water or ground, the map cancels and asks for another
point; no automatic reroute.

- [x] `resolveUnknown` returns a plain reason ("the line crosses water", "the line
      crosses land") instead of a route. `reduce` rejects the command, leaves the journey
      untouched and does not move the mark. `m9-unknown-cancel` asserts the reason;
      `m9-unknown-remark` follows the refusal with a successful second point.

### M9h-T03 — Learn

Fog clears within sight, or through a conversation, a document or a road story; the
cleared ground is saved as knowledge.

- [x] `resolveUnknown` reveals authored places within 3.5 map units of the drawn line
      and learns the shared crossing. `unlockRoute` learns both route ends. Both write
      `knowledge.knownDestinations` / `knowledge.knownRoutes`, which the fog grid reads.
- [x] The learning survives serialization; `effects.test.ts` round-trips a
      conversation-learned crossing, and `explore:audit` round-trips a marked journey.

### M9h-T04 — Landfall

Every arrival is an authored place and scene; no coast, market or people are
generated.

- [x] A point resolves to the nearest authored destination within 9 map units and
      reuses its authored route, deck and arrival. `explore:audit` checks the resolved ids
      against authored content; nothing is synthesized.

### M9h-T05 — Boat and foot

A boat crosses water and never land; on foot a river is slower and a lake or sea
cancels.

- [x] The line sampler names water under the mark and along the path. A boat line may
      leave the water only in the immediate harbour approaches (samples 2–18 of 32); a foot
      line may not cross a lake or sea. `explore:audit` checks both refusals.

### M9h-T06 — Audit

`explore:audit` checks the point, cancellation, learning and authored landfall.

- [x] `pnpm explore:audit` runs in `pnpm check`, `check:merge`, the M9 preflight and CI.

## Acceptance

- [x] A fogged point can be marked and no known route can be invented from it: the
      command accepts only a point, and the resolver only returns authored routes.
- [x] A sea crossing without a boat is cancelled with a plain reason; the map does not
      draw an alternative path (`narrative.journey` stays null and the fog grid is
      unchanged).
- [x] Fog cleared by a conversation survives a save and reload (`effects.test.ts`).
- [x] Every landfall resolves to an existing authored destination and its authored
      arrival; `m9-unknown-land` reaches Emar, `m9-unknown-sea` reaches Cyprus.

## Verification note

- The map's mark target was clicked in the running app at 1280: `Mark a point in the
fog` set a point, and `ui:check` continues to measure both widths. A human
  hand-on-mouse pass is not recorded.
- Arrival scenes for the fogged landfalls are authored under M9g. The engine resolves
  only to authored places; no coast, market or people are generated.
