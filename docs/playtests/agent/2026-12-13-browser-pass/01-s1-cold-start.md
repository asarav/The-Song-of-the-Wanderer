# S1 — cold start, a curious trader who wants a house

**Session type: agent session (not human evidence).**
**Date:** 2026-12-13. **Seed:** `quern-and-quince-97`. **Road:** Wanderer (40 shekels, 8/8).
**Build:** HEAD `8e31260`, dirty tree. **Server:** `http://127.0.0.1:5180`.
**Duration:** not measured. **Persona:** curious trader; the stated lean was "Find a house
that will stand for me", then "Make the crossing pay".

## Story of the session

The title offered Begin, a disabled Continue and three readings. Begin opened twelve prologue
beats — the metals that hold the palaces, the gods in every city, Egypt, Nubia's cliff temple,
the Hittite court, Mycenae's gold, Kassite and Elamite ziggurats, Shang bronzes, the Indus ruin
— with one question in the middle ("What do you notice first?", river or road). The form then
asked for a seed and a road; I set a fresh seed and kept Wanderer. Ugarit opened as a staged
arrival with a porter on the mole and three answers: go up to the gate, ask what oil fetches,
or stand and name what I am here for. I asked about oil (seven the jar this week, nine if the
levies are late), then named a house as my direction and took trade as the second. Hannu took
three shekels at the gate and told me where work is. The market let me buy grain at four
shekels for two minas; the hold went to 8 of 20 and the purse to 33, then 29. At the harbor the
card's hint told me to choose a crossing, but the card had no crossing: the Roads sheet did,
after Tiro had named the fare and knocked a shekel off for a hand aboard. I booked the merchant
sailing (7 plus 1 at the mole) and boarded. The crossing spent two health and two days of food
and water, and on its third day it put me on a rocky path beside a dying man who asked me to
carry his bag to Mycenae. I took the bag, "went on toward Mycenae" for two days while the
header still said The Cyprus crossing, opened the bag on the boat, left floating bales alone,
and came ashore at Cyprus on day 6 with no water.

## What worked

- The prologue reads as one world, not a features list: each beat names a real place and one
  thing it is made of. The single question in the middle is enough interaction for a reader
  who is being taught where they are.
- The three directions ("Make the crossing pay", "Learn what the scribes write", "Find a house
  that will stand for me") are the clearest statement of the game's promise in the build. The
  chosen direction is marked "That is already the direction you chose", so the second lean is
  not a mistake waiting to happen.
- The gate is honest: three shekels, counted twice, and Hannu says the market is up the hill
  and not to sleep on the mole. The purse, the food and the water all move as the copy says.
- Price knowledge arrives as speech: "Seven the jar up the hill this week. Nine if the levies
  are late." No table is needed to understand it.
- The map hints keep pace with the open card, and the empty Roads sheet names who to ask
  ("a shipmaster, a gate clerk or a traveler"). That was the 2026-12-09 residue and it is
  better than it was.

**After this file.** The arrival side was taken again from the `cyprus-arrival` checkpoint in the
second sitting — the inn card, Shipti's letter and the bench tomb — and ran clean; the detail is
in `06-s5-checkpoint-sweep.md`, not here.

## What did not

**R2 — the Act I inciting scene plays at sea.** On the third day of the Cyprus crossing the
scene `dlg.act1.dying-man` presented: "The path bends around a long shoulder of rock… Your
waterskin is empty, and the cistern is below the bend." The header said "The Cyprus crossing".
Its closing answer, "Go on toward Mycenae. Costs 2 days", moved the crossing from day 3 to
day 5 and kept the same header; the bag scene then played on the boat ("The bag goes back
under the bench…"). The event is `"place": "anywhere"` with the written reason "The dying man
is met on whatever road the traveller takes out of the first port". A sea passage is not a
road out of the port, and this is the natural first move: the harbor is on the first screen.
See `05-issues.md` R2 for the file and the repro.

**R1 — "Set out" on a mode row always refuses.** On the Ugarit crossing the cheapest row,
Coastal, offers "Set out"; pressing it produced the status "Take a place aboard before you
travel." and nothing else. The row has no "Book a place" beside it, so the only working way
across the cheapest mode is impossible. The reducer rejects a mode travel when the route has
services, and the UI leaves the button enabled.

**R8 — the harbor card promises what the sheet holds.** "Choose a crossing from the harbor
card" is the hint shown while the card has no crossing row; the crossing is behind "See the
roads you know". A first-time reader follows the words and finds nothing.

**Smaller notes.** The arrival plate reads "Ugarit after dark… low moon" while the header is a
raining day one; the "Stock" column stays at 30 across two purchases (by design, ADR-0036, but
the word reads as live inventory); water reached 0 with the label THIRSTY and the arrival at
Cyprus did not offer a refill, only the market's free "Draw water"; the post-scene button reads
"Now: Ugarit · open the quarter", which is a sentence rather than an action.

## Player questions

Not the active milestone's questions. For this pass the question was whether the new branches
and the old ones run well: the old opening, gate, market and crossing run, except that the new
main-thread scene interrupts the crossing (R2) and the cheapest passage cannot be taken (R1).

## One-line recommendation

Gate the inciting scene to a land leg out of Ugarit first; a sea crossing must not stage a
rocky path and a cistern.
