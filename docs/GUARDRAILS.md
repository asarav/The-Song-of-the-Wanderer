# Guardrails

**Status:** current · 2026-12-08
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
- **Exact optional properties.** `tsconfig.json` sets `exactOptionalPropertyTypes`, so a
  property declared `x?: T` cannot be handed an explicit `undefined`; a shape that really
  carries absence declares `x?: T | undefined`. `pnpm typecheck` is the gate.
- **Accessibility baseline.** `pnpm ui:a11y` renders the shipped title and every measured
  gameplay screen at 1280/768 and asserts language, title, one main landmark, headings,
  image alt text, control names, unique ids, ARIA references and hidden-focus rules.
- **Text contrast.** The same run resolves each visible text run's colour against its
  painted background — ancestor layers composited, gradient stops read from the computed
  `background-image` and the worst stop deciding — and fails anything below WCAG AA (4.5:1
  for body text, 3:1 from 24px or 18.66px bold). It reads at rest and again with `:hover`
  and `:focus-visible` forced on each visible control (`CSS.forcePseudoState`), so a state
  colour is measured rather than assumed; a finding names the state it was read in. The
  same run reads every control's **focus indicator** — its outline, changed border or
  changed box-shadow — against the background behind it at 3:1 (WCAG 1.4.11), so an
  invisible focus ring fails instead of passing unmeasured. Disabled controls are exempt;
  art that cannot be resolved to a colour, and a control with no outline, border or shadow
  cue, are counted separately rather than assumed safe. One control definition covers HTML and
  SVG, and SVG text is read through `fill`; a control's own fill or background is not treated as
  an indicator, for HTML and SVG alike. Current run: 26 surfaces (the modal place card, the market
  sheet, and the world chart with its fog mark mode included), 1,201 text pairs at rest plus 2,613
  state pairs over 443 controls, 445 indicators measured at 3:1, 0 unresolved, 0 findings. Text over artwork is the one state this
  rule cannot read; `docs/audits/2026-12-08-audit-closure.md` states that limit and why
  `:visited`, `::selection` and `caret-color` are not applicable here — no project stylesheet
  paints them, and adding one would create an unmeasurable state the gate cannot detect, so it
  needs a reviewed note in the same commit.
- **Map focus and selected cues are photographed.** `pnpm map:capture` renders the quarter,
  focuses a mark with real Tab presses and selects one with a real click, writing
  `map-focus-1280.png` and `map-selected-1280.png` with the observed colours named in their
  claims. It also renders the world chart's fog mark mode, photographs the target's focus cue
  (`map-world-mark-1280.png`) and the mark a real Enter makes (`map-world-marked-1280.png`). The
  cue is a stroke on an element larger than the window, so a change to any of these three cues —
  the stroke, the inset frame, the label — needs `map:capture` re-run in the same commit.
  `pnpm capture:check` is in `pnpm check`: it fails when an entry names a missing image or an
  image in `docs/playtests/plan-v12/` has no entry, so evidence cannot be added or dropped
  without the index saying so. The
  contrast rule computes those colours and never looks at a pixel, so a change to a
  map focus or selected colour needs `pnpm map:capture` in the same commit; the two images are
  the only evidence of how those states look.
- **Focus order.** The same run walks every surface with real Tab presses and reads
  `document.activeElement` at each stop: a stop must be visible, non-zero-sized, have visible area
  inside the viewport (not merely be fully inside it — the map's fog target is larger than the
  window by design), be in document order and inside the dialog when one is open, and the walk must
  reach every tabbable control. A dialog must wrap inside itself. Content inside a closed `<details>`
  is excluded as hidden, exactly like `display: none`. Disabled controls are exempt under WCAG
  1.4.3/1.4.11, which exclude inactive components. Current run: 357 stops, 0 findings.
- **Formatting.** `pnpm format:check` runs Prettier over the maintained tree and fails on
  any unformatted source, document, config or authored data; generated folders, candidate
  art and the lockfile are excluded.
- **Art and audio ownership.** One plate component; portraits, good thumbnails and
  map-place thumbnails share the one art-frame surface; no direct sized images or
  unowned audio.
- **Art palette ownership.** `art:ownership` derives a hue, chroma, value, warm/cool,
  bright-edge and light-direction band for each scene type from the 265 shipped plates
  in `public/art`, pins the image and mapping digests, and fails a plate or candidate
  outside its band. The scene types are day exterior, water, interior, night, portrait
  and the separate good-thumbnail band. The four repaint candidates live only under
  `tools/fixtures/art-ownership/quarantine/`; `public/art` must contain exactly the
  approved catalog. See ADR-0077.
- **One surface owner.** Every named surface token has exactly one `background`
  rule, and a named surface may not add a literal background, pseudo-element scrim or
  inset surface shadow. No `filter`, `backdrop-filter`, blend mode or overlay layer may sit
  on artwork, plates, portraits, thumbnails or ambient art, and the title owns an opaque
  band rather than a scrim over the picture.

## 2. Amended

- **UI budgets and surface ownership.** Measure eight surfaces: the map cockpit, a
  crossing, the four dedicated ledgers (Journal, People, Caravan, Settings), a scene and
  the Roads passage sheet in its own-pace plus scheduled state. The Roads measurement is
  its panel's content/visible fit ratio, so a clipped or internally scrolling two-section
  list fails at 1280 and 768. The place card is read through the map's card seam, and the
  market is a reading inside the cockpit, never a budgeted screen. The fifteen-screen fold and every old port/place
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
- **Art ownership.** Keep `content/art-scene-types.json` complete for all 265 plates and
  `content/art-ownership.json` derived from the shipped pixels. A changed image or
  classification must be reviewed and re-derived; a shipped plate that fails its own
  band is a derivation bug to correct, not a reason to widen the band. The reject-rule
  fixtures carry the non-palette defects from the repaints: signature, metal hinges,
  chimney, lateen sail, gull on water, plus the teapot lamp, misdirected pour and
  disembodied limb supplemental cases.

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
  distance scale and fog grid; a quay must meet its water, no land footprint may enter
  water, and no authored shoreline or field may regress to a hard corner.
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
- `art:ownership` — every shipped plate is classified into one scene type and sits inside
  that type's derived hue distribution, chroma, value structure, warm/cool, bright-edge
  and light-direction band; the catalog and `public/art` inventory match exactly; the
  four repaint fixtures are quarantined outside `public/art` and all fail with a named
  measure; every documented reject rule has a fixture and a measured region. It runs in
  `pnpm check`, preflight and CI, and `guardrail-audit` counts it.

- **Save-hop evidence.** Every authored fixture in `src/engine/save/__fixtures__`
  deserializes through the whole chain to the current format, and every version without a
  fixture carries a recorded reason that names its own hop; both directions are asserted by
  `src/engine/save/contract.test.ts` and tabled in `docs/save-hop-evidence.md`. A bare state
  blob with no envelope is excluded by name, not by prose.
- **Capture evidence index.** The three capture runners (`pnpm ui:capture`,
  `pnpm roads:capture`, `pnpm local:capture`) write one
  `docs/playtests/plan-v12/capture-index.{json,md}` naming the claim each image proves, so a
  citation points at the index rather than a folder.

## 5. Run order

As each audit lands, it joins `pnpm check` in this order: `guardrail-audit`,
`art:ownership`, `map:accuracy`, `road:audit`, `explore:audit`, `story:audit`. The full gate also
runs `ui:a11y` and `format:check`; both run in CI and preflight. A gate that cannot pass without a
human review is reported as a named gap, not silently skipped. Preflight runs the gates that exist,
never a promised one.
