---
id: ada-tin
status: approved
scenes: [dlg.cyprus.ada.smithy, dlg.cyprus.charcoal, dlg.cyprus.night-kiln]
characters: [char.cyprus.ada]
---

# ada-tin

A smith on the island, her daughter, and a yard her father sold for a debt.

## Premise

Ada makes good blades for men who will never think of her and beautiful bad ones for a
goddess who does not write. The story is about craft as inheritance and as stubbornness:
she will not sell the yard for a price some man decides on his way to lunch. The player
should leave understanding that the tin mattered less than being weighed honestly.

## Human want and values

Ada wants to be weighed honestly for the work of her hands, and she will not let a stranger's hurry set the worth of her yard. The value is fairness a person can say out loud and repeat.

## Reader

The workshop is legible from work: tin is weighed, charcoal is sorted, a blade is made.
The story must teach that tin is the metal bronze needs, that a votive is a gift promised
to a god rather than goods for sale, and that the girl is learning the trade in front of
the player. `the-shelf` closes the votive the audit recorded as unseen.

## Beginning, middle, end

Beginning: the player sells tin at the forge and Ada lets the girl watch the weighing,
which is a courtesy and a lesson at once. Middle: the girl carries charcoal too heavy for
her, and the player decides whether to take a handle, let her carry it, or watch; the
night firing shows the same yard after dark, the mould that will not wait for daylight,
and Ada talking about her father. End: the blade is finished and goes to the goddess or
to its man, and the girl is still sorting charcoal by size — the arrangement holds.

## Character arcs

Ada wants the yard kept and the girl taught; she believes that being paid honestly is
worth more than being liked, and that her father's sale is a debt she is still paying.
She does not soften, but she does let a stranger stand at the forge, and she says the
girl will be better than her, which she has told no one else.

## Causal outline

Tin arrives late, so the mould cannot wait and the work goes past dark (kiln). The girl is
old enough to carry and too small to carry well, so the yard becomes a place where the
player's small decision is visible (charcoal). Ada's prices are honest, so the sale is
short and the relationship is built out of standing in the light rather than bargaining
(smithy). The night firing is where the yard's history is allowed to be spoken.

## Scene outline

- `dlg.cyprus.ada.smithy` — the forge; Ada, the girl, the player; objective: sell tin at a
  fair weight; conflict: she will not flatter a seller; outcome: tin sold, the word for the
  tripod learned or not.
- `dlg.cyprus.charcoal` — the yard; Ada, the girl, the player; objective: get the basket to
  the forge; conflict: it is her basket; outcome: shared, taken, or watched, each with a
  different thing said to the girl.
- `dlg.cyprus.night-kiln` — the kiln after dark; Ada, the player; objective: see the firing
  through; conflict: she will not ask for help; outcome: the player works the bellows or
  goes back to bed, and hears about her father either way.

## Draft

Authored 2026-11-27; emphasis and ambient passes 2026-11-28. All three scenes are live,
and the charcoal scene is the day storylet added with the ambient layer.

## Audit

Met: the tin, the tripod word, the basket and the cracked mould all pay off inside the
three scenes. Open: the blade's buyer and the goddess's votive are described but never
seen; the slice does not need them.

## Review

2026-11-29. Read `dlg.cyprus.ada.smithy`, `dlg.cyprus.charcoal`, `dlg.cyprus.night-kiln`.
Reader test: pass after one fix. Findings: "tripod" was used as if the player knew the
object; the work node now says "a three-legged stand" first and keeps the island word as
the thing Ada cannot write. "Votive" is explained where it first matters. Open: the
goddess's votive was described but never seen; `the-shelf` now stages it. The blade's buyer
stays off-stage.

Recorded 2026-12-14 — agent pass; no human reader is claimed. The four questions are the ones
named in `docs/design/copy-review.md`, which points at `writing-guardrails.md` §§1–4.

- **Removal test.** The tin is a sale, and the yard stands without the sums:
  `dlg.cyprus.ada.smithy:light` turns on whether the traveller has tin at all, and the real
  subject is in `blade` — "Someone promised a blade to a goddess and then did not want to give up
  a good one." The one amount that shapes a choice is the contract's ten days
  (`contract-tin`), which is a delivery condition and not a price, so the scene is not a ledger
  entry.
- **War question.** No documented outcome is touched. The blade is a votive and the ingots are
  weighed (`blade`, `contract-tin-paid`); the answers move Ada's trust, the girl's watching and
  the player's silver, and no answer reaches a king, a war or a town's fate.
- **Sentence count.** The smithy is not main-thread, so the five-sentence rule does not apply;
  `prose:lint` reads 0 findings. `dlg.cyprus.ada.smithy:contract-tin` is three sentences, and
  `light`, the longest node, stays under the 90-word warn.
- **Service that earns the audience.** No court audience is staged. The yard opens to a
  stranger who stands in the light and has tin, and Ada's acceptance is her scale, not a fee —
  "Good tin. Not the gray stuff." (`tin`). The one grant, the tin contract, follows a question
  she answers because the traveller is standing in front of her.

## Endings

- char.cyprus.ada: the yard stays hers, the firing is finished before dawn, and the girl
  keeps the charcoal basket in her arms while she sleeps. If the player never comes, all
  of this happens without them.
