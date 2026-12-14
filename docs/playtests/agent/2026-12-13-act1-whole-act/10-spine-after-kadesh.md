# The spine after Kadesh, read from the content

**What this file is.** The five reports stop at Kadesh, day 26 because the sitting ended, not because the
build did. This file walks the rest of the spine from the authored content itself — node ids, the words
those nodes carry, the choices they offer, and the endings they reach. It is a **content record, not a
played session**: no persona pressed these buttons. Each of the five reports cites the steps it shares
from here (§ _After Kadesh_ in each) and adds only what its own persona would have thought, so nothing is
written twice.

**What a line means.** `node "…"` is the node id in `src/content/packs/slice/dialogues/`. "Saw" quotes
the node's opening words, shortened; the file is in the pack, so the full text is one lookup away. Where
a step cannot be played because the content has nothing there, it is an **itemized gap**, naming exactly
what is missing.

## Kadesh — `dlg.kadesh.ahat-milku`, `dlg.kadesh.teshub-milku.meet`, `…resolve`, `…settled`, `…refused`

### Step 65 — Kadesh, the ford · node `ford`

Saw: Teshub-milku at the ford, a tablet under one arm and a chariot behind him.
What it means: the ford has an officer, and the officer has a list.
What follows: I can be his witness, decline, or walk on. Why it is here: to turn a river crossing into a
hearing.
New info: a case is being heard at the water; why it matters: a stranger with no purse is a witness who
can be bought cheaply.
Choice: stand where they can see me / ask what the case is / walk on.
Consequence I expect: standing costs the day and buys a name; walking on buys nothing.
Confusion: 0. Care: 1. Image: none at this node. Size: no plate.
Feeling: stopped. Learned: the road has courts on it.

### Step 66 — Kadesh, the case read out · node `case`

Saw: two jars of oil — no; the list read flat: two jars of oil, one of wine, one porter's word against another's.
What it means: the case is small and the smallness is the point.
What follows: he says he believes the shorter list. Node `belief`.
New info: belief is not evidence, and he says so himself. Why it matters: he is honest about the weak part.
Choice: say nothing / ask which list was read first.
Consequence I expect: saying nothing keeps the door open.
Confusion: 0. Feeling: careful. Learned: this officer knows his case is thin.

### Step 67 — Kadesh, the offer · node `offer`

Saw: the charge turned toward me — "Stand where they can see you."
What it means: he needs a stranger's face, not a stranger's opinion.
What follows: `sworn`, `hearing`, `declined` or `fee`.
Prediction: a refusal will be recorded as a refusal, and recorded refusals cost nothing but a line.
New info: the fee is nothing — "I am paid by the road, not by the case."
Choice: swear / decline / ask what a refusal writes down.
Objection: none.
Confusion: 0. Care: 2. Feeling: useful, and free. Learned: this court pays in record, not silver.

### Step 68 — Kadesh, the finding · node `hearing` → `settled`

The prediction held: declining is written down as its own finding (`declined`, `declined-write`), and
swearing produces a finding the porter hears read aloud (`settled`). Both cost the same day.
The ending is real: `settled` sets `kadesh-oath`'s resolved flag; `refused` (in `…refused`, node `after`)
sets the failure. **The arc ends here either way** — `arcs/kadesh-oath.json`.

## Hattusa — `dlg.hattusa.kupanta`

### Step 69 — Hattusa, the tablet house · node `greet`

Saw: an empty room, a boy with the lamp, Kupanta finishing a line before he looks up.
What it means: the man who keeps the record is the man who decides what happened.
What follows `account`: the first correction on the tablet.
Confusion: 0. Care: 1. Feeling: small in a big room. Learned: Hattusa files people.

### Step 70 — Hattusa, the account · node `account`

Saw: the tablet turned to the lamp, the first correction already inked.
What it means: my arrival is a line somebody else wrote.
Choice: ask for the line / correct it / leave it.
Consequence I expect: a correction is polite here and slow; leaving it is fast and wrong.
Confusion: 1 — the node offers four answers and I cannot tell which one the court wants.
Feeling: managed. Learned: the empire's courtesy is a queue.

### Step 71 — Hattusa, the cloth and the cord · node `close`

Saw: the tablet rolled, the cord tied twice, "The court will ask."
What it means: the question leaves the room before I do.
Can I stop here: yes. Do I want the next step: yes.

## Rhodes — `dlg.rhodes.arrival`, `dlg.rhodes.iason`

### Step 72 — Rhodes, two harbors · node `quay`

Saw: the north harbor a wall of rope and noise; the south one quiet.
What it means: the island sells me a choice of doors.
What follows `dues`: both take me, both charge; the difference is who writes it down.
Confusion: 0. Care: 0. Feeling: offered. Learned: Rhodes prices its own geography.

### Step 73 — Rhodes, the dues board · node `dues` → `read`

Prediction: the board will say which harbor is cheaper. It did not — it says which one keeps a record.
New info: the temple keeps a copy of the book (`book`).
Objection: **put the two harbour dues next to each other on the board.** I can read a wall of rope; I
cannot read two columns in two nodes.
Confusion: 2. Feeling: sold to. Learned: a harbor is a ledger with water in it.

### Step 74 — Rhodes, the ropewalk · node `greet` → `account` (Iason)

Saw: tar and hemp, Iason walking a new cable, the manifest drawn from his belt.
What it means: the man who makes rope also checks bales.
Ending: `close` — "the dues list is the only honest thing in this harbor." No arc; a scene with a verdict.
Can I stop here: yes.

## Knossos — `dlg.knossos.arrival`, `dlg.knossos.kore`

### Step 75 — Knossos, the gate with no gatehouse · node `gate`

Saw: a wall and a road, no gatehouse, a woman with a board.
What it means: Crete does not guard the door; it guards the count.
What follows `wool`: she writes one word where the cargo goes, and it is not wool.
Confusion: 1 — the word is never shown to me.
Feeling: filed. Learned: the palace hears what the steward reads (`reads`).
Image: `art.knossos.palace` / `art.knossos.market` were judged in `09` from P6's walk: an empty court
and a farmyard with a cat, sealed `pass` and `residual`. At real size they read right and show the wrong
place. That verdict stands; this node adds nothing to it.

### Step 76 — Knossos, the tally and the gap · node `account` (Kore)

Saw: the tag laid beside the tally, one finger on the gap.
What it means: the gap is the argument, and she has already found it.
Ending: `close` — the palace will hear it. No arc; a scene.
Can I stop here: yes.

## Pylos — `dlg.pylos.arrival`, `dlg.pylos.echephron`

### Step 77 — Pylos, the shallow bay · node `landing`

Saw: warm shallow water, the palace low and long above it.
What it means: a kingdom built for counting sheep, not for war.
What follows `list`: my name written and read back wrong.
Choice: correct it now / let it stand.
Consequence I expect: correcting costs a minute and saves a month (`correct`).
Confusion: 0. Feeling: ordinary, in a good way. Learned: the bay record is read once a month.

### Step 78 — Pylos, the two entries · node `account` (Echephron)

Saw: two tablets turned so the cargo faces me, the same in both.
What it means: the error is not the cargo, it is the name.
Ending: `close` — one name in the margin, a line through the other.
Can I stop here: yes.

## Mycenae and the curtain — `dlg.mycena.klymenos`, `dlg.act1.curtain`

### Step 79 — Mycenae, the Lion Gate · node `greet`

Saw: the gate's shadow across the ramp, Klymenos standing in it with two tags.
What it means: the last place in the act asks the same question as the first — whose name is on it.
Image: `art.mycena.gate`, judged in `09`: the Lion Gate from the ramp; right, sealed `residual`.

### Step 80 — Mycenae, the blank tag · node `account` → `close`

Saw: one tag blank, one cut with a mark of a house he will not name.
What it means: a name can be cut into a tag, and a tag can be tied to a gate.
Ending: `close` — the mark cut, the tag tied. No arc; the act's last scene before the card.

### Step 81 — the curtain · node `gate`, `kept`, `going`

Saw: the road up through the Argolid; then the lower town "with the names in your head"; then the south
road before the harbor wakes.
What it means: the act ends on a choice of which names I carry out.
Ending: three, and all three are endings — `kept` for the run that kept its promise, `going` for the one
that did not, `gate` for the one that ended on the road.

## What the content does not have

- **`ada`** — no arc entity in `pack.slice` carries that id; `07-issues.md` G30 holds the missing beat.
- **Kadesh market** — `destinations/kadesh.json` has no market node, so a player who arrives with no
  purse cannot buy water or food at the ford. That is the one stop this file cannot walk around, and it
  is written as a gap rather than invented as a vendor: **`market` node absent from Kadesh**, filed as G35.
