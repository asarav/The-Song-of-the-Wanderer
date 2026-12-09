# Playtest report — S5 perilous opening, 2026-12-09

- **Persona:** trader under pressure
- **Seed:** `storm-and-sheep-74`
- **Difficulty:** perilous (24 shekels, 6/8 health)
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 5 minutes
- **Screens visited:** prologue, new journey, Ugarit arrival scene, first choice
- **Session type:** agent session (not human evidence)

**This session covers the opening only.** The plan asked for hunger, thirst, road trouble, theft with
a witness, honor, guards and the run-end. None of those were reached; see `14-validity.md`.

## Story of the session

The form said perilous: 24 shekels, 6 of 8 health. The HUD confirmed both, and the weather line was
"A cold wind works through the streets" rather than the gentle run's flat light. The arrival scene is
the same seven beats, but the last one adds: the light is going, the gate shuts at dark, and if it
shuts first you sleep on the mole or pay for a rescue.

That one sentence changed how I read the three opening answers. On gentle I had asked about the oil
price for curiosity. Here I went straight for the gate, because the scene had given me a deadline I
could miss. It is the clearest difficulty difference in the build: a sentence, not a multiplier.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona trader`
- **Candidates tested:**
  1. "A thin purse makes the first trade impossible" — confirmed by arithmetic: 24 shekels cannot buy
     a useful copper or tin load at 15 and 19.
  2. "Difficulty is only a stat change" — not reproduced: the gate-deadline sentence is new.

## Feedback dimensions

- **Clarity:** the form states exactly what changes (purse, health, road odds). The HUD matches.
- **Confusion:** none in the opening.
- **Character interactions:** same Hannu, but the deadline makes him a gatekeeper rather than a
  flavour beat.
- **Mechanics:** 6/8 health and 24 shekels are felt before any choice. Food and water still show 5.
- **Friction:** the prologue is unchanged and still 13 screens.
- **Emotional tone:** the best tension in the pass, from one added sentence.
- **Enjoyment:** I wanted to get through the gate before dark. That is the feeling the gentle run
  lacked.
- **Inconsistencies:** none.

## Bugs

None seen in this segment.

## Friction

| Where    | What the player was trying to do | What cost them time or confidence                  |
| -------- | -------------------------------- | -------------------------------------------------- |
| Prologue | Start under pressure             | Four minutes of world tour before the clock exists |

## Recommendation

Use the perilous opening's gate-deadline sentence as the model for the other roads' first hour. It
costs one line and changes every choice that follows.
