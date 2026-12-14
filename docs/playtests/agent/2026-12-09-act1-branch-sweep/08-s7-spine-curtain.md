# Playtest report — S7 the curtain, both endings, 2026-12-09

- **Persona:** helper (the endings are about who remembers you)
- **Seed:** scenario seeds `m9-act1-curtain-001` and `m9-act1-curtain-road-001`
- **Difficulty:** fixed by the authored scenarios
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 5 minutes for both endings
- **Screens visited:** Mycenae map, curtain scene, ending card, Mycenae map after the end
- **Session type:** agent session (not human evidence)
- **State:** **resumed authored state** — checkpoint `curtain-kept` and `curtain-road`, day 90 (month
  4, day 1), 40 shekels.

**Partial.** The spine (Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae) was not travelled; the
checkpoints begin at the curtain. The two epilogue powers were not reached from either ending.

## Story of the session

The kept branch opens: "You name them to yourself without turning it into a tally: whoever trusted you
with a letter or a load, whoever is still owed a share, whoever set a tablet face down where you could
see it. There may be one name. There may be none." The road branch opens: "You do not count them. The
names are still there, in the places where they were spoken, and a road is a way of keeping them
without carrying them all at once."

Both then offer one choice, "Go down to the harbor." Both close with a transition card: "THE ROAD ·
the act is complete, the Nile is next." The map returns, fully playable, with the same line printed under
the chart.

So the two endings differ by one paragraph, then converge on the same card. The stronger of the two is
the kept branch, because "a tablet face down" points back at Emar; the road branch is more abstract.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona helper`
- **Candidates tested:**
  1. "The ending remembers what you did" — partly confirmed: the kept branch names the tablet, but
     neither branch names a person, a place or a debt by name.
  2. "An ending ends the act" — not reproduced: the map stays live with Pass a day and markets.

## Feedback dimensions

- **Clarity:** the card states the act is over. The map contradicts it by staying playable.
- **Confusion:** whether to stop. Nothing says "this is the end of the build" in the game's voice
  beyond one line.
- **Character interactions:** none on stage. The endings are second person and memory, not people.
- **Mechanics:** no power choice, no epilogue, no summary of contracts or debts.
- **Friction:** a single choice that both branches share; the choice has no alternative.
- **Emotional tone:** melancholy and earned, especially the kept branch. It is the right register for
  an act break, and too short for one.
- **Enjoyment:** I wanted a last scene with Bēlessunu or Hannu. I got a card.
- **Inconsistencies:** the act-end line against a live Mycenae with day passes.

## Bugs

### B1 — The act ends, the world does not

- Severity: minor (design gap, not a crash)
- Where: Mycenae, after either curtain ending
- Steps: finish the curtain; take the only choice; close the transition card.
- Expected: an end state, a summary, or a stop.
- Actual: the map returns with Pass a day, Rest three days, markets and roads available; "Act I ends
  here; the Nile is next." prints under the chart.
- Evidence: both endings; same map, same 40 shekels.

### B2 — Two endings, one choice, one card

- Severity: minor
- Where: curtain
- Expected: the kept and road endings to diverge in what they ask of the player.
- Actual: one shared choice and the same closing card; only the opening paragraph differs.

## Friction

| Where          | What the player was trying to do | What cost them time or confidence               |
| -------------- | -------------------------------- | ----------------------------------------------- |
| Curtain        | Choose how the act ends          | One option; no epilogue power offered           |
| After the card | Stop, or know what to do         | The map is live and says nothing about stopping |

## Recommendation

Make the curtain a real end: name the debts and people in the closing beat, offer the epilogue power
there, and either stop the act or say what continuing means.
