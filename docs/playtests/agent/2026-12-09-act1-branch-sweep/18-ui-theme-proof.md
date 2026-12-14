# UI proof: four region lights, pointer states, and the two friction paths

Date: 2026-12-09. Scope: the region colour themes and the interaction layer built for the
Act I polish pass. No content, balance or floor changed.

## Four region themes

`src/ui/regions.ts` is the one list of region ids and their test places. The a11y harness,
the DOM test and the capture tool all import it, so the four themes cannot drift apart.
`html[data-region=…]` carries one token set per region. `App.tsx` sets it from the place the
player stands in. In a real Chromium page on the Vite dev server, `theme:capture` moves the
live store through the place in each `REGION_THEMES` entry and reads back the matching
region id with four different bronze and ground tokens. `src/ui/App.region.dom.test.tsx`
makes the same walk in the DOM.

The local quarter's ground wash and sea stops now take `--map-wash-*` and `--map-sea-*`, so
the ground and lapis change with the region instead of staying fixed SVG paint.

Real Chromium captures from the Vite dev server (`pnpm theme:capture`) put the live store
in each place first, so every image is headed with that place and its own quarter, not with
Ugarit and a copied tint:

- `captures/theme-levant-map.png`, `captures/theme-levant-journal.png`
- `captures/theme-cyprus-map.png`, `captures/theme-cyprus-journal.png`
- `captures/theme-anatolia-map.png`, `captures/theme-anatolia-journal.png`
- `captures/theme-aegean-map.png`, `captures/theme-aegean-journal.png`

The map ground and sea read warm tan/teal (Levant), olive/teal-green (Cyprus),
terracotta/steel (Anatolia) and grey-blue/deep lapis (Aegean). The stone reading surfaces
show the region accent in thread bars, badges and headings.

`pnpm ui:a11y` now forces each of the four region token sets and measures every gameplay
surface in each light. Last run: **102 surfaces, 1,746 controls, 88 images, 4,774 text pairs,
10,416 forced-state pairs, 1,754 focus indicators, 1,402 Tab stops, 0 problems** at 1280 and 768.
The count is four times the old gameplay surfaces because each is read in four lights, not
because a floor moved.

Two defects found by that run and fixed without relaxing the floor:

- Cyprus and Aegean reading accents on the lighter stone hover tint read 4.31:1 and 4.28:1.
  Darkened to `#4e5026` and `#3d4a5d` (and the reading golds to `#565128` / `#544639`).
- The dialog panel's focus ring used the dark reading gold and read 2.98:1 on the panel's
  near-black edge. The ring now uses `--chart-gold` (2.98:1 → above 3:1).

The 0.8 s settle respects reduced motion: `theme:capture` reads `0.8s` on `.game` and
`.sidebar` normally, and `0.01ms` under `prefers-reduced-motion: reduce`.

## Real pointer

`pnpm ui:pointer` drives CDP `mouseMoved` / `mousePressed` / `mouseReleased` and compares
the computed style of the control and its descendants at rest, hover and press. All ten
listed controls change in both states:

nav item · journal tab · place tab · journal thread · map tab · map tool · day button ·
map mark · close button · stone-panel button · closing-card destination.

Defects found and fixed:

- Nav press lost to the later hover rule: active rules now also match `:hover`, so the press
  settle and tint win.
- The selected journal thread ignored hover: its `aria-current` rule gained a hover state.
- The map's ground and sea were fixed SVG paint; they now read region tokens.

The app has no `.place-tabs` control in the current tree. Its dead selectors are now
deleted from `map.css` and `theme.css`. The place-view tabs are the People screen's People /
Languages / Factions / Record tabs, and the pointer check uses those.

## Friction paths

- Market rows select their own quantity field and highlight the row; a click that lands on
  a button, input, select or link is ignored. Only Buy spends. The DOM test covers the row
  click, the full-hold row (selects, focuses, Buy disabled, no silver moves) and the Buy
  click that does spend. `ui:pointer` opens the sheet at 390 × 844 and presses the row's
  quantity cell with a real pointer: the row selects, the field focuses and the purse is
  unchanged.
- One store action, `openQuarter()`, owns the closing card's jump. It refuses while a choice
  is pending or a conflict is staged, and otherwise puts the card away and opens the local
  quarter. The card renders the destination as a note in exactly the refusal cases (and on
  the road) and as a button otherwise; it no longer writes four store fields by hand.
  Tests: `App.scene-exit.dom.test.tsx` — allowed jump, pending choice, staged conflict, and a
  genuine on-road journey state (not an `as never` fixture).

## Verified

- `pnpm ui:a11y`: 0 problems across four forced region lights.
- `pnpm ui:pointer`: 11 controls, 0 problems.
- `pnpm theme:capture`: 8 images, reduced-motion rule holds, 0 problems.
- `pnpm check`: 49/49 gates in 196.1 s, coverage registry and every floor unchanged.

## Residue audit (2026-12-09 close-out)

1. **One exit owner.** `openQuarter()` is the only action that closes the card, clears the
   place, sets local depth and opens the map (`src/store/gameStore.ts:605`). The closing card
   calls it (`src/ui/SceneScreen.tsx:41`); the sidebar place link calls it too
   (`src/ui/Shell.tsx:164`). No caller writes the four fields by hand.
2. **No refusal bypass.** The action refuses on a pending choice or staged conflict
   (`src/store/gameStore.ts:607`). `setScreen` (`:623`), `focusTravelRoute` (`:643`) and
   `visitPlace` (`:658`) use the same `mustStay` lock, and the sidebar disables its place and
   nav controls while a scene holds the floor (`src/ui/Shell.tsx:52-53, 162, 197`). The card
   only mounts the button off-road (`src/ui/SceneScreen.tsx:35`); on-road it is a note, as
   the DOM test proves.
3. **One region list.** `REGION_THEMES` is declared once (`src/ui/regions.ts:9`) and imported
   by the a11y harness (`tools/ui-a11y.ts:26`), the capture tool (`tools/theme-capture.ts:11`)
   and the DOM test (`src/ui/App.region.dom.test.tsx:16`). The only remaining copies of the
   ids are the stylesheet's `html[data-region=…]` token selectors
   (`src/ui/theme.css:1584, 1603, 1622`); CSS cannot read a TypeScript constant, so the
   selectors are the deliberate exception.
4. **No dead selectors from the retired pages.** `.place-tabs`, `.destination-head`,
   `.destination-title`, `.destination-place-list`, `.destination-recap`, `.destination-index`,
   `.destination-sketch`, `.destination-places`, `.place-back` and `.place-description` have no
   rule left in any stylesheet. The app never had a `.place-tabs` control; the place-view tabs
   are the People screen's tabs.
5. **No cast-away state fixtures.** The scene-exit DOM test builds a genuine `Journey` and a
   full `ConflictState` and `PendingScene`; the store test's conflict fixture is a full
   `ConflictState` too (`src/store/gameStore.test.ts:417`). The only `as never` left in
   `App.render.test.tsx` casts a screen name, not state.
