# Playtest report — S11 resumed authored state at Emar: contract close, arc refusal, fixed surfaces, 2026-12-09

- **Persona:** returning traveler who already carries the temple's measure (no discovery play)
- **Seeds:** the checkpoints' own seeds; no new seed was drawn for this session
- **Build:** working tree with this pass's fixes, on top of `82a027b`
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, 1280×800, incognito
- **Session type:** agent session, **resumed authored state** from `tools/playtest/checkpoints.json`
  (`emar-feast-measure`, then `emar-count-refused`). Checkpoints are data; no save was edited.

## 1. The contract, and the Journal after it

Resumed at Emar, month 5 day 1, 20 shekels. The local map key read **"quarter · market · landing ·
temple · seat of power"** — the Emar fix (C6), visible in play.

Journal before the delivery: **Threads 1**, one row, "A measure for the feast / OPEN / 1 × Grain to
Emar for Bēlessunu / At this place · Šaggar-abu", due month 5 day 4.

Temple → Speak gave the feast-measure scene. "Set the measure beside the offering jar." produced the
closing beat ("The count is whole… Šaggar-abu will hear it from the street before he hears it from
me.") and the purse went **20 → 27** (+7).

Journal after the delivery: **Threads 1** (not 0), opened on Threads with **Done** selected
("Active 0 · Here 0 · Done 1 · All 1"), the row reading **CLOSED** and the detail "WHERE IT STANDS …
Completed Year 1230 BCE · month 5 · day 1." That is C3 fixed and seen.

## 2. Bēlessunu's invitation and the locked question

"Ask her about the count." gave: _"Ask, if you like. The count is not a secret. It is only not yours
to carry."_ The one count question was disabled with "You have not taken up the temple's count, so the
question is not yours to ask.", and "Nothing. I only came to stand here." was live. The old line
promised an answer the screen then refused; the line now names the limit before the choice does. C5
fixed and seen.

## 3. The refused arc

Resumed from `emar-count-refused` at the elders' court. "Say nothing and let the palace copy stand."
→ "The elders close the count on the palace copy… The temple's tablet stays on the bench, face down,
until a boy comes to carry it." → "Leave the yard."

Journal after: **Threads 1**, opened on Threads with **Done** selected, row "The short count /
**FAILED** / The temple's count stayed face down on the bench, and the palace copy went upriver
alone. / At this place · Bēlessunu", detail "Failed Year 1230 BCE · month 5 · day 1." Before the
fix this same state read **Threads 0** with Entries 2. C4 fixed and seen.

## 4. The crime offer at the harbor

From `ugarit-arrival` (Ugarit, 117 shekels), harbor card → Other work → "Take the grain from the
quay" answered "**This is not the place for it.**" — a place crime that the kernel refuses as the
wrong place, because the crime named `places` and `wilds` but no `destinations`.

Fixed in data (the crime is offered at the Ugarit quay and its prose is about that quay):
`crime.levant.road-rob` now names `"destinations": ["dest.ugarit"]`. A new test in
`src/content/wild-reach.test.ts` walks every place-offered crime and fails if the engine refuses it as
the wrong place.

After the fix the click produced **no refusal**, but also no scene, no toast and no visible payoff —
the grain count could not be tied to the act. So the crime family stays **not covered**, and the
silence is recorded as C21.

## Verdict

Two Journal contradictions and two content contradictions were fixed and seen in the browser. The
contract close and the arc refusal are the two most valuable rows this sweep set out to prove, and
both now leave a readable ledger.
