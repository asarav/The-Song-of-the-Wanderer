# S3 — Emar: the inland road, the count, the wool credit, the feast measure

**Session type: agent session (not human evidence).**
Seeds **`tamarisk-and-tin-83`** (run A) and **`emar-feast-59`** (run B, and the abandoned attempt B0) ·
difficulty **gentle** (60 shekels, 8/8 health) · HEAD `d925ac3` · tree fingerprint
`1a9f6f3d340321ad9415e4ef8e12a86cfb86aaaa`, **261 dirty paths** (the concurrent workstream was still
editing; at the start of the round it was 122) · real Chromium, 1280×800 · server
`pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`.

Both seeds verified unused before play, with the command:

```
grep -rn "<seed>" src docs tools --exclude-dir=2026-12-07-act1-r2 | wc -l
→ 0        (tamarisk-and-tin-83, and emar-feast-59)
```

No authored save was resumed: both Emar runs were fresh journeys from the title screen. **The feast
measure was taken and completed in run B.** Run A (the previous attempt) took the wool credit first
and never saw the errand — that ordering difference is the finding N52, now adjudicated properly.

## Route

Title → prologue (**13 Continue presses** to the new-journey form) → form (seed, GENTLE) → Ugarit
gate (declare, −3) → the mole → harbour → **Tiro** → the inland road → Roads → **the elders'
caravan** → 11 days on the road → **Emar, day 14** (displayed) → market (**errand first**) → temple
(deliver) → temple (the count) → **elders' court, day 15** → market (wool credit, paid) → Journal.

## Day by day (run B, seed `emar-feast-59`)

Days are as the game displays them (state `calendar.day` is one lower; the contract card's dates and
the save agree with each other once that offset is applied).

| Day   | Screen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | State after                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1     | **Title → prologue → form.** 13 Continue presses; seed typed; GENTLE reads "60 SHEKELS · 8 OF 8 HEALTH".                                                                                                                                                                                                                                                                                                                                                                                                                                 | 60 shekels, 8/8, food 5, water 5                                                                 |
| 1     | **The gate.** _Give your name, and declare your two jars of oil. Costs 3 shekels._ Hannu writes, counts the coins twice.                                                                                                                                                                                                                                                                                                                                                                                                                 | 57 shekels                                                                                       |
| 1     | **The harbor sheet.** Hannu and Tiro are here. _Speak_ (Tiro): "You want the island…" → _What will it cost?_ → "Eight if we hug the shore… Fourteen if we go straight across" → **"I will think on it."**                                                                                                                                                                                                                                                                                                                                | `met.tiro` set, **no passage booked**                                                            |
| 1     | **Tiro again** ("The mole is still there. So is the price.") → **"What about the road inland?"** → "East, up the Orontes and past Aleppo, then down to the river at Emar. A caravan goes when it is full, not when you are ready." → _Then I will ask about it when the caravan is full._                                                                                                                                                                                                                                                | `route.ugarit-emar` known — **silently** (no band, no toast; only Roads shows it)                |
| 1     | **Roads.** Emar / The inland road / "16 days at your own pace · fares from 4 shekels". Sheet: own pace 16 d / 4 shekels / 12 minas / health 3; **the elders' caravan — THE ELDERS OF EMAR — DEPARTS in 2 days — FARE 9 shekels — CARGO 20 minas**; the post horses, tomorrow, 14 shekels. _Book a place_ (caravan).                                                                                                                                                                                                                      | 57 → **48**; departs day 3                                                                       |
| 1–2   | _Wait one day_ → **night-watch**: Hannu on the mole. _Ask what he is looking for._ → "Rope. Tar. A hull sitting too low… The jars you landed with are on the second shelf in the warehouse." → _Thank him and go._                                                                                                                                                                                                                                                                                                                       | day 2                                                                                            |
| 2–3   | _Wait one day_ → **the well queue**: _Let the woman with the empty jar go ahead._ → "Sibtu fills her jar, gives the child a drink first…"                                                                                                                                                                                                                                                                                                                                                                                                | day 3                                                                                            |
| 3     | **Board the boat** (still the caravan's button label, N3).                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | health 8 → **6**, food 5 → 4, water 5 → 3, day 3                                                 |
| 3–13  | **The road.** _Wait your turn and fill carefully_ (water), then the deck: _Go on._ · _Wish him well and go on._ · _Walk on._ · _Walk him to the cart._ · _Keep walking._ · _Stand between the field men and the grain._ · _Walk on._ — 8 choices and 14 Continue presses to the gate.                                                                                                                                                                                                                                                    | day 14, health 6, food 4, water 3                                                                |
| 14    | **The river gate.** Dagan-bēlu: "Name, and the name of the house that will answer for you." → _What does the king's peace cost at this gate?_ → "A shekel for a loaded animal… **The shekel is not the peace.** The peace is that the guard does not have to decide what you are." → _Ask what the fee actually buys._                                                                                                                                                                                                                   | fee **waived**, 48 shekels, `emar.seen.arrival`                                                  |
| 14    | **The market.** Šaggar-abu: "Wool, or cloth? The wool is good. The question is whether you are." → _Ask the price of a measure of cloth._ → the wool node offers four choices: buy for 4, **take credit**, **ask whether the temple needs a measure carried**, leave it.                                                                                                                                                                                                                                                                 | —                                                                                                |
| 14    | **The errand, taken before any credit.** _Ask whether the temple needs a measure carried._ → "The temple buys a measure for the feast and sends a boy to carry it. The boy is slow. The feast is not." → **Take the measure to the temple.**                                                                                                                                                                                                                                                                                             | `contract.emar.feast-measure` **open**: accepted day 14, due day 17, reward **7**, penalty **2** |
| 14    | **The Journal's contract card.** "CONTRACT · OPEN — A MEASURE FOR THE FEAST — WHAT NEXT 1 × Grain to Emar for Bēlessunu — GIVEN BY Šaggar-abu — RETURN TO Emar · you are here — LAST CHANGE Accepted … month 1 · day 15. **Due … month 1 · day 18.**" (The card states the goal and the due day; it does not state the reward or the penalty — those are in state.)                                                                                                                                                                      | —                                                                                                |
| 14    | **The temple.** Bēlessunu: "Put it here. The feast does not wait for a boy who has been sent twice." → **Set the measure beside the offering jar.**                                                                                                                                                                                                                                                                                                                                                                                      | contract **completed**, closed day 14; **48 → 55 shekels (+7)**; penalty 2 not paid              |
| 14    | **The count, opened.** _Ask her about the count_ reaches the advice node first: "What happens if the count is never entered?" is **disabled** and carries its note, "You cannot follow where this would lead." → _Nothing. I only came to stand here._ → re-open → _Ask what the temple is counting._ → "Oil, grain, a lamb when there is one… A short count is not a theft anyone can name." → **Offer to carry the temple's number to the elders.**                                                                                    | `promise.emar.count` open day 14, `emar.temple-count-carried`                                    |
| 14→15 | **The elders' court**, then **one day-pass** ("Pass a day").                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | day 15                                                                                           |
| 15    | **The hearing.** "Bēlessunu sets two tablets on the bench… **The difference is eight measures of grain**, and everyone in the yard has already counted it." The palace clerk holds his copy. → **Set the temple's count where the elders can read it.** → the eldest man waits → **Say the temple's count aloud, measure by measure.** → "The eight measures are named in the open." → closing scene: "**Eight measures**," Bēlessunu says. "Now it is a question with a clerk's name on it. That is all I wanted." → _Leave the court._ | `promise.emar.count` **settled, closed day 15**; `emar.count-told`                               |
| 15    | **The wool credit.** Market → _Ask the price of a measure of cloth_ → _Ask for the measure on credit._ → "Four shekels for a measure of the good weave… Credit is a name the elders can read."                                                                                                                                                                                                                                                                                                                                           | `promise.emar.wool-credit` open (debt 4), no silver moved                                        |
| 15    | **Paid.** _Put four shekels on the scale. Costs 4 shekels._                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 55 → **51**; debt **settled, closed day 15**                                                     |
| 15    | **The errand re-offered after completion.** The wool node still offers _Ask whether the temple needs a measure carried_; the accept is **disabled** with "You are already carrying this measure." — a correct refusal with the wrong tense for a finished job.                                                                                                                                                                                                                                                                           | —                                                                                                |
| 15    | **The Journal.** Threads **1 active · 0 here · 4 DONE · 5 ALL**; Entries **5**; Conversation **39**. DONE: **A measure for the feast** (CLOSED, "1 × Grain to Emar for Bēlessunu", "CONTRACT · CLOSED", LAST CHANGE "**Completed** … day 15"), the count (CLOSED, "Settle it with Bēlessunu."), the credit (CLOSED), and **The short count** (CLOSED, "The temple's count was entered beside the palace copy, and the palace has to answer for the eight measures.").                                                                    | —                                                                                                |

## The contract's terms, as observed

|          | Value                           | Where it came from                                                                                                                       |
| -------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Reward   | **7 shekels**                   | paid on delivery: the purse went 48 → 55 at the moment the measure was set down; state also carries `reward: 7`                          |
| Deadline | **3 days**                      | state: accepted day 14, due day 17; the Journal card shows "Accepted … day 15 … Due … day 18" (same three days, displayed one day later) |
| Penalty  | **2**                           | state `penalty: 2`; never charged, because the measure was delivered the same day it was taken                                           |
| Goal     | 1 × grain to Emar for Bēlessunu | the Journal card's "WHAT NEXT", verbatim                                                                                                 |
| Issuer   | Šaggar-abu                      | the Journal card's "GIVEN BY"                                                                                                            |

The contract closed **completed**, not late and not failed; the fail branch (penalty 2, trust −1,
`journal.emar.feast-measure-late`) was therefore not exercised.

## The latency (the B21 claim), measured on this run

- The count was **carried and accepted on day 14** (displayed day 15 in the Journal's language).
- The court hearing fired on the **first** _Pass a day_ after that — **one day-pass**, day 15.
- Between choosing the tell (_Set the temple's count where the elders can read it_) and the scene that
  pays it off there were **two interactions in the same hearing** (_Say the temple's count aloud,
  measure by measure_, then one Continue) and **zero further day-passes**.
- `promise.emar.count` closed **settled on day 15** — one day after it opened, in one day-pass. The
  settled scene played where the hearing was; it did not need another day.
- One more interaction was needed to clear it: the closing scene's only control is _Leave the court._,
  and the promise is still `open` in the save until that is pressed. So the payoff is **1 day-pass +
  3 clicks**, and the "two day-passes late" of round 1 did not reproduce on this path.

## Run A — the ordering that hides the errand (N52)

Run A (`tamarisk-and-tin-83`, the earlier attempt in this thread) went market-first and took the
**wool credit** before asking about the measure:

- Wool node → _Ask for the measure on credit._ → `promise.emar.wool-credit` open (debt 4), scene ends.
- Every later visit opened at the credit node ("…the date is still under his thumb.") whose choices
  are only _Put four shekels on the scale_, _Leave the yard_, _Ask him how the line of credit is paid_.
- The temple question was **never offered again** on that save, before or after the debt was paid.

Run B proves the other ordering works: on a save where **no credit has been taken**, the wool node
carries _Ask whether the temple needs a measure carried_ and the contract can be taken, completed and
closed. So the errand is **ordering-dependent, not chronically missing**: credit-first hides it
permanently, errand-first or credit-never leaves it available. The cause is the dialogue's `entries`
list — flag `emar.wool-credit` routes every visit to `again-credit`, and `errand` is reachable only
from `wool` under the first-visit `greet`.

## Attempt B0 — a second ordering trap on the way to Emar (N59)

Before run B I took Tiro's _I can work aboard, if there is work_ → _Be there before the gulls._ on the
same seed. That sets `tiro.passage`, and from then on every visit to Tiro opens at `again-booked`
("…if you are ready to sail, you sail"), whose choices never include _What about the road inland?_.
The inland road (and with it Emar) became unreachable on that save by two clicks: the whole Emar
branch hangs off the `again` node, which `tiro.passage` permanently outranks. Run B reached the same
point and chose _What will it cost?_ → _I will think on it_ instead, which sets `met.tiro` **without**
booking, so the next visit opens at `again` and the inland choice is there.

That save was abandoned — not patched, not topped up — and the seed reused for run B from the title
screen.

## Journal and thread closure (day 15, seen)

- **Threads: 1 active · 0 here · 4 DONE · 5 ALL.** The DONE rows and their resolution lines:
  - **A measure for the feast** — CLOSED; card: "CONTRACT · CLOSED … 1 × Grain to Emar for
    Bēlessunu … GIVEN BY Šaggar-abu … LAST CHANGE Completed … month 1 · day 15."
  - **Carry the temple's count to the elders before the feast** — CLOSED, but the panel still reads
    "**WHERE IT STANDS — Settle it with Bēlessunu.**" (N57).
  - **Four shekels for the measure of cloth taken on credit** — CLOSED, "Settle it with Šaggar-abu."
  - **The short count** — CLOSED, "The temple's count was entered beside the palace copy, and the
    palace has to answer for the eight measures."
- **Entries 5**, **Conversation 39**.
- The contract card labels its ending correctly ("Completed … day 15"); the promise threads do not.

## What this changes about earlier calls

- **B20 (rendered "Asmall" / "Ashaded")**: seen again in run A and, at first paint in run B, in the
  court ("**Ashaded** court…"), while the same court read "A shaded court" a moment later and the
  temple read "A small mudbrick temple" throughout. So the fault is **intermittent at first paint**
  (the drop cap's first letter eats the following space), not a permanent text error.
- **B17 (the temple option that will not advance)**: on a clean first visit the option is **disabled**
  and carries "You cannot follow where this would lead." — the earlier "enabled and inert" sighting
  happened on the save where the count had already been carried. Both were seen; neither blocks,
  because the deflect option exits the node.
- **B9 (contract deadline copy)**: still content-verified only ("The tally closes five days after you
  take it up."); the Emar contract's own card shows the due day as a date, which is correct here.

## Seen vs inferred

**Seen:** the 13-press prologue, the seed in state (`meta.seed` = `emar-feast-59`), the gate fee, Tiro's
two-visit structure and the inland unlock with no announcement, the elders' caravan's fare and
departure, both wait-day events, the road deck's eight choices, the Emar gate's waived fee, the wool
node's four choices **before** any credit, the errand accepted, the contract card's due date, the
delivery paying +7, the count promise and the tell through to its closing scene, the settle at day 15,
the wool credit opened and paid for 4 shekels, the errand re-offered with a disabled accept, and the
Journal's four DONE rows.

**Inferred (not exercised):** the contract's fail branch (penalty 2, trust −1, late journal entry);
whether "I am already carrying this measure" ever appears on a genuinely open duplicate.

## Rubric

**Clear.** Emar is the best-explained place in the build — the toll speech, "a short count is not a
theft anyone can name", the contract card's goal line. Against it: two silent or treacherous gates
(the inland road announces nothing; two clicks at Tiro can close the whole branch).

**Exciting.** The hearing is a real scene with a stake, and the card's "Due day 18" gives the errand a
clock. Delivering the measure the same afternoon removes all the risk the clock offered.

**Addicting.** The errand → temple → count → court chain is the first sequence in the build I wanted
to finish, and every link pays: a contract, a promise, an arc thread, a journal entry.

**Frictionless.** The credit-first trap, the disabled options that look like dead buttons, a closed
thread that still says "Settle it with…", and "You are already carrying this measure" on a job
already delivered.

**Visually appealing.** The court and temple descriptions intermittently lose a space to the drop cap;
otherwise Emar is the same octagonal quarter drawing as everywhere else.

## Limits

- Two runs, one difficulty (gentle), one arrival; the fail branch of the contract, the two-kings
  counsel at the hearing and the "say nothing" ending were not played.
- The reward is evidenced by the purse going 48 → 55 and by state; the contract card itself does not
  print reward or penalty, so a player without the Journal's state read would not know either number.
- Attempt B0 (the `tiro.passage` trap) was abandoned rather than repaired; the finding rests on the
  dialogue graph and on that save's repeated visits, not on a second independent run.
- The mid-round tree was broken briefly (`src/ui/art.ts:1769` `PARSE_ERROR`, an empty `#root`); it
  parsed again before this session's play, and no `src/**` file was edited.
- Audio not heard.
