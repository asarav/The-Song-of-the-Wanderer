# Hand run — crime and honor (seed `phase3-emar-11`, run C1: neither mark earned)

**Session type: agent session (not human evidence).**
**Seed:** `phase3-emar-11` · **Run:** C1 (fresh-start session, gentle) · **Also cites:** the
`crossing-journey` checkpoint session, where the honor refusal was actually offered.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800,
`http://127.0.0.1:5175` and `:5173`.

## What was attempted

1. **Theft.** Walked the Ugarit chart, opened the market (in the checkpoint session) and read the
   trade sheet in full. The sheet offers **Buy / Sell only** — no steal, no lift, no pocket. In
   this fresh run the market was never even reached, because the Roads panel held the session.
2. **Honor refusal.** The one refusal the pass actually saw was in the `crossing-journey` session:
   Amnit's scale offered
   _"Say you will not call another person's weight."_ — the refusal was **offered and not taken**
   (the dishonest branch was taken instead, which recorded `deed.ugarit.market-weighing/bargained`
   and `journal.slice.weighing-shaded` with **no honor change and no crime**).
3. No crime was committed and no honor refusal was chosen, so **neither mark exists to show**.

## Row classes

| Branch                                               | Class                                   | Reason from what the UI showed                                                                                                                       |
| ---------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `crime.ugarit.market-steal`                          | **cost**                                | the market sheet has no theft action; the authored crime has its own scene, which neither run reached                                                |
| `honor.steal.market`                                 | **cost**                                | tied to the same unseen scene                                                                                                                        |
| honor refusal at the scale (`honor.*` refusal cut)   | **offered, not taken** — class **cost** | option text seen: "Say you will not call another person's weight."; choosing the other branch moved no honor                                         |
| `crime.levant.road-rob`, `crime.levant.night-murder` | **cost**                                | road/night scenes; the crossings played in this pass (Cyprus, to Ugarit) produced rescue, squall, hull and wreckage beats, no robbery or murder beat |

## What this says about B19

B19 was filed as "honor refusals do not move the axis". This pass neither confirms nor refutes it:
the refusal exists and its text is clean, but choosing the _other_ branch (the dishonest one)
recorded a deed and a journal line and left honor at 50, which is the same silent axis B19
describes. **Verdict: still unverified, with one more data point that the axis does not move for
a dishonest weighing.**

## What it would take

A session that reaches the market's scenario scene (or the night road) and deliberately takes the
theft: roughly one hour, and it needs the market page to open from the chart reliably.
