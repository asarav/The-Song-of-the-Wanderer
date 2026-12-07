# Guardrails

**Status:** current · 2026-12-07
**Direction:** [DIRECTION](DIRECTION.md)

A gate earns its place only if it protects the map cockpit, generated travel or plain
authored content. Old page-screen gates are retired. This list says what is kept, what
is amended and what is gone.

## 1. Kept

- **Typecheck and lint.** `pnpm typecheck`, `pnpm lint`.
- **Engine purity.** `src/engine/**` imports no React, Zustand, DOM, `Date.now()` or
  `Math.random()`.
- **Deterministic engine and saves.** Seeded RNG, replay, versioned migration, golden
  saves.
- **Content schema and registry.** `pnpm content:lint`, `pnpm schema:check`,
  `pnpm model:check`, `pnpm price:check`.
- **Canon and history.** `pnpm canon:check`; a claim carries provenance.
- **Docs coherence.** `pnpm docs:check`.
- **Accessibility baseline.** `pnpm ui:check`.
- **Art and audio ownership.** One plate component; portraits, good thumbnails and
  map-place thumbnails share the one art-frame surface; no direct sized images or
  unowned audio.
- **One surface owner.** Every named surface token has exactly one `background`
  rule, and a named surface may not add a literal background, pseudo-element scrim or
  inset surface shadow. No `filter`, `backdrop-filter`, blend mode or overlay layer may sit
  on artwork, plates, portraits, thumbnails or ambient art, and the title owns an opaque
  band rather than a scrim over the picture.

## 2. Amended

- **UI budgets and surface ownership.** Measure seven surfaces: the map cockpit, a
  crossing, the four dedicated ledgers (Journal, People, Caravan, Settings) and a scene.
  The place card is read through the map's card seam, and the market is a reading inside
  the cockpit, never a budgeted screen. The fifteen-screen fold and every old port/place
  page ceiling are retired. `ui:check` also fails a second palette block, a retired
  `.backdrop-wash` or `.backdrop-grain`, any CSS filter or blend, a title pseudo-scrim,
  a named surface with a non-token background or pseudo overlay, the chart frame also
  painting the local map, and any surface token with zero or two owners.
- **Model and clarity.** Keep world facts, knowledge, choices and outcomes; retire
  checks that only the old page flow needed.
- **Prose.** `prose:lint` fails two passages that open with the same five words, in
  dialogue, journal, ambient text and translated variants alike. A repeated opening is
  an error, not a warning. The seven expansion first meetings — Byblos, Hattusa,
  Kadesh, Knossos, Mycenae, Pylos and Rhodes — were rewritten to their own room,
  object and stake; each scene now starts where it is and on what it costs.
- **Destination coverage.** Keep the dossier, cast, hero, intro, night, art and
  provenance contract; travel stops are no longer required to carry a fixed event.
- **Map check.** Keep projection and place-mark alignment; add the coast, river,
  terrain and fog assertions from M9d.

## 3. Retired

- The port-page and place-page budgets.
- The required waypoint event on every route waypoint.
- The fixed patrol/checkpoint gate.
- The fifteen-screen fold as a release condition.
- The title wash, backdrop grain and colour-grade workarounds that sat over a surface
  instead of fixing the surface itself.

## 4. Audits this direction requires

These are the gates the direction requires. A gate exists only once its milestone task
lands; until then the gap is reported in `STATUS.md`, not counted as passed.

- `prose:lint` — first person, anachronism, British spelling, overlong beats, broken
  sentence ceilings, probe-only nodes, comparisons and two passages that open with the
  same five words. A duplicated opening is an error and fails the gate.
- `map:accuracy` — authored coast, terrain, river, place and mark alignment,
  distance scale and fog grid.
- `road:audit` — distance and pace produce days; every leg draws one to two variants;
  no fixed waypoint stop; patrol only near and conditional.
- `story:audit` — no template echo or placeholder and no British spelling in
  player-facing copy; no long beat duplicated across entities; every dialogue node
  reachable and every arrow real; every journal entry written and every place or people
  codex gated on a taught fact; every Act I place carries a cast, arc, offered errand,
  journal entry, codex, rumor, two ambient observations and an event; every cast want has
  a stake; and the CONTENT §4 word, cast and choice budgets hold. It runs in `pnpm check`,
  preflight and CI, and `guardrail-audit` counts it.
- `explore:audit` — a fogged point is the only unknown travel choice; water and
  terrain cancel without the right means; every arrival is authored.
- `guardrail-audit` — every gate in `pnpm check` belongs to the current direction and
  no retired page gate survives. It also fails a declared screen id with no caller, a
  retired screen id in the store or the budgets, a second reading of one building, or a
  full-stage market.

## 5. Run order

As each audit lands, it joins `pnpm check` in this order: `guardrail-audit`,
`map:accuracy`, `road:audit`, `explore:audit`, `story:audit`. A gate that cannot
pass without a human review is reported as a named gap, not silently skipped.
Preflight runs the gates that exist, never a promised one.
