# Playtest report — Deniz, trader, 2026-12-13

- **Persona:** Deniz, 41, runs a small import business in the real world. Plays games for systems and margins: buy low, carry, sell high, come home with more silver. Reads scene prose once, scans tables, and gets impatient with a screen that will not tell him a number.
- **What he knows:** that this is a trading game set in the Bronze Age, and that copper comes from Cyprus, from the prologue. He has not read the design docs or any earlier report.
- **Seed:** cold start not used; he started from checkpoints. Saves: `cyprus-market` (Cyprus, month 4 day 10, 100 shekels), `ugarit-arrival` (Ugarit, month 4 day 1, 117 shekels), `mycena-before-curtain` (Mycenae, month 4 day 1, 40 shekels).
- **Build:** HEAD `715c32a`, dirty tree. Dev server `http://127.0.0.1:5173`, Chromium at 1280 × 800, incognito tab.
- **Duration:** about 40 minutes.
- **Screens visited:** checkpoint page, title, Cyprus map, copper yard card, market table (buy), Kinyras' dialogue, Ugarit map, Ugarit market table, palace gate card, Yada's dialogue, Journal, Mycenae map, the curtain scene, the Act I card.
- **Session type:** agent session (not human evidence).

## Story of the session

Deniz began at the Cypriot copper yard with a hundred shekels because that is where the money is made, and the checkpoint page promised the market and Kinyras were open. Loading the checkpoint put him on the title screen, which he read as a normal start-up until he noticed the run had been replaced. On the Cyprus map he opened the copper yard and read the buy prices: copper ten, bronze seven, grain seven, pottery four, oil eleven, tin twenty-two, wool eight, incense sixteen. He bought four copper for forty shekels because copper is the island's business and he had a hold for it. The row that had said "your hold fits 4 more" went on saying "purse short" after the purchase, with sixty shekels in his purse and no room left, which he noticed because the reason line is the only thing a trader reads.

Kinyras was counting a stack that had already been counted, with a boy at his elbow who had been hit for correcting him. Deniz said "Ugarit. Does it matter?" and got the trade's one real number: copper is nine the ingot at the yard, ten to a stranger who has not learned to ask, and "tomorrow it is whatever the boats say". Deniz had already paid ten. There was no way to use the nine, no counter-offer, and no second purchase at the better price; the information arrived as flavour after the decision it belonged to.

He jumped to Ugarit and compared: grain four there against seven in Cyprus, copper fifteen against ten, oil seven against eleven, tin eighteen against twenty-two. The spread is real and readable, and for the first time he could plan. He bought four grain for sixteen shekels. At the palace gate he met Yada, who made him copy his own name and then sold him the thirty-sign alphabet for five shekels, which Deniz bought without hesitating, because a trader who can read a manifest is worth more than five shekels. It was the best money he spent all session. Then he opened the Journal and found one open thread, "The gate errand", given by Hannu — a man he had not spoken to, about an errand nobody had offered. He closed at Mycenae on the road ending, and the card told him "0 threads closed or failed", which is true of a man who never took a thread and false of the run he thought he was playing.

## Step log

### Step 1 — checkpoint page, Cyprus copper yard

Saw: 44 checkpoints, each with place, day, purse; one said "Cyprus — the copper yard · Arrival answered at the Cypriot harbor; market and Kinyras are available · day 99 · 100 shekels".
What it means: I can test the counter without sailing there. What follows: load it.
Why it is here: a tester's tool, not a player's. Confusion: 0.

### Step 2 — loading the checkpoint puts me on the title

Saw: "Begin a journey / Continue a saved journey" with no explanation.
What it means: either the load failed or the game restarts at the menu by design. What follows: press Continue and hope.
Confusion: 2. Irritation: 2.
Objection: the page says "Loading writes a normal save to this browser and opens the game at that point". **Open the game at that point.**

### Step 3 — Cyprus map, month 4 day 10

Saw: "The Cypriot harbor · 100 shekels · HEALTH 8/8 · FOOD 5 DAYS · WATER 5 DAYS"; five marks; a rail with Map, Caravan, People, Journal, Settings.
What it means: I am at the copper port with a full track and five days of food. What follows: the copper yard.
New info: month 4, not the day the checkpoint promised (day 99 became month 4 day 10). Why it matters: I cannot tell how long I have been here.
Confusion: 1.

### Step 4 — the copper yard card

Saw: "Ingots by weight, and a broker who will tell you what they are worth elsewhere before you ask." Actions: trade at the market; Kinyras, copper broker; an interpreter line "Cypriot ↔ Akkadian · 3 shekels".
What it means: this is the screen where the trade happens, and there is a language toll on top.
Confusion: 1 — the description promises Kinyras will tell me what copper is worth elsewhere; that is the one thing I want and the card does not say it costs three shekels to hear him in Akkadian.
Choice: trade first.

### Step 5 — the market table, buy side

Saw: hold 2 of 20 minas; "Food costs 2 shekels a day. Water is free here… your skins hold 12 days each: you have food 5 and water 5 of 12… Grain stays cargo until your Food runs out"; copper 10, bronze 7, grain 7, pottery 4, oil 11, tin 22, wool 8, incense 16; a line: "Your bargaining gets you 2% off what you buy and 2% more for what you sell… You can count the silver, but not yet judge whether the price is fair."
What it means: I can compute a margin only if I know another port's prices, and the screen says I cannot judge. That is the one sentence a trader does not want to read.
New info: 2% bargaining, hold in minas, supplies rules. Why it matters: my margin is 2% before I know anything.
Confusion: 2 — "minas" is never glossed; "purse is silver by weight" is a nice touch but I still do not know what a mina of copper is worth in jars.
Objection: **Put the comparison where I am: "Copper: 10 here. Last paid: —. Ugarit asks 15." If the game will not tell me, say "you have not stood in another market yet" rather than "you cannot judge".**

### Step 6 — buying four copper

Saw: quantity 4, buy; hold 18 of 20; purse 60.
What it means: I am committed: 40 shekels in copper, 4 minas of room left.
Consequence achieved: exactly what I expected, except the row's reason.
Confusion: 0. Care: 3.

### Step 7 — the reason line that lies

Saw: the copper row still reads "metal · 4 minas each · purse short", with 60 shekels in the purse and 0 minas of hold left.
What it means: the reason is stale or it names the wrong constraint. Either way the one line a trader uses to plan is wrong.
Confusion: 2. Irritation: 3.
Objection: **Name the real blocker ("hold full"), and compute it after every purchase.**

### Step 8 — Kinyras, the opening

Saw: "He has a board under one arm and a piece of charcoal in the other hand, and he is counting the rough copper blocks the yard calls ingots, in a stack that has already been counted. A boy stands at his elbow with a tally stick and the expression of someone who has been hit for correcting him."
What it means: this man's authority is a performance and he knows it. What follows: he asks if I am from Ugarit and tells me not to lie about the crossing.
New info: he has a boy who counts better than he does. Why it matters: a broker who miscounts is a broker I can beat.
Confusion: 0. Care: 2.

### Step 9 — the answers

Saw: ask who holds the island / pay three shekels for the yard's talk in Akkadian / "Ugarit. Does it matter?" / show the seal (disabled: "You have no palace seal to show him, or he has already seen it.").
What it means: the language toll is the interesting one; the seal is a door I cannot open yet, and the game says so in the row.
Consequence I expect: a straight answer from a straight question.
What I want: the price. Care: 3. Makes sense: yes.
Choice: "Ugarit. Does it matter?"

### Step 10 — nine and ten

Saw: "Copper is nine the ingot at the yard. Ten to a stranger who has not learned to ask. Tomorrow it is whatever the boats say." He taps the board. "Come back when you have decided, and bring something worth weighing. I do not weigh opinions."
What it means: I paid the stranger's price an hour ago, and the lesson is that asking is worth a shekel an ingot. What follows: the scene ends.
New info: the insider price. Why it matters: one shekel an ingot is 10% — a real margin.
Confusion: 1 — "bring something worth weighing" is a promise of a later deal, and I cannot tell whether the game has one or he is being rude.
Objection: **Make the nine reachable: let me sell back the four at nine, or book a second lot at nine for tomorrow. A price I cannot act on is a fact, not a mechanic.**
Feeling: outplayed by a man counting a stack twice. Learned: ask first.

### Step 11 — leaving him

Saw: "He turns back to the board, and the harbor fills the silence." One option: "Leave him to the count."
What it means: the scene is over. What follows: the map.
Objection: I have a hold full of copper bought at the stranger's price and no way to say so. **Give the exit a line that uses what just happened, or let the counter-offer start here.**

### Step 12 — jump: Ugarit, month 4 day 1, 117 shekels

Saw: the Ugarit map with seven marks; the same rail.
What it means: the mainland market, and a purse big enough to buy a spread.
Confusion: 1 — the jump resets my date and purse again; I am comparing prices across two different runs of myself.

### Step 13 — Ugarit prices

Saw: grain 4, oil 7, wine 9, copper 15, tin 18, cedar 11, pottery 3, wool 8, incense 14; the same "you can count the silver, but not yet judge whether the price is fair."
What it means: this is the comparison I wanted. Grain 4 here, 7 in Cyprus. Copper 15 here, 10 there. Oil 7 here, 11 there.
New info: a real spread on four goods. Why it matters: the loop pays, if I can carry it.
Confusion: 0. Care: 3.
Objection: the game had the spread in it all along and told me, one screen earlier, that I could not judge. **Keep the line for the first market only, and retire it once I have stood in a second.**

### Step 14 — buying grain

Saw: 4 grain for 16 shekels; 117 → 101; hold 14 of 20.
What it means: I am now long grain into a market that pays seven. What follows: find the palace contract or sail.
Confusion: 0. Care: 2.

### Step 15 — the palace gate, Yada

Saw: "He finishes the line before he looks at you. 'Copy your name,' he says. 'If you can.' You copy it. He turns the tablet around, looks at it longer than a name needs… 'You write well enough. You do not love the writing.'"
What it means: a gate clerk who reads people by their hand. What follows: the alphabet.
New info: my writing is passable. Why it matters: I have a skill I did not know I had.
Confusion: 0. Care: 2.

### Step 16 — thirty signs

Saw: "The signs are wedges, and then not wedges: a small alphabet, thirty-odd shapes, each one a sound and not a word. 'Thirty signs. Four of them are the same sign being lazy… You have held one without complaint. Sit down.'" Options: teach me the alphabet · 5 shekels / I have no silver for lessons (disabled: "You have the silver for a lesson, and he can see the weight of your purse") / who taught you / leave / ask what the gate wants.
What it means: language is for sale at a price I can pay, and the disabled option tells me the game is watching my purse.
Consequence I expect: five shekels for the ability to read a manifest.
What I want: the alphabet. Care: 3. Makes sense: yes.
Choice: teach me.

### Step 17 — the lesson

Saw: "He makes you copy the first line until your hand hurts, then makes you copy it again, and the second time he watches your hand and not the tablet… By the end you can read your own name in a script your grandmother would not have known. He takes the board back before you can admire it. 'Good,' he says, and then, because the word has escaped him, 'do not tell anyone I said that.'"
What it means: the lesson cost five shekels and his pride. What follows: thank him.
New info: I can read Ugaritic. Why it matters: this is the first thing I have bought that is not cargo.
Confusion: 0. Feeling: pleased, and fonder of Yada than of anyone else in the act. Learned: a scribe who insults you is teaching you.
Objection: none. This is the best scene in the act for me.

### Step 18 — the Journal

Saw: "1 ACTIVE · 1 HERE · The gate errand · OPEN · At this place · Hannu · GIVEN BY Hannu · RETURN TO Ugarit." One entry, two conversation lines.
What it means: I have an errand at the gate. What follows: I should answer it.
New info: an obligation I did not take. Why it matters: it is the only thread I have, and it is not mine.
Confusion: 3. Irritation: 3.
Objection: **Do not show a thread until its scene offers it. I spoke to Yada, not Hannu, and nobody asked me for an errand. Show me what I actually have: one lesson, four grain, four copper.**

### Step 19 — jump: Mycenae before the curtain, 40 shekels

Saw: the citadel map; "Pass a day"; the rail with 40 shekels, month 4 day 1.
What it means: the act's end, and a purse that has nothing to do with mine.
Confusion: 2. Irritation: 2.
Objection: the checkpoint is a tester's tool, but it is also the only path I had to the ending; **a checkpoint should carry a plausible purse and date so the ending reads as a run, not a reset.**

### Step 20 — passing a day

Saw: a scene opens: the Argolid road, the citadel, the Lion Gate.
What it means: the curtain begins. What follows: two more beats.
Confusion: 0.

### Step 21 — the curtain's question

Saw: "Behind you are the harbors and gates that let you through… a steward counts jars, a smith argues about tin, a gate is argued shut below the wall. You have carried names and promises over water… some of what you carried was kept, some was broken, and some is still open and will keep until you come back." Options: go down to the harbour and find who is owed / take the road south before the harbour wakes.
What it means: the act is asking which of my two aims I actually served.
What follows: an ending chosen by that.
New info: the game claims to know what I kept. Why it matters: I kept nothing, so both endings are lies about me.
Care: 2. Makes sense: yes.
Choice: take the road south.

### Step 22 — the road ending

Saw: "You take the south road out of the citadel before the harbor wakes. The names stay where they were spoken… A boy runs past with a jar and keeps his eyes on the jar. Beyond the plain the sea goes south, and you have not seen the Nile mouth." One option: walk until the citadel is out of sight.
What it means: a trader leaving a market for a bigger one. It fits me.
New info: the Nile is the next market. Why it matters: that is a reason to come back.
Confusion: 0. Care: 2.

### Step 23 — the Act I card

Saw: "THE FIRST ROAD · ACT I IS COMPLETE · 40 shekels · 0 threads closed or failed. The Nile is M10 work. The roads you know stay open…"
What it means: I closed nothing, which is true, and the game says it in the voice of a receipt.
New info: "M10" is a milestone, not a place. Why it matters: it breaks the world at the last moment.
Confusion: 2. Irritation: 3.
Objection: **Say what I did: "You carried four copper and four grain; you learned the scribes' hand; one gate errand is still open." And name the next road as a place.**
Image: the card sits over the map under the "Next step" toast, and its heading overlaps its own body text. I could not read the line about the threads the first time.

## Objections and what I would change

| Where              | What happened                                                           | What I asked myself            | What I want instead                                          | Irritation |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------ | ---------- |
| Checkpoint load    | Landing on the title                                                    | "Did it load?"                 | Open at the moment, as promised                              | 2          |
| Map after load     | The date and purse are the save's, not mine                             | "How long have I been here?"   | A line that says "you have been here ten days"               | 1          |
| Market, copper row | "purse short" with no purse short                                       | "Which limit am I at?"         | The real blocker, recomputed                                 | 3          |
| Market copy        | "You can count the silver, but not yet judge whether the price is fair" | "Then what is this table for?" | Retire it after the second market; show last-paid prices     | 3          |
| Kinyras            | Nine the ingot, after I paid ten                                        | "Can I have that?"             | Let the nine be taken: sell back, or book tomorrow's lot     | 3          |
| Kinyras, exit      | "Leave him to the count."                                               | "That's it?"                   | An exit that uses the deal                                   | 2          |
| Journal            | "The gate errand", given by Hannu, never offered                        | "Whose errand is this?"        | Threads appear when offered, with the giver who offered them | 3          |
| Curtain checkpoint | 40 shekels, month 4 day 1, unrelated to my run                          | "Is this my trader?"           | A checkpoint that carries a plausible purse                  | 2          |
| Act I card         | "0 threads closed or failed"; "The Nile is M10 work"                    | "Did anything I did count?"    | What I carried, what I learned, what is open                 | 3          |
| Act I card layout  | Heading overlaps body; toast covers the top                             | "Why can't I read the ending?" | One card, readable contrast                                  | 3          |

## Images

| Plate, where                                 | Relates to the words now  | Mood              | Strangeness                                                               | Size                                                 |
| -------------------------------------------- | ------------------------- | ----------------- | ------------------------------------------------------------------------- | ---------------------------------------------------- |
| Cyprus market goods (copper, grain, pottery) | Yes, the goods themselves | Right: dry, plain | The copper plate's ingot has a soft edge, like two ingots melted together | 40 px thumbnails — too small to judge; fine as icons |
| Ugarit market goods                          | Yes                       | Right             | None at this size                                                         | 40 px                                                |
| Act I card                                   | —                         | —                 | —                                                                         | Overlaps the toast and its own heading               |

## The seven questions

| #   | Question                                            | Verdict   | Confidence |
| --- | --------------------------------------------------- | --------- | ---------- |
| 1   | Travel loop enjoyment                               | promising | medium     |
| 2   | Trading as a reason to travel                       | promising | medium     |
| 3   | Character memorability and desire to return         | strong    | high       |
| 4   | Language progression as reward, not obstruction     | strong    | medium     |
| 5   | Faction relationships as understandable opportunity | weak      | low        |
| 6   | Vivid, distinctive ancient world                    | strong    | high       |
| 7   | Mystery as curiosity, not confusion                 | weak      | medium     |

1. **Travel loop.** Promising: a market in two ports, a real spread, a passage with a fare and a health cost, and a hold in minas. I could plan. I did not sail in this session, so the loop is untested end to end.
2. **Trading.** Promising, not yet good: the spread exists (grain 4 → 7, copper 10 → 15), the table is honest about stock and hold, and the 2% bargaining is stated. What breaks it is the reason line that lies and the sentence telling me I cannot judge a price at the one screen built for judging.
3. **Characters.** Strong: Kinyras counting a counted stack, the boy who has been hit for correcting him, Yada and "do not tell anyone I said that". I would come back for Yada.
4. **Language.** Strong: five shekels bought the alphabet, and the lesson changed what I can read. That is the best purchase in the act and the clearest reward I met.
5. **Factions.** Weak: the merchant house and the palace exist as gates and tolls; nothing told me what either would open for a trader.
6. **World.** Strong: minas, oxhide ingots, a hold, a tide that charges for a rescue, free water at a spring and a seller's skin for a shekel.
7. **Mystery.** Weak for this player: the second script and the nameless buyer are interesting, but the thread ledger invented an errand I never took, and that is confusion, not mystery.

## What I would fix first

Stop the thread ledger from claiming obligations the player never accepted. For a trader the Journal is the ledger of what he owes; a phantom errand is worse than an empty page, and it made me distrust every other number the game showed me.

## After Kadesh: the rest of the spine, read from the content

Steps 65–81 in `10-spine-after-kadesh.md` carry the walk; Deniz's interest is only in what each stop
charges and who keeps the book.

### Step 73a — Rhodes, the dues board · node `dues`

Saw: both harbors take me, both charge dues; the difference is who writes it down.
What it means: the fee is the same; the record is the product.
Choice: north / south / ask which book the temple copies.
Consequence I expect: the south harbor is cheaper and slower to be forgotten.
Objection: **two numbers, one board.** I am a trader; I can compare a column.
Irritation: 2. Feeling: quoted at, not sold to.

### Step 77a — Pylos, my name read back wrong · node `list`

Saw: the landing officer writes my name and reads it back wrong.
What it means: a wrong name on a bay record is a wrong name on a cargo claim.
Choice: correct it now (`correct`) / let it stand.
Consequence I expect: correcting now is free; later it costs a month.
Irritation: 1 — it is the second time this act has asked me to prove my own name.
