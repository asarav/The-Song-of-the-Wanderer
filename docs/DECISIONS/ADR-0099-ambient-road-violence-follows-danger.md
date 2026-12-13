# ADR-0099 — Ambient road violence follows the road's danger

**Status:** accepted · 2026-12-13
**Context:** [design/road-danger](../design/road-danger.md) §2, `src/engine/world/danger.ts`,
`src/engine/narrative/journey.ts`, `evt.road.ambush.watched-road`,
`evt.road.ambush.held-ford`, `dlg.road.ambush`

## Decision

Road violence is not only thread-scripted. Two ambient ambush scenes sit in the decks of the
four inland roads with no condition beyond the ground they belong to, and the road's danger
prices them like any other entry. The lawless band also adds one beat per leg, and that beat is
drawn from violence and wildlife only.

The weights are rebalanced so the readings bite: violence 0.1 + 2.6 × hostility, patrol
0.2 + 3 × law, enforcer 0.25 + 2 × law, toll 0.2 + 2.5 × law.

## Why

ADR-0098 priced the deck by the road, but a real crossing showed the price could not be paid.
The inland road had exactly one unconditional violence scene — the act-one ambush, which fires
once per run and then sets a flag — and every other ambush was gated on an open contract or
promise. So the deck could not carry more violence after the collapse, however the weights were
set; the lawless road was more hostile only in the entries it could not use.

The earlier rule, written into `dlg.road.ambush`'s provenance, was that an ambush is "scripted
by an open thread, never a random road roll". That rule served M9f, where the road's danger was
not modelled at all. With a danger model, a road with no authority is exactly where men with no
thread should be able to stand, and a road with a garrison is where they should not. The thread
scenes stay; they are now one way a road is dangerous, not the only way.

The lawless extra beat is trouble because that is what the band means: no gate, no patrol, so
the stop that extra danger buys is a man or an animal. Without that rule the extra beats went
to dry wells and spilled grain, and the collapse measured as _less_ violent in share than the
palace century.

## Consequences

- A real crossing now shows the collapse as worse on the same road: 4.46 hostile beats per
  crossing against 3.83, violence 66% of hostile against 61%, authority 12% against 25%. The
  measured table is in the design note §6.
- The Aegean pass has no gate at all, so after the collapse its extra beats become animals
  (wildlife 15% → 25% of hostile). That is a different profile, not a broken one.
- A quiet, well-policed road stays quiet: the low-risk Byblos road never leaves the quiet or
  watched band and never draws an ambush in any era.
- Two new scenes carry prose and must be kept in step with their events: `watched-road` and
  `held-ford` on `dlg.road.ambush`. `road:audit` still refuses a scripted ambush without a
  thread, and `content:lint` still names any event no deck carries.
- The weights are authored for play, as in ADR-0098. They are not a claim about any real road.
