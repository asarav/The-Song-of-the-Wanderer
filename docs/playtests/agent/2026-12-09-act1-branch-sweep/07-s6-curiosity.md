# Playtest report — S6 curiosity, map and places, 2026-12-09

> **Correction (same day, S10/S11):** the key words described below were fixed. `LOCAL_MARK_KEY` now
> names the kind of place (market, landing, seat of power, temple, archive, workshop, high city), so
> Emar prints "landing" and "seat of power" correctly. See C6 in `11-issues.md`.

- **Persona:** curious traveler
- **Seed:** `clay-and-cumin-31` (S1/S2 save) plus the Emar checkpoint
- **Difficulty:** gentle
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 8 minutes across the map screens
- **Screens visited:** Ugarit local chart, world chart, Emar local chart, place cards, Mycenae chart
- **Session type:** agent session (not human evidence)
- **State:** partly fresh (S1), partly **resumed authored state** (Emar, Mycenae checkpoints)

**Partial.** Six wild places, nine route decks and local quarters were not reached; no road could be
booked. The chart itself is what this session judged.

## Story of the session

The Ugarit chart has seven named shapes and a key that matches them: market canopy, harbor mole,
palace tower, temple pair, workshop chimney, archive shelves and high city. That is better than the
2026-12-07 round, where every port printed the same eight-entry key.

The world chart is a different matter. At day 1 it shows one known point, one fogged point and the
note "A fogged point is marked, never measured." There is no distance, no operator, no price and no
route to choose. Zoom and the On foot / By boat toggle change the drawing, not the options.

At Emar the key still prints "harbor mole" for a river landing and "palace tower" for an elders'
court, so the shape vocabulary is generic even where the marks are correct. Mycenae's key lists four
shapes for four marks and reads "temple pair" and "workshop chimney" for a grave circle and a bronze
yard.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona curious`
- **Candidates tested:**
  1. "A map that will not show the ground" — partly confirmed: the local ground is readable, the
     world is not navigable.
  2. "Prose that rushes" — not reproduced: place cards are short but specific.

## Feedback dimensions

- **Clarity:** the local chart is clear. The world chart explains what fog is but not what to do.
- **Confusion:** how a first crossing is made. Nothing marked is clickable to travel.
- **Character interactions:** none on the charts.
- **Mechanics:** fog and knowledge are the right model; the missing piece is a known crossing.
- **Friction:** two shape names that do not exist at the place (Emar), four at Mycenae.
- **Emotional tone:** the fogged world is genuinely evocative. It is the one screen that made me want
  to go somewhere.
- **Enjoyment:** I wanted to zoom until a name appeared. The build kept the name hidden.
- **Inconsistencies:** Emar and Mycenae keys against their own marks.

## Bugs

### B1 — Place keys use another place's vocabulary

- Severity: minor
- Where: Emar chart (river landing, elders' court), Mycenae chart (grave circle, bronze yard)
- Steps: open the local chart at either place; read the key under the marks.
- Expected: names that match the marks.
- Actual: "harbor mole", "palace tower", "temple pair", "workshop chimney".
- Evidence: screenshots described in S1 and this session; the marks themselves are correctly named.
- Notes: the 2026-12-07 key defect (N5) is fixed for Ugarit and survives elsewhere.

## Friction

| Where       | What the player was trying to do | What cost them time or confidence                          |
| ----------- | -------------------------------- | ---------------------------------------------------------- |
| World chart | Choose a crossing                | Nothing known is bookable; fog is explained, action is not |
| Emar chart  | Learn the town                   | Key names buildings Emar does not have                     |

## Recommendation

Derive the key labels from the marks that are actually drawn, per place. The map already knows the
names; the key does not use them.
