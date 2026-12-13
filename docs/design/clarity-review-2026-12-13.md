---
status: draft
---

# Clarity review — the lines a reader has to decode

Source: `clarity-rubric.md` rules 3 and 7, `copy-review.md` §"The tree pass", ADR-0052, and the
reading standard in `07-player.md` §8.

Read on 2026-12-13: all 118 files in `src/content/packs/slice/dialogues/`, node by node, with the
answer that reaches the node and the outcome that answer produces. The road decks and the regional
meetings were read cold, because they can open with no scene before them.

This page is the single record of what the reading found and what was done about it. It has **no open
row**: 103 findings are applied to the text and 5 are dismissed below with the reason the line stays.
The plates whose prose changed were re-sealed in `content/art-reviews.json`. The work is closed in
`M9o-T19`.

## Verdict

The line-level prose is strong, and most beats need nothing. The fault is narrower than the 2026-12-13
storyline audit's families: **108 instances made a reader stop on the way to a choice**. The four
shapes are these:

1. **A label that does not say what the traveller does.** "Take the load." sits beside "Carry their
   copper to the Emar market" and starts a robbery. "She is ashore. Count it." claims an escort fee.
2. **A line that contradicts the scene it answers.** The traveller gives a name, and the reply says
   "a man who will not give a name". The traveller stands in the yard, and the label says "Follow her
   to the yard." The bench costs "three coppers" where the purse holds weighed silver and the choice
   spends three shekels.
3. **The fact the choice turns on is behind an idiom.** "The second hand changed who feeds the border
   garrison" is either a scribe or the second correction, and the player must know which. "The door
   takes the difference" hides that the traveller never learns which hymn was sung.
4. **A definite noun with no referent in the scene.** "The girl" opens a cold scene. "The first errand
   did not find the house" names an errand no scene gave. "You went to the shadow" points at a wall's
   shadow set two scenes back.

Not counted, on purpose: the deliberate mystery about the traveller's nature; a character's
indirection when the answer below still says what the traveller does; a term the scene glosses in the
next clause; and a line that is merely plain-spoken rather than pretty. This page judges legibility,
not quality.

## Applied — the first reading

Fourteen strings in twelve passages, re-sealed to 16 passage hashes on 15 plates after a look at each
picture.

| file:node                        | was                                                                               | now says                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `ugarit-arrival:silence`         | `A man who will not give a name gives me a problem, not a crime.`                 | `A man who gives a name and hides his cargo gives me a problem, not a crime.`     |
| `cyprus-arrival:room`            | `"A night, and **keep your cargo where you can see it**.`                         | `"A night is **three shekels**, and **keep your cargo where you can see it**.`    |
| `cyprus-hospitality:bench`       | `The bench is out of the wind. Three coppers, or you can owe the yard a morning.` | `The bench is out of the wind. Three shekels, or you can owe the yard a morning.` |
| `cyprus-hospitality:bench`       | `Pay her the three coppers.`                                                      | `Pay her the three shekels.`                                                      |
| `cyprus-hospitality:bench`       | `You do not have three coppers to put on the bench.`                              | `You do not have three shekels to put on the bench.`                              |
| `cyprus-amnit-collection:return` | `She asks what you found.`                                                        | `She asks why you came back.`                                                     |
| `cyprus-amnit:again`             | `“The wedding is over and the copper is still here.”`                             | `“My cousin’s wedding is over and the copper is still here.”`                     |
| `road-merchant:meet`             | `"text": "Take the load."`                                                        | `Take the load by force.`                                                         |
| `hattusa-kupanta:greet`          | `**The second hand changed who feeds the border garrison**.`                      | `**The second correction changed who feeds the border garrison**.`                |
| `emar-shaggar-abu-market:wool`   | `I will take your silver and give you a witness line.`                            | `I will take your silver and write the sale, with a witness’s name beside it.`    |
| `byblos-abiram-meet:yard`        | `where the noise of the saws does the work of a closed door`                      | `where the saws are loud enough that no one outside can hear a word`              |
| `ugarit-yada-archive:thanks`     | `Let him finish the move.`                                                        | `Leave him to the tablets.`                                                       |
| `journey-exhaustion:stock`       | `The owner is anyone's guess. The stone expects you to **leave something**.`      | `Nobody here knows who left it, and you have nothing to put beside it.`           |
| `mycena-klymenos-again:return`   | `The first errand did not find the house.`                                        | `The caravan still has no house name.`                                            |

The last row of `cyprus-hospitality:bench` is the locked-answer note, not the spoken price: the purse
is weighed silver (ADR-0009), so "coppers" named a currency the traveller never holds.

## Applied — the labels that did not say what the traveller does

| file:node                               | was                                                                     | now says                                                              |
| --------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `cyprus-amnit-collection:bluff`         | `Take the part he offers and call it collected.`                        | `Take the part payment and call the debt collected.`                  |
| `cyprus-amnit-collection:bluff`         | `Hold the yard and let him decide what his name is worth.`              | `Stand your ground and let him weigh his name.`                       |
| `cyprus-amnit:to-the-yard`              | `Follow her to the yard.`                                               | `Go with her to meet the man.`                                        |
| `cyprus-amnit:sibtu-ashore`             | `She is ashore. Count it.`                                              | `She is ashore. Ask for the escort pay.`                              |
| `cyprus-kinyras-meeting:greet`          | `Pay him to put the yard’s Cypriot into Akkadian.`                      | `Pay three shekels to hear the yard’s talk in Akkadian.`              |
| `cyprus-copper-offer:offer`             | `Ask him to put the yard's Cypriot into Akkadian.`                      | `Pay him three shekels to translate the porters.`                     |
| `cyprus-kinyras-arc:open`               | `Offer to act before the tide or the clerk.`                            | `Offer to settle the seal before the clerk opens it.`                 |
| `kadesh-ahat-milku:account`             | `Name the fee for standing at the gate.`                                | `Ask what she will give a witness.`                                   |
| `kadesh-ahat-milku:greet`               | `Ask which mark came first.`                                            | `Ask whose mark on the tally is older.`                               |
| `kadesh-ahat-milku:account`             | `Ask why the ford keeps a watch list.`                                  | `Ask whether the watch keeps a list of who crosses.`                  |
| `kadesh-ahat-milku-again:return`        | `Carry the first count into the new crossing.`                          | `Cross now, at the new water line.`                                   |
| `kadesh-teshub-meet:fee`                | `Offer him your morning.`                                               | `Offer the morning to the hearing.`                                   |
| `kadesh-teshub-meet:close`              | `Ask what the tablet costs to file.`                                    | `Ask what it costs to enter the tablet in the record.`                |
| `mycena-klymenos:account`               | `Name the fee for standing surety.`                                     | `Name the fee for standing behind them.`                              |
| `hattusa-kupanta:account`               | `Ask why Akkadian is the road tongue here.`                             | `Ask why the road’s business is written in Akkadian.`                 |
| `hattusa-kupanta-again:return`          | `Ask which seal will stand.`                                            | `Ask whose seal the court will accept.`                               |
| `ugarit-sibtu-ask:advice`               | `What morning do you want for the corner?`                              | `What work do you want done in the morning?`                          |
| `ugarit-shipti-brother:harbor`          | `Decide not to carry it after all.`                                     | `Say nothing of her words and leave.`                                 |
| `ugarit-hannu-arc:open`                 | `Offer to act before the tide or the clerk.`                            | `Offer to help before the tide turns.`                                |
| `byblos-nebet:account`                  | `Pay one shekel to hear the harbor clerk’s Akkadian in plain Ugaritic.` | `Pay one shekel for Nebet to read the harbor record out in Ugaritic.` |
| `emar-dagan-belu-gate:greet`            | `Whose names are on the list?`                                          | `Ask what the tablet records.`                                        |
| `road-patrol-river-warden:river-warden` | `Name the warden's man who crossed you before.`                         | `Name the patrol officer you dealt with before.`                      |
| `road-toll:bridge-fee`                  | `one shekel for a back, two for a load`                                 | `one shekel for a person, two for a load`                             |
| `act1-naming:after`                     | `Name what you are carrying.`                                           | `Count the names you are carrying.`                                   |

## Applied — the facts behind an idiom, and the nouns without a referent

| file:node                                           | was                                                                                             | now says                                                                                                                              |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `ugarit-hannu-gate:greet`                           | `The gate remembers faces better than names.`                                                   | `Hannu remembers faces better than names.`                                                                                            |
| `ugarit-hannu-gate:greet`                           | `which is the worst of both`                                                                    | `which is worse than being a stranger`                                                                                                |
| `ugarit-hannu-gate:letter-shipti`                   | `Twelve shekels, and three back from you if it never leaves your bag.`                          | `Twelve shekels, and three of them back to you if the seal is never broken.`                                                          |
| `ugarit-hannu-gate:after-answered`                  | `You went to the shadow and I was not there.`                                                   | `You went to the wall’s shadow at the second hour and I was not there.`                                                               |
| `ugarit-hannu-arc:choice`                           | `Hannu holds out the letter, not the knife.`                                                    | `Hannu holds out the letter and waits for you to take it.`                                                                            |
| `ugarit-gate-queue:read-it`                         | `says nothing, which is its own correction.`                                                    | `says nothing. His silence tells you what you missed.`                                                                                |
| `ugarit-belet-arc:choice`                           | `That is why he wants it.`                                                                      | `He can take the name out of a copy and no one will hear where it was.`                                                               |
| `ugarit-belet-refused:after`                        | `the argument was given up for a seat`                                                          | `she gave up the argument to keep her place`                                                                                          |
| `ugarit-belet-refused:close`                        | `The name stays where the palace put it.`                                                       | `The name stays in the palace’s version of the hymn.`                                                                                 |
| `ugarit-temple-hymn-short:done`                     | `the door takes the difference`                                                                 | `the closing door hides which version she chose`                                                                                      |
| `ugarit-temple-hymn-short:wants`                    | `I do not know which of those is a reason.`                                                     | `I do not know whether that is a reason to sing it or a reason to leave it.`                                                          |
| `ugarit-belet-temple:again-hymn`                    | `none of them sing`                                                                             | `none of them can be sung`                                                                                                            |
| `ugarit-sibtu-ask:greet`                            | `and one of them is winning`                                                                    | `and one of them is winning the sorting`                                                                                              |
| `ugarit-water-line:settled`                         | `keeps her opinion`                                                                             | `keeps her opinion to herself`                                                                                                        |
| `ugarit-yada-lesson:greet`                          | `You do not love it.`                                                                           | `You do not love the writing.`                                                                                                        |
| `ugarit-tiro-passage:greet`                         | `He is fretting a splice`                                                                       | `He is working a splice`                                                                                                              |
| `ugarit-ilu-habdu:rail-wage`                        | `Or the favor, if you know the forms.`                                                          | `Or the favor instead of the silver, if you know how to offer it.`                                                                    |
| `ugarit-archive-baskets:truth`                      | `Ask about the basket from the north.`                                                          | `Ask about the tied basket on the shelf.`                                                                                             |
| `byblos-nebet:greet`                                | `He says the twelfth jar came back to the harbor full; she says the temple seal never left it.` | `He says the twelfth jar came back to the harbor full. She says it never came back at all: the temple seal is still on it, unbroken.` |
| `byblos-nebet:account`                              | `and the temple’s copy has the same name crossed out.`                                          | `In the temple’s copy his name has a line through it, drawn by a hand that was not Nebet’s.`                                          |
| `byblos-nebet-again:return`                         | `It is only finished. If you write the second, write it against the first.`                     | `It is only closed. If you write a second count, set it beside the first so a reader can compare them.`                               |
| `byblos-abiram-meet:contract`                       | `Nobody counts the road between them.`                                                          | `Nobody counts what happens between the two counts.`                                                                                  |
| `carchemish-register-stop:stop`                     | `I have him in the register, and I have no ending for him.`                                     | `I have him entering in the register. I have no line saying he left.`                                                                 |
| `carchemish-register-stop:naming`                   | `you with it until they are done`                                                               | `you too, held at the gate until the court finishes asking`                                                                           |
| `carchemish-landing:paid`                           | `the far bank is the same bank with a different clerk on it`                                    | `the far bank has its own clerk, who counts everything that comes off the raft`                                                       |
| `cyprus-amnit-ledger-bad:yard`                      | `Do not mistake it for a door.`                                                                 | `It does not mean I owe you a welcome.`                                                                                               |
| `cyprus-ada-smithy:advice`                          | `looks at you the way she looks at a piece of metal that has not decided what it is`            | `looks at you for a while without speaking`                                                                                           |
| `cyprus-ada-smithy:again-word`                      | `"You will not need it," she says, before you ask.`                                             | `"You will not need it," she says, before you ask again.`                                                                             |
| `cyprus-kinyras-arc:open`                           | `If I break it,`                                                                                | `If I break it and the weight is short,`                                                                                              |
| `cyprus-kinyras-refused:after`                      | `the partner's name pays for it`                                                                | `the clerk writes the partner’s name as the one who broke the share`                                                                  |
| `cyprus-yard-pouring:done`                          | `Tonight it is hers.`                                                                           | `Tonight it is the goddess’s.`                                                                                                        |
| `cyprus-kinyras-meeting:ada-errand`                 | `Sixteen shekels, and four back if the copper never arrives.`                                   | `Sixteen shekels when she has weighed them, and four of that back to me if the copper never arrives.`                                 |
| `cyprus-charcoal:yard`                              | `The girl comes across the yard`                                                                | `Ada’s daughter comes across the yard`                                                                                                |
| `pylos-arrival:landing`                             | `built to be looked down from rather than at`                                                   | `built for the view out over the bay rather than for show`                                                                            |
| `rhodes-iason:account`                              | `the figure beside them is the figure an empty crate makes on the scale`                        | `the weight written beside them is what an empty crate would weigh`                                                                   |
| `rhodes-iason:account`                              | `A wet bale is a hole in the hold`                                                              | `A wet bale is dead weight`                                                                                                           |
| `rhodes-arrival:rope`                               | `A ropewalker on the strand`                                                                    | `A ropemaker on the strand`                                                                                                           |
| `knossos-arrival:wool`                              | `She writes a shorter word than wool.`                                                          | `She writes one word where the cargo goes, and it is not wool.`                                                                       |
| `knossos-kore-again:return`                         | `The morning is not the whole day.`                                                             | `Fleeces come in all day.`                                                                                                            |
| `road-quiet:anchorage`                              | `You can see where the strands are going.`                                                      | `You can see the strands fraying.`                                                                                                    |
| `road-water:rain-answer`                            | `He keeps his hands to himself.`                                                                | `He asks for nothing.`                                                                                                                |
| `road-weather:squall`                               | `the words go past you`                                                                         | `none of it is meant for you`                                                                                                         |
| `road-wreckage:floating-cargo`                      | `the knots are someone's work`                                                                  | `the knots were tied by hand`                                                                                                         |
| `road-people:passing-messenger`                     | `The count is not his to give`                                                                  | `The tablets are not his to show`                                                                                                     |
| `road-cargo:broken-axle`                            | `You have none of these things, or not all of them.`                                            | `You have an axe, a pin, or neither, and no god answers.`                                                                             |
| `road-cargo:grain-guarded`                          | `"You did not have to stand there," he says. "I know."`                                         | `"You did not have to stand there," he says. "I am glad you did."`                                                                    |
| `road-sea-help-man-overboard:after`                 | `The man who went over sits wrapped in a sail`                                                  | `The boy who went over sits wrapped in a sail`                                                                                        |
| `road-people:starving-family`                       | `The mat is what they carried.`                                                                 | `The folded mat is everything they carried.`                                                                                          |
| `road-faction-boat-tribute-hull:tribute-hull`       | `rows close enough for the oars to touch`                                                       | `rows close enough for the oars to touch your hull`                                                                                   |
| `road-faction-boat-enforcer-galley:enforcer-galley` | `with its oars short and even`                                                                  | `with its oars taking short, even strokes`                                                                                            |
| `road-patrol-approach-search:approach-search`       | `with its oars shipped`                                                                         | `with its oars pulled in`                                                                                                             |
| `road-patrol-coast-hail:coast-hail`                 | `and by whose leave, in that order`                                                             | `and with whose permission, in that order`                                                                                            |
| `road-ambush:narrows`                               | `The name stays out of it.`                                                                     | `They keep the name of the house they work for to themselves.`                                                                        |
| `act1-dying-man:promise`                            | `He says the turn twice, and the second time he is slower.`                                     | `He says the way twice, and the second time he is slower.`                                                                            |
| `act1-dying-man:refused`                            | `says the turn again, slower`                                                                   | `says the way again, slower`                                                                                                          |
| `act1-season:grave`                                 | `the new cutting has the son's name on it`                                                      | `the new carving has the son’s name on it`                                                                                            |
| `act1-naming:people`                                | `The harbor is a verge of masts ahead`                                                          | `Ahead, the harbor is a line of masts`                                                                                                |
| `act1-season:letters`                               | `lets the yard speak`                                                                           | `says nothing more`                                                                                                                   |
| `act1-naming:yard`                                  | `works the counts with his thumb`                                                               | `counts the yard off it with his thumb`                                                                                               |
| `amnit-meeting:again`                               | `take the weight off my mat`                                                                    | `get off my mat`                                                                                                                      |
| `amnit-meeting:escort-sibtu`                        | `five back from you`                                                                            | `five of them back to me`                                                                                                             |
| `emar-dagan-belu-gate:list`                         | `The king's peace is not a mood.`                                                               | `The king’s peace is not a mood. It is a promise that a broken thing has someone to answer for it.`                                   |
| `slice-opening:shore`                               | `He has never seen you. Nobody on this mole does.`                                              | `You are a stranger to him. Nobody on this mole knows you.`                                                                           |
| `kadesh-teshub-settled:close`                       | `Teshub-milku files it himself`                                                                 | `Teshub-milku enters it in the record himself`                                                                                        |
| `hattusa-kupanta-again:return`                      | `a third voice already in the room`                                                             | `a third copy already spoken for`                                                                                                     |

## Dismissed, with the reason the line stays

| file:node                  | line                                           | why it stays                                                                                                                                                                                                                                                                   |
| -------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `road-people:after-parcel` | `The parcel is lighter or heavier than it was` | The doubt is the point of the errand: the traveller carried a parcel and cannot say what it weighs now. The beat before it already gives the road and the dust.                                                                                                                |
| `pylos-arrival:correct`    | `The marks give nothing away.`                 | "The marks" are the signs on the tablet, not the scribe's face. The scene is about a record that reveals nothing, and the sentence says exactly that.                                                                                                                          |
| `ugarit-hannu-gate:again`  | `He leaves it where it lies.`                  | The lamp is the only object in the beat, so "it" has a referent one clause back. The line is plain.                                                                                                                                                                            |
| `act1-bag:close`           | `Let the road run on.`                         | The answer ends the journey on the road, and its outcome says what happens ("the road takes the rest of the day"). It asks for no destination, so it names none.                                                                                                               |
| `ugarit-sibtu-arc:paid`    | `The woman is mine.`                           | Sibtu is speaking about herself, and her next sentence marks the claim as hers ("We will not speak of which of us paid for what"). Changing it would change what the thread says she has become, which is a canon decision, not a wording one, so the line is left as written. |

## The shrine's question, answered in the scene

`cyprus-temple-votive:shrine` used to end on "If the smoke is listening, let it hear me say yes",
a label that answered a question nobody in the scene asked. The third beat now asks it: "The woman
stays by the shelf. 'The shrine asks one thing of a stranger,' she says. 'Will you say what you are,
and let the smoke carry it?'" The woman who set down the barley cake waits; the shelf is the one the
plate shows; the question is what it always was — what the traveller is — and the six answers now
answer something. The passage still has three beats, so each plate still sits beside the beat it was
reviewed with.

## Overlap with the 2026-12-13 storyline review

Four findings already own lines this pass also flagged. They are not filed again:

| This pass saw                                                                             | Already owned by     |
| ----------------------------------------------------------------------------------------- | -------------------- |
| The coat on the peg is "the one from the bag, in a different cloth"                       | A5, `M9o-T01`        |
| Shared after-nodes that contradict the branch that took the oar, the bale or the swimmers | C2 and C6, `M9o-T06` |
| The unglossed `postern` in four answers                                                   | D3, `M9o-T07`        |
| "People described by what they do not do"                                                 | G1, `M9o-T16`        |

## What this pass did not read

- The epilogues, the wild-place interiors, the remaining contracts, and every codex, journal, ambient
  and rumour line. Those families are `M9o-T11` to `M9o-T13`, and no clarity claim is made about them
  here.
- The outcomes printed after an answer were read only where they carry the meaning of the answer.
  `M9o-T10` owns the echo-answer shape.

## Counts

- 118 dialogue files read; 1,234 paced beats.
- 94 rows were queued: 89 applied, 5 dismissed. With the 14 rows of the first reading that is **103
  applied rows and 5 dismissed rows, and no open row**.
- 102 passage hashes re-pinned on 80 plates for the application, and 16 on 15 plates for the first
  reading. Each was checked against the plate's recorded depiction and verdict, and the shrine's shelf
  was opened and read beside the new beat. No plate was repainted.
- `clarity:audit` reads 0 errors and its one pre-existing warning (`dlg.ugarit.temple.hymn-short`, a
  beat that opens on a pronoun). It cannot see these shapes: a label that misdescribes an action, an
  idiom that hides a fact, and a noun without a referent are not regular expressions. The rows above,
  not a new gate, are the check.
