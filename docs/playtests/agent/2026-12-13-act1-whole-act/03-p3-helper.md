# Playtest report — Ruth (helper), 2026-12-13

- **Persona:** helper — Ruth, 52, care worker. Plays narrative games for people, not systems.
- **Session type:** agent session (not human evidence). No human playtest box may be ticked from this file.
- **What Ruth knows:** almost no Bronze Age history. She knows the game is about a merchant in an old world, from the title screen and the prologue. She has not read the design docs, the dossier, the threads, or any earlier playtest.
- **Build:** HEAD `715c32a`; the tree was dirty (507 changed paths) and **was being written while this session ran** — see §"What went wrong with the harness".
- **Dev server:** `http://127.0.0.1:5173` (Vite, already running), real Chromium, incognito tab, 1280 × 800.
- **Duration:** about 50 minutes of interaction, one sitting, with two forced reloads.
- **Screens visited:** title → checkpoint page → title → Ugarit local map → Sibtu's scene ×4 → day pass scenes (dying man, well queue, Yada's gate) → market card → market table (buy and sell) → Journal (threads, entries) → palace gate → checkpoint page → Ugarit map → Cyprus harbour map → the inn card → Mycenae curtain → Act I card → Mycenae door → borrowed life.
- **Checkpoints used:** `sibtu-offer` (twice), `palace-errand`, `belet-settled`, `cyprus-letter`, `curtain-kept`, `mycena-door`. Each jump is marked in the log. A jump is not a journey; where Ruth skipped a road, the log says so.

---

## Story of the session

Ruth began at Sibtu's loom because the checkpoint said that was where the game was. She asked the kindest question on the list — what did Sibtu need done — and got a list of the quarter's needs and a closed door: no work, no next step, only a hint to ask the market what cloth fetched. She reloaded and asked the plainer question, and Sibtu put her off until morning. In the morning the game opened on a wounded man on a mountain path while Ruth was standing in a workshop quarter, and when she went to him the scene vanished into Sibtu's room before she could read what she had done. Sibtu then asked her, plainly, to sell a bundle of cloth she could not sell herself without being taken for goods. Ruth took it, sold it at the market for exactly five shekels, and put the five in Sibtu's hand. Sibtu counted them twice and said nothing, then offered her a dry corner to sleep in and said it was not a debt. Ruth checked the Journal to see whether the kindness was written down; the entry was beautiful and the thread still said OPEN. She then jumped to the palace gate, where Hannu's night watch gave her rope, tar and a storage fee and never the errand the Journal said was waiting. A well-queue choice to let a woman with an empty jar go first ended with no word about whether the woman got her water. At Cyprus the innkeeper told her to keep carrying a letter Ruth had never taken. The app reloaded to the title twice mid-scene. She finished on the Act I curtain, chose to go down and find who was owed, and the card told her "0 threads closed or failed" after a run in which she had kept one promise and been given a dry corner for it. The last thing she did was say yes to a dead man's mother, and the old woman took her hands and said, "You have his hands. Alkimos."

---

## Step log

### Step 1 — title screen after the checkpoint load · day 1

Saw: The Song of the Wanderer, "A merchant, a road, and a world that will not stay the same."
What it means: I am a merchant. I do not know yet what I am supposed to want.
What follows: Begin, or continue. Continue is now lit because the checkpoint wrote a save.
Why it is here: to give me a door in. Confusion: 0.

### Step 2 — checkpoint page → Sibtu's loom · month 4, day 1 · Ugarit

Saw: "Sibtu — at the loom. Sibtu's first conversation is open; choose the work-and-cloth branch."
What it means: the game is telling me which answer to pick, which is strange for a game about choices.
What follows: load it, and I am standing in her room.
Why it is here: a development page. I understand it; a player would not see it.
Objection: the description promises a "work-and-cloth branch" that is not in the conversation I get. See O2.

### Step 3 — Sibtu greets · node `greet`

Saw: "Sit, if you can sit without being asked twice." Two children sorting wool badly; the smaller one coughs into the fleece.
What it means: she is proud and tired, and the child is not well.
What follows: I can answer as a stranger, ask what she needs, or leave.
New info: the room is her whole living. Why it matters: she has four children and no flax.
Contradicts nothing. Confusion: 0.
Choice: the four answers. I want to be useful without making her ask twice.
Consequence I expect: asking plainly will get me work.
Care: 3. Makes sense: yes.
Image: `art.ugarit.sibtu-greet-loom` — a woman and two small children by a loom and a chest of cloth.
One child looks two years old; the text has them sorting wool and one "winning", which sounds older. Mood is right — warm room, hard work.
Strangeness: none I can see at this size. Size: a 980 × 192 band with the picture about 320 px wide in the middle, so I am looking at a postcard in an empty frame.
Feeling: I want to sit down and help. Learned: this quarter is poor and this woman is holding it together.

### Step 4 — I ask what she needs done · node `advice`

Saw: "You are asking. Good. Asking is cheaper than guessing, and I have been guessed at all morning."
What it means: I did the right thing, and she is still not going to make it easy.
What follows: "What does the workshop quarter need?" or "That is all."
New info: none. Confusion: 0.
Choice: ask about the quarter. I want a job, not a speech.
Consequence I expect: she names a job and I can take it.
Care: 3.

### Step 5 — she names flax, hands, a roof

Saw: "Flax. Hands. A roof that does the loom no harm." Then: ask the market what cloth fetches; tell Amnit the quarter is still standing.
What it means: three needs, and one of them is a message to another woman.
What follows: "Ask something else." or leave.
Confusion: 1 — she told me what the quarter needs, not what she wants me to do.
Choice: ask something else, because I still do not have a job.
Consequence I expect: another question.
Care: 3.

### Step 6 — "Ask something else" returns me to the same two answers

Saw: the same node, word for word: "You are asking… Good. Asking is cheaper than guessing."
What it means: I am in a loop. Nothing I did advanced anything.
What follows: the same two choices, one of which leaves.
Confusion: 2. Irritation: 3.
Objection: **the most helpful-sounding answer in the scene leads to a dead end.** She told me she needs hands, and the game gave me no way to offer mine.
What I would change: let her answer the question — "Come back in the morning and I will tell you without the children hearing" — or put the real offer in this node. Do not send me back to the same two lines.

### Step 7 — "That is all." closes the scene with no work

Saw: "THE MOMENT CLOSES · SIBTU", then the map. "Sibtu is waiting for an answer" is gone.
What it means: I asked, she answered, and I have nothing to do.
What follows: the map, and a hint to read a building.
Confusion: 2. Irritation: 3.
Objection: the scene ends with no errand, no promise, and no signpost. A player who takes the counselling line leaves with less than one who took "Do you need anything?".
What I would change: one line at the close — "She will tell you in the morning" — and a promise recorded in the Journal.

### Step 8 — reload, and I ask the plainer question · node `need`

Saw: "Do you need anything?" → "Tomorrow. Ask me tomorrow, when the children are out and I can say it without them hearing… when I have not yet decided to be proud."
What it means: the offer exists, and it comes from the other answer.
What follows: agree and come back.
New info: she will not say it in front of the children.
Contradicts: the previous step, where asking what she needed done closed the scene.
Confusion: 2 — the two answers both sound like the same question, and only one of them works.
Choice: "Tomorrow, then." I want to come back.
Care: 3.
Objection: see O1; the two options are near-synonyms with opposite outcomes.

### Step 9 — pass a day, and the game moves me to a mountain path

Saw: Ugarit, month 4 day 2. "The path bends around a long shoulder of rock, and a voice comes from the shade… a man praying out loud to be saved."
What it means: someone is hurt and asking for help.
What follows: go to him, or ask what he wants from the path.
New info: he has a rope-tied bag; his hands are split; my waterskin is empty and the cistern is below the bend.
Contradicts: **I passed the day in Ugarit, in the workshop quarter.** There is no mountain path here, and no cistern below a bend.
Confusion: 3. Irritation: 3.
Objection: the scene is staged somewhere I am not. I do not know whether I walked out of town or the game forgot where I was.
What I would change: stage the man at the town edge, the harbor wall or the road out — a place I could actually be on a day in Ugarit — or say in one line that I walked out to the cistern.

### Step 10 — the picture of the dying man

Image: the plate beside "He lies with his back against the stone… his hands are split across the palms."
It shows a healthy, clean, bald man sitting cross-legged on a coil of rope indoors, breaking bread, with baskets and rolled bedding behind him and a boat's rail at his shoulder.
Relation to the words: **wrong.** He is not lying, not against stone, not split-handed, not wet to the knee, and not outdoors.
Feeling: it reads as a man resting in a storeroom, maybe on a boat. It removes the urgency the words just created.
Strangeness: his right hand on the bread has too many finger-like shapes, and the bread has a bite-shaped notch that does not match a flat loaf.
Size: same 980 × 192 band, picture about 360 px wide, empty tan either side.
What I would change: a wounded man against a rock in shade, one leg wet, bag beside him — or, if the plate is right, rewrite the words to match a man resting on a boat.

### Step 11 — "Go to him." and the scene disappears

Saw: nothing of my own answer. The next thing on screen was Sibtu's room: "The workshop quarter smells of wet wool and smoke. You find the door by the sound of the loom; the children are out."
What it means: the wounded man is gone, and the promised morning has arrived.
What follows: the cloth.
Confusion: 3 — did I help him? Did he die? Was there an outcome at all?
Objection: **the outcome of a choice I cared about was replaced by the next scene before I could read it.**
What I would change: hold the outcome on screen until I press Continue, even when another scene is due; two scenes must not share one transition.

### Step 12 — Sibtu's offer · the bundle on the table

Saw: "Three more pairs of hands and no flax to spin. I need a buyer who will not cheat me on the weight. I cannot go to the market here myself. Someone would decide I am for sale."
What it means: this is the job, and the reason is worse than the job.
What follows: take it to market, lend her fifteen, or refuse.
New info: she cannot go herself without being treated as goods.
Why it matters: it changes what selling her cloth means.
Confusion: 1 — the first beat repeated after a Continue, which made me think the scene had restarted.
Choice: take it to market. I want to help without making her a charity.
Consequence I expect: I sell it, bring back what it fetches, and she trusts me.
Care: 3. Makes sense: yes.

### Step 13 — "Then I am owed" and the status line

Saw: "What it fetches, when it is sold… I will not forget it, and I will not mention it again." Then the line: **"The merchant households trusts you a little more."**
What it means: the debt is real and it is in the Journal.
What follows: take the bundle.
New info: Debt opened — five shekels for Sibtu's cloth, once it is sold.
Irritation: 2 — the grammar of the line I am given as feedback is wrong ("households trusts").
What I would change: "The merchant households trust you a little more." One letter.

### Step 14 — take the bundle, and the day ends

Saw: "You take the bundle. The cloth is yours; the woman watches you leave with it." Then: "Night has fallen. The day is not lost; it waits beyond this card."
What it means: I have her cloth and I have lost the day.
Confusion: 2 — I took a bundle at what felt like mid-morning; the game says night.
Objection: taking the bundle spends the day with no warning on the choice.
What I would change: say "Costs the rest of the day" on the answer, as the game already does elsewhere ("Costs 1 day").

### Step 15 — the market card

Saw: "Mats, jars, and a scale that everyone watches…", "Trade at the market", Amnit at the scale, and "Take from the stall" under Other work.
What it means: this is where the cloth is sold; Amnit is the woman Sibtu asked me to tell something.
What follows: trade.
Confusion: 1 — Sibtu said "tell Amnit the quarter is still standing", but Amnit's only button is "Speak" and I do not know if speaking will carry the message.
Objection: a message given to me as a favour has no visible action of its own.

### Step 16 — the sell table

Saw: "Sibtu's cloth · textile · 5 shekels · +5 on 1 carried · no purchase cost".
What it means: the market gives exactly what she said it would.
What follows: sell.
New info: the gain column is honest here and useless to me — I did not buy it.
Confusion: 0.

### Step 17 — sold for five · purse 117 → 122

Saw: the row disappears, the purse goes up by five.
What it means: I have her money in my hand.
Feeling: light. I want to give it to her now.
What follows: back to the workshop quarter.

### Step 18 — "You sold it, then." · node `settle`

Saw: "She sets the shuttle down and holds out her hand, palm up. 'Five. The market gives five, and I am not asking for more than the market.'"
What it means: she knows the price and will not take a penny more.
What follows: give five, refuse, or ask what she needs done.
Confusion: 0. Care: 3.
Choice: give the five. I want her to have it before I say anything.

### Step 19 — she counts it twice

Saw: "She counts the five shekels twice, then puts them in the chest without a word." Purse 122 → 117.
What it means: the debt is paid and she will not perform gratitude.
What follows: the closing beat.
New info: "Three more pairs of hands… That is all it ever was." Then: "If you are in the quarter at dark, come back. I will not have you sleeping on the harbor wall. **That is not a debt. That is a dry corner.**"
Feeling: **this is the best minute of the session.** The game understood that the payment was not the point.
Learned: she pays what she owes and gives what she can, and she names the difference.

### Step 20 — the Journal, threads

Saw: "Threads 3 · Entries 4". "The cloth in the workshop — OPEN — At this place · Sibtu". "The gate errand — OPEN — At this place · Hannu". Last change: "Moved on Year 1230 BCE · month 4 · day 1."
What it means: the game says the cloth thread is still open after I paid the five.
What follows: I open the entry to see what happened.
Contradicts: the scene I just played, and the debt message that said it was opened.
Confusion: 3. Irritation: 3.
Objection: **the one page I check to see whether my kindness was recorded says the thread is OPEN.** I do not know what would close it.
What I would change: after the five is paid, show "The cloth in the workshop — DONE" or say what is still open ("Sibtu has not asked you for anything else"). And "The gate errand" should not be named before Hannu has asked me for anything.

### Step 21 — the Journal entry · "The price of the cloth"

Saw: "I sold Sibtu's cloth at the Ugarit market for five shekels and put them in her hand. She counted them twice, put them away, and said no word of thanks, which I am learning is not the same as not being thanked. She has given me a dry corner of the workshop quarter to sleep in. It is not a payment and it is not counted against the five."
What it means: the entry is written in the traveller's own voice and it says exactly what I felt.
Feeling: seen. This is why I would come back tomorrow.
Learned: the Journal is where the game keeps its promises — when it updates.

### Step 22 — checkpoint `palace-errand` → the Ugarit map

Saw: month 4 day 2, 117 shekels, no open scene, the same map.
What it means: I am at the palace gate's business but nothing is happening.
Confusion: 1 — the checkpoint is named for an errand in hand, and I cannot see it.
What I would change: open the checkpoint on the errand's own card or Journal line, so I know what I am holding.

### Step 23 — pass a day · Hannu on the mole

Saw: "The gate is shut, but the mole is not empty. A man with a lamp walks the mole… stopping at each hull." Then "Your Ugaritic improves (+3 xp)."
What it means: he is checking boats at night; my language is improving without my doing anything.
What follows: he speaks.
Confusion: 1 — the +3 xp is welcome but I did not do anything to earn it; I do not know what raised it.

### Step 24 — Hannu: rope, tar, a hull too low

Saw: "Rope. Tar. A hull sitting too low. The sea takes a boat quietly, and the harbor is blamed in the morning." Then the storage fee: "The fee is a shekel a night. I have not waived it, whatever the porter told you. Do not make me count them again."
What it means: he is careful about boats and about money, and he thinks someone told me otherwise.
What follows: thank him and go — the only answer.
Confusion: 2 — **I never spoke to a porter about the fee**, and I have no way to say so. The scene knows a conversation I did not have.
Objection: the line is written for a run that took the errand; in this state it accuses me of something I was never told.
What I would change: gate the porter clause on having heard the porter, or add an answer — "No one told me anything."

### Step 25 — nothing to do with Hannu

Saw: "Thank him and go." Then the map. No errand, no promise.
What it means: the gate errand is still OPEN in the Journal and no one has offered it.
Irritation: 2.
Objection: the Journal names a thread I cannot start.
What I would change: let the night watch hand me the errand, or keep the thread hidden until it does.

### Step 26 — pass a day · the well queue

Saw: "Sibtu is three places from the well with a jar against her hip and a child asleep on her shoulder. The woman ahead of her has set down an empty jar and is arguing with the well keeper about whose turn it is."
What it means: a small queue, a tired woman, a child, and a rule being argued.
What follows: let the woman ahead, keep my place, or ask how turns are counted.
Confusion: 0. Care: 2.
Choice: let the woman with the empty jar go ahead. It costs me nothing.

### Step 27 — the line moves

Saw: "Sibtu fills her jar, gives the child a drink first, and keeps her opinion to herself. The water is cold and tastes of stone."
What it means: the queue resolved; Sibtu got her water.
What follows: go on about the day.
Contradicts: nothing, but it does not say what my choice did. Did the other woman get water? Did Sibtu notice?
Objection: a kind answer with no visible consequence is indistinguishable from a neutral one.
What I would change: one clause — "The woman fills her jar and goes, and Sibtu watches her go" — so I know the choice landed.

### Step 28 — pass a day · Yada at the gate

Saw: "The petitioner has dust on his knees and a clay tablet wrapped in cloth. Yada has not opened the gate. 'I can read it, or I can read the seal. I cannot read what is not there.'"
What it means: a man without a seal cannot be heard; the gate has a rule and Yada holds it.
What follows: six answers, one of them disabled with a reason ("You know too little Ugaritic to read a petitioner's hand").
New info: a seal is a name pressed into clay; a tablet without one is a man talking to himself.
Confusion: 1 — I do not know what the petitioner wants, and the scene does not say.
Choice: offer the gate fee, two shekels. I want the man heard.
Care: 3.

### Step 29 — the bow

Saw: purse 117 → 115. "He can wait inside. That is not the same as being heard." The petitioner bows to Yada, then to me.
What it means: I bought him a wait, not a hearing, and he thanked me anyway.
Feeling: useful, and a little cheated on his behalf.
Learned: two shekels buys a bench, not justice.

### Step 30 — two more days, no Hannu errand

Saw: Hannu's night watch again, **word for word** — "Rope. Tar. A hull sitting too low…" including the porter line.
What it means: the night repeats and the errand does not come.
Confusion: 2. Irritation: 2.
Objection: an ambient scene that repeats verbatim is read as a bug even when it is a cooldown.
What I would change: a second night with different talk, or make the repeat visible as routine ("The same walk, the same lamp").

### Step 31 — checkpoint `belet-settled`

Saw: month 5 day 1, 40 shekels, no open scene. The checkpoint says "the closing beat is on the stage."
What it means: either the beat already played or the description is wrong.
Confusion: 2.
Objection: **the description does not match the save.**
What I would change: name the true state, or put the beat on the stage as promised.

### Step 32 — a day for Belet gives Hannu's night again

Saw: Hannu on the mole, a third time.
What it means: Belet's closing beat is not reachable from this save.
Confusion: 3. Irritation: 3.
Objection: a checkpoint sold as a scene delivers an ambient repeat.

### Step 33 — checkpoint `cyprus-letter` · the inn

Saw: "THE INN — Two rooms and a courtyard where travelers are fed and quietly assessed. **Shipti keeps the rooms for people she can name. She cannot name you yet.**"
What it means: the inn will not take me, and it says why in one line.
What follows: speak to Shipti anyway.
Confusion: 0 — this is the clearest gate I have seen all session, and it does not feel like a refusal.

### Step 34 — Shipti: "Still carrying it."

Saw: "She looks at your tunic where the tablet is… 'Still carrying it. Good. Wear it where it does not show… If a man asks what you are carrying, say a debt.'"
What it means: she thinks I am carrying her letter.
Contradicts: **I have never taken a letter in this run.** The checkpoint carries the state; the dialogue carries the memory.
Confusion: 3. Irritation: 3.
Objection: the line has no condition on the letter being carried.
What I would change: when the letter is not carried, give her the version where she is still deciding whether to trust me.

### Step 35 — the app reloads to the title mid-scene

Saw: the title screen, with "Continue a saved journey" lit. The dev server logged a full hot reload of every UI module at that moment.
What it means: the run was dropped, not ended.
Confusion: 3. This is a harness problem, not a game problem, and it is recorded in the validity notes rather than as a product finding.

### Step 36 — checkpoint `curtain-kept` · the gate at Mycenae

Saw: "The road comes up through the Argolid between olive slopes and dry stone walls… a gate with two lions, a ramp that turns before it lets you in." Then: "You have carried names and promises over water… Some of what you carried was kept, some was broken, and some is still open."
What it means: the act is ending, and it is asking me what I am carrying.
What follows: go down and find who is owed, or take the south road.
Confusion: 1 — it credits me with names and promises from a save that does not hold them.
Choice: go down and find who is owed. That is who I have been trying to be.
Care: 3.

### Step 37 — the kept ending and the Act I card

Saw: "You go down through the lower town with the names in your head… The harbor is awake, and a man on the quay is asking after a boat." Then: "THE FIRST ROAD · ACT I IS COMPLETE · 40 shekels · **0 threads closed or failed**. The Nile is M10 work."
What it means: the act is over and the game says I closed nothing.
Contradicts: **I paid Sibtu's five shekels and got a dry corner for it.**
Confusion: 3. Irritation: 3.
Objection: the closing card is the act's last word and it tells me my care did not count.
What I would change: count the promises and threads the save actually holds, and if it holds none, say "this save" — never "0 threads" to a player who remembers otherwise.

### Step 38 — checkpoint `mycena-door` · Alkmene at the door

Saw: "The door opens before the second knock. A woman is on her knees… still holding the cup of oil she was pouring at the hearth." I held out the bag; she said "He is dead… Come in before the yard sees the bag." Inside: "My mother is in that bed, and she asks for him every evening. She must not be told. Stay until she is gone."
What it means: she is asking me to be her dead son for a dying woman.
What follows: be him, or stay as myself.
New info: the old woman asks for him every evening.
Confusion: 0 — this is the clearest ask in the act.
Choice: say I will be him. I have spent the whole act being useful to people; this is the same thing, larger.
Care: 3. Makes sense: yes, and it frightens me.

### Step 39 — the morning after, and the list of jobs

Saw: "Morning comes through the roof hole and finds you in his room with his coat on the peg and his cup on the shelf." Alkmene: "The press has been leaking since the spring, and the old woman will want to hear a man's voice in the yard. The water jar is empty."
Then: "The yard is a list of small jobs. The press leaks at the seam. The bread is in the oven and the oven is too hot. The water jar is cracked at the neck. And behind the hanging cloth the old woman waits for someone to come and be spoken to."
What it means: I am in a household with work, and one of the jobs is a person.
What follows: four tasks.
Confusion: 0. Care: 3 — the list is the most human thing in the act.

### Step 40 — bread, water, the old woman

Saw: "The house eats warm bread, and the day's grain is one loaf shorter." "The jar comes back full and heavier than the day before." At dusk: "She takes your hands in both of hers and turns them over, and her thumb finds the split on your palm. 'You have his hands,' she says. 'Alkimos.'"
What it means: the lie worked because of a scar I did not know I had.
Feeling: **the best writing in the act.** I had to put the mouse down for a moment.
What follows: sit with her until she sleeps, or move the lamp and go.
Choice: sit with her.
Result: the next thing I could read was Kleitos at dusk the following day, so either the sitting was a bare beat or I lost it to the transition. Kleitos: "I knew at the gate — Alkimos had a scar on the back of his wrist and you do not… I am not going to say it to the yard. Do not make me."
Learned: the household knows, and is choosing to keep the lie with me.
Care: 3. Can I stop here: no. Did I want the next thing: yes.

---

## Objections and what I would change

| #   | Where                                      | What I asked myself                                            | What I want instead                                                                                                                  | Irritation |
| --- | ------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| O1  | Sibtu `advice` → `advice-quarter`          | "She told me she needs hands — how do I offer them?"           | Let the helpful answer produce the offer, or say "come back in the morning" in that node, instead of returning to the same two lines | 3          |
| O2  | Checkpoint `sibtu-offer` description       | "What is the work-and-cloth branch?"                           | Describe the state truly: the offer is a scene on the next day, not this conversation                                                | 2          |
| O3  | Dying man scene after a day pass in Ugarit | "Why am I on a mountain path? I was in the workshop quarter."  | Stage him at the town edge or the road out, or say I walked to the cistern                                                           | 3          |
| O4  | The dying man's picture                    | "This man is fine. He is eating bread indoors."                | A wounded man against rock in shade, leg wet, bag beside him — or rewrite the words to match the plate                               | 3          |
| O5  | "Go to him." outcome                       | "Did I help him? What happened?"                               | Hold the outcome until I press Continue; never let a second scene take its place                                                     | 3          |
| O6  | Status line after taking the cloth         | "Households trusts?"                                           | "The merchant households trust you a little more."                                                                                   | 2          |
| O7  | Journal, threads                           | "The cloth thread is OPEN — what would close it?"              | Show DONE after the five is paid, or name what is still open                                                                         | 3          |
| O8  | Journal, "The gate errand"                 | "What errand? Hannu never asked me anything."                  | Keep the thread hidden until the errand is offered; Hannu's night watch should offer it                                              | 3          |
| O9  | Checkpoint `belet-settled`                 | "It says the closing beat is on the stage. There is no scene." | Fix the description or the save; do not promise a scene that is not there                                                            | 2          |
| O10 | Hannu night watch, days 3, 4, 6            | "Is this the same night again?"                                | A second night's talk, or a line that names it as routine                                                                            | 2          |
| O11 | Well queue outcome                         | "Did letting her go first matter?"                             | One clause that shows the woman filled her jar and Sibtu saw it                                                                      | 2          |
| O12 | Shipti at the inn                          | "What letter? I never took a letter."                          | Gate "Still carrying it" on the letter being carried                                                                                 | 3          |
| O13 | Act I card                                 | "0 threads closed — but I paid Sibtu."                         | Count the promises this save holds, and say "this save" when it holds none                                                           | 3          |
| O14 | Every scene picture                        | "Why is the picture the size of a postcard in an empty frame?" | Let the picture take the width of its column, as the design says pictures do                                                         | 2          |

Two players would want opposite things here. O10 asks for variety in a repeat; a player who likes routine would want the repeat left alone as a sign the world goes on. I keep both and would fix O10 last.

---

## Images

| Plate / where                                     | Relates to the words now?                                                       | How it feels                                           | AI strangeness                                                                                    | Size in the layout                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Sibtu at the loom (`art.ugarit.sibtu-greet-loom`) | Yes: woman, loom, two children, cloth                                           | Right: warm, cramped, working                          | The children read as toddlers, though they are sorting wool well enough for one to "win"          | Small: about 320 px in a 980 × 192 band, big empty margins |
| The dying man (Ugarit day pass)                   | **No:** healthy man, indoors, eating bread, not lying on stone with split hands | Wrong: calm and comfortable where the words are urgent | The right hand on the bread has too many finger shapes; the loaf has a notch that does not belong | Same small plate in the wide band                          |
| The market (a11y description of the lane)         | Yes: lane, awnings, balance, jars                                               | Right: busy, ordinary                                  | None reported; looked at as a description, not a picture                                          | The market card's figure sits in the same band             |
| Journal, Act I card                               | Not a plate; typography only                                                    | The card reads as a receipt, not an ending             | —                                                                                                 | Fine                                                       |

I did not screenshot the Mycenae door or the curtain pictures, so I make no claim about them.

---

## The seven questions

| #   | Question                                            | Verdict   | Confidence |
| --- | --------------------------------------------------- | --------- | ---------- |
| 1   | Travel loop enjoyment                               | promising | medium     |
| 2   | Trading as a reason to travel                       | weak      | medium     |
| 3   | Character memorability and desire to return         | strong    | high       |
| 4   | Language progression as reward, not obstruction     | promising | low        |
| 5   | Faction relationships as understandable opportunity | weak      | medium     |
| 6   | Vivid, distinctive ancient world                    | strong    | high       |
| 7   | Mystery as curiosity, not confusion                 | weak      | medium     |

1. **Travel loop.** Promising, because a day in Ugarit produced Sibtu, the well, Yada and the wounded man without my choosing any of them. Weak in that three of those four arrived as interruptions with no say from me, and one arrived on the wrong ground. The loop I would choose — sell the cloth, return, be thanked — is the one that worked.
2. **Trading.** Weak for this player. I sold one thing at the price I was told it would fetch, and the gain column told me nothing I needed. The market text ("You can count the silver, but not yet judge whether the price is fair") is a strange thing to say to a merchant, and it made me feel the market was not for me.
3. **Characters.** Strong. Sibtu counting five shekels twice and saying "that is not a debt, that is a dry corner" is a person I will remember. Alkmene at the door and the old woman finding the scar are the two moments I would tell someone about.
4. **Language.** Promising, low confidence. I saw "+3 xp" twice and one disabled answer explained by language ("You know too little Ugaritic to read a petitioner's hand"). The disabled answer was honest and did not feel like a wall. But I never chose to learn anything.
5. **Factions.** Weak. The only faction feedback I got was a broken sentence ("The merchant households trusts you a little more"), and I could not tell what it changed. If the merchant households trust me more, I want to know what that opens.
6. **World.** Strong. Wet wool and smoke, a cracked jar at the neck, bread in an oven that is too hot, a seal pressed into clay, a well queue arguing about turns. The world is carried by small objects and I believed all of them.
7. **Mystery vs confusion.** Weak. The mystery I was given — a dying man on a path, a letter I never took, a thread named before it exists — arrived as confusion, because the game placed me somewhere I was not and referred to things I had not done.

---

## What I would fix first

Make the most helpful answer in Sibtu's scene lead to her offer. It is the first place the act tests whether being kind works, and it currently closes the door on the player who is trying hardest.

## After Kadesh: the rest of the spine, read from the content

Steps 65–81 in `10-spine-after-kadesh.md` hold the walk. Ruth's question is whether anyone is helped.

### Step 68a — Kadesh, the finding · node `settled`

Saw: the porter speaks first, because the list was read where he could hear his own name.
What it means: the help here is not charity; it is being heard in the right room.
Objection: none — this is the best moment in the act for someone who wants to be useful.
Care: 3. Feeling: needed, briefly.

### Step 80a — Mycenae, the blank tag · node `account`

Saw: two tags, one blank, one cut with a house's mark he will not name.
What it means: a name can be cut into a tag, and a tag tied to a gate; that is all being remembered is.
What I want: to know whose name the blank tag was going to carry.
Objection: **let me ask who the blank one was for.** The scene withholds it and the choice set does not
have a question in it.
Care: 3. Confusion: 1. Feeling: sorry for a tag.
