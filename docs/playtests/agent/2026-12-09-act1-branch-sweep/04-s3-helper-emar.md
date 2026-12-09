# Playtest report — S3 helper, Emar contract, 2026-12-09

> **Correction (same day, S11):** the "Threads 0" lines below were the Active filter, not a missing
> row. A closed contract now shows in the ledger, and a ledger with no live rows opens on Threads with
> Done selected. Seen in S11 as "A measure for the feast / CLOSED / Completed month 5 day 1". C3 is
> fixed in `11-issues.md`.

- **Persona:** helper
- **Seed:** scenario seed of `m9-emar-feast-measure` (`m9-emar-feast-measure`), checkpoint
  `emar-feast-measure`
- **Difficulty:** fixed by the authored scenario
- **Build:** `82a027b`
- **Dev server:** http://127.0.0.1:5178
- **Duration:** about 9 minutes
- **Screens visited:** Emar local map, temple place card, Bēlessunu scene (two visits), Journal
- **Session type:** agent session (not human evidence)
- **State:** **resumed authored state** — the save is a scenario prefix replayed by
  `pnpm playtest:build`, not a fresh run. The purse is 20 shekels, day 120 (month 5, day 1).

## Story of the session

I arrived at Emar with Shaggar Abu's feast measure in hand and twenty shekels. The temple card offers
only "Speak", so the errand lives in the conversation, not in an action. Bēlessunu saw the measure
before she saw me and told me to put it by the jar. I asked about the count instead. She invited the
question ("Ask. The count is not a secret"), then the only question on the card was locked: "You have
not taken up the temple's count, so the question is not yours to ask." The only remaining answer was
"Nothing. I only came to stand here."

I took that, left the scene, spoke to her again, and set the measure down this time. She cut the cord,
marked the temple copy, and said Šaggar-abu would hear it from the street. My purse went from 20 to 27. The Journal then showed Threads 0, Entries 2, Conversation 3, with the closing entry "The measure
went into Bēlessunu's hands before the feast."

## Pre-pass evidence

- **Command:** `pnpm playtest:review -- --persona helper`
- **Candidates tested:**
  1. "Obligations with no visible consequence" — partly confirmed: the money changed, but no contract
     or thread appears in the Journal.
  2. "A kindness that changes nothing" — not reproduced: Bēlessunu's closing line is a real
     acknowledgement.
  3. "No way to tell whether someone remembers" — confirmed for the interface: nothing marks the
     promise as kept beyond one entry.

## Feedback dimensions

- **Clarity:** the errand's purpose is clear; where to hand it over is not (no "deliver" action).
- **Confusion:** the invitation to ask, followed by a locked question, reads as a refusal of the
  player's curiosity rather than a gate.
- **Character interactions:** the best in the build so far. She is busy, exact, and does not thank
  you. "The feast does not wait for a boy who has been sent twice" is a whole relationship in a line.
- **Mechanics:** a contract was completed for +7, matching the audited terms (reward 7, penalty 2
  unused). No confirmation panel, no contract row.
- **Friction:** the closed question dead end; Threads stays 0; the temple card does not offer the
  errand.
- **Emotional tone:** quiet satisfaction at the hand-over. The locked question produced mild
  embarrassment, as if I had asked something rude by mistake.
- **Enjoyment:** I wanted to see what Šaggar-abu would say. The build does not show it.
- **Inconsistencies:** "Ask. The count is not a secret" against "the question is not yours to ask".

## Bugs

### B1 — The count question is a trap with one exit

- Severity: major (content contradiction, costs a scene)
- Where: Emar, temple, Bēlessunu, first visit
- Steps:
  1. Load `emar-feast-measure`; open the temple; Speak.
  2. Choose "Ask her about the count."
- Expected: an answer, or a clear reason before the choice.
- Actual: "What happens if the count is never entered?" is locked with a refusal reason; only
  "Nothing. I only came to stand here." remains.
- Evidence: the two lines print together.
- Notes: asking again after the measure is delivered offers the same pair, so the branch is permanent.

### B2 — A completed contract leaves no thread

- Severity: major
- Where: Journal, after delivery
- Steps: complete the delivery; open Journal.
- Expected: a done thread, or a contract row, for the feast measure.
- Actual: **Threads 0**, Entries 2, Conversation 3. The two entries are "The measure delivered" and
  "The feast measure".
- Evidence: Journal header counts; the contract never appears under Threads.

## Friction

| Where               | What the player was trying to do | What cost them time or confidence                       |
| ------------------- | -------------------------------- | ------------------------------------------------------- |
| Temple card         | Hand over the errand             | No action; must guess that "Speak" is the delivery      |
| Temple, first visit | Learn about the count            | Invitation, then a locked question, then a nothing exit |
| Journal             | Check the promise is kept        | Threads 0 after a completed contract                    |

## Recommendation

Give the locked question a real answer or let it open the arc, and make a completed contract appear
as a thread. The player did the work; the ledger should say so.
