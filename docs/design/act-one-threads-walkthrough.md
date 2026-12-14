---
status: draft
---

# The seven rebuilt threads, walked

Generated from the content on 2026-12-13 by walking each dialogue from its start node. Every answer
below is the label the player sees; the node after the arrow is where that answer goes.

No dialogue in this list has a missing target, a decision with one answer, or two answers that reach one node.

### Sibtu (`dlg.ugarit.sibtu.arc`)

**open** — "The household’s man is at the workshop door with two neighbors and a rope for the bundle. Sibtu stands in the doorway wi…"

- "Ask the man what the quarter will do if it counts the weave." → stake
- "Hold the bolt up where the lane can see the pattern." → shown
- "(Step away from the door.)" → close

**stake** — ""The quarter counts what it can see," the man says. "If the lane sees a pattern, the lane says the cloth is hers. If the…"

- "Pay him five shekels for the bolt." → paid
- "Stand in the doorway and let Sibtu choose." → door
- "Step aside and let him take the cloth." → refused

**paid** — "The man weighs the five shekels, nods once, and takes his neighbors out of the lane. The bolt stays. Sibtu keeps her han…"

- "Put the bolt in her hands." → paid-given
- "Keep the bolt. You paid for it." → paid-kept

**paid-given** — "She takes the weight of it, tests the selvedge with her thumb, and sets it on the loom where it belongs. "The next time …"

- "Watch the first pick go through." → END
- "Go back to the harbor." → END

**paid-kept** — "You take the bolt under your arm. Sibtu watches you do it and says nothing at all. The woman at the second warp turns he…"

- "Leave with the cloth." → END
- "Put it back on the shelf." → paid-given

**door** — "Sibtu puts her hand flat on the door frame and leaves it there. "Take the cloth," she says, "and the quarter will hear i…"

- "Stand beside her until the lane empties." → stood
- "Tell the lane the quarter will hear it from you." → spoken

**stood** — "The lane empties one neighbor at a time. The household’s man goes last, and the rope stays coiled in his hand. Sibtu tak…"

- "Wind wool with her until the shaking stops." → END
- "Leave her the lane and the loom." → END

**spoken** — ""Then the quarter will hear it from a stranger," the man says, and the rope goes round his arm. He walks off with the ne…"

- "Tell her you will tell it right." → END
- "Leave the story to the lane." → END

**refused** — "The cloth goes out the door with the household’s man. The woman stays, because Sibtu will not put her out, but the loom …"

- "Offer to buy the wool for the next bolt." → wool-bought
- "Leave her to the empty loom." → END

**wool-bought** — "She takes the silver with two fingers, the way she handles another woman’s money. "The wool comes from the man who took …"

- "Hold the other end of the warp." → END
- "Leave the two of them to it." → END

**shown** — "The lane counts the weave. The pattern is the workshop’s, cut and counted in Sibtu’s own hand, and one neighbor says so …"

- "Stay and help her fold the bolt." → folded
- "Leave her to the loom." → END

**folded** — ""The neighbour will want the loan of the loom for a week," Sibtu says. "That is what a witness costs here." She sets the…"

- "Take the corner by the loom." → END
- "Say you will come back another night." → END

**close** — "You step away from the door. Behind you the man’s voice goes on, and Sibtu’s answers it, and the lane listens to both. T…"

- "Come back when the lane is empty." → END
- "Stay at the corner and watch how it ends." → watched

**watched** — "The man talks for a while. Sibtu answers once, and the neighbours hear it, and one of them laughs at the wrong moment. T…"

- "Step in then, and offer to buy the wool." → refused
- "Walk away." → END

### Belet (`dlg.ugarit.belet.temple`)

**greet** — "She stops singing when your shadow falls across the threshold. The temple is cold and the lamps are low. "If you have co…"

- "What are you singing?" → hymn
- "Do you need oil for the lamps?" → oil
- "I came to look. And I will answer to the name this city gives me." → END
- "I came to look, not to be named by a lamp." → END
- "I came to look. Tell me what the temple means by a name." → END
- "I came to look. The answer comes later." → END
- "(Leave.)" → END

**hymn** — ""A hymn to the lady of the evening. My grandmother's version, which is longer and worse than the palace's." She sings fo…"

- "Where did you hear it?" → heard
- "It is only a name." → only

**heard** — ""From **a trader who came down from the north** with a jar of bad wine and a good story. He said it the way you say a ma…"

- "(Say nothing.)" → END
- "Ask what the cup was for." → END

**only** — ""Names are not only names. If they were, I would be out of work." She turns the lamp down, not enough to put it out. "An…"

- "Concede the point." → END
- "Ask about the sister." → END

**oil** — "She weighs the jar in her hands, sniffs it, and pays without haggling. The oil was worth more. "Good oil," she says, and…"

- "Take the silver." → END
- "Ask what the goddess does notice." → END

### Amnit (`dlg.cyprus.amnit`)

**yard** — "She is already in the yard with her sleeves tied back, arguing about the weight of somebody else's copper, and she sees …"

- "You never wrote that you were crossing." → said-crossing
- "What is worth the crossing?" → answer
- ""I am carrying a dead man's bag to Mycenae. Did you know him?"" → a-man-from-mycenae

**said-crossing** — ""No," she says. "I did not. I took the cheap boat. I wrote nothing, because a letter costs a shekel. A face says it bett…"

- "Ask about the debt she came to collect." → debt
- "Let her get back to the yard." → END

**debt** — ""In person, or it does not get collected. A man who pays a messenger has decided not to pay you."…"

- "Stand as her witness when the time comes." → to-the-yard
- "Ask what standing there costs you." → debt-cost

**to-the-yard** — "She looks toward the gate, where a man with two servants has just come in and is pretending to admire the copper. "He is…"

- "Follow her to the yard." → END
- "Ask what the man did to her." → END

**debt-cost** — ""A morning, and your name on his list of people who watched." She taps the board. "He will remember you. He may send som…"

- "Stand as her witness when the time comes." → to-the-yard
- "Say you will not put your name on his list." → answer

**answer** — ""Copper, and a cousin's wedding, and a debt I would rather collect in person." She hands the board to a boy and gives yo…"

- "Let her go." → END
- "Ask about the cousin and the wedding." → answer-wedding

**answer-wedding** — ""The bride is sixteen and the groom is a good man with a bad boat." She says it flatly. "My cousin wanted a wedding that…"

- "Say a bad boat is not the same as a bad marriage." → END
- "Let her get back to the count." → END

**a-man-from-mycenae** — "She is quiet long enough that the argument about the copper finishes without her.…"

- ""I will tell them."" → answer
- "Say nothing more about the bag." → END

### Abiram (`dlg.byblos.abiram.meet`)

**yard** — "Abiram keeps his office in the corner of a cedar shed, where the noise of the saws does the work of a closed door. He is…"

- "Ask what the contract carries." → contract
- "Ask why the brother has stopped writing." → brother
- "Say you are not a name for hire." → price

**contract** — "He lays out two tallies. Both say cedar. One says forty logs for the temple. The other says forty logs for the harbor, a…"

- "Say the two tallies cannot both be honest." → offer
- "Ask what he wants from you." → price

**offer** — "He folds the second tally and puts it in your hand. "The Kadesh caravan leaves at first light. My brother will be at the…"

- "Take the tally and go." → close
- "Leave the tally on the shed floor." → left-tally

**close** — "The saws start again outside. Abiram turns back to his seal, and the shed becomes a place of work rather than a place of…"

- "Go." → END
- "Ask where the ford is." → END

**left-tally** — "You set the tally back on the desk. Abiram looks at it, then at you, and puts one finger on the corner so it cannot slid…"

- "Say you will not carry another man’s lie north." → END
- "Walk out of the shed." → END

**price** — "He smiles without warmth. "Everyone is a name for hire. The only question is whether the price is written down."…"

- "Take the figure and the road with it." → offer
- "Leave the figure where it is." → END
- "Ask him the Byblos word for the cedar count." → close

**brother** — "The seal stops moving. "My brother keeps the ford accounts at Kadesh. He has written nothing since the last caravan, and…"

- "Ask why a stranger must carry it." → offer
- "Refuse to carry a letter you cannot read." → refused-errand

**refused-errand** — ""Then you will not carry it." He takes the letter back and sets it under the seal. "I will find someone who does not rea…"

- "Ask what the letter says that a reader cannot carry." → letter
- "Take the letter after all." → close

**letter** — ""Four lines. That his brother is alive, that the ford is quiet, that the tally is short by one measure." He puts one fin…"

- "Say you will carry it sealed and not read it." → close
- "Say you will read it before you carry it." → read-it

**read-it** — ""Then read it now," he says, "and tell me whether it is still worth carrying." He turns the tablet so the four lines fac…"

- "Close the tablet and carry it." → close
- "Give it back to him." → END

### Teshub-milku (`dlg.kadesh.teshub-milku.meet`)

**ford** — "Teshub-milku stands at the ford with a tablet under one arm and a chariot behind him that nobody is allowed to lean on. …"

- "Ask to hear the case." → case
- "Ask which man he believes." → belief
- "Offer to stand as a witness." → offer

**case** — "He reads the merchant's list without inflection. Two jars of oil, one jar of wine, four measures of grain. The caravan h…"

- "Say the jar should be opened before anyone is paid." → hearing
- "Ask what the hearing costs." → fee

**hearing** — "The merchant begins before he is asked. Teshub-milku lets him finish, then reads the list back in a flatter voice. The c…"

- "Say you will come." → close
- "Leave the ford before the morning is named." → END

**close** — "The chariot is led away. The ford keeps its sound, which is the sound of water and people pretending not to listen."

- "Go." → END
- "Ask what the tablet costs to file." → END

**fee** — ""Nothing," he says. "I am paid by the road, not by the case. That is the only reason both men are still talking to me."…"

- "Offer him your morning." → hearing
- "Ask who pays for the ford." → END

**belief** — ""I believe the man with the shorter list," he says. "That is not evidence. That is a habit."…"

- "Say a count should be read where both men can hear it." → offer
- "Say the case is his to hear." → END

**offer** — "He turns the tablet so you can see the charge. "Stand where they can see you. Say what you saw at the loading, if you sa…"

- "Accept the witness's place." → sworn
- "Refuse to swear to what you never saw." → declined

**sworn** — ""Then stand at the jar, on the dry side, where both men can see your face." He writes your name himself and turns the ta…"

- "Ask what you are supposed to have seen." → saw
- "Go and stand at the jar." → END

**saw** — ""A porter rolled a jar to the water and another porter rolled one back. Whether it was the same jar is the whole case." …"

- "Say you will say it the same twice." → END
- "Say you were not watching the jars." → END

**declined** — ""No witness is a finding of its own." He closes the tablet. "The merchant will say the hand bribed you, and the hand wil…"

- "Ask what he will write about you." → declined-write
- "Leave the ford." → END

**declined-write** — ""That a traveller was asked and declined, and that no one bought the traveller." He taps the tablet once. "It is a small…"

- "Thank him for writing it." → END
- "Say a note on a tablet will not save the hand." → END

### Kinyras (`dlg.cyprus.kinyras.settled`)

**close** — "The yard is loud again. Kinyras holds the opened seal, and the partner counts the copper twice before he signs.…"

- "Watch the partner sign." → after
- "Ask what he will tell the yard." → told

**after** — "The seal is broken and nobody at the yard is called a thief. The boy copies the two weights into the margin, and the par…"

- "Let the day close." → END
- "Ask the boy his name." → END

**told** — ""That the count was short and the copper was mine." He turns the board face down. "A yard that tells the truth once is a…"

- "Say it is a fair price." → END
- "Leave without answering." → END

### Sibtu settled (`dlg.ugarit.sibtu.settled`)

**close** — "The loom starts again before you are out of the yard. The woman is at the second warp, and Sibtu is counting the weft al…"

- "Stop and listen to the count." → after
- "Tell her the count is right." → END

**after** — "The weave was counted in public, and the woman stayed. Sibtu counts the weft aloud, and the woman at the second warp ans…"

- "Let the day close." → END
- "Ask what the neighbour is owed." → END

### Abiram settled (`dlg.byblos.abiram.settled`)

**close** — "You leave Byblos with the torn tally in your sleeve. Abiram will tell the harbor a version that keeps his name clean; th…"

- "Put the torn tally in your sleeve." → after
- "Give the torn tally back to Abiram." → returned

**after** — "The gate is behind you and the harbor smells of tar. A porter asks whether you are the one who came in on the grain boat…"

- "Let the day close." → END
- "Walk down to the harbour." → END

**returned** — "He holds the pieces over the brazier and lets them go. "Now neither list exists," he says. "That is cleaner than a lie a…"

- "Go north." → END
- "Ask whether the brother is alive." → END

### Teshub settled (`dlg.kadesh.teshub.settled`)

**close** — "The ford is open and the tablet is dry. Teshub-milku files it himself, and the caravan hand walks into the water without…"

- "Cross the ford after the hand." → after
- "Ask what the merchant keeps." → END

**after** — "The finding is on the tablet, and the ford will remember it. A porter carries the opened jar up the bank, and the mercha…"

- "Let the day close." → END
- "Ask the porter what he saw." → END
