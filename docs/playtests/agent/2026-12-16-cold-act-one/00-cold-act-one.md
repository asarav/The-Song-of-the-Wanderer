# Cold Act I browser pass — 2026-12-16

**Session type: agent session (not human evidence).**

**Tree:** local `main` from `d91416c` plus the 2026-12-16 Act I repair and audit work.
**Seed:** `slice-cold-act-one-2026-12-16`.
**Start:** default Wanderer new game at Ugarit, 40 shekels, two jars of oil, no known route,
day 1 (0 days elapsed).
**End:** `dest.mycena`, `act1.curtain` true, month 4 day 13, 2 shekels, health 1, all eight
crossing routes learned, every command accepted.
**Widths reviewed:** 360×640, 768×800 and 1280×800.
**Captures:** `captures/01-title-*` through `captures/08-curtain-*` (eight screens at each
width).

## What was run

The real app was loaded from Vite at each width. The fresh journey was started through
the real store with the default Wanderer settings, then the checked-in
`scenario.slice.cold-act-one` commands were dispatched one by one through the real store
against the real content index, with the real conflict and dialogue handlers. The run
crossed Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae
and reached the Act I curtain at Mycenae. `pnpm ui:flow` performs the same run as a gate
and passed with 0 failures.

## Screens reviewed

At each of 360×640, 768×800 and 1280×800:

1. Title menu.
2. Title Settings (Music volume, Ambience volume, Text size, Color names, Back to the
   title).
3. Arrival scene at Hannu's gate.
4. Ugarit market place card.
5. Amnit conversation (`dlg.ugarit.amnit.meeting`).
6. Market place card after the local conversation, with the outcome line.
7. Ugarit quarter/city card after **Open quarter**.
8. Mycenae Act I curtain result and **Act I complete** card.

## Defects found by viewing the captures and fixed

1. **The local outcome line was painted behind the place card modal.** The fixed
   `.feedback` element lived inside the `.game` stacking context while `Dialog` portals to
   `document.body`; the place card covered it even with a higher z-index. The outcome now
   renders as `.place-outcome` inside the place card (`PlaceCard.tsx`, `map.css`), and
   `ui:flow` checks that it is inside the viewport and hit by the pointer.
2. **The Act I complete card was cut by the map key at 768.** The key (`z-index: 7`) sat
   above the card (`z-index: 3`). The card is now `z-index: 8` (`map.css`), so the full
   heading and body read at 768 as well as at 360 and 1280.
3. **Title Settings hid Back to the title below the fold at 1280**, and at 360 the fixed
   Back button touched the floating Sound control. The title settings panel is compact at
   desktop (`title.css`) and keeps a right gutter at narrow widths; the button is visible
   without scrolling and clear of Sound.

## Automated evidence in the same pass

- `pnpm ui:flow` — title Settings, all three post-gate first-step destinations, local
  conversation returning to its place card with the outcome, **Open quarter** landing on
  the Ugarit city card, and the cold Act I run to the curtain: **0 failures**.
- `pnpm ui:tour` — every authored dialogue beat and choice at 360×640, 390×844, 768×640
  and 1280×800 for overlap, clipping, unreachable controls, bounded plates, horizontal
  overflow and contrast.
- `pnpm clarity:audit` — 0 errors, 0 warnings, 0 allowlist entries across the dialogue pack.
- `pnpm -s vitest run src/content/arrival-openings.test.ts` — 3/3 pass at the cold pass; 4/4 at `f72cbd7` after the repair pass added the arrival-follow-up test (G37 evidence).
- `pnpm escort:gate:fast` — 1/1 step, 39 cases pass.

## Limits

- This is agent evidence, not human evidence; no M4 human-playtest box is ticked.
- Screenshot review covers the eight named surfaces at three widths. The all-content
  layout tour covers every dialogue node/beat and choice at four widths, not every map,
  market, journal or settings state.
- Replacement Sibtu art is still blocked (`generate_image` timeout); the rejected bearded
  loom plate stays residual and her beats use neutral plates, recorded in
  `docs/design/act-one-character-art-briefs.md` and `content/art-reviews.json`.
- The audio owner sign-off for the new city beds remains pending with the user and is not
  claimed here.
