---
status: draft
---

# Encounter presentation

Source: [Conflict](conflict.md) · [ADR-0057](../DECISIONS/ADR-0057-conflict-is-an-authored-scene.md) ·
[ADR-0066](../DECISIONS/ADR-0066-the-fight-menu-is-the-ground-and-the-traveller.md) ·
[Interface](08-interface.md)

**Status:** working design. The conflict screen follows this note; final art and a
pinned stance table remain.

## 1. What the screen does now

The live conflict screen is a bare section: the variant's title and text, one
`conflictLine`, one metadata line (`Before violence · distance 2 · enemy morale 4 ·
its condition 4`), and a short stack of small buttons. The normal scene beside it shows
a plate, a speaker portrait and full-width answers with costs.

The conflict is a special case in `src/ui/SceneScreen.tsx`; it does not use `Story`,
`scene-head` or the beat plate path. `ConflictDefSchema` has no `art` or `beatArt`
field, so an encounter cannot name a picture even if it wants one. This is why every
fight is imageless, not a content omission in one pack.

## 2. What is wrong

- **No picture.** The scene surface owns one of the largest fields in the game and
  spends it on empty limestone.
- **No enemy.** The enemy is a line of numbers, not a face, a group or a stance. The
  player meets "a road watch", not two armed men.
- **A flat menu.** Pay, talk, run and violence are one list in one weight. Which
  answers belong to the parley and which to the fight is not legible.
- **Hidden odds.** The chance is in a `title` tooltip, which a touch player cannot
  read. ADR-0066 says the scene says what it offers; the screen does not.
- **Phase as caption.** "Before violence" names the system's phase. The player needs
  the enemy's stance, not a warning label.

## 3. Enemy stance, not phase

Replace the phase label with a stance derived from the values the engine already
carries. One short cue says whether words still work. The authored `conflictLine`
appears only when the scene ends, where it names the outcome.

| State                       | Stance   | What the screen says                      |
| --------------------------- | -------- | ----------------------------------------- |
| Before violence, morale 4–5 | Wary     | They have not drawn. They can still talk. |
| Before violence, morale 3   | Holding  | They are weighing you.                    |
| Before violence, morale 1–2 | Shaken   | Their nerve is going.                     |
| Fight, condition 4+         | Fighting | They will not hear you now.               |
| Fight, condition 1–2        | Wounded  | They are hurt and still dangerous.        |
| Fight, morale 1             | Breaking | They want a way out.                      |

After violence begins, **do not draw a disabled Talk or Pay button**. Remove the
parley answers and say once that they are gone. A refusal is for a move the player can
still reach, not for a door the design has closed.

Show distance, morale band and condition as labels in the same row, with the raw
number only where the engine needs it:

- distance: `At arm's length`, `A few steps`, `Across the ground`;
- morale: `Wary`, `Holding`, `Shaken`, `Breaking`;
- condition: `Unhurt`, `Hurt`, `Spent`;
- statuses: `prone`, `grappled`, `off-balance` as short words beside the condition.

The exact thresholds belong in `docs/design/conflict.md` and `pnpm combat:audit`, with
the same pinned table pattern the odds use.

## 4. The menu, grouped

Before violence:

1. **Talk** — persuade, intimidate; each shows its chance and what a refusal costs.
2. **Pay** — the silver price, visibly a price.
3. **Leave** — flee, with its risk stated.
4. **Violence** — a separate, quieter control with the consequence written on it:
   "Draw on them. Talk and pay end here."

Inside a fight, group by reach, not by alphabet:

- **At arm's length** — trip, grapple, disarm, use the ground.
- **At any distance** — feint, strike, sand, guard, distract.
- **At a distance** — throw, drive back.

Each answer carries its authored line and its current chance in the button, not a
tooltip. Only an answer that can be used now is shown. A refused move is not a dead
button; the stance, distance and condition say what is closed. The old collapsed
"What the ground offers" list is gone, because the menu itself now carries the ground
line and the odds.

## 5. A picture that follows the scene

- Every person encounter gets a portrait of the enemy or group, owned under the same
  art rules as a character portrait.
- The encounter variant gets a plate for its place and moment, and its own fight plate
  and aftermath plate. This is the same "plate for every beat" rule as a passage
  (`docs/ASSETS.md` §2.12); conflicts were simply outside it.
- Each authored encounter owns a different plate, and each variant owns a different
  one: the Ugarit watch uses the harbour and the palace gate, and each gate has its own
  fight and aftermath picture. The road watch, the lion and the Halys ford have their
  own plates. No two screens of one encounter show the same file.
- The place, the light and the enemy stay the same through parley, fight and aftermath;
  the picture changes only when the words stop and again once a fight has ended, and a
  peaceful end keeps the meeting's picture. This is the continuity rule: the picture
  never swaps the enemy or the ground under the player.
- The traveler is not shown at all: the plate is a first-person view, with only a
  soft shadow of the viewer on the ground. This keeps the protagonist's face, body and
  clothes out of the picture, so no AI-drawn version of them can drift between plates.
- The fight's ground plate (forest, canyon, mountain, cave, tomb, ruin, road) is a
  strong default when no variant plate exists.
- No filter, blend or tint on a plate. The picture is made in the picture.

## 6. Layout at the reference sizes

- 1280 × 800: a two-column scene. The plate or portrait holds a side column; the
  title, stance row, cue and grouped answers hold the reading column. The field is
  no longer empty to the right of a 30rem stack.
- 768 × 900: still two columns, with a narrower plate and reading column; the stance
  row wraps and the answers sit in two columns. The screen fits without an internal
  scroll.
- 360 × 800: one column, a shorter plate, and one answer per row. A fight carries
  more answers than a parley, so its reach groups pair two answers to a row and the
  plate moves beside the stance row, where the height is already spent. The plate
  keeps a real height instead of a strip, and the screen still fits without an
  internal scroll.
- The surface stays the limestone reading surface. No new colour, no card grid, no
  all-caps labels.

## 7. What remains

1. Pin the stance thresholds and labels in `docs/design/conflict.md`, checked by
   `pnpm combat:audit`, so the words cannot drift from the engine.
2. Add a portrait to the Ugarit watch when its art exists; the road watch has one.
3. Keep the render test and the 768/1280 measurements green as the content grows.
