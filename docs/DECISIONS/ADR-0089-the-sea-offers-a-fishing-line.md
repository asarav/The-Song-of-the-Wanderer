# ADR-0089 — The sea offers a fishing line, not a hunt

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0088 (a day on the crossing is a control), ADR-0046 (the road is an event
  chain)

## Context

ADR-0088 gave the crossing five visible choices: the crossing's own control, and four day
choices called **Hunt**, **Gather**, **Make camp** and **Cook the game**. The same four were
offered whatever the ground under them: on water as well as on a road. A player three days
out of Ugarit could therefore press "Hunt for game" from the deck of a boat, and the best the
sea could offer for food was a gamble on Foraging that ends in "the game is gone before you
are".

The crossing is the first long stretch of a journey, and it is the stretch where food runs
out. The sea's own answer to that is a line over the side: it needs no knack, no ground and
no hunting gear. A boat that cannot fish is a boat with no way to feed itself.

## Decision

1. **Water offers a fishing line where land offers a hunt.** On a sea route the day's first
   choice is `fish`, labelled **Fish from the deck**; it takes its place so the screen still
   shows four day choices and the layout measured at 1280x700, 1024x600, 768x600 and 390x664
   does not change. On a road the choice is still `hunt`, **Hunt for game**.
2. **Fishing is the reliable one.** A fishing day always lands a catch. A hunt still asks for
   the Foraging knack and otherwise fails: one Health, and one more Food on the next leg. So
   fishing is "more of an option" than hunting in the plain sense — it is always there, and it
   works.
3. **The catch cooks like game.** Fishing sets the same in-hand flag the hunt sets (`road.game`,
   the crossing's one "something to cook"), so no second inventory exists. **Cook** reads **Cook
   the catch** on water and its outcome names the galley fire; on land it stays **Cook the game**
   and names the boar.
4. **Each ground refuses the other's choice.** Hunting at sea returns "A boat gives no ground to
   hunt on. Fish instead."; fishing on a road returns "There is no water here to fish." The
   engine, not the screen, owns that rule, so a command cannot smuggle a hunt onto water.
5. **The note follows the sea.** On water the day's note reads "A dry well makes the next leg
   dearer; it does not end the run", because a fishing day no longer fails.

## Consequences

- `ROAD_ACTIONS` grows to `['hunt', 'fish', 'gather', 'camp', 'cook']`, and the
  `survivalAction` schema accepts `fish`. The screen picks the four it shows from
  `roadActionOptions(state, atSea)`; `atSea` is the route's own `kind`, not a screen guess.
- A sea crossing now has a food loop that does not depend on a knack: two days for three Food,
  the same trade a successful hunt makes on land. That is the intended floor for the sea.
- Saves stay compatible: `fish` is a new command, not a new state shape, and the flag it sets
  already existed.
- `survival.test.ts` proves the catch, the cook, and both refusals; `App.render.test.tsx` and
  `App.journey-day.dom.test.tsx` prove the crossing shows the line and not the hunt.
