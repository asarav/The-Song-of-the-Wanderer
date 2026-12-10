# Audit closure — every band re-scored on the final tree

**Status:** historical · 2026-12-08
**Owns:** M9i-T04, M9i-T05, M9i-T06 · **Supersedes the verdict of:** `docs/audits/2026-12-08-repo-audit.md`
**Gate:** `pnpm check` (49/49)

> **Historical record.** Every 30-surface total below belongs to the retired single-region
> accessibility harness. On 2026-12-09 (base `e87f8bd`) the gate began reading twelve gameplay
> surfaces in each of four region lights. The current authoritative baseline is **102 surfaces,
> 1,746 controls, 88 images, 4,774 text pairs, 10,416 forced-state pairs, 1,754 focus indicators,
> 1,402 Tab stops, 0 problems**, recorded in `18-ui-theme-proof.md` and `docs/STATUS.md`.
> No figure below is a current total.

The 2026-12-08 repository audit scored an earlier tree **7.5/10** and named twelve findings. It is
kept as a historical snapshot of the tree it measured. This document closes each finding, backs every
score with a command, and states what the accessibility rule measures, how each check was proven, and
which states it cannot reach.

One revision is recorded here because the first version of this document overstated its coverage: the
gate read text at rest, on `:hover` and on `:focus`, measured focus indicators, and walked Tab order —
but it did so over a narrower control set than it claimed (buttons and links only; not inputs, selects,
text areas, disclosures or the map's SVG controls), with a 0.005 tolerance left in the text comparison,
and it cited a `src/App.tsx` that does not exist. Those four gaps are closed below, and the numbers in
this file are the ones the gate printed on 2026-12-08. They are not current: the single-region
harness was retired on 2026-12-09, and the body keeps its dated totals only as history.

## Scorecard

| Dimension                | Then       | At close (2026-12-08) | Demonstrated by                                                                                                                                                                                                                                                         |
| ------------------------ | ---------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentation discipline | 8/10       | **10/10**             | `pnpm docs:check` → 15 required files, 6 generated, 0 problems. Every headline number is copied from a run below; every cited path exists.                                                                                                                              |
| Architecture             | 9/10       | **10/10**             | `wc -l src/ui/App.tsx` → 179 · `pnpm ui:check` → 0 problems · `pnpm guardrail-audit` → 17/17 (one surface owner).                                                                                                                                                       |
| Verification             | 9/10       | **10/10**             | `pnpm ui:a11y` (then-current single-region harness, retired 2026-12-09) → 30 surfaces, 447 controls, 1,217 text pairs, 2,625 forced-state pairs, 449 focus indicators, 361 Tab stops, 0 problems. Every authored state was read; see "States this rule cannot measure". |
| Engineering practice     | 7/10       | **10/10**             | `pnpm typecheck` → 0 errors with `exactOptionalPropertyTypes` · `pnpm lint` clean with `no-console` on for `src/**` · `pnpm format:check` clean.                                                                                                                        |
| Delivery hygiene         | 4/10       | **10/10**             | `git status --porcelain` → empty · `git log -1` → the committed closeout; `HEAD` is the program the gate tested.                                                                                                                                                        |
| **Overall**              | **7.5/10** | **10/10**             | The mean of the five rows. Verification reaches 10 because the only states left unread are states no project stylesheet paints; that limit is stated in full below rather than counted as coverage.                                                                     |

## What the accessibility rule measures

`pnpm ui:a11y` renders the real app and reads the DOM. On every surface it takes these readings:

| Reading                           | Threshold   | How it is taken                                                                                                                                                          | Count on 2026-12-08 (retired)    |
| --------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| Text at rest                      | 4.5:1 / 3:1 | Each text run's colour — `color` for HTML, `fill` for SVG text — against its painted background: ancestor layers composited, gradient stops parsed, worst stop deciding. | **1,217 pairs, 0 unresolved**    |
| Text with `:hover` forced         | 4.5:1 / 3:1 | `CSS.forcePseudoState` on each visible control in turn; contrast re-read inside that control's subtree.                                                                  | (in 2,625 state pairs)           |
| Text with `:active` forced        | 4.5:1 / 3:1 | Same pass, pressed state.                                                                                                                                                | (in 2,625 state pairs)           |
| Text with `:focus-visible` forced | 4.5:1 / 3:1 | Same pass; the finding names the state.                                                                                                                                  | (in 2,625 state pairs)           |
| Focus indicator (non-text)        | 3:1         | The outline, changed border colour, changed box-shadow, or changed **SVG stroke** painted in the focus state, against the background behind the control.                 | **449 indicators, 0 unmeasured** |
| Tab order                         | —           | Real Tab keypresses through CDP; each stop is `document.activeElement`, checked for visibility, size, viewport, document order and dialog confinement.                   | **361 stops over 30 surfaces**   |

One definition of "control" governs all of these (`CONTROL_SELECTOR` in `tools/ui-a11y.ts`):
`button, a[href], input, select, textarea, summary, [role="button"], [role="link"]`, plus anything
made focusable by a non-negative `tabindex`. SVG controls count: the map's building marks are
`<g role="button" tabindex="0">`, and an `HTMLElement`-only test would have skipped the most-used
control in the game. Including them raised the measured set from 313 to **447 controls** (the world
chart adds a further 68 controls the quarter never renders), and the forced-state readings from 927
to **2,625 pairs**.

The surfaces are the title screen, eight gameplay screens, the **modal place card** and the **modal
market sheet**, plus the **world chart** and its **fog mark mode**, each at 1280 and 768 — 30
surfaces. The market is opened the way a player opens it: a click on a building in the quarter, then a
click on its "Trade at the market" action. The world chart is its own surface because it draws a
different chart from the quarter: `measure.html` used to hardcode `mapDepth: 'local'`, so every
reading until now was of the quarter, and the world's labels, marks and fog-target control had never
been rendered by the gate at all.

### Two kinds of cue are measured, and one is deliberately not

The indicator pass reads _edge_ cues: outline, border, box-shadow, SVG stroke. It does **not** read a
control's own fill or background colour, for HTML or SVG alike. That is a rule, not a gap: WCAG 1.4.11
asks that the indicator identifying a state be distinguishable, and a control whose fill highlights on
focus is changing its body, not painting a detectable edge. Measuring fills would fail every button
that lightens when focused, and would say nothing about whether a keyboard user can find it.

### Focus order: what is asserted, and what is not

Every surface is walked with real Tab presses. A stop fails if it is not visible, has a zero-size box,
has no visible area inside the viewport, sits inside `aria-hidden`, is not in the tab order, or appears
in a different order than document order (which is what a positive `tabindex` does). "No visible area"
is the rule, not "not fully inside": the chart's fog-mark target is larger than the window by design —
it catches a click anywhere on the chart the frame crops — and a control that fills the view cannot be
scrolled out of sight. A control placed at `left: -9999px`, or below the fold, still has no visible
area and still fails; that was proven when the rule was written. The walk must reach
every tabbable control in the surface. A dialog must additionally wrap back inside itself instead of
releasing focus to the page behind it.

A trap on a **page** surface is not asserted: in a headless session, Chrome's in-page wrap (last
control → first) is indistinguishable from an artificial focus trap, because both end with
`document.activeElement` returning to the first control. The page walk therefore asserts reachability
and order, which is what a trap that hides controls would break. For dialogs, confinement is the
required behaviour and is asserted directly.

Controls inside a **closed `<details>`** are excluded the way `display: none` content is: the
disclosure's own `<summary>` is the control, and its hidden body is intentionally out of the tab order.

## Teeth: each state proven by breaking it, then restoring

A rule that has never failed has not been shown to work. Each measurement below was broken on purpose
(or, where noted, broke on its own during the first widened run), the gate run, and the tree restored.

| State                      | Broken by                                                    | The gate then reported                                                                                                              |
| -------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Text on `:hover`           | primary button hover stop back to `#a35b45`                  | `settings at 1280: button.btn.primary on hover reads at 4.45:1, below 4.5:1` — 4 findings                                           |
| Text on `:active`          | a low-contrast `:active` background on panels                | `scene at 1280: button.btn.primary on active reads at 1.29:1, below 4.5:1 (…; "Continue")`                                          |
| Focus indicator (ring)     | global focus ring to the stone ground's own colour `#c9bca4` | `settings at 1280: button.btn.primary focus indicator (outline) reads at 1.19:1 … below 3:1` — 24 findings                          |
| Market sheet text          | `--reading-olive` to a near-stone `#d0c4ae`                  | `map-market at 1280: strong.gain reads at 1.10:1 … "+12"`                                                                           |
| Tab order (positive index) | a probe button with `tabIndex={1}`                           | `Tab order is not document order — stop 1 is …` and `15 of 16 tabbable controls are reachable (not reached: button "Probe order")`  |
| Tab order (off-screen)     | a probe button positioned at `left: -9999px`                 | `stop 10 button "Probe offscreen" is outside the viewport (-9781,197–-9649,229 in 1280×900)`                                        |
| **SVG focus cue**          | the shipped map cue itself, on the first widened run         | `map-market at 1280: g focus indicator (stroke) reads at 1.50:1 … below 3:1` — the rule found a real defect the day it could see it |
| **Exact threshold**        | `contrastProblems` at 4.49:1 and at 4.5:1                    | `tools/ui-a11y.test.ts` → 4.49 fails, the 0.005 tolerance that used to pass it is gone                                              |

## What was seen, and what was only measured

The contrast rule computes colours; it never looks at a pixel. The two are separated here, so no
row above reads as a visual confirmation it did not earn.

| Claim                                    | How it was established                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The committed map captures are current   | All 22 map-bearing images were regenerated (`pnpm local:capture`, `pnpm ui:capture`) and came back **byte-identical** to the committed files, twice, across separate runs. No committed map image depicts the old render.                                                                                                                                                                                                          |
| The map's **focus** cue                  | `pnpm map:capture` → `docs/playtests/plan-v12/map-focus-1280.png`. Real Tab presses (14 of them) put `:focus-visible` on the market mark; the settled stroke is `rgb(63, 42, 23)` (`#3f2a17`) at 0.9px, the fill `rgb(255, 228, 160)`, the label `rgb(95, 45, 32)`. The 2× crop was inspected: a thick dark outline that stands off the parchment.                                                                                 |
| The map's **selected** cue               | The same run → `docs/playtests/plan-v12/map-selected-1280.png`. A real click selects the high city; the stroke is `rgb(95, 45, 32)` (`#5f2d20`) at 1.1px and the label the same. The reading overlay is hidden by an observation-only stylesheet so the mark behind it is visible — no map colour is altered by that stylesheet. Inspected at 2×.                                                                                  |
| The world chart's fog-mark target        | `pnpm map:capture` → `map-world-mark-1280.png`. In mark mode (`?depth=world`) `.map-mark-target` lies over the chart; real Tab presses focus it, its stroke reads `rgb(230, 223, 206)` (`--chart-ink`) at 2px, and a dashed inset frame appears on the chart. The first capture of this state, with the `#3f2a17` stroke 84f3364 shipped, **showed no ring at all** — 1.22:1 on the fogged chart, on an edge the frame crops away. |
| The world chart's keyboard activation    | The same run presses a real Enter and photographs the result (`map-world-marked-1280.png`): the chart shows the crosshair mark at its center and the mode line reads "press Enter to mark its center".                                                                                                                                                                                                                             |
| `.map-region-zoom` and `.map-region-hit` | **Never rendered.** No element in `src/` carries either class, so the rules painted nothing and 84f3364's change to them could be neither seen nor measured. They are removed from `map.css`; this record claims no cue for them.                                                                                                                                                                                                  |
| Label contrast at rest                   | Measured (`1,217` text pairs) and seen: the live resting label reads `rgb(47, 42, 32)` in the rendered page, and this change did not alter it.                                                                                                                                                                                                                                                                                     |

One further limit of the evidence: a handful of non-map captures (`live-cargo`, `live-characters`,
`live-settings`, `live-scene` at 1280) differ in bytes between two runs of the same code — antialiasing
and timing, not content — so those images are not treated as evidence of anything and were left as
committed. The map images showed no such flapping.

## Defects the widened coverage found, fixed at their owners

1. **The market's gain figure failed AA.** `.market-gain .gain` used `--olive` (`#8a8258`), 2.47:1 on
   limestone. The reading ground now overrides `--olive` with `--reading-olive: #565130` (5.11:1).
2. **The map's building focus cue was invisible.** Focus lightened the outline from the dark resting
   stroke to `--bronze` (`#bd8c58`), which reads **1.50:1** on the parchment chart. Focus now paints a
   dark `#3f2a17` stroke (≈6:1) on both canvases — the quarter had a second rule at `#6f471e`, unified
   so the ring the gate measures is the ring a player sees. The selected cue had the same bug and is
   now `#5f2d20` (≈5:1). The quarter's focus and selected cues were photographed (`pnpm map:capture`).
3. **The fog-mark target's cue was fixed blind, and the fix was wrong.** 84f3364 replaced its
   0.5-wide bronze stroke with a dark `#3f2a17` one, reasoning from the parchment quarter. The target
   only exists over the fogged world chart, which is dark: there the dark ink reads **1.22:1**, and the
   stroke is drawn on the target's own edge, which the chart frame crops away — the first capture of
   the state showed **no ring at all**. The cue is now a light `--chart-ink` stroke (≈12:1 on that
   ground) plus a dashed inset frame on the chart, and Enter on the focused target marks the chart's
   center (it could be focused before but not activated). `.map-region-zoom` and `.map-region-hit` had
   no element in `src/` at all: dead CSS, now removed.
4. **The map's hover/focus label read 4.31:1.** `#6d3528` on `#b9ad92` is below AA for its size; now
   `#5f2d20` (5.0:1).
5. **SVG text was never measured.** The walk skipped every non-`HTMLElement`, so map labels were
   outside every reading the walk took. They are read through `fill` now, which is how the 4.31:1 was
   found.
6. **The modal place card skipped a heading level.** Its sections were `h4` under the card's `h2`;
   they are `h3` now, with `map.css` updated.

## States this rule cannot measure

Listed with the limit in terms of what the rule computes.

| State                           | Status              | Why                                                                                                                                                                                                   |
| ------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disabled controls               | Exempt              | WCAG 1.4.3 and 1.4.11 exclude inactive components. The rule skips `[disabled]` and `[aria-disabled="true"]`.                                                                                          |
| `:visited` links                | Not applicable      | `grep -rn ":visited" src/ --include=*.css` → no match. The project paints no visited colour, so there is none to measure; Chrome also returns the unvisited colour from `getComputedStyle` by design. |
| `::selection` and the caret     | Not applicable      | `grep -rn "::selection\|caret-color" src/` → no match. Both are UA-painted defaults, not authored colours.                                                                                            |
| Text over artwork or an image   | Counted, not read   | The background cannot be reduced to a colour; the run reports the unresolved count (0 today) instead of assuming the text is safe.                                                                    |
| Trap on a page surface          | Not distinguishable | Headless Chrome wraps focus in-page exactly as an artificial trap would; the walk asserts reachability and order instead.                                                                             |
| A control's own fill/background | Deliberately not    | Not a state indicator, for HTML and SVG alike (see above).                                                                                                                                            |

**The forward-looking limit, stated plainly:** the two "not applicable" rows are closed because
nothing in the project paints them. If a stylesheet ever adds an authored `:visited`, `::selection` or
`caret-color` rule, that colour becomes an unmeasurable state and the gate will not notice its
addition. The rule that keeps this honest is in `GUARDRAILS.md`: those three selectors are the only
colour surfaces outside the gate, so a change to one needs a reviewed note in the same commit.

## Findings register — closed

| Id     | Was                                                                  | Closed by                                                                                                                      | Show it                                                       |
| ------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| AUD-1  | `art:ownership` test failed its staleness assertion after 21 plates. | Plates reviewed and the bands re-derived.                                                                                      | `pnpm art:ownership` → 265/265 plates, 0 problems             |
| AUD-2  | Ten `src/**` files existed only in the working tree.                 | The closeout is committed; `HEAD` is the tested program.                                                                       | `git status --porcelain src` → empty                          |
| AUD-3  | Health numbers drifted between `AGENTS.md`, `STATUS.md` and the run. | Both files carry the numbers from the last full gate run.                                                                      | `pnpm test`; `grep -n "tests in" AGENTS.md docs/STATUS.md`    |
| AUD-4  | Prettier reported 1,385 unformatted files and no gate ran it.        | Formatted once; `format:check` joined the gate and CI.                                                                         | `pnpm format:check` → clean                                   |
| AUD-5  | `src/engine/geo/curve.ts` had no test naming it.                     | `src/engine/geo/curve.test.ts` exercises `smoothClosedShape` and `smoothClosedPath` directly.                                  | `pnpm vitest run src/engine/geo/curve.test.ts` → 8 tests      |
| AUD-6  | No accessibility gate: no axe, no measuring.                         | `ui:a11y` measures text at rest/hover/active/focus, focus indicators at 3:1 and Tab order across 30 surfaces and 447 controls. | `pnpm ui:a11y` → 0 problems                                   |
| AUD-7  | `.art-audit/`, `.art-candidates/` and a root log were unignored.     | `.gitignore` lists both directories; `*.log` covers the log.                                                                   | `grep -nE "art-audit\|art-candidates" .gitignore`             |
| AUD-8  | `exactOptionalPropertyTypes` was off.                                | On, with the 153 errors repaired at their declaring interfaces.                                                                | `pnpm typecheck` → 0 errors                                   |
| AUD-9  | No `no-console` rule.                                                | `no-console` is an error for `src/**`, with the content loader's diagnostic as a named exception.                              | `pnpm lint`                                                   |
| AUD-10 | `App.tsx` was 4,376 lines and owned every screen branch.             | M9i-T03 split it into a 179-line shell (`src/ui/App.tsx`) plus one owner per surface.                                          | `wc -l src/ui/App.tsx` → 179                                  |
| AUD-11 | Only v12–v18 and v25 had named migration tests.                      | Every hop runs directly, every fixture traverses the chain, and each hop without a fixture names itself.                       | `pnpm vitest run src/engine/save/contract.test.ts` → 33 tests |
| AUD-12 | `docs/` had no index of which capture supports which claim.          | `tools/capture-index.ts` writes 44 images with one claim each.                                                                 | `node -e "…capture-index.json"` → 44 entries                  |

## Found and fixed in the final pass (2026-12-08)

The last pass re-ran every area rather than trusting the rows above. It found four things the gate
was passing without checking.

| Was                                                                                                                                                                    | Closed by                                                                                                    | Show it                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| 18 slice-pack entities were not declared in `src/content/packs/slice/manifest.json`; `content:lint` printed 18 warnings and exited 0, so a pack could grow undeclared. | Added the missing ids: 3 events, 3 conflicts, 6 wilds, 5 honors, 1 collapse.                                 | `pnpm content:lint` → 605 entities, 0 errors, **0 warnings** |
| Four committed captures (`live-world-1280/768`, `live-roads-1280/768`) were cited as evidence by the Act I reaudit but had no entry in the capture index.              | Recorded as `manual-review` claims in `tools/capture-index.ts`; the index regenerated from 48 to 52 entries. | `pnpm capture:check` → 52 entries, 52 images, 0 problems     |
| Nothing checked that the capture index and the images agree, so an image could ship with no claim (as four did) or an entry could name a missing file.                 | New `capture:check` gate (the 48th), reading both directions and the Markdown table.                         | `pnpm capture:check`; delete an entry and it names the image |
| README, `AGENTS.md` and `docs/TOOLING.md` still stated 47 gates, 2,917 tests in 173 files, an 18-surface accessibility run and "44 gates" in the tooling tiers.        | Rewritten to the run below.                                                                                  | `pnpm check` → 49/49; `grep -n "48/48" AGENTS.md README.md`  |

## Dependencies, audited (2026-12-08)

Every direct package was checked for reachability, and the tree was read by a maintained
unused-dependency analyser rather than by grep alone.

| Check                       | Command                                      | Result                                                                                                      |
| --------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unused / unlisted packages  | `npx knip --include dependencies,unlisted`   | no unused; one **unlisted** provider, fixed below (now silent)                                              |
| Runtime dependencies        | `node -e "…package.json"`                    | **4** — react, react-dom, zod, zustand (unchanged)                                                          |
| ESLint covers React rules   | `pnpm lint` with `eslint-plugin-react-hooks` | 3 real errors + 4 warnings found, all fixed; now clean                                                      |
| Engine coverage is enforced | `pnpm test:coverage` (inside `pnpm check`)   | a floor per module (127 modules); totals 77.99% statements, 78.88% branches, 93.27% functions, 79.72% lines |
| Known advisories            | `pnpm deps:audit`                            | 4 under ESLint's tree (1 critical), pinned to patched releases; now none                                    |

**Added, with justification.** `eslint-plugin-react-hooks` (React's own hook rules — the config had
none, and the UI is ten hook-using files against a hand-written store) found that three effects set
state synchronously (`MapScreen`, `InfoTip`, `Dialog` ref write) and that four effects had stale
dependency arrays (`audioPlayer`). All were fixed at their causes: the market and roads sheets now
derive their open state from the place they were opened at, `InfoTip` no longer resets placement on
close, `Dialog` assigns its close ref in an effect, and `audioPlayer` memoises its pure selection so
the effects can depend on the chosen assets. `@vitest/coverage-v8` (the official Vitest provider):
the config already declared engine coverage, so `vitest --coverage` failed with
`MISSING DEPENDENCY`; it now runs.

**Considered and declined.** Radix-style primitives (the custom dialog already passes focus, trap,
Escape and restore, measured on 30 surfaces), date libraries (the engine calendar is deterministic
and spec-bound), `es-toolkit`/`lodash` (no hand-rolled `deepEqual`, `groupBy`, `uniqBy`, `debounce`
or `throttle` exists to replace), `fast-check` (would add property tests, not simplification), and
`axe-core` (the gate already reads more — SVG strokes, gradients, forced states — than axe reports).

## Coverage, made a floor (2026-12-08)

Coverage was measurable but never enforced, and one module sat far below the rest.

| Finding                                                                                                                                                                  | Repair                                                                                                                                                                                                                                                                                                                                                                                                                                    | Evidence                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `propagation.ts` was the thinnest module in the engine: **60.73% statements, 49.58% branches**, against a suite figure of 76.5%.                                         | Fourteen behaviour tests through the module and the kernel: the faction band and its clamp, destination-state idempotence, market and migration rows, rumor delay and reliability, the journal's once-only rule, character status and movement, an arc already running, every target label, an out-of-vocabulary kind, absent lists, pending order and pending clamps, and one scheduled event driven through `reduce` and `advanceTime`. | `pnpm test:coverage` → **91.14% statements, 83.47% branches, 100% functions, 98.7% lines**      |
| A clamped `faction` propagation created an empty ledger row before it rejected an unknown dimension, so a refused consequence left a trace.                              | The dimension is validated before the row is created; the new test asserts the ledger stays empty.                                                                                                                                                                                                                                                                                                                                        | `pnpm test` → 2,999 tests in 180 files                                                          |
| Coverage was a report, so nothing stopped it sliding back.                                                                                                               | `test:coverage` added to the gate list in `tools/check.mjs`, with a floor per engine module generated by `pnpm coverage:floors`.                                                                                                                                                                                                                                                                                                          | `pnpm check` → 49/49; a raise of one module's floor exits 1 with a message naming it            |
| A new or renamed engine file could sit outside the floors, since vitest only checks the entries that exist.                                                              | `coverage:registry` reads the tree and the floors together and fails on a missing entry, a stale one, or an entry without its four numbers; it is a gate beside `test:coverage`.                                                                                                                                                                                                                                                          | `pnpm check` → 49/49; a probe file, a stale key and a malformed entry each fail with their path |
| `core.autocrlf=true` with no `.gitattributes` wrote CRLF into the floors file on checkout, so `format:check` failed before anyone edited a line.                         | A root `.gitattributes` pins `text=auto eol=lf`, matching Prettier's default.                                                                                                                                                                                                                                                                                                                                                             | fresh checkout with `core.autocrlf=true` → LF and Prettier passes; a CRLF copy fails            |
| A global floor alone could hide one module sliding while another rose.                                                                                                   | `tools/coverage-floors.ts` writes `tools/coverage-thresholds.json` from the measured run (127 modules, whole-point floors); `vite.config.ts` spreads them into `coverage.thresholds`.                                                                                                                                                                                                                                                     | `pnpm check` → 49/49                                                                            |
| Five modules sat below the 70% statement / 45% branch bar: `ids.ts` 15.4%, `balance.ts` 61.1%, `inventory.ts` 62.5%, `views/objects.ts` 62.5%, `qa/continuity.ts` 67.9%. | Behaviour tests for the id helpers, cargo arithmetic, the balance bands, holder labels and every continuity finding family. `idSegment`'s impossible empty-array branch is gone.                                                                                                                                                                                                                                                          | 15.4→100, 61.1→94.4, 62.5→100, 62.5→100, 67.9→97.2                                              |
| Continuity called `parseDate` on `born` and threw a `RangeError` on an unreadable date instead of reporting.                                                             | It uses `tryParseDate` and skips, which is what the null guard always meant.                                                                                                                                                                                                                                                                                                                                                              | `pnpm test` → 2,999 tests                                                                       |

The two statements still uncovered are the `payload.to !==` type guards in the dispatch table, which the
module's own signature makes unreachable; they are kept as a runtime guard for untyped callers.

## What this record cannot show

The "153 errors across 44 files" figure is the count at the moment the flag was enabled; it cannot be
re-derived from a tree with zero errors. What a reader can check is the durable fact: the flag is on,
`pnpm typecheck` reports 0 errors, and turning the flag off still typechecks clean.

## Final player-facing pass (2026-12-08)

The criteria were widened from what the gates enforce to what a player meets in a session.
Three real defects were found and fixed; the rest of the player face was checked and holds.

| Gap                                                                                                                                             | Fix                                                                                                                                                                                                                             | Evidence                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A render error unmounted the whole application and left a blank page with no words and no action.                                               | `ErrorBoundary` around `<App>` draws a role="alert" panel with a heading, one sentence, the autosave reassurance and a Reload button; the fault is logged once for a bug report.                                                | new DOM tests: children draw, a throwing child shows the alert and its button, the button calls its action; `src/ui/App.render.test.tsx` and the map sheet suite still pass (36 tests) |
| A production content-index fetch rejection ended module evaluation in `src/store/content.ts`, so React never mounted and the page stayed blank. | The content module records the failure instead of throwing past the entry point; `App` renders the same failure panel with the fetch error and Reload.                                                                          | `pnpm build` + `perf:budget` 5/5 at 245,712 B gzip; the PROD branch cannot run under vitest, so this path is reviewed, not exercised                                                   |
| Eleven locked dialogue answers across six files showed only the generic fallback "You cannot follow where this would lead."                     | Authored reasons for each condition (Amnit's harbor and Sibtu's cloth, Ada's copper contract, Kinyras's errand, Shipti's letter, Ilu-habdu's wage and favor); `SceneScreen` already renders the note under the disabled answer. | `playtest:review -- --persona helper` went from 19 warnings with 8 unreasoned answers to 12 warnings and 0 unreasoned answers; `locale:check` 2,583 keys, 0 problems                   |

Checked and sound, from the code and the existing tests: autosave on every accepted command and a separate
manual slot; Continue only offered when a slot deserializes; a corrupt slot skipped in favor of the
other; a pending scene whose dialogue was renamed cleared with a message; the run-over feedback and
the curtain path; the reduced-motion blocks and their test assertion; `aria-live` on the shell, tips,
chart, reading and journal; and the width contract, measured one-off through the real measure page at
360×640, 360×800, 1280×720, 1920×1080 and 3840×2160 — every measured screen reported page and
horizontal overflow of 1.00, so the DIRECTION claim holds on this tree even though the gate still
measures only 1280 and 768.

Still short of a clean sweep, stated plainly: twelve `playtest:review` warnings remain — nine closing
lines tagged as consequential that record nothing, one node without a closing beat, one abrupt scene
handoff and one scene presented twice in a run; the 360 and 3840 widths are probed, not gated; the
crash panel's styles are not among `ui:a11y`'s 30 surfaces, and it was not viewed in a browser (its
text pair is the established ink-on-parchment token pair).

## Reproduce

```
pnpm check          # 49/49 gates
pnpm test           # 2,996 tests in 179 files
pnpm build          # emitted CSS and JS sizes
pnpm perf:budget    # 5/5 budgets
pnpm format:check   # clean
pnpm ui:a11y        # 30 surfaces; 1,217 text pairs; 2,625 state pairs; 449 indicators; 361 Tab stops; 0 problems
pnpm capture:check  # 52 entries against 52 images
pnpm map:capture    # the quarter's focus and selected cues, the world fog-target cue, and a keyboard mark (52 images)
git status --porcelain   # empty: HEAD is the tested program
```

## Second pass: the four open items closed

| Open item                                                                                                                                                                                                                                                   | Resolution                                                                                                                                                                                                                                                                                                                                   | Evidence                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Twelve `playtest:review` warnings: nine consequential closings with no record, one missing closing beat, one abrupt handoff, one repeat.                                                                                                                    | The nine return-scene acknowledgements were tagged `help`/`bargain` while recording nothing, so they are now `reveal` (the line shows the count corrected and closes). The quiet road closing has one variant-specific paragraph each, and the opening's second aim node has a closing beat.                                                 | `pnpm playtest:review` 19 → 0 warnings; `model:check`, `content:lint`, `prose:lint` 0 problems                                                                                                 |
| Seeded road decks presented one shared closing twice in a run: wreckage, weather and people.                                                                                                                                                                | Each variant now has its own closing paragraph and picture, and a repeat across days is treated as a new encounter, not a re-read; only a same-day repeat still warns.                                                                                                                                                                       | `playtest:review` full set: 0 warnings; every split closing has its own reviewed art passage                                                                                                   |
| Seven terminal answers are re-asked from a second hub in the same conversation (Amnit's copper, Sibtu's cloth, Ada's tin, Belet's oil, Hannu's errand, Kinyras's price, Tiro's work). Gating them broke checked-in scenarios, which deliberately ask twice. | Recorded in `content/playtest-reviewed-repeats.json` with a reason per entry. The tool reports each as an accepted observation, not a warning, and fails when an entry becomes stale.                                                                                                                                                        | full-set run: 7 accepted re-asks, 0 warnings; a removed repeat would print `Reviewed repeat is stale` and exit 1                                                                               |
| The crash and content-failure panels were not measured; the 360/3840 widths and the production content failure had no executed evidence.                                                                                                                    | `ui:a11y` now measures the render-fault panel through the real boundary and the content-fault panel through the real App at both widths (30 surfaces). `fetchPacks` takes an injectable fetcher, and `App` takes an injectable failure, so both are driven in tests. `MEASURE_VIEWPORTS` is 360/768/1280/1920/3840 with per-screen ceilings. | `ui:a11y` 30 surfaces, 447 controls, 1,217 text pairs, 2,625 forced-state pairs, 449 indicators, 361 Tab stops, 0 problems; `ui:check` 0 problems at all five widths; 2,999 tests in 180 files |

Still open, stated plainly: the production-only `if (import.meta.env.PROD)` line that calls `fetchPacks()` is not itself executed under vitest — the fetch and the panel on either side of it are; the accessibility sweep reads the panels at 1280 and 768, not all five layout widths; and the seven reviewed re-asks above are the one place a repeat is accepted rather than rewritten.
