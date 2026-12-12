# ADR-0088 — The crossing has a control: a day passes and the boat goes on

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0082 (a road conflict holds the crossing), ADR-0046 (the road is an event
  chain), ADR-0087 (beats follow the days of a leg)

## Context

The crossing screen says "The crossing pauses when something happens. Answer the scene and
the boat goes on." Until now the crossing moved only inside `continueJourney`, which runs
when a scene closes, when a conflict is left, or when a passage is boarded. With no scene
open there was nothing to press: `advanceTime` was refused on the road by `guardTravel`
("You are already on the road."), and the four day choices sat in a collapsed fold under the
heading "Stops, water and road work". A player on the crossing between beats had a screen
with no way forward, and the words promised a scene that only a scene could bring.

The fold also made the choices invisible, the term "road work" is not a word a player uses,
and opening the fold pushed the screen past one viewport.

## Decision

1. **A day on the crossing is a command.** `advanceTime` is allowed while a journey is
   under way, but only one day at a time: a longer jump is refused with "One day at a time
   on the crossing." After the day is spent, `continueJourney` runs, so the crossing reads
   the new day and opens the beat or stop that day belongs to. A montage is still refused,
   because an authored beat must not be jumped over.
2. **The crossing always shows that control.** "Sail on" on water and "Walk on" on a road
   sit as a full-width button above the day's four choices. The button says where it leads
   ("On to the next stop") because the day it spends may be read ahead to the next stop or
   scene.
3. **The day's choices are not behind a fold.** Going on, hunting, gathering, making camp
   and cooking are five visible controls on the crossing screen. The remaining fold holds
   only the stops and the travel passage, and is labelled "Stops and water".
4. **The words are plain.** "Road work" is gone from visible copy. The section is "A day on
   the water" or "A day on the road", and the note reads "A day spent here is a choice, not
   a turn."

## Consequences

- The crossing is a screen with a way forward whether or not a scene is open, and the
  promise in its sentence can be kept: press, the day passes, the boat moves, and a scene
  that day belongs to comes up.
- The one-day limit is a rule on the command, not a rule in the screen, so a scenario or a
  script gets the same refusal a player does. `rest` and `travel` keep refusing the road.
- The crossing fits one viewport at 1280x800 and 768x900: measured 679 px and 760 px of
  panel with `scrollHeight` equal to `clientHeight` on `.map-journey`. Below 860px the day
  takes the full width under the chart, so its four choices never squeeze into a narrow
  column and grow the screen.
- The crossing's day marker can move more than one day on a press, because the crossing is
  read to the next stop or scene. Supplies are paid per leg, so no supply accounting
  changes; promises, schedules and generations tick on the days that passed.
