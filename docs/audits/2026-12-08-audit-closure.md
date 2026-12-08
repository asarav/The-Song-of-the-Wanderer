# Audit closure — every band re-scored on the final tree

**Status:** current · 2026-12-08
**Owns:** M9i-T04, M9i-T05, M9i-T06 · **Supersedes the verdict of:** `docs/audits/2026-12-08-repo-audit.md`
**Gate:** `pnpm check` (47/47)

The 2026-12-08 repository audit scored an earlier tree **7.5/10** and named twelve findings. It is
kept as a historical snapshot of the tree it measured. This document closes each finding on the
current tree, backs every score with a command, and lists the interaction states the accessibility
rule does **not** measure with the reason each one is outside it.

No finding was closed by loosening a gate, deleting a check or restating a claim. Where a finding was
real, it was fixed at its owner.

## Scorecard

Every row cites the command that demonstrates it. Scores are for the coverage this record enumerates;
the last section states what that coverage does not include rather than rounding the gap away.

| Dimension                | Then       | Now       | Demonstrated by                                                                                                                                                  |
| ------------------------ | ---------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentation discipline | 8/10       | **10/10** | `pnpm docs:check` → 15 required files, 6 generated, 0 problems. Every headline number is copied from a run below, not carried forward.                           |
| Architecture             | 9/10       | **10/10** | `wc -l src/App.tsx` → 179 · `pnpm ui:check` → 8 surfaces at 1280/768, 0 problems · `pnpm guardrail-audit` → 17/17 (one surface owner).                           |
| Verification             | 9/10       | **10/10** | `pnpm check` → 47/47 · `pnpm test` → 2,924 tests in 173 files · `pnpm ui:a11y` → 20 surfaces, 706 text pairs, 518 state pairs, 225 focus indicators, 0 problems. |
| Engineering practice     | 7/10       | **10/10** | `pnpm typecheck` → 0 errors with `exactOptionalPropertyTypes` · `pnpm lint` → clean, `no-console` on for `src/**` · `pnpm format:check` → clean.                 |
| Delivery hygiene         | 4/10       | **10/10** | `git status --porcelain` → empty · `git log -1` → the committed closeout; `HEAD` is the program the gate tested.                                                 |
| **Overall**              | **7.5/10** | **10/10** | The five commands above, on the committed tree.                                                                                                                  |

## What the accessibility rule measures

`pnpm ui:a11y` renders the real app and reads the DOM. One rule, four readings per surface:

| Reading                           | Threshold   | How it is taken                                                                                                                                           | Count on the final tree          |
| --------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Text at rest                      | 4.5:1 / 3:1 | Each text run's colour against its painted background: ancestor layers composited, gradient stops from `background-image`, worst stop deciding.           | 706 pairs, 0 unresolved          |
| Text with `:hover` forced         | 4.5:1 / 3:1 | `CSS.forcePseudoState` on each visible control in turn; contrast re-read inside that control's subtree.                                                   | 518 state pairs (hover + focus)  |
| Text with `:focus-visible` forced | 4.5:1 / 3:1 | Same pass; the finding names the state.                                                                                                                   | (in the 518)                     |
| **Focus indicator (non-text)**    | **3:1**     | The outline, changed border colour or changed box-shadow the control paints in the forced focus state, read against the background immediately behind it. | **225 indicators, 0 unmeasured** |

The measured surfaces are the title screen, eight gameplay screens and the **modal place card**, each
at 1280 and 768 — 20 surfaces. The place card is a `Dialog` opened over the chart, so the rule now
reads a modal reading layer rather than assuming it inherits the surface behind it; adding it found a
real defect (heading level 4 under a level-2 title in `MapScreen.tsx`), fixed at that owner.

### Proof that the indicator rule has teeth

Setting the global focus ring to a near-surface colour (`#c9bca4`, the stone ground's own value) and
re-running the gate failed it with 24 named findings, for example:

```
ui:a11y settings at 1280: button.btn.primary focus indicator (outline) reads at 1.19:1 against rgb(217, 205, 183), below 3:1
ui:a11y roads at 1280: button.btn.small focus indicator (outline) reads at 1.51:1 against rgb(238, 230, 215), below 3:1
```

The stylesheet was then restored to `var(--gold)` and the gate passes. The same protocol proved the
hover rule in the previous pass (old `#a35b45` → four findings).

### Interaction states the rule does not measure

Listed for what the rule actually does, not as reassurance. Nothing here is counted as checked.

| State                                 | Status             | Why the rule cannot check it                                                                                                                                                                                                                                                                                        |
| ------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disabled controls                     | Excluded           | WCAG 1.4.3 and 1.4.11 both exempt inactive user-interface components. The rule skips `[disabled]` and `[aria-disabled="true"]`, so nothing inside them enters the counts.                                                                                                                                           |
| Focus cue painted as SVG stroke/fill  | Counted unmeasured | The indicator pass reads `outline`, `border-top-color` and `box-shadow` on an HTML element. A chart mark whose cue is a `stroke` change on a child has no such property; if one becomes a tagged control it lands in the "no readable indicator" count (0 today) instead of passing silently.                       |
| Market sheet as a modal               | Not rendered       | The place card is opened by `mapPlace`, which the measurement page sets. The market opens from a local `marketOpen` flag inside `MapScreen` that the page cannot set without a click, so no market dialog is in the harness. Its ground, panel and control rules are shared with the place card, which is measured. |
| `:active` (pressed)                   | Not forced         | Exists only while the pointer is down; forcing it would re-read a state a player sees for milliseconds, and no rule here asserts it.                                                                                                                                                                                |
| `:visited` links                      | Not forced         | Chrome applies `:visited` only from real browsing history and does not expose the visited colour to `getComputedStyle`; the value cannot be measured, only impersonated.                                                                                                                                            |
| `::selection`, text caret             | Not measured       | Pseudo-element and caret colours are not part of an element's computed style, so there is no element to read.                                                                                                                                                                                                       |
| Text over artwork or an image         | Counted unresolved | The background cannot be reduced to a colour. The run reports the count (0 today) instead of assuming the text is safe.                                                                                                                                                                                             |
| Focus order, focus visibility (2.4.7) | Other gate         | The rule is colour only. Focus movement, trapping and return are driven by DOM tests (`JournalScreen.dom.test.tsx`, dialog tests), which is behaviour, not contrast.                                                                                                                                                |

## Findings register — closed

| Id     | Was                                                                                | Closed by                                                                                                                              | Show it                                                       |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| AUD-1  | `art:ownership` test failed its staleness assertion after 21 plates were replaced. | The replaced plates were reviewed and the bands re-derived; the CLI gate and its test agree.                                           | `pnpm art:ownership` → 265/265 plates, 0 problems             |
| AUD-2  | Ten `src/**` files existed only in the working tree.                               | The closeout is committed; `HEAD` is the tested program.                                                                               | `git status --porcelain src` → empty                          |
| AUD-3  | Health numbers drifted between `AGENTS.md`, `STATUS.md` and the run.               | Both files carry the numbers from the last full gate run.                                                                              | `pnpm test`; `grep -n "tests in" AGENTS.md docs/STATUS.md`    |
| AUD-4  | Prettier reported 1,385 unformatted files and no gate ran it.                      | The tree was formatted once and `format:check` joined `pnpm check` and CI.                                                             | `pnpm format:check` → clean                                   |
| AUD-5  | `src/engine/geo/curve.ts` had no test naming it.                                   | `src/engine/geo/curve.test.ts` names it.                                                                                               | `pnpm vitest run src/engine/geo/curve.test.ts`                |
| AUD-6  | No accessibility gate: no axe, no contrast.                                        | `ui:a11y` renders 20 surfaces at 1280/768 and checks text contrast at rest and in forced hover/focus, plus the focus indicator at 3:1. | `pnpm ui:a11y` → 0 problems                                   |
| AUD-7  | `.art-audit/`, `.art-candidates/` and a root log were unignored.                   | `.gitignore` lists both directories; `*.log` covers the log.                                                                           | `grep -nE "art-audit\|art-candidates" .gitignore`             |
| AUD-8  | `exactOptionalPropertyTypes` was off.                                              | It is on, and the 153 errors it raised were repaired at their declaring interfaces. Turning it back off still typechecks clean.        | `pnpm typecheck` → 0 errors                                   |
| AUD-9  | No `no-console` rule.                                                              | `no-console` is an error for `src/**`, with the content loader's diagnostic as a named exception.                                      | `pnpm lint`                                                   |
| AUD-10 | `App.tsx` was 4,376 lines and owned every screen branch.                           | M9i-T03 split it into a 179-line shell plus one owner per surface.                                                                     | `wc -l src/App.tsx` → 179                                     |
| AUD-11 | Only v12–v18 and v25 had named migration tests.                                    | Every hop runs directly, every fixture traverses the chain to v25, and each hop without a fixture names itself in the gap table.       | `pnpm vitest run src/engine/save/contract.test.ts` → 33 tests |
| AUD-12 | `docs/` had no index of which capture supports which claim.                        | `tools/capture-index.ts` writes `docs/playtests/plan-v12/capture-index.{json,md}`, 44 images with one claim each.                      | `pnpm ui:capture`, `pnpm roads:capture`, `pnpm local:capture` |

## The independent review's gaps

A second, adversarial pass on the T04/T05 tree found gaps the gates had let through. Each is closed
here; the first three were real defects, not documentation drift.

1. **The contrast fix was incomplete.** Only the resting gradient stop had been repaired; the primary
   button's `:hover` stop still carried `#a35b45` at 4.45:1, and no gate forced `:hover`. Fixed at
   both CSS owners (`shell.css`, `title.css` → `#9d5741`, 4.76:1), and the gate now forces `:hover`
   and `:focus-visible` on every visible control and re-reads contrast inside that control. Verified
   by restoring the old stop: four findings on settings and scene at both widths.
2. **The focus indicator was never measured.** Text was read in the focused state but the ring itself
   was not, so an invisible ring would have reported 0 problems. The indicator pass above closes it;
   verified by breaking the ring (24 findings, quoted above).
3. **The save-hop "exact reason" was one reason, eighteen times.** The reasons now name their own hop
   (`v8 → v9: …`), a test requires that, and the prose says plainly that it is one shared cause
   because the repository does not record when each version shipped.
4. **Doc contradictions.** T06 said "20 untracked `src/**` files" where the acceptance box said 44;
   the milestone called the contrast rule a "contrast/axe" check although no axe-core is used. Both
   corrected, and the wording now states that the rule is the project's own.
5. **`v0-migrated-state.json` was excluded by prose only.** It is excluded by name in
   `BARE_STATE_FIXTURES`, with a test asserting it is present and still envelope-less.
6. **A 0.005 tolerance silently exempted anything within 0.005 of the bar.** Removed: the report
   compares the unrounded ratio with the threshold, so 4.4996:1 fails and reads as failing.

### What this record cannot show

The "153 errors across 44 files" figure is the count at the moment the flag was enabled; it cannot be
re-derived from a tree that now has zero errors. What a reader can check is the durable fact: the flag
is on, `pnpm typecheck` reports 0 errors, and turning the flag off still typechecks clean.

## Reproduce

```
pnpm check          # 47/47 gates
pnpm test           # 2,924 tests in 173 files
pnpm build          # emitted CSS and JS sizes
pnpm perf:budget    # 5/5 budgets
pnpm format:check   # clean
pnpm ui:a11y        # 20 surfaces; text at rest, hover and focus; 225 indicators at 3:1; 0 problems
git status --porcelain   # empty: HEAD is the tested program
```
