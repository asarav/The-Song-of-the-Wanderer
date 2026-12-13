# S2 — Mycenae, the borrowed life and the name

**Session type: agent session (not human evidence).**
**Date:** 2026-12-13. **Start:** checkpoint `mycena-door` (resumed authored state,
`m9j-name-taken` step 1), Mycenae, month 5 day 2, 40 shekels, 8/8.
**Build:** HEAD `8e31260`, dirty tree. **Server:** `http://127.0.0.1:5180`.
**Persona:** helper. **Duration:** not measured.

## Story of the session

The checkpoint opened the door of the house below the lowest gate with Alkmene on her knees
and a cup of oil in her hand. I said his name before showing the bag; she said "He is dead"
and told me to come in before the yard saw the bag. She asked me to be him until the old
woman was gone, and I said I would. His room held his coat on a peg and his cup on a shelf.
The next morning the yard was a list of small jobs: the press leaked, the bread was burning,
the jar was cracked. I mended the press (one health), brought the bread out (one food day),
filled the jar (one water day), and the list never changed: the same three sentences stayed
on screen while the three answers disappeared one by one. At dusk the old woman took my hands
and found the split on my palm: "You have his hands. Alkimos. You always had his hands."
Kleitos came to the yard and said he had known at the gate, because Alkimos had a scar on his
wrist; he would not say it to the yard. Iphigenia brought the lamp out and we stood in the
yard until it burned down. In the morning I slept for five days. The old woman died before the
sun was over the wall; I sat with the house, promised Alkmene I would be him for good ("Then
it is done", and nobody thanked me), walked down to the grave circle with Iphigenia, and heard
that the two worn letters under the new cutting belonged to the house before the wall. Three
days later the herald read the houses that owed the palace a man for the ships and called
"Alkimos, son of Perimos, of the house below the gate." I said "I am he." and the steward wrote
the house's name on the ship's list. That night the house was loud with work; I sat at the
table, and at first light the gate was opened for the south road. I counted what I carried on
the way down — a mother, a betrothed, a friend who kept a secret — and the Act I card said
the act was complete.

## What worked

- This is the best writing in the build. The lie is not explained; it is paid for in small
  jobs, in a hand taken and turned over, and in a herald reading a name in a yard. The stakes
  are a house on a roll and a man on a ship's list, which is exactly the period's own law.
- The two letters under the new cutting tie the stranger's written name to the household's,
  without a speech about identity. It is the story's theme, not its subject matter, and it
  arrives as a stone.
- "He asks for water. There is none in the skin." then the whole house sequence in S1 — the
  same object carries across a sea crossing, a death and a door. The chain holds.
- The naming choice is real: "I am he", "He died at sea. I brought his bag", "Say nothing",
  with Alkmene's hand flat on the arm once and Kleitos not looking at you.
- The Act I card now prints what the act was: day, purse, threads. Nothing is taken back:
  "the roads stay open".

## What did not

**R3 — the borrowed-life jobs give no answer and the yard text never updates.** Each of
"mend the seam", "bring the bread out" and "fill the cracked water jar" removes its own
answer, changes one counter, and returns to the same node. There is no line of prose after
any of them, and the node still says "the press leaks at the seam… the bread is in the oven…
the water jar is cracked at the neck". The choices carry an `outcome` string that the screen
never shows. The same silence follows "Let her look.": the scene moves to the close node with
no confirmation. A player who is told every kindness costs something cannot see what the
kindness bought.

**R4 — the main thread is not a thread.** After the promise to Alkmene, the naming and the
curtain, the Journal reads "Threads 0" and the Act I card reads "0 threads closed or failed".
The four journal entries are all there ("What I am carrying", "I answered to his name", "The
name on the stone", "Alkmene's house"), and the obligation to a named woman is the centre of
the act, but the ledger a player would check shows nothing owed and nothing closed.

**R5 — two date formats on one screen.** The header says "MONTH 5 · DAY 12"; the Act I card
two lines below says "Day 131". The second is the day of the year. A reader has to work out
that they are the same moment.

**R6 — the cloth is tied twice.** "Alkmene closes her eyes and ties the cloth herself" is
followed by the answer "Take the cloth and finish it." The object is already tied; the answer
reads as if it were not.

**Smaller notes.** The side panel keeps "Alkmene is waiting for an answer" while the only
control is Continue, which is defensible (the scene is not answered) but reads oddly for six
screens in a row. The room behind the press is described as having a bed, a chest and a coat,
then "the door of the room you slept in stands open and the bed is made" — good continuity,
worth keeping.

## One-line recommendation

Give each borrowed-life job one sentence on return, or show its `outcome`; the counters alone
are not a consequence a reader can feel.
