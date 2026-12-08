# Audit closure — every band re-scored on the final tree

**Status:** current · 2026-12-08
**Owns:** M9i-T04, M9i-T05, M9i-T06 · **Supersedes the verdict of:** `docs/audits/2026-12-08-repo-audit.md`
**Gate:** `pnpm check` (47/47)

The 2026-12-08 repository audit scored an earlier tree **7.5/10** and named twelve findings. It is
kept as a historical snapshot of the tree it measured. This document closes each finding, backs every
score with a command, and lists the states the accessibility rule still cannot measure — with the
reason stated in terms of what the rule computes.

Where a state turned out to be measurable, it is measured, not exempted. Three were measured in this
pass (the market sheet, Tab order, `:active`) and fixing what they surfaced is part of the change.
Where coverage remains incomplete, the dimension is scored below 10 rather than rounded up.

## Scorecard

| Dimension                | Then       | Now        | Demonstrated by                                                                                                                                                                         |
| ------------------------ | ---------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentation discipline | 8/10       | **10/10**  | `pnpm docs:check` → 15 required files, 6 generated, 0 problems. Every headline number is copied from a run below.                                                                       |
| Architecture             | 9/10       | **10/10**  | `wc -l src/App.tsx` → 179 · `pnpm ui:check` → 8 surfaces at 1280/768, 0 problems · `pnpm guardrail-audit` → 17/17 (one surface owner).                                                  |
| Verification             | 9/10       | **9/10**   | `pnpm ui:a11y` → 22 surfaces, 943 text pairs, 927 forced-state pairs, 277 focus indicators, 289 Tab stops, 0 problems. Below 10 because three states cannot be measured at all (below). |
| Engineering practice     | 7/10       | **10/10**  | `pnpm typecheck` → 0 errors with `exactOptionalPropertyTypes` · `pnpm lint` → clean with `no-console` on for `src/**` · `pnpm format:check` → clean.                                    |
| Delivery hygiene         | 4/10       | **10/10**  | `git status --porcelain` → empty · `git log -1` → the committed closeout; `HEAD` is the program the gate tested.                                                                        |
| **Overall**              | **7.5/10** | **9.8/10** | The mean of the five rows, rounded down. Not a 10: verification cannot reach it while `:visited`, `::selection` and SVG stroke cues exist outside `getComputedStyle`.                   |

## What the accessibility rule measures

`pnpm ui:a11y` renders the real app and reads the DOM. On every surface it takes five readings:

| Reading                           | Threshold   | How it is taken                                                                                                                                     | Count on the final tree        |
| --------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Text at rest                      | 4.5:1 / 3:1 | Each text run's colour against its painted background: ancestor layers composited, gradient stops from `background-image`, worst stop deciding.     | 943 pairs, 0 unresolved        |
| Text with `:hover` forced         | 4.5:1 / 3:1 | `CSS.forcePseudoState` on each visible control in turn; contrast re-read inside that control's subtree.                                             | (in 927 state pairs)           |
| Text with `:active` forced        | 4.5:1 / 3:1 | Same pass, pressed state.                                                                                                                           | (in 927 state pairs)           |
| Text with `:focus-visible` forced | 4.5:1 / 3:1 | Same pass; the finding names the state.                                                                                                             | (in 927 state pairs)           |
| Focus indicator (non-text)        | 3:1         | The outline, changed border colour or changed box-shadow painted in the forced focus state, against the background behind the control.              | 277 indicators, 0 unmeasured   |
| **Tab order**                     | —           | Real Tab keypresses through CDP; each stop is `document.activeElement`, checked for visibility, size, viewport and order; dialogs must wrap inside. | **289 stops over 22 surfaces** |

The surfaces are the title screen, eight gameplay screens, the **modal place card** and the **modal
market sheet**, each at 1280 and 768 — 22 surfaces. The market is opened the way a player opens it:
a click on a building in the quarter, then a click on its "Trade at the market" action.

### Focus order: what is asserted, and what is not

Every surface is walked with real Tab presses. A stop fails if it is not visible, has a zero-size box,
falls outside the viewport, sits inside `aria-hidden`, is not in the tab order, or appears in a
different order than document order (which is what a positive `tabindex` does). The walk must reach
every tabbable control in the surface. A dialog must additionally wrap back inside itself instead of
releasing focus to the page behind it.

A trap on a **page** surface is not asserted: in a headless session, Chrome's in-page wrap (last
control → first) is indistinguishable from an artificial focus trap, because both end with
`document.activeElement` returning to the first control. The page walk therefore asserts reachability
and order, which is what a trap that hides controls would break. For dialogs, confinement is the
required behaviour and is asserted directly.

Controls inside a **closed `<details>`** are excluded the way `display: none` content is: the
disclosure's own `<summary>` is the control, and its hidden body is intentionally out of the tab order.
This surfaced in the crossing surface's road-work fold.

## Teeth: each state proven by breaking it, then restoring

A rule that has never failed has not been shown to work. Each measurement below was broken on purpose,
the gate run, and the tree restored.

| State                      | Broken by                                                    | The gate then reported                                                                                                                                                                             |
| -------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text on `:hover`           | primary button hover stop back to `#a35b45`                  | `settings at 1280: button.btn.primary on hover reads at 4.45:1, below 4.5:1` — 4 findings                                                                                                          |
| Text on `:active`          | a low-contrast `:active` background on panels                | `scene at 1280: button.btn.primary on active reads at 1.29:1, below 4.5:1 (rgb(242, 233, 216) on rgb(218, 206, 184); "Continue")`                                                                  |
| Focus indicator            | global focus ring to the stone ground's own colour `#c9bca4` | `settings at 1280: button.btn.primary focus indicator (outline) reads at 1.19:1 against rgb(217, 205, 183), below 3:1` — 24 findings                                                               |
| Market sheet text          | `--reading-olive` to a near-stone `#d0c4ae`                  | `map-market at 1280: strong.gain reads at 1.10:1, below 4.5:1 (rgb(208, 196, 174) on rgb(217, 205, 183); "+12")`                                                                                   |
| Tab order (positive index) | a probe button with `tabIndex={1}`                           | `settings at 1280: Tab order is not document order — stop 1 is … but tab position 0 belongs to another control` and `15 of 16 tabbable controls are reachable (not reached: button "Probe order")` |
| Tab order (off-screen)     | a probe button positioned at `left: -9999px`                 | `settings at 1280: stop 10 button "Probe offscreen" is outside the viewport (-9781,197–-9649,229 in 1280×900)`                                                                                     |

Every experiment was reverted; the final run is the passing one quoted in the scorecard.

## Defects the enlarged coverage found, fixed at their owners

1. **The market's gain figure failed AA.** `.market-gain .gain` used `--olive` (`#8a8258`), which reads
   2.47:1 on the limestone ground. The reading ground now overrides `--olive` with
   `--reading-olive: #565130` (5.11:1), the same way it already overrides bronze, gold and cream.
2. **The modal place card skipped a heading level.** Its sections were `h4` under the card's `h2`;
   they are `h3` now, with `map.css` updated so the sheet keeps its styling.
3. **A focus ring was never measured.** The previous pass read text in the focused state but not the
   ring; the indicator reading closes that.

## States this rule cannot measure

Listed with the limit in terms of what the rule computes. None of these is counted as checked.

| State                                | Status              | Why the rule cannot check it                                                                                                                                                                                                                                                                |
| ------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disabled controls                    | Exempt              | WCAG 1.4.3 and 1.4.11 exclude inactive user-interface components. This is an exemption in the criteria, not a coverage hole; the rule skips `[disabled]` and `[aria-disabled="true"]`.                                                                                                      |
| `:visited` links                     | Not measurable      | Chrome applies `:visited` only from real browsing history and deliberately returns the unvisited colour from `getComputedStyle`. The painted value cannot be read by any script.                                                                                                            |
| `::selection` and the text caret     | Not measurable      | Pseudo-element colours and the caret's painted appearance are not part of an element's computed style; there is no element whose colour can be read. The `caret-color` property is readable, but what it paints over is the text beneath, not a box with an adjacent background.            |
| Focus cue painted as SVG stroke/fill | Counted, not read   | The indicator pass reads `outline`, `border-top-color` and `box-shadow` on an HTML element. A chart mark whose cue is a `stroke` change on a child has none of those properties; if such a control appears, it is counted as "no readable indicator" (0 today) instead of passing silently. |
| Text over artwork or an image        | Counted, not read   | The background cannot be reduced to a colour; the run reports the unresolved count (0 today) rather than assuming the text is safe.                                                                                                                                                         |
| Trap on a page surface               | Not distinguishable | Headless Chrome wraps focus in-page exactly as an artificial trap would; the walk asserts reachability and order instead (see above).                                                                                                                                                       |

## Findings register — closed

| Id     | Was                                                                                | Closed by                                                                                                    | Show it                                                       |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| AUD-1  | `art:ownership` test failed its staleness assertion after 21 plates were replaced. | The replaced plates were reviewed and the bands re-derived.                                                  | `pnpm art:ownership` → 265/265 plates, 0 problems             |
| AUD-2  | Ten `src/**` files existed only in the working tree.                               | The closeout is committed; `HEAD` is the tested program.                                                     | `git status --porcelain src` → empty                          |
| AUD-3  | Health numbers drifted between `AGENTS.md`, `STATUS.md` and the run.               | Both files carry the numbers from the last full gate run.                                                    | `pnpm test`; `grep -n "tests in" AGENTS.md docs/STATUS.md`    |
| AUD-4  | Prettier reported 1,385 unformatted files and no gate ran it.                      | Formatted once; `format:check` joined the gate and CI.                                                       | `pnpm format:check` → clean                                   |
| AUD-5  | `src/engine/geo/curve.ts` had no test naming it.                                   | `src/engine/geo/curve.test.ts` names it.                                                                     | `pnpm vitest run src/engine/geo/curve.test.ts`                |
| AUD-6  | No accessibility gate: no axe, no contrast.                                        | `ui:a11y` measures text (rest/hover/active/focus), focus indicators at 3:1 and Tab order across 22 surfaces. | `pnpm ui:a11y` → 0 problems                                   |
| AUD-7  | `.art-audit/`, `.art-candidates/` and a root log were unignored.                   | `.gitignore` lists both directories; `*.log` covers the log.                                                 | `grep -nE "art-audit\|art-candidates" .gitignore`             |
| AUD-8  | `exactOptionalPropertyTypes` was off.                                              | On, with the 153 errors repaired at their declaring interfaces.                                              | `pnpm typecheck` → 0 errors                                   |
| AUD-9  | No `no-console` rule.                                                              | `no-console` is an error for `src/**`, with the content loader's diagnostic as a named exception.            | `pnpm lint`                                                   |
| AUD-10 | `App.tsx` was 4,376 lines and owned every screen branch.                           | M9i-T03 split it into a 179-line shell plus one owner per surface.                                           | `wc -l src/App.tsx` → 179                                     |
| AUD-11 | Only v12–v18 and v25 had named migration tests.                                    | Every hop runs directly, every fixture traverses the chain, and each hop without a fixture names itself.     | `pnpm vitest run src/engine/save/contract.test.ts` → 33 tests |
| AUD-12 | `docs/` had no index of which capture supports which claim.                        | `tools/capture-index.ts` writes `capture-index.{json,md}`, 44 images with one claim each.                    | `pnpm ui:capture`, `pnpm roads:capture`, `pnpm local:capture` |

## What this record cannot show

The "153 errors across 44 files" figure is the count at the moment the flag was enabled; it cannot be
re-derived from a tree with zero errors. What a reader can check is the durable fact: the flag is on,
`pnpm typecheck` reports 0 errors, and turning the flag off still typechecks clean.

## Reproduce

```
pnpm check          # 47/47 gates
pnpm test           # test files and tests
pnpm build          # emitted CSS and JS sizes
pnpm perf:budget    # 5/5 budgets
pnpm format:check   # clean
pnpm ui:a11y        # 22 surfaces; text at rest/hover/active/focus; 277 indicators; 289 Tab stops; 0 problems
git status --porcelain   # empty: HEAD is the tested program
```
