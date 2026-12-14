# ADR-0087 — Beats follow the days of a leg, not a die or a fixed cap

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0046 (the road is an event chain), ADR-0086 (the setting-out beat)

## Context

A leg drew its scenes between the route's authored `encountersPerJourney.min` and
`.max`, both of them one or two. A three-day crossing and a six-day crossing could
therefore carry the same number of scenes, and the die could give a long leg a single
beat while a short one got two. The road did not get busier as it got longer.

## Decision

1. **The days a leg takes set how many beats it carries.** One beat for every two days,
   rounded up, never below the route's authored `min`, never above four. The count takes
   no random draw; the die still sets which scene is drawn and on which day.
2. **The authored `max` no longer caps length.** It stays in the schema and in the
   content, but the leg's own length is the ceiling, so a long road is not thinned out by
   a number authored for a short one.
3. **The deck still bounds the count.** A variant is drawn once per crossing and must
   match the ground underfoot, so a deck smaller than the budget draws fewer, and the
   region scope and eligibility rules apply as before.

## Consequences

- A six-day leg carries three beats; a two-day leg carries one. `road:audit` now checks
  each leg against this budget instead of a flat one-to-two.
- Every seeded crossing draws more scenes than it did, so the road costs more health,
  food and water. Two checked-in scenarios were re-baselined for that reason
  (`m9-act1-road` health and rests, `slice-contract-grain` grain count); the worklog
  records what moved.
- A short crossing can draw its whole deck on any seed, so two seeds may walk the same
  shape. The seed still decides the days the scenes fall on and the stream state.
