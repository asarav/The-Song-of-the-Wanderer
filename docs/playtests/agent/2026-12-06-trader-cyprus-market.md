# cyprus-market — checkpoint session (Kinyras: the grain offer, accepted)

**Session type: agent session (not human evidence).**

**Checkpoint:** `cyprus-market` · **Seed:** `slice-cyprus-001` · **Loaded:** day 99, Cyprus
(the Cypriot harbor), 100 silver, one grain, `good.palace-seal` absent.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** trader.

## Runs

| Step                                                                  | What the UI showed                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _The copper yard_ → _Speak_                                           | Kinyras's first meeting: "You have the smell of the mainland on you. Ugarit?" Five options, one of them _Show him the seal…_ shown unavailable ("You have no palace seal to show him").                                                                                   |
| _Ugarit._ → price node                                                | "Copper is nine the ingot at the yard. Ten to a stranger… Come back when you have decided." Only _Leave him to the count._ — the first meeting ends on a price with no next step (friction 15, reproduced).                                                               |
| Second _Speak_                                                        | The `again` node opens ("Say your business"), including _Does the yard buy grain?_                                                                                                                                                                                        |
| _Does the yard buy grain?_ → _Remember it._ → _Pass a day_ (99 → 100) | `evt.cyprus.copper-offer` fired: "I will give you **twenty-four shekels** for the measure…" with _Agreed. Costs 1 grain_, _Thirty-six, or I carry it to the yard myself. Costs 1 grain_, _Ask him to put the yard's Cypriot into Akkadian. Costs 3 shekels_, _Not today._ |
| _Agreed._                                                             | **Silver 100 → 124**, `good.grain` 1 → 0, journal entry `journal.slice.copper-deal` written, in-scene close ("…neither of us is happy. That is a good deal."), ending on _Count the silver._                                                                              |

## The counter-offer half — second run, same checkpoint

The haggle is gated on `relationship char.cyprus.kinyras.respect >= 1` **and** one grain. The
first meeting's _Does it matter?_ answer sets that respect (`+1`, no item needed), so the pair
**is** playable from this save:

1. _The copper yard_ → _Speak_ → **"Does it matter?"** → `kinyras.met`, respect +1; Kinyras
   goes straight to the price node.
2. _Leave him to the count._ → _Pass a day_ → the offer fires again.
3. This time both lines are live: _Agreed. Costs 1 grain_ and
   **_Thirty-six, or I carry it to the yard myself._ Costs 1 grain** — no refusal note.
4. Took the counter: node `hard` — **"Thirty-six." He says it without heat. "You argue well.
   Good. Come back when you have more to sell, and bring the same face."**
5. _Take the silver._ → **silver 100 → 136**, grain 0, `deed.copper-agreed`,
   `journal.slice.copper-deal`, `kinyras.met`.

**This is the state `cyprus-counter` ships with (136 silver).** The pair's two sides are now
both played, from the same save, differing only in the choice under test.

## Branches

| Branch                                                                 | Class                      | Mark                                                                                        |
| ---------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------- |
| `dlg.cyprus.copper-offer/offer` → _Agreed._                            | **crossed**                | money +24, grain −1, `journal.slice.copper-deal`                                            |
| `dlg.cyprus.copper-offer` → _Thirty-six…_ (counter, **refused state**) | **crossed as unavailable** | shown with "He does not respect you enough to hear a counter-offer." in run 1               |
| `dlg.cyprus.copper-offer` → _Thirty-six…_ (**accepted state**)         | **crossed**                | run 2 after _Does it matter?_: node `hard`, silver 100 → 136, grain 0, `deed.copper-agreed` |
| `dlg.cyprus.kinyras.meeting` _Does it matter?_ (respect +1)            | **crossed**                | `kinyras.met`; the only respect source in the slice (`cyprus-kinyras-meeting.json:96`)      |
| `evt.cyprus.copper-offer` (scheduled from _Does the yard buy grain?_)  | **crossed**                | scene presented the following day                                                           |
| _Ask him to put the yard's Cypriot into Akkadian_ (3 shekels)          | not taken                  | same node                                                                                   |
| `dlg.cyprus.kinyras.meeting/again`                                     | **crossed**                | second visit opens it, as designed                                                          |

## Verdict

The offer chain works and its economics are legible: 24 shekels at his price, 36 when you
have earned the right to argue, for a measure bought at Ugarit for 4. The counter-offer is a
**two-state choice**: refused with an honest note when respect is 0, live when it is 1. Both
states were played from this save. The only wrinkle is discoverability — nothing in the yard
scene tells you that _Does it matter?_ is what buys you the right to haggle.
