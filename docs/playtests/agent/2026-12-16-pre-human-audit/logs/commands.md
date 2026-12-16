# Command log — 2026-12-16 pre-human audit

Browser runs (temporary driver, real clicks unless noted):

- `pnpm -s tsx tools/.prehuman-audit.ts cold` → 25 baseline findings (vitals clipping, hint Dismiss off-screen on ledger, People tab overflow at 360).
- `pnpm -s tsx tools/.prehuman-audit.ts checkpoints` → 44 checkpoints × 360/768/1280 loaded; metadata matched; baseline findings 195 (vitals/DT.- clipped labels, small targets, `/favicon.ico` 404).
- `pnpm -s tsx tools/.prehuman-audit.ts deep` → after fixes: 7 findings left, all three `DT.-` screen-reader labels and four small SVG marks; no network error, no layout overflow.
- `pnpm -s tsx tools/.prehuman-audit.ts destinations 360` → 0 findings.
- `pnpm -s tsx tools/.prehuman-audit.ts destinations 768` → 0 findings.
- `pnpm -s tsx tools/.prehuman-audit.ts destinations 1280` → 0 findings.
- Temporary inspect script runs:
  - 1280 local hint/frame/key rectangles: frame bottom 685, hint 690–720, key top 737.
  - 360 largest text: document 360 wide; nav 332/332; no clipped controls.
  - 640×400: frame 288×192; stage 544 high; cockpit scrolls (660/400).
  - 1440/1920 map, world, journal, settings: document width equals viewport; backdrop layer only element outside viewport.
  - Zero purse trade sheet: buy buttons disabled with reasons; “Draw water · free” enabled.
  - Held booking: world note “Place held…”; route panel offers “Board the boat” and “Give up your place”.
  - Crime: “Take from the stall” present; click gave +3 shekels feedback.
  - Forced conflict state at 1280/360: panel rendered once, move resolved, no overflow.
- Temporary scripts deleted before final checks:
  `tools/.prehuman-audit.ts`, `tools/.tmp-inspect.ts`, `tools/.tmp-clean.ps1`.

Focused checks after edits:

- `pnpm -s vitest run src/ui/layout.test.ts src/ui/App.m9q.dom.test.tsx src/content/act1-closeout.test.ts src/content/carchemish-register.test.ts` → 4 files, 52 tests passed (after fixing the TextSizeControl write-before-broadcast race caught by the new test).
- `pnpm -s typecheck` → exit 0.
- Final `pnpm check` (original audit run): **55/55 gates, exit 0**, 401.9 s wall (326.1 s at reference speed, inside the 340 s budget).

Follow-up pass (2026-12-16) — non-human open items closed:

- `pnpm -s tsx tools/.tmp-review-verify.ts` → real CDP clicks at 1280 and 360: off-glyph world-mark clicks opened the Hattusa card (non-mark element under the pointer), the rebuilt Argolid checkpoint drew “The road watch” and resolved on Offer silver then Step back, and Give up your place cleared the held booking with the purse at 98 shekels and the same day. Output: `logs/review-verification.json` and 10 `review-*.png` captures. Temporary driver deleted before final checks.
- `pnpm -s tsx tools/.tmp-find-conflict.ts` → seed probe for the road ambush (deleted before final checks).
- `pnpm -s tsx tools/simulate.ts m9-act1-road-conflict` → ok.
- `pnpm -s playtest:build` → 44 checkpoints, `road-conflict (dest.pylos, day 159)`.
- `pnpm -s tsx tools/locale.ts --write` → catalog updated to 4030 keys; `locale:check` 0 problems; `content:lint` 0 errors, 3 existing warnings.
- `pnpm -s vitest run src/ui/mapHit.test.ts src/ui/MapSketch.hit.dom.test.tsx src/content/wild-reach.test.ts src/ui/App.booking.dom.test.tsx tools/playtest.test.ts` → 5 files, 25 tests passed.
- `pnpm -s vitest run … tools/simulate.test.ts` → 6 files, 308 tests passed.
- `pnpm -s vitest run src/content/arrival-openings.test.ts` → 4/4 passed (G37 proof; G38 remains closed as a non-issue).
- `pnpm escort:gate:fast` → 1/1 step, 39 cases, exit 0.
- `pnpm escort:gate` → 5/5 steps, 39 cases, exit 0.
- Final `pnpm check`: **55/55 gates, exit 0**, 501.4 s wall (269.1 s at reference speed, inside the 340 s budget) — full output tracked in `logs/final-check.md`.
