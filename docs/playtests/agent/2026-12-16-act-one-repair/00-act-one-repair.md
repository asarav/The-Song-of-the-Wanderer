# Act I whole-content repair pass — agent playtest

**Date:** 2026-12-16. **Runner:** agent, headless browser at 360 and 768 CSS px.
**Build:** local working tree on `d149894` plus the repair pass.

## What this pass covers

This pass applies the approved whole-content repair plan to Act I:

- plain literal copy across the slice pack, with terms named before use and every choice
  naming a concrete action or target;
- visible payoffs and a closing step inside terminal scenes (one button, plus a visible
  and accessible "Ends conversation" tag);
- removal of the "Scene result" card, the top toast for dialogue results and dialogue in
  place sheets;
- scheduler, journey and work fixes (a due scene waits behind an open scene; ending a
  scene does not force the next day; work shows a sticky note of pay, health and day);
- arrival follow-ups, help dismissal, multi-leg route cards and wild place cards;
- red shortfalls on route cards;
- four terrain-matched land-road plates.

## Captures

All captures are in `captures/` and were taken in the real app in Chromium through the
development server, with the repaired build:

| Capture             | Screen                                                      | Width | Result                                                                                                    |
| ------------------- | ----------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------- |
| `closure-360.png`   | Amnit closing step                                          | 360   | Closing narration and single button `Leave Amnit` fit inside the viewport; no horizontal overflow         |
| `closure-768.png`   | Amnit closing step                                          | 768   | Same content in the centred panel; fits inside the viewport; no horizontal overflow                       |
| `multi-leg-360.png` | Multi-leg route card (Ugarit → The Cypriot harbor → Byblos) | 360   | Route summary, closed warning, trade line and work line all fit inside the card and viewport; no overflow |
| `multi-leg-768.png` | Multi-leg route card                                        | 768   | Same card at the wider viewport; fits inside the viewport; no overflow                                    |
| `wild-card-360.png` | Wild place card (The cave mouth, from the Aleppo world map) | 360   | Card opens from the map landmark; text, plate and both buttons fit inside the viewport; no overflow       |
| `wild-card-768.png` | Wild place card                                             | 768   | Same card at the wider viewport; fits inside the viewport; no overflow                                    |

The browser script measured the document scroll width against the inner width at every
captured screen and the bounding boxes of the card and its buttons against the viewport.
No box exceeded the viewport. The only reported missing selector was the route button on
a closed multi-leg route, which is the expected state because that route cannot be
booked while its leg is closed.

## Automated coverage for the same repairs

- `src/ui/App.map-intro.dom.test.tsx`: help hint dismissal persists across reload;
  multi-leg card names the via harbour, both legs, total days and the first leg.
- `src/ui/App.map-trip.dom.test.tsx`: red shortfall states the missing food and water in
  numbers and in words.
- `src/store/gameStore.test.ts`: work sticky note shows pay, health and the next day.
- `src/content/arrival-openings.test.ts`: every destination's `onArrival` event exists,
  is scoped to that destination, its scene exists, and an extra arrival follow-up runs.
- `src/engine/narrative/scheduler.test.ts`: a due scene stays queued behind an open scene,
  and `fireDue` does not fire over a pending scene.
- `src/engine/world/routes.test.ts`: known-route path chains legs and totals days.
- `pnpm ui:flow`: cold title-to-curtain flow, in-scene closure, local return and quarter
  navigation at desktop size.
- `pnpm ui:tour`: 740 dialogue nodes × 4 viewports, 0 failing beats.

## What this did not verify

- A fresh full end-to-end human-style journey at every screen size was not repeated in
  this pass. The 2026-12-16 cold-pass report (`docs/playtests/agent/2026-12-16-cold-act-one/`)
  holds the full 24-capture journey at 360, 768 and 1280 with the same shell and scene
  layout; this pass re-captured only the screens changed by the repair plan.
- The four new land-road plates were not re-viewed inside every road beat in a browser.
  Their review verdicts and named residuals are recorded in `docs/ASSETS.md` §1.6 and
  `content/art-reviews.json`; `dry-well` passes and the other three stay residual.
- Audio was accepted as serviceable and not changed in this pass.
- The image generator remains unavailable, so the 36 city plates, the three Knossos
  plates and Carchemish's night plate keep their named blockers; no repaint was attempted.
- `public/art/mycena-workshop.jpg` and the smith plates were not touched.
