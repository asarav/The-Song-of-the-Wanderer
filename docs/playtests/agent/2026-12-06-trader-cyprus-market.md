# cyprus-market — checkpoint session (Kinyras: the grain offer, accepted)

**Session type: agent session (not human evidence).**

**Checkpoint:** `cyprus-market` · **Seed:** `slice-cyprus-001` · **Loaded:** day 99, Cyprus
(the Cypriot harbor), 100 silver, one grain, `good.palace-seal` absent.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** trader.

## Runs

| Step | What the UI showed |
| --- | --- |
| *The copper yard* → *Speak* | Kinyras's first meeting: "You have the smell of the mainland on you. Ugarit?" Five options, one of them *Show him the seal…* shown unavailable ("You have no palace seal to show him"). |
| *Ugarit.* → price node | "Copper is nine the ingot at the yard. Ten to a stranger… Come back when you have decided." Only *Leave him to the count.* — the first meeting ends on a price with no next step (friction 15, reproduced). |
| Second *Speak* | The `again` node opens ("Say your business"), including *Does the yard buy grain?* |
| *Does the yard buy grain?* → *Remember it.* → *Pass a day* (99 → 100) | `evt.cyprus.copper-offer` fired: "I will give you **twenty-four shekels** for the measure…" with *Agreed. Costs 1 grain*, *Thirty-six, or I carry it to the yard myself. Costs 1 grain*, *Ask him to put the yard's Cypriot into Akkadian. Costs 3 shekels*, *Not today.* |
| *Agreed.* | **Silver 100 → 124**, `good.grain` 1 → 0, journal entry `journal.slice.copper-deal` written, in-scene close ("…neither of us is happy. That is a good deal."), ending on *Count the silver.* |

## The counter-offer half — second run, same checkpoint

The haggle is gated on `relationship char.cyprus.kinyras.respect >= 1` **and** one grain. The
first meeting's *Does it matter?* answer sets that respect (`+1`, no item needed), so the pair
**is** playable from this save:

1. *The copper yard* → *Speak* → **"Does it matter?"** → `kinyras.met`, respect +1; Kinyras
   goes straight to the price node.
2. *Leave him to the count.* → *Pass a day* → the offer fires again.
3. This time both lines are live: *Agreed. Costs 1 grain* and
   ***Thirty-six, or I carry it to the yard myself.* Costs 1 grain** — no refusal note.
4. Took the counter: node `hard` — **"Thirty-six." He says it without heat. "You argue well.
   Good. Come back when you have more to sell, and bring the same face."**
5. *Take the silver.* → **silver 100 → 136**, grain 0, `deed.copper-agreed`,
   `journal.slice.copper-deal`, `kinyras.met`.

**This is the state `cyprus-counter` ships with (136 silver).** The pair's two sides are now
both played, from the same save, differing only in the choice under test.

## Branches

| Branch | Class | Mark |
| --- | --- | --- |
| `dlg.cyprus.copper-offer/offer` → *Agreed.* | **crossed** | money +24, grain −1, `journal.slice.copper-deal` |
| `dlg.cyprus.copper-offer` → *Thirty-six…* (counter, **refused state**) | **crossed as unavailable** | shown with "He does not respect you enough to hear a counter-offer." in run 1 |
| `dlg.cyprus.copper-offer` → *Thirty-six…* (**accepted state**) | **crossed** | run 2 after *Does it matter?*: node `hard`, silver 100 → 136, grain 0, `deed.copper-agreed` |
| `dlg.cyprus.kinyras.meeting` *Does it matter?* (respect +1) | **crossed** | `kinyras.met`; the only respect source in the slice (`cyprus-kinyras-meeting.json:96`) |
| `evt.cyprus.copper-offer` (scheduled from *Does the yard buy grain?*) | **crossed** | scene presented the following day |
| *Ask him to put the yard's Cypriot into Akkadian* (3 shekels) | not taken | same node |
| `dlg.cyprus.kinyras.meeting/again` | **crossed** | second visit opens it, as designed |

## Verdict

The offer chain works and its economics are legible: 24 shekels at his price, 36 when you
have earned the right to argue, for a measure bought at Ugarit for 4. The counter-offer is a
**two-state choice**: refused with an honest note when respect is 0, live when it is 1. Both
states were played from this save. The only wrinkle is discoverability — nothing in the yard
scene tells you that *Does it matter?* is what buys you the right to haggle.
