# Playtest report — S4 refusal branch, Emar count, 2026-12-09

> **Correction (same day, S11):** the "Threads 0" lines below were the Active filter. The refusal now
> leaves a readable ledger row, and S11 saw it: Threads 1, Done selected, "The short count / FAILED /
> Failed month 5 day 1". C4 is fixed in `11-issues.md`.

- **Persona:** curious traveler (choosing the refusal, not the helpful path)
- **Seed:** scenario seed of `m9-arc-emar-count-refused`, checkpoint `emar-count-refused`
- **Difficulty:** fixed by the authored scenario
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 6 minutes
- **Screens visited:** elders' court scene, Journal
- **Session type:** agent session (not human evidence)
- **State:** **resumed authored state** — scenario prefix, day 120, 20 shekels.

## Story of the session

The count scene opens in the elders' court with two tablets on a bench and a difference of eight
measures of grain that everyone has already counted. The palace clerk will not put his copy down.
Three answers: set the temple's count where the elders can read it, ask which king this court answers
to, or say nothing and let the palace copy stand.

I said nothing. The clerk read the palace copy into the record. Bēlessunu set her tablet face down.
The closing beat is the strongest writing in the build: the temple's tablet stays on the bench face
down until a boy carries it, and she says the palace will send the copy to Carchemish and "It will say
the temple agreed."

The Journal recorded Entries 2 — "The palace copy" and "Not mine to carry" — with the line
"Bēlessunu did not look at me when I left." Threads stayed **0**.

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona curious`
- **Candidates tested:**
  1. "A refusal that is not recoverable" — confirmed in the interface: no thread, no later entry.
  2. "Consequence without a number" — confirmed: the cost is social and unquantified, and that works.

## Feedback dimensions

- **Clarity:** the scene states the stakes in three lines. The third option is clear about what it
  does.
- **Confusion:** none in the scene. In the Journal, none of it is a thread, so "what did I do" is only
  findable by searching entries.
- **Character interactions:** the clerk and Bēlessunu are distinct without speeches. Her silence is
  the consequence.
- **Mechanics:** no reward, no penalty number, no faction readout; the loss is carried in prose and
  in the Journal entry.
- **Friction:** Threads 0 again.
- **Emotional tone:** genuine discomfort, earned. This is the moment I would tell another player
  about.
- **Enjoyment:** I wanted to see the count settled after refusing. The build offers no return.
- **Inconsistencies:** the refusal closes the arc in text but not in the ledger.

## Bugs

### B1 — A refused arc is invisible in Threads

- Severity: major
- Where: Journal after the refusal
- Steps: refuse; leave the yard; open Journal.
- Expected: a closed thread ("refused") or an arc row.
- Actual: Threads 0, Entries 2.
- Evidence: header counts, both entry titles.
- Notes: same as S3 B2 from the other ending, so the gap is the Threads projection, not one branch.

## Friction

| Where   | What the player was trying to do | What cost them time or confidence                     |
| ------- | -------------------------------- | ----------------------------------------------------- |
| Journal | See what the refusal cost        | No thread; only two entries, one of them first-person |

## Recommendation

Keep the prose exactly as it is. Add the closed thread it earns.
