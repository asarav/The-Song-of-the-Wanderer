# M9i — Foundation hardening

**Outcome:** the completed Plan v12 slice is a clean, reviewable foundation for
Egypt: one supply owner, one owner per UI surface, honest contract documents,
strictness and accessibility enforced, and a save chain tested at every hop.
**Depends on:** M9d–M9h. **Feeds:** M10, the region waves, and every later gate.
**Status:** closed · 2026-12-08. M9i-T01–T06 landed; the evidence is in `docs/STATUS.md`.

This milestone exists because the Plan v12 work is green but the handoff is not
yet 10/10: the source is uncommitted, `App.tsx` still owns every surface, and
the route/travel documents describe retired mechanics. It is deliberately a
foundation milestone, not content. M10 was blocked until its exit criteria passed; it closed on
2026-12-08.

## Tasks

### M9i-T01 — One supply owner and last-resort grain

- [x] `spendSupplies` owns Food, Water and last-resort grain for every leg and
      rest. `GrainOpened` records the transition and the store speaks it.
- [x] Grain is cargo while Food lasts; hunger applies only when Food and grain
      are both gone. `mode.provisions` and the manual grain conversion are gone.
- [x] Tests cover cargo, last-resort opening, shortfall, rest, feedback and
      scenario replay; `App.survival.dom.test.tsx` drives the rest through the
      rendered app and asserts the visible status line.

### M9i-T02 — Contract documents match the running schema

- [x] `DATA_MODEL.md` describes the actual route shape: distance, segments,
      waypoints, modes, services, gates, closures and encounter decks; no
      `requirements`, no `provisions`.
- [x] `ARCHITECTURE.md` describes `planRoad`, derived days, leg boundaries,
      weighted variant draws and authored landfall; no waypoint checkpoint or
      priority selection.
- [x] `SCALING.md` names save version 25 and the current single-index slice,
      and records the scale gate in M14b.
- [x] Act and milestone documents no longer call M10–M14 “Act I”, reference the
      closed M9b road grammar, or promise route requirements.

### M9i-T03 — One owner per UI surface

- [x] Extract title/menu, map, scene, market, roads, people, cargo and settings
      from `App.tsx` into surface modules, as `JournalScreen.tsx` already does.
      Title 355, Shell 345, Scene 363, MapScreen 679, MapSketch 976, PlaceCard
      222, Market 228, Roads 638, People 380, Cargo 96, Settings 124, Comfort 84
      and Journal 564 lines. MapSketch is the one residual above the ~900 guide;
      it is the shared SVG drawing primitives, not app state or wiring.
- [x] `App.tsx` becomes a shell under roughly 400 lines; no extracted surface
      exceeds roughly 900 lines. `App.tsx` is **179 lines** and owns only the
      screen choice, stage class, backdrop and store wiring.
- [x] Screen-local CSS moves out of the global block where cascade permits; the
      remaining design-system file is documented as such. `theme.css` is 1,482
      lines of tokens, base elements and shared controls; `title.css`, `shell.css`,
      `map.css`, `scene.css`, `market.css`, `roads.css`, `people.css`, `cargo.css`,
      `settings.css`, `comfort.css` and `journal.css` sit beside their owners, and
      `ground.css` (40 lines) is the one owner of the cross-surface chart and reading
      ground, loaded last. The split carries the original 1,396 selectors and the
      declaration order; four duplicate rule sets already present in the single
      stylesheet were removed, leaving 1,392. Swapping the pre-split stylesheet back
      into the running app leaves every computed style identical on thirteen of fourteen
      states at 1280 and 768; the one deliberate difference is the scene rail, where the
      stage had been covering the sidebar's last 22px and the rail now takes `--rail-w`,
      so the cascade is preserved rather than assumed.
- [x] Existing DOM and render tests continue to drive the real surfaces. The
      structural copy, layout, reader, title, written-script and script audits
      read the owning module or the full UI source/CSS set instead of `App.tsx`.

### M9i-T04 — Strictness and accessibility

- [x] Enable `exactOptionalPropertyTypes` and repair the resulting types. `tsconfig.json`
      sets the flag and the 153 errors it raised across 44 files were repaired at their
      declaring interfaces: optional members that genuinely carry absence now read
      `x?: T | undefined`, and the few one-offs omit the key with a conditional spread. No
      `any`, `@ts-ignore`, `@ts-expect-error` or `as unknown as` was used. `pnpm typecheck`
      reports 0 errors.
- [x] Add `no-console` for `src/**` with a named config exception for the content
      loader's deliberate diagnostic.
- [x] Add a text-contrast check to `ui:a11y` for every measured surface at 1280
      and 768, with zero findings. No axe-core dependency was added; the rule is this
      project's own and is stated as such rather than borrowed by name. It resolves each
      visible text run against its painted background — ancestor layers composited,
      gradient stops parsed from the computed `background-image`, the worst stop deciding —
      and fails below WCAG AA (4.5:1 body, 3:1 large or bold). Contrast is read three times
      per surface: at rest, and with `:hover` and then `:focus-visible` forced on each
      visible control through `CSS.forcePseudoState`, so a state colour is measured rather
      than assumed. Eight failures were found and fixed at their owners: `--reading-muted`
      read 4.08:1 on the stone ground and is now `#57503f`, and the panel/title primary
      button's light gradient stop read 4.45:1 and is now `#98543f`. Forcing the states
      found the ninth: the same button's **hover** stop still carried the old `#a35b45` at
      4.45:1, now `#9d5741` (4.76:1 cream on colour, 4.53:1 on stone). The forced state is
      proven to work, not assumed: restoring the old stop makes the gate fail with four
      findings across the settings and scene screens at both widths. The run also measures
      each control's **focus indicator** — outline, changed border or changed box-shadow —
      against the background behind it at 3:1, and the modal place card is one of the
      rendered surfaces. The indicator rule is proven the same way: setting the global ring
      to the stone ground's own colour fails the gate with 24 named findings, and the
      stylesheet was restored. Measuring the modal found a real skipped heading level in
      `MapScreen.tsx`, fixed there. The measurable states are no longer exempted either: the
      **market sheet** is opened by a real click on its trade action, `:active` is forced with
      the other states, and every surface's **Tab order** is walked with real keypresses
      (visible, non-zero, in-viewport stops in document order; dialogs wrap inside themselves).
      Each was proven by breaking it — a low-contrast `:active`, a near-stone olive in the
      market (fixed at the reading ground as `--reading-olive: #565130`), a `tabIndex={1}`
      probe and an off-screen probe — and each produced a named finding before the tree was
      restored. Widening the control definition to inputs, selects, text areas,
      disclosures and the map's SVG controls found four real map defects — a 1.50:1 focus stroke,
      a 1.50:1 selected cue, the fog target's invisible cue, and labels at 4.31:1 — and brought SVG
      text into the reading through `fill`. The world chart was made measurable afterwards, in mark
      mode as well, which is how the fog target's cue was found to be invisible on the chart it
      actually paints over. Current run: 26 surfaces, 443 controls, 1,201 text pairs at rest plus
      2,613 forced-state pairs, 445 indicators at 3:1, 357 Tab stops, 0 unresolvable backgrounds,
      0 problems. The states no script can read are
      enumerated in `docs/audits/2026-12-08-audit-closure.md`.
- [x] Record the checks in `GUARDRAILS.md` and the gate runner. `GUARDRAILS.md` lists
      exact optional properties and text contrast; both run inside `pnpm check` as
      `typecheck` and `ui:a11y`.

### M9i-T05 — Save and evidence integrity

- [x] A parameterised test in `src/engine/save/contract.test.ts` runs every
      migration hop directly and proves its output version.
- [x] A save fixture from every version also traverses the full chain to v25, or
      records the reason a hop has no authored fixture. Eight authored fixtures (v0,
      v1, v3–v7 and the v7-migrated save) deserialize to `meta.saveVersion` 25; v2 and
      v8–v24 carry a recorded reason that **names its own hop** (`v8 → v9`), so a reason
      copied onto the wrong version fails. The reason is one shared cause, not per-version
      history: nothing in the repository records when each version shipped, so the table
      records what is known and says that it is shared. The coverage table is asserted in
      both directions, and `v0-migrated-state.json` — a bare state blob with no envelope —
      is asserted out of the hop table by name rather than by prose. Tabled in
      `docs/save-hop-evidence.md`; `contract.test.ts` is 33 tests.
- [x] The capture tools emit one index that names the claim each image proves.
      `tools/capture-index.ts` writes `docs/playtests/plan-v12/capture-index.json` and
      `.md`; `ui:capture`, `roads:capture` and `local:capture` record their own claims (44
      images: 16 UI screens, 20 local quarters, 2 passage sheets and 6 hand-reviewed title,
      market and place-card shots), and `ui:capture` now also captures the crossing, scene,
      people, cargo and settings sheets.
- [x] `STATUS.md` and the final reaudit cite the index rather than a folder.
      `docs/playtests/m9i-reaudit-2026-12-08.md` and the STATUS entry name
      `capture-index.json`.

### M9i-T06 — Delivery hygiene

- [x] The 44 untracked `src/**` files (124 untracked paths overall) were reviewed and
      committed; `HEAD` is the program the docs describe and `git status --porcelain src` is
      empty.
- [x] No current-status document calls the tree a completed handoff while
      source remains untracked. `STATUS.md` now names M10-T01 as the active task and the audit
      closure records the committed tree.

## Acceptance

- [x] `pnpm check` passes with the new strictness and accessibility checks: 47/47.
- [x] Grain is never consumed while Food is sufficient; every opening is
      announced. `src/engine/world/survival.ts` is the single owner (`spendSupplies`
      opens a measure only for the shortfall after prepared Food, and emits
      `GrainOpened` with the measures, remaining Food and grain), named by
      `survival.test.ts` in "keeps grain as cargo while Food covers the leg" and "opens one
      grain only when Food runs out, and says so". ADR-0080.
- [x] `DATA_MODEL.md`, `ARCHITECTURE.md` and `SCALING.md` agree with the schema. The
      save envelope in `ARCHITECTURE.md` and `SCALING.md` had listed four `meta` keys while
      `src/engine/state/schema.ts` declares six under `.strict()`; both now name
      `difficulty` and `eventSequence` as well. `DATA_MODEL.md` §14 partitions the same
      saved/derived split the schema enforces, and all three agree the format is v25 with an
      ordered chain from v0 (`src/engine/save/migrations.ts`), which `pnpm schema:check`
      and the save tests hold.
- [x] `App.tsx` is a 179-line shell and every surface has one owner (T03).
- [x] Every save hop has named evidence: `docs/save-hop-evidence.md` plus the two
      hop-evidence tests.
- [x] `git status` has no untracked `src/**` file, or STATUS explicitly calls the
      tree a working copy and M10 was blocked. At this milestone's close STATUS did the latter:
      44 untracked `src/**` files, 124 untracked paths overall, M10 blocked. T06 then committed the
      tree this file describes; the tree has been edited since, and the current campaign's changes are
      uncommitted, as `STATUS.md` says.
